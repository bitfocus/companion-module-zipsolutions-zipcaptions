import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import WebSocket from "ws";
import { ZipCaptionsController } from "../src/controller.js";
import { getActionDefinitions } from "../src/actions.js";
import { getFeedbackDefinitions } from "../src/feedbacks.js";
import { getPresetDefinitions } from "../src/presets.js";
import {
  applyIncomingMessage,
  createDefaultState,
  stateToVariableValues,
} from "../src/state.js";
import { getVariableDefinitions } from "../src/variables.js";

function createTestInstance() {
  const logs = [];
  const statuses = [];
  let actions = {};
  let feedbacks = {};
  let variableDefs = [];
  let variableValues = {};
  let presets = {};
  const checkedFeedbacks = [];

  const instance = Object.create(ZipCaptionsController.prototype);
  instance.wsServer = null;
  instance.clients = new Map();
  instance.pingInterval = null;
  instance.activityTimeout = null;
  instance.captionActivity = false;
  instance.state = createDefaultState();
  instance.feedbackIds = [];
  Object.defineProperty(instance, "label", {
    value: "zipcaptions",
    configurable: true,
  });
  instance.log = (level, msg) => logs.push({ level, msg });
  instance.updateStatus = (status, msg) => statuses.push({ status, msg });
  instance.setActionDefinitions = (defs) => {
    actions = defs;
  };
  instance.setFeedbackDefinitions = (defs) => {
    feedbacks = defs;
  };
  instance.setVariableDefinitions = (defs) => {
    variableDefs = defs;
  };
  instance.setVariableValues = (vals) => {
    variableValues = { ...variableValues, ...vals };
  };
  instance.setPresetDefinitions = (defs) => {
    presets = defs;
  };
  instance.checkFeedbacks = (...ids) => {
    checkedFeedbacks.push(ids);
  };

  return {
    instance,
    getLogs: () => logs,
    getStatuses: () => statuses,
    getActions: () => actions,
    getFeedbacks: () => feedbacks,
    getVariableDefs: () => variableDefs,
    getVariableValues: () => variableValues,
    getPresets: () => presets,
    getCheckedFeedbacks: () => checkedFeedbacks,
  };
}

test("applyIncomingMessage handles PONG, v2 hello, v2 state deltas, legacy v1 payloads, and invalid JSON", () => {
  const initial = createDefaultState();

  const pong = applyIncomingMessage(initial, "PONG");
  assert.equal(pong.kind, "pong");
  assert.equal(pong.changedKeys.length, 0);

  const hello = applyIncomingMessage(
    initial,
    JSON.stringify({
      v: 2,
      type: "hello",
      client: "zipkeys",
      version: "4.0.0",
    }),
  );
  assert.equal(hello.kind, "hello");
  assert.equal(hello.protocolVersion, 2);
  assert.deepEqual(hello.clientInfo, { client: "zipkeys", version: "4.0.0" });

  const longLine = "a".repeat(250);
  const delta = applyIncomingMessage(
    initial,
    JSON.stringify({
      v: 2,
      type: "state",
      state: {
        captionState: "running",
        lastWord: "world",
        liveText: longLine,
        translationEnabled: true,
        translationDownloadProgress: 142,
        pipActive: true,
        unknownIgnored: "nope",
        renderHistory: "not-a-number",
      },
    }),
  );
  assert.equal(delta.kind, "state");
  assert.equal(delta.hadCaptionActivity, true);
  assert.equal(delta.nextState.captionState, "running");
  assert.equal(delta.nextState.lastWord, "world");
  assert.equal(delta.nextState.liveText.length, 200);
  assert.equal(delta.nextState.translationEnabled, true);
  assert.equal(delta.nextState.translationDownloadProgress, 100);
  assert.equal(delta.nextState.pipActive, true);
  assert.equal(delta.nextState.renderHistory, 15);
  assert.equal("unknownIgnored" in delta.nextState, false);

  const legacy = applyIncomingMessage(
    initial,
    JSON.stringify({ status: "stopped", lastWord: "bye" }),
  );
  assert.equal(legacy.kind, "state");
  assert.equal(legacy.nextState.captionState, "stopped");
  assert.equal(legacy.nextState.lastWord, "bye");
  assert.equal(legacy.hadCaptionActivity, true);

  const invalid = applyIncomingMessage(initial, "{not json");
  assert.equal(invalid.kind, "invalid");
});

test("stateToVariableValues populates every defined variable ID", () => {
  const defs = getVariableDefinitions();
  const vals = stateToVariableValues(createDefaultState(), true);
  for (const def of defs) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(vals, def.variableId),
      `Missing value for variableId "${def.variableId}"`,
    );
  }
  assert.equal(vals.connection_state, "connected");
  assert.equal(vals.caption_state, "unknown");
  assert.equal(vals.last_word, "");
});

test("every preset references valid actions, feedbacks, and dropdown choices", () => {
  const { instance } = createTestInstance();
  const actions = getActionDefinitions(instance);
  const feedbacks = getFeedbackDefinitions(instance);
  const presets = getPresetDefinitions("zipcaptions");
  const varIds = new Set(getVariableDefinitions().map((d) => d.variableId));

  assert.ok(Object.keys(presets).length >= 30);

  for (const [presetId, preset] of Object.entries(presets)) {
    assert.equal(preset.type, "button", `Preset ${presetId} must be button`);
    assert.equal(
      preset.style.text.includes("\\n"),
      false,
      `Preset ${presetId} should use real newlines, not literal \\\\n`,
    );
    for (const match of preset.style.text.matchAll(/\$\([^:]+:([^)]+)\)/g)) {
      assert.ok(
        varIds.has(match[1]),
        `Preset ${presetId} references undefined variable ${match[1]}`,
      );
    }
    for (const step of preset.steps) {
      for (const act of [...(step.down || []), ...(step.up || [])]) {
        const def = actions[act.actionId];
        assert.ok(
          def,
          `Preset ${presetId} uses unknown action ${act.actionId}`,
        );
        for (const opt of def.options || []) {
          if (opt.type === "dropdown") {
            const val = act.options[opt.id];
            const validIds = opt.choices.map((c) => c.id);
            assert.ok(
              validIds.includes(val),
              `Preset ${presetId} action ${act.actionId} option ${opt.id} has invalid value ${val}`,
            );
          }
        }
      }
    }
    for (const fb of preset.feedbacks || []) {
      const def = feedbacks[fb.feedbackId];
      assert.ok(
        def,
        `Preset ${presetId} uses unknown feedback ${fb.feedbackId}`,
      );
      for (const opt of def.options || []) {
        if (opt.type === "dropdown") {
          const val = fb.options[opt.id];
          const validIds = opt.choices.map((c) => c.id);
          assert.ok(
            validIds.includes(val),
            `Preset ${presetId} feedback ${fb.feedbackId} option ${opt.id} has invalid value ${val}`,
          );
        }
      }
    }
  }
});

test("WebSocket round-trip handles v2 commands, legacy v1 fallback, disconnect reset, and configUpdated restart", async () => {
  const harness = createTestInstance();
  const { instance } = harness;
  const port = 18082 + Math.floor(Math.random() * 1000);

  await instance.init({ port });
  await once(instance.wsServer, "listening");

  const v2Messages = [];
  const v1Messages = [];

  const v2Client = new WebSocket(`ws://127.0.0.1:${port}/`);
  v2Client.on("message", (data) => v2Messages.push(data.toString()));
  await once(v2Client, "open");

  v2Client.send(
    JSON.stringify({
      v: 2,
      type: "hello",
      client: "zipkeys",
      version: "4.0.0",
    }),
  );
  // Wait for request_state from server
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.ok(
    v2Messages.some((m) => {
      const parsed = JSON.parse(m);
      return parsed.v === 2 && parsed.action === "request_state";
    }),
  );

  // Legacy client (no hello)
  const v1Client = new WebSocket(`ws://127.0.0.1:${port}/`);
  v1Client.on("message", (data) => v1Messages.push(data.toString()));
  await once(v1Client, "open");

  // Push v2 state update
  v2Client.send(
    JSON.stringify({
      v: 2,
      type: "state",
      state: {
        tabOpen: true,
        captionState: "running",
        lastWord: "hello",
        translationEnabled: true,
        targetLanguage: "es",
      },
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(harness.getVariableValues().caption_state, "running");
  assert.equal(harness.getVariableValues().last_word, "hello");
  assert.equal(harness.getVariableValues().target_language, "es");
  assert.equal(harness.getVariableValues().tab_open, true);

  // Legacy action maps to string for v1 client and JSON for v2 client
  await harness.getActions().send_command.callback({
    options: { command: "PLAY_PAUSE" },
  });
  // v2-only action goes only to v2 client
  await harness.getActions().clear_screen.callback({ options: {} });
  await new Promise((resolve) => setTimeout(resolve, 60));

  assert.ok(v1Messages.includes("PLAY_PAUSE"));
  assert.equal(
    v1Messages.some((m) => m.includes("clear_screen")),
    false,
  );
  assert.ok(
    v2Messages.some((m) => {
      const p = JSON.parse(m);
      return p.action === "pause" && p.params.mode === "toggle";
    }),
  );
  assert.ok(
    v2Messages.some((m) => {
      const p = JSON.parse(m);
      return p.action === "clear_screen";
    }),
  );

  // Disconnect both clients -> state resets cleanly
  const v2Close = once(v2Client, "close");
  const v1Close = once(v1Client, "close");
  v2Client.close();
  v1Client.close();
  await Promise.all([v2Close, v1Close]);
  await new Promise((resolve) => setTimeout(resolve, 60));

  assert.equal(harness.getVariableValues().connection_state, "disconnected");
  assert.equal(harness.getVariableValues().caption_state, "unknown");
  assert.equal(harness.getVariableValues().last_word, "");
  assert.equal(harness.getVariableValues().translation_enabled, false);

  // Restart on the exact same port via configUpdated without EADDRINUSE
  await instance.configUpdated({ port });
  await once(instance.wsServer, "listening");
  assert.equal(
    harness.getStatuses().some((s) => String(s.msg).includes("already in use")),
    false,
  );

  await instance.destroy();
});

import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import WebSocket from "ws";
import { ZipCaptionsController } from "../src/controller.js";
import { getActionDefinitions } from "../src/actions.js";
import { renderAudioMeterImage } from "../src/audio-meter.js";
import { getFeedbackDefinitions } from "../src/feedbacks.js";
import {
  buildKeystrokeCommand,
  isLocalRemoteAddress,
  resolveShortcutKey,
  sendLocalKeystroke,
} from "../src/os-keystroke.js";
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
  instance.audioPeakLevel = 0;
  instance.audioPeakTimer = null;
  instance.state = createDefaultState();
  instance.feedbackIds = [];
  instance.pipOpenInProgress = false;
  instance.focusWaiters = new Set();
  instance.keystrokeRunner = sendLocalKeystroke;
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
  assert.strictEqual(vals.pip_supported, false);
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

test("os-keystroke resolves allowed shortcuts, builds safe platform commands, and detects loopback addresses", () => {
  assert.equal(resolveShortcutKey("KeyI")?.macKeyCode, 34);
  assert.equal(resolveShortcutKey("i")?.code, "KeyI");
  assert.equal(resolveShortcutKey("I")?.code, "KeyI");
  assert.equal(resolveShortcutKey("Equal")?.winSendKeys, "=");
  assert.equal(resolveShortcutKey("+")?.code, "Equal");
  assert.equal(resolveShortcutKey("BracketLeft")?.winSendKeys, "{[}");
  assert.equal(resolveShortcutKey("[")?.code, "BracketLeft");

  assert.equal(resolveShortcutKey("F12"), null);
  assert.equal(resolveShortcutKey("i; rm -rf /"), null);
  assert.equal(resolveShortcutKey(""), null);
  assert.equal(resolveShortcutKey("Ctrl+I"), null);

  const macCmd = buildKeystrokeCommand("KeyI", "darwin");
  assert.equal(macCmd.file, "osascript");
  assert.deepEqual(macCmd.args, [
    "-e",
    'tell application "System Events" to key code 34',
  ]);

  const winKey = buildKeystrokeCommand("i", "win32");
  assert.equal(winKey.file, "powershell.exe");
  assert.ok(winKey.args[winKey.args.length - 1].includes("SendWait('i')"));

  const winBracket = buildKeystrokeCommand("[", "win32");
  assert.ok(
    winBracket.args[winBracket.args.length - 1].includes("SendWait('{[}')"),
  );

  const winQuote = buildKeystrokeCommand("Quote", "win32");
  assert.ok(winQuote.args[winQuote.args.length - 1].includes("SendWait('''')"));

  const linuxCmd = buildKeystrokeCommand("i", "linux");
  assert.equal(linuxCmd.file, "xdotool");
  assert.deepEqual(linuxCmd.args, ["key", "--clearmodifiers", "i"]);

  assert.throws(() => buildKeystrokeCommand("i; whoami", "linux"));

  assert.equal(isLocalRemoteAddress("127.0.0.1"), true);
  assert.equal(isLocalRemoteAddress("::1"), true);
  assert.equal(isLocalRemoteAddress("::ffff:127.0.0.1"), true);
  assert.equal(isLocalRemoteAddress("192.168.1.50"), false);
  assert.equal(isLocalRemoteAddress("::ffff:10.0.0.5"), false);
});

test("toggleDocumentPip handles close, local open with focus wait, override, and guards", async () => {
  const harness = createTestInstance();
  const { instance } = harness;
  const sentMessages = [];
  const keystrokes = [];

  const mockClient = {
    readyState: WebSocket.OPEN,
    send: (payload) => sentMessages.push(JSON.parse(payload)),
  };

  instance.keystrokeRunner = async (key) => {
    keystrokes.push(key);
  };

  // Remote client: close still works over WebSocket without calling keystrokeRunner
  instance.clients.set(mockClient, {
    protocolVersion: 2,
    clientInfo: { client: "zipkeys", version: "4.0.0" },
    remoteAddress: "192.168.1.99",
  });
  instance.state = {
    ...createDefaultState(),
    tabOpen: true,
    tabRoute: "captions",
    pipSupported: true,
    pipActive: true,
    shortcutsEnabled: true,
    togglePipShortcut: "KeyK",
  };

  await instance.toggleDocumentPip({ mode: "toggle" });
  assert.equal(sentMessages[sentMessages.length - 1]?.action, "pip_close");
  assert.equal(keystrokes.length, 0);

  // Remote client: open is rejected with a warning
  instance.state.pipActive = false;
  await instance.toggleDocumentPip({ mode: "open" });
  assert.equal(keystrokes.length, 0);
  assert.ok(
    harness
      .getLogs()
      .some((l) => l.level === "warn" && l.msg.includes("192.168.1.99")),
  );

  // Switch to local v2 client and test guards
  instance.clients.set(mockClient, {
    protocolVersion: 2,
    clientInfo: { client: "zipkeys", version: "4.0.0" },
    remoteAddress: "::ffff:127.0.0.1",
  });

  // Guard: shortcutsEnabled === false
  instance.state.shortcutsEnabled = false;
  await instance.toggleDocumentPip({ mode: "open" });
  assert.equal(keystrokes.length, 0);
  instance.state.shortcutsEnabled = true;

  // Guard: tabRoute !== 'captions'
  instance.state.tabRoute = "settings";
  await instance.toggleDocumentPip({ mode: "open" });
  assert.equal(keystrokes.length, 0);
  instance.state.tabRoute = "captions";

  // Guard: pipSupported === false
  instance.state.pipSupported = false;
  await instance.toggleDocumentPip({ mode: "open" });
  assert.equal(keystrokes.length, 0);
  instance.state.pipSupported = true;

  // Local open sends tab_focus with blurActiveElement, waits for tabFocused, then runs auto shortcut
  instance.state.tabFocused = false;
  const openPromise = instance.toggleDocumentPip({
    mode: "toggle",
    focusDelayMs: 50,
  });
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.deepEqual(sentMessages[sentMessages.length - 1], {
    v: 2,
    type: "command",
    action: "tab_focus",
    params: { openIfMissing: false, blurActiveElement: true },
  });
  instance.state.tabFocused = true;
  instance.clearFocusWaiters(true);
  await openPromise;
  assert.deepEqual(keystrokes, ["KeyK"]);

  // Explicit shortcut override takes precedence
  await instance.toggleDocumentPip({
    mode: "open",
    shortcutKey: "KeyM",
    focusDelayMs: 50,
  });
  assert.deepEqual(keystrokes, ["KeyK", "KeyM"]);

  // Unknown pipSupported (null) proceeds rather than falsely blocking
  instance.state.pipSupported = null;
  await instance.toggleDocumentPip({
    mode: "open",
    focusDelayMs: 50,
  });
  assert.deepEqual(keystrokes, ["KeyK", "KeyM", "KeyK"]);
  assert.ok(
    harness
      .getLogs()
      .some((l) => l.level === "info" && l.msg.includes("not yet reported")),
  );

  // Broadcast route (/stream) also mounts recognition-render and is allowed
  instance.state.pipSupported = true;
  instance.state.tabRoute = "broadcast";
  await instance.toggleDocumentPip({
    mode: "open",
    focusDelayMs: 50,
  });
  assert.deepEqual(keystrokes, ["KeyK", "KeyM", "KeyK", "KeyK"]);

  await instance.destroy();
});

test("renderAudioMeterImage returns valid RGBA buffers and peak-hold pixels for all 3 styles", () => {
  for (const style of ["bar_bottom", "bar_right", "full_meter"]) {
    const res = renderAudioMeterImage({
      level: 50,
      peakLevel: 90,
      style,
      buttonWidth: 72,
      buttonHeight: 72,
    });
    assert.equal(res.imageBufferEncoding.pixelFormat, "RGBA");
    const pos = res.imageBufferPosition;
    assert.equal(
      res.imageBuffer.length,
      pos.width * pos.height * 4,
      `Buffer size mismatch for ${style}`,
    );
    // Peak hold pixel (255, 255, 255, 255) should exist when peakLevel > level
    let hasWhitePeak = false;
    for (let i = 0; i < res.imageBuffer.length; i += 4) {
      if (
        res.imageBuffer[i] === 255 &&
        res.imageBuffer[i + 1] === 255 &&
        res.imageBuffer[i + 2] === 255 &&
        res.imageBuffer[i + 3] === 255
      ) {
        hasWhitePeak = true;
        break;
      }
    }
    assert.equal(hasWhitePeak, true, `Expected white peak pixel for ${style}`);
  }

  // Exact preset count with the 4 new presets (54 + 4 = 58)
  const presets = getPresetDefinitions("zipcaptions");
  assert.equal(Object.keys(presets).length, 58);
});

test("audio-only updates use fast-path feedbacks and broadcast_start/toggle dispatch properly", async () => {
  const harness = createTestInstance();
  const { instance } = harness;
  const port = 19082 + Math.floor(Math.random() * 1000);

  await instance.init({ port });
  await once(instance.wsServer, "listening");

  const v2Messages = [];
  const client = new WebSocket(`ws://127.0.0.1:${port}/`);
  client.on("message", (data) => v2Messages.push(data.toString()));
  await once(client, "open");

  client.send(
    JSON.stringify({
      v: 2,
      type: "hello",
      client: "zipkeys",
      version: "4.0.0",
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));

  // Initial full state update
  client.send(
    JSON.stringify({
      v: 2,
      type: "state",
      state: {
        captionState: "running",
        broadcastActive: false,
        broadcastViewers: 12,
      },
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(harness.getVariableValues().broadcast_viewers, 12);

  // Clear recorded checks, then send audio-only delta
  const checksBefore = harness.getCheckedFeedbacks().length;
  client.send(
    JSON.stringify({
      v: 2,
      type: "state",
      state: { audioLevel: 92 },
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));

  assert.equal(harness.getVariableValues().audio_level, 92);
  assert.equal(harness.getVariableValues().audio_active, true);
  assert.equal(instance.audioPeakLevel, 92);

  const newChecks = harness.getCheckedFeedbacks().slice(checksBefore);
  assert.deepEqual(newChecks, [
    ["audio_meter", "audio_level_threshold", "audio_silence"],
  ]);

  const feedbacks = harness.getFeedbacks();
  assert.equal(
    feedbacks.audio_level_threshold.callback({
      options: { comparison: "gte", threshold: 85 },
    }),
    true,
  );
  assert.equal(
    feedbacks.audio_silence.callback({ options: { threshold: 5 } }),
    false,
  );

  // Drop audioLevel to 2% while running -> silence warning true
  instance.state.audioLevel = 2;
  assert.equal(
    feedbacks.audio_silence.callback({ options: { threshold: 5 } }),
    true,
  );

  // broadcast_start dispatches start options
  const actions = harness.getActions();
  await actions.broadcast_start.callback({
    options: {
      roomMode: "specific",
      roomId: "studio-a",
      requireJoinCode: "require",
      autoAcceptModal: true,
    },
  });
  // broadcast_toggle while idle -> broadcast_start
  await actions.broadcast_toggle.callback({
    options: {
      roomMode: "anonymous",
      roomId: "",
      requireJoinCode: "none",
      autoAcceptModal: false,
      confirmEnd: true,
    },
  });
  // broadcast_toggle while broadcasting -> broadcast_end
  instance.state.broadcastActive = true;
  await actions.broadcast_toggle.callback({
    options: { confirmEnd: false },
  });
  await new Promise((resolve) => setTimeout(resolve, 50));

  const parsedCmds = v2Messages
    .filter((m) => m.startsWith("{"))
    .map((m) => JSON.parse(m));
  assert.ok(
    parsedCmds.some(
      (c) =>
        c.action === "broadcast_start" &&
        c.params.roomMode === "specific" &&
        c.params.roomId === "studio-a" &&
        c.params.requireJoinCode === "require",
    ),
  );
  assert.ok(
    parsedCmds.some(
      (c) =>
        c.action === "broadcast_start" &&
        c.params.roomMode === "anonymous" &&
        c.params.requireJoinCode === "none",
    ),
  );
  assert.ok(
    parsedCmds.some(
      (c) => c.action === "broadcast_end" && c.params.confirm === false,
    ),
  );

  const closePromise = once(client, "close");
  client.close();
  await closePromise;
  await instance.destroy();
});

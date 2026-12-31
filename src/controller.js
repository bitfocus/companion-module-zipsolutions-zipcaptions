import { InstanceBase, InstanceStatus } from "@companion-module/base";
import WebSocket, { WebSocketServer } from "ws";
import { getActionDefinitions } from "./actions.js";
import {
  AUDIO_PEAK_HOLD_MS,
  CAPTION_ACTIVITY_MS,
  DEFAULT_PORT,
  LEGACY_COMMAND_MAP,
  PING_INTERVAL_MS,
  PROTOCOL_VERSION,
} from "./constants.js";
import { getFeedbackDefinitions } from "./feedbacks.js";
import { isLocalRemoteAddress, sendLocalKeystroke } from "./os-keystroke.js";
import { getPresetDefinitions } from "./presets.js";
import {
  applyIncomingMessage,
  createDefaultState,
  stateToVariableValues,
} from "./state.js";
import { getVariableDefinitions } from "./variables.js";

export class ZipCaptionsController extends InstanceBase {
  constructor(internal) {
    super(internal);

    this.wsServer = null;
    this.clients = new Map(); // ws -> { protocolVersion: 1 | 2, clientInfo: object | null, remoteAddress: string }
    this.pingInterval = null;
    this.activityTimeout = null;
    this.captionActivity = false;
    this.audioPeakLevel = 0;
    this.audioPeakTimer = null;
    this.state = createDefaultState();
    this.feedbackIds = [];
    this.pipOpenInProgress = false;
    this.focusWaiters = new Set();
    this.keystrokeRunner = sendLocalKeystroke;
  }

  async init(config) {
    this.config = config ?? {};
    this.updateStatus(InstanceStatus.Connecting);
    this.initActions();
    this.initFeedbacks();
    this.initVariables();
    this.initPresets();
    this.initWebSocketServer();
  }

  async destroy() {
    this.log("debug", "Destroying module...");
    this.clearActivityTimer();
    this.clearAudioPeakTimer();
    this.clearFocusWaiters(false);
    await this.closeWebSocketServer();
  }

  getConfigFields() {
    return [
      {
        type: "static-text",
        id: "info",
        width: 12,
        label: "Information",
        value:
          "This module controls Zip Captions via the Zip Captions Companion Chrome Extension (v4.0+ recommended; v3.0 remains supported for Listen and Play/Pause). Configure the matching Host and Port in the extension popup.",
      },
      {
        type: "number",
        id: "port",
        label: "WebSocket Server Port",
        width: 4,
        min: 1024,
        max: 65535,
        default: DEFAULT_PORT,
      },
    ];
  }

  async configUpdated(config) {
    this.config = config ?? {};
    this.updateStatus(InstanceStatus.Connecting, "Restarting server...");
    this.initPresets();
    await this.closeWebSocketServer();
    this.resetDisconnectedState();
    this.initWebSocketServer();
  }

  clearActivityTimer() {
    if (this.activityTimeout) {
      clearTimeout(this.activityTimeout);
      this.activityTimeout = null;
    }
  }

  clearAudioPeakTimer() {
    if (this.audioPeakTimer) {
      clearTimeout(this.audioPeakTimer);
      this.audioPeakTimer = null;
    }
  }

  updateAudioPeak(level) {
    const safeLevel = Math.max(
      0,
      Math.min(100, Math.round(Number(level) || 0)),
    );
    const active =
      this.state.captionState === "running" || this.state.broadcastActive;

    if (!active && safeLevel === 0) {
      this.clearAudioPeakTimer();
      this.audioPeakLevel = 0;
      return;
    }

    if (safeLevel >= this.audioPeakLevel) {
      this.audioPeakLevel = safeLevel;
      this.clearAudioPeakTimer();
      if (safeLevel > 0) {
        this.audioPeakTimer = setTimeout(() => {
          this.audioPeakTimer = null;
          const current = this.state.audioLevel || 0;
          if (this.audioPeakLevel !== current) {
            this.audioPeakLevel = current;
            this.checkFeedbacks("audio_meter");
          }
        }, AUDIO_PEAK_HOLD_MS);
      }
    }
  }

  stopPingInterval() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  startPingInterval() {
    if (this.pingInterval) return;
    this.pingInterval = setInterval(() => {
      for (const client of this.clients.keys()) {
        if (client.readyState === WebSocket.OPEN) {
          client.send("PING");
        }
      }
    }, PING_INTERVAL_MS);
  }

  async closeWebSocketServer() {
    this.stopPingInterval();
    for (const client of this.clients.keys()) {
      try {
        client.terminate();
      } catch (err) {
        this.log("debug", `Error terminating client socket: ${err.message}`);
      }
    }
    this.clients.clear();

    const server = this.wsServer;
    this.wsServer = null;
    if (!server) return;

    await new Promise((resolve) => {
      server.close(() => resolve());
    });
  }

  clearFocusWaiters(resolvedValue = false) {
    for (const waiter of this.focusWaiters) {
      clearTimeout(waiter.timer);
      waiter.resolve(resolvedValue);
    }
    this.focusWaiters.clear();
  }

  waitForTabFocused(timeoutMs = 1000) {
    if (this.state.tabFocused) {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const waiter = {
        resolve,
        timer: null,
      };
      waiter.timer = setTimeout(() => {
        this.focusWaiters.delete(waiter);
        resolve(false);
      }, timeoutMs);
      this.focusWaiters.add(waiter);
    });
  }

  resetDisconnectedState() {
    this.clearActivityTimer();
    this.clearAudioPeakTimer();
    this.clearFocusWaiters(false);
    this.captionActivity = false;
    this.audioPeakLevel = 0;
    this.state = createDefaultState();
    this.syncVariables();
    this.refreshAllFeedbacks();
  }

  syncVariables() {
    this.setVariableValues(
      stateToVariableValues(this.state, this.clients.size > 0),
    );
  }

  refreshAllFeedbacks() {
    if (this.feedbackIds.length > 0) {
      this.checkFeedbacks(...this.feedbackIds);
    }
  }

  pulseCaptionActivity() {
    const wasActive = this.captionActivity;
    this.captionActivity = true;
    this.clearActivityTimer();
    this.activityTimeout = setTimeout(() => {
      this.captionActivity = false;
      this.activityTimeout = null;
      this.checkFeedbacks("caption_activity");
    }, CAPTION_ACTIVITY_MS);
    if (!wasActive) {
      this.checkFeedbacks("caption_activity");
    }
  }

  initWebSocketServer() {
    const port = Number(this.config?.port ?? DEFAULT_PORT);
    if (!Number.isInteger(port) || port < 1024 || port > 65535) {
      this.updateStatus(
        InstanceStatus.BadConfig,
        "Port must be between 1024 and 65535!",
      );
      return;
    }

    const server = new WebSocketServer({ port });
    this.wsServer = server;

    server.on("listening", () => {
      if (this.wsServer !== server) return;
      this.log("info", `WebSocket server listening on port ${port}`);
      this.updateStatus(InstanceStatus.Ok, "Listening (Waiting for Extension)");
    });

    server.on("connection", (ws, req) => {
      if (this.wsServer !== server) {
        ws.terminate();
        return;
      }

      const remoteAddress = req?.socket?.remoteAddress || "";
      this.log("info", "Chrome Extension connected.");
      this.clients.set(ws, {
        protocolVersion: 1,
        clientInfo: null,
        remoteAddress,
      });
      this.updateStatus(InstanceStatus.Ok, "Connected to Extension");
      this.startPingInterval();
      this.setVariableValues({ connection_state: "connected" });
      this.checkFeedbacks("extension_connected");

      ws.on("message", (message) => {
        const result = applyIncomingMessage(this.state, message);

        if (result.kind === "pong") {
          this.log("debug", "Received PONG from client.");
          return;
        }

        if (result.kind === "hello") {
          const prev = this.clients.get(ws) || {};
          this.clients.set(ws, {
            protocolVersion: result.protocolVersion,
            clientInfo: result.clientInfo,
            remoteAddress: prev.remoteAddress || "",
          });
          this.log(
            "info",
            `Client handshake: ${result.clientInfo.client} v${result.clientInfo.version} (protocol v${result.protocolVersion})`,
          );
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                v: PROTOCOL_VERSION,
                type: "command",
                action: "request_state",
                params: {},
              }),
            );
          }
          return;
        }

        if (result.kind === "invalid") {
          this.log("warn", `Invalid message received: ${result.error}`);
          return;
        }

        if (result.kind === "state") {
          this.state = result.nextState;
          if (
            result.changedKeys.length === 1 &&
            result.changedKeys[0] === "audioLevel"
          ) {
            this.updateAudioPeak(this.state.audioLevel);
            this.setVariableValues({
              audio_level: this.state.audioLevel,
              audio_active: this.state.audioLevel > 0,
            });
            this.checkFeedbacks(
              "audio_meter",
              "audio_level_threshold",
              "audio_silence",
            );
          } else if (result.changedKeys.length > 0) {
            if (
              result.changedKeys.includes("audioLevel") ||
              result.changedKeys.includes("captionState") ||
              result.changedKeys.includes("broadcastActive")
            ) {
              this.updateAudioPeak(this.state.audioLevel);
            }
            this.syncVariables();
            this.refreshAllFeedbacks();
          }
          if (this.state.tabFocused === true) {
            this.clearFocusWaiters(true);
          }
          if (result.hadCaptionActivity) {
            this.pulseCaptionActivity();
          }
        }
      });

      ws.on("close", () => {
        if (!this.clients.has(ws)) return;
        this.log("info", "Chrome Extension disconnected.");
        this.clients.delete(ws);
        if (this.clients.size === 0) {
          this.stopPingInterval();
          this.resetDisconnectedState();
          if (this.wsServer === server) {
            this.updateStatus(
              InstanceStatus.Ok,
              "Listening (Waiting for Extension)",
            );
          }
        }
      });

      ws.on("error", (error) => {
        this.log("error", `WebSocket client error: ${error.message}`);
      });
    });

    server.on("error", (error) => {
      if (this.wsServer !== server) return;
      if (error.code === "EADDRINUSE") {
        this.updateStatus(
          InstanceStatus.ConnectionFailure,
          `Port ${port} is already in use!`,
        );
      } else {
        this.updateStatus(
          InstanceStatus.Error,
          `Server Error: ${error.code || error.message}`,
        );
      }
    });
  }

  hasLocalV2Client() {
    let hasAny = false;
    let hasV2 = false;
    let hasLocalV2 = false;
    const remoteAddresses = [];

    for (const [client, meta] of this.clients.entries()) {
      if (client.readyState !== WebSocket.OPEN) continue;
      hasAny = true;
      if (meta.remoteAddress) {
        remoteAddresses.push(meta.remoteAddress);
      }
      if (meta.protocolVersion >= PROTOCOL_VERSION) {
        hasV2 = true;
        if (isLocalRemoteAddress(meta.remoteAddress)) {
          hasLocalV2 = true;
        }
      }
    }

    return { hasAny, hasV2, hasLocalV2, remoteAddresses };
  }

  async toggleDocumentPip({
    mode = "toggle",
    shortcutKey = "",
    focusDelayMs = 150,
  } = {}) {
    if (this.clients.size === 0) {
      this.log("warn", "Cannot toggle Document PiP: No extension connected.");
      return;
    }

    const shouldClose =
      mode === "close" || (mode === "toggle" && this.state.pipActive);
    const shouldOpen =
      mode === "open" || (mode === "toggle" && !this.state.pipActive);

    if (shouldClose) {
      if (mode === "close" && !this.state.pipActive) {
        this.log(
          "debug",
          "Document PiP appears closed; sending idempotent pip_close.",
        );
      }
      this.sendCommand("pip_close", {});
      return;
    }

    if (shouldOpen) {
      if (mode === "open" && this.state.pipActive) {
        this.log("debug", "Document PiP is already open.");
        return;
      }
      if (this.pipOpenInProgress) {
        this.log(
          "debug",
          "Document PiP open already in progress; ignoring duplicate trigger.",
        );
        return;
      }

      const { hasV2, hasLocalV2, remoteAddresses } = this.hasLocalV2Client();
      if (!hasV2) {
        this.log(
          "warn",
          "Cannot open Document PiP: Requires Zip Captions Companion Extension v4.0+.",
        );
        return;
      }
      if (!hasLocalV2) {
        this.log(
          "warn",
          `Cannot open Document PiP remotely (connected from ${remoteAddresses.join(", ") || "unknown"}). Local OS keystroke opening only works when Companion and Chrome run on the same machine; use Bitfocus Listener or VICREO Listener for remote hosts.`,
        );
        return;
      }

      if (!this.state.tabOpen) {
        this.log(
          "warn",
          "Cannot open Document PiP: No Zip Captions tab is open.",
        );
        return;
      }
      if (
        this.state.tabRoute &&
        this.state.tabRoute !== "captions" &&
        this.state.tabRoute !== "broadcast"
      ) {
        this.log(
          "warn",
          `Cannot open Document PiP: Zip Captions tab must be on the captions (/) or broadcast (/stream) screen rather than "${this.state.tabRoute}".`,
        );
        return;
      }
      if (this.state.pipSupported === false) {
        this.log(
          "warn",
          "Cannot open Document PiP: Connected browser does not support Document Picture-in-Picture.",
        );
        return;
      }
      if (this.state.pipSupported === null) {
        this.log(
          "info",
          "Document PiP support not yet reported by content script (refresh the Zip Captions tab if you recently reloaded the extension); attempting local PiP hotkey anyway.",
        );
      }
      if (this.state.shortcutsEnabled === false) {
        this.log(
          "warn",
          "Cannot open Document PiP via hotkey: Keyboard shortcuts are disabled in Zip Captions Settings.",
        );
        return;
      }

      const effectiveShortcut =
        (typeof shortcutKey === "string" && shortcutKey.trim()) ||
        this.state.togglePipShortcut ||
        "KeyI";
      const parsedDelay = Number(focusDelayMs);
      const settleMs = Math.max(
        50,
        Math.min(2000, Number.isFinite(parsedDelay) ? parsedDelay : 150),
      );

      this.pipOpenInProgress = true;
      try {
        const focusPromise = this.state.tabFocused
          ? Promise.resolve(true)
          : this.waitForTabFocused(1000);
        this.sendCommand("tab_focus", {
          openIfMissing: false,
          blurActiveElement: true,
        });
        await focusPromise;
        await new Promise((resolve) => setTimeout(resolve, settleMs));
        await this.keystrokeRunner(effectiveShortcut);
      } catch (err) {
        this.log(
          "warn",
          `Failed to trigger Document PiP hotkey (${effectiveShortcut}): ${err.message}`,
        );
      } finally {
        this.pipOpenInProgress = false;
      }
    }
  }

  sendCommand(action, params = {}) {
    if (this.clients.size === 0) {
      this.log("warn", `Command "${action}" not sent: No extension connected.`);
      return;
    }

    const legacyCommand = LEGACY_COMMAND_MAP[action]?.[params?.mode];
    const v2Payload = JSON.stringify({
      v: PROTOCOL_VERSION,
      type: "command",
      action,
      params,
    });

    for (const [client, meta] of this.clients.entries()) {
      if (client.readyState !== WebSocket.OPEN) continue;

      if (meta.protocolVersion >= PROTOCOL_VERSION) {
        this.log("debug", `Sending v2 command: ${v2Payload}`);
        client.send(v2Payload);
      } else if (legacyCommand) {
        this.log("debug", `Sending legacy v1 command: "${legacyCommand}"`);
        client.send(legacyCommand);
      } else {
        this.log(
          "warn",
          `Command "${action}" skipped for legacy client: Requires Zip Captions Companion Extension v4.0+.`,
        );
      }
    }
  }

  initActions() {
    this.setActionDefinitions(getActionDefinitions(this));
  }

  initFeedbacks() {
    const feedbacks = getFeedbackDefinitions(this);
    this.feedbackIds = Object.keys(feedbacks);
    this.setFeedbackDefinitions(feedbacks);
  }

  initVariables() {
    this.setVariableDefinitions(getVariableDefinitions());
    this.syncVariables();
  }

  initPresets() {
    this.setPresetDefinitions(getPresetDefinitions(this.label));
  }
}

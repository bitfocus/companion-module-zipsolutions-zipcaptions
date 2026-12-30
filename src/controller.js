import { InstanceBase, InstanceStatus } from "@companion-module/base";
import WebSocket, { WebSocketServer } from "ws";
import { getActionDefinitions } from "./actions.js";
import {
  CAPTION_ACTIVITY_MS,
  DEFAULT_PORT,
  LEGACY_COMMAND_MAP,
  PING_INTERVAL_MS,
  PROTOCOL_VERSION,
} from "./constants.js";
import { getFeedbackDefinitions } from "./feedbacks.js";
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
    this.clients = new Map(); // ws -> { protocolVersion: 1 | 2, clientInfo: object | null }
    this.pingInterval = null;
    this.activityTimeout = null;
    this.captionActivity = false;
    this.state = createDefaultState();
    this.feedbackIds = [];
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

  resetDisconnectedState() {
    this.clearActivityTimer();
    this.captionActivity = false;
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

    server.on("connection", (ws) => {
      if (this.wsServer !== server) {
        ws.terminate();
        return;
      }

      this.log("info", "Chrome Extension connected.");
      this.clients.set(ws, { protocolVersion: 1, clientInfo: null });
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
          this.clients.set(ws, {
            protocolVersion: result.protocolVersion,
            clientInfo: result.clientInfo,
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
          if (result.changedKeys.length > 0) {
            this.syncVariables();
            this.refreshAllFeedbacks();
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

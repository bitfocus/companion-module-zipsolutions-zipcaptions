import {
  BROADCAST_JOIN_CODE_MODES,
  BROADCAST_ROOM_MODES,
  CHOICES_COMMANDS,
  NAVIGATE_ROUTES,
  PIP_CONTENT_ACTION_CHOICES,
  SPLIT_ORIENTATIONS,
  TEXT_FLOWS,
  TRANSLATION_LANGUAGES,
  TRANSLATION_MODE_ACTION_CHOICES,
  WINDOW_STATES,
} from "./constants.js";

export function getActionDefinitions(instance) {
  return {
    send_command: {
      name: "Send Command to Zip Captions (Legacy)",
      description:
        "Backward-compatible action for Toggle Listen and Toggle Play/Pause.",
      options: [
        {
          type: "dropdown",
          id: "command",
          label: "Command",
          default: "TOGGLE_LISTEN",
          choices: CHOICES_COMMANDS,
        },
      ],
      callback: async (event) => {
        if (event.options.command === "PLAY_PAUSE") {
          instance.sendCommand("pause", { mode: "toggle" });
        } else {
          instance.sendCommand("listen", { mode: "toggle" });
        }
      },
    },

    listen_control: {
      name: "Listen: Start / Stop / Toggle",
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Action",
          default: "toggle",
          choices: [
            { id: "toggle", label: "Toggle" },
            { id: "start", label: "Start Listening" },
            { id: "stop", label: "Stop Listening" },
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("listen", { mode: event.options.mode });
      },
    },

    pause_control: {
      name: "Recognition: Pause / Resume / Toggle",
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Action",
          default: "toggle",
          choices: [
            { id: "toggle", label: "Toggle" },
            { id: "pause", label: "Pause" },
            { id: "resume", label: "Resume" },
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("pause", { mode: event.options.mode });
      },
    },

    clear_screen: {
      name: "Clear Caption Screen",
      description:
        "Clears current caption history and live line across local view, broadcast peers, and OBS.",
      options: [],
      callback: async () => {
        instance.sendCommand("clear_screen", {});
      },
    },

    translation_enable: {
      name: "Translation: Enable / Disable / Toggle",
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Action",
          default: "toggle",
          choices: [
            { id: "toggle", label: "Toggle" },
            { id: "on", label: "Enable" },
            { id: "off", label: "Disable" },
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("translation_enable", {
          mode: event.options.mode,
        });
      },
    },

    translation_mode: {
      name: "Translation: Set Display Mode",
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Display Mode",
          default: "split",
          choices: TRANSLATION_MODE_ACTION_CHOICES,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("translation_mode", { mode: event.options.mode });
      },
    },

    translation_target_language: {
      name: "Translation: Set Target Language",
      description:
        "Switches the target translation language. First-time language pair downloads must still be triggered once inside Chrome.",
      options: [
        {
          type: "dropdown",
          id: "language",
          label: "Target Language",
          default: "es",
          choices: TRANSLATION_LANGUAGES,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("translation_target_language", {
          language: event.options.language,
        });
      },
    },

    translation_orientation: {
      name: "Translation: Split Orientation",
      options: [
        {
          type: "dropdown",
          id: "orientation",
          label: "Orientation",
          default: "toggle",
          choices: [
            { id: "toggle", label: "Toggle Stacked / Side-by-Side" },
            ...SPLIT_ORIENTATIONS,
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("translation_orientation", {
          orientation: event.options.orientation,
        });
      },
    },

    translation_swap_panes: {
      name: "Translation: Swap Caption Panes",
      description:
        "Exchanges original and translated pane positions without changing spoken/target languages.",
      options: [],
      callback: async () => {
        instance.sendCommand("translation_swap_panes", {});
      },
    },

    pip_toggle: {
      name: "Document PiP: Open / Close / Toggle",
      description:
        "Opens, closes, or toggles Chrome's always-on-top Document PiP overlay. Closing works anywhere over WebSocket; opening focuses Zip Captions and sends the PiP shortcut locally (requires Companion and Chrome on the same machine, plus Device Control and Data Access / System & App Protection Override / Accessibility on macOS).",
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Action",
          default: "toggle",
          choices: [
            { id: "toggle", label: "Toggle (Open / Close)" },
            { id: "open", label: "Open Document PiP (Local OS Hotkey)" },
            { id: "close", label: "Close Document PiP" },
          ],
        },
        {
          type: "textinput",
          id: "shortcutKey",
          label: "Shortcut Key Override (blank = auto from Zip Captions)",
          default: "",
          isVisible: (options) => options.mode !== "close",
        },
        {
          type: "number",
          id: "focusDelayMs",
          label: "Focus Settle Delay (ms)",
          default: 150,
          min: 50,
          max: 2000,
          isVisible: (options) => options.mode !== "close",
        },
      ],
      callback: async (event) => {
        await instance.toggleDocumentPip({
          mode: event.options.mode,
          shortcutKey: event.options.shortcutKey,
          focusDelayMs: event.options.focusDelayMs,
        });
      },
    },

    pip_content: {
      name: "Document PiP: Set Feed Content",
      options: [
        {
          type: "dropdown",
          id: "content",
          label: "PiP Content",
          default: "cycle",
          choices: PIP_CONTENT_ACTION_CHOICES,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("pip_content", { content: event.options.content });
      },
    },

    pip_close: {
      name: "Document PiP: Close (Return to Window)",
      description:
        "Closes the floating Document PiP window. Opening PiP requires a direct browser gesture or OS hotkey (default: I after Focus Tab).",
      options: [],
      callback: async () => {
        instance.sendCommand("pip_close", {});
      },
    },

    fullscreen_exit: {
      name: "DOM Fullscreen: Exit",
      description:
        "Exits browser element fullscreen. Use Window: State for programmatic fullscreen without a gesture.",
      options: [],
      callback: async () => {
        instance.sendCommand("fullscreen_exit", {});
      },
    },

    text_size: {
      name: "Display: Adjust Text Size",
      options: [
        {
          type: "dropdown",
          id: "direction",
          label: "Direction",
          default: "increase",
          choices: [
            { id: "increase", label: "Increase" },
            { id: "decrease", label: "Decrease" },
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("text_size", {
          direction: event.options.direction,
        });
      },
    },

    line_height: {
      name: "Display: Adjust Line Height",
      options: [
        {
          type: "dropdown",
          id: "direction",
          label: "Direction",
          default: "increase",
          choices: [
            { id: "increase", label: "Increase" },
            { id: "decrease", label: "Decrease" },
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("line_height", {
          direction: event.options.direction,
        });
      },
    },

    render_history: {
      name: "Display: Adjust History Lines",
      options: [
        {
          type: "dropdown",
          id: "direction",
          label: "Direction",
          default: "increase",
          choices: [
            { id: "increase", label: "Increase" },
            { id: "decrease", label: "Decrease" },
          ],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("render_history", {
          direction: event.options.direction,
        });
      },
    },

    text_flow: {
      name: "Display: Text Flow Direction",
      options: [
        {
          type: "dropdown",
          id: "flow",
          label: "Flow Direction",
          default: "toggle",
          choices: [{ id: "toggle", label: "Toggle" }, ...TEXT_FLOWS],
        },
      ],
      callback: async (event) => {
        instance.sendCommand("text_flow", { flow: event.options.flow });
      },
    },

    broadcast_start: {
      name: "Broadcast: Start Broadcast",
      description:
        "Navigates to /stream (opening Zip Captions if needed), selects the configured room and join-code mode, and starts broadcasting.",
      options: [
        {
          type: "dropdown",
          id: "roomMode",
          label: "Room Selection",
          default: "default",
          choices: BROADCAST_ROOM_MODES,
        },
        {
          type: "textinput",
          id: "roomId",
          label: "Room ID (when Specific Room ID is selected)",
          default: "",
          isVisible: (options) => options.roomMode === "specific",
        },
        {
          type: "dropdown",
          id: "requireJoinCode",
          label: "Join Code Requirement",
          default: "default",
          choices: BROADCAST_JOIN_CODE_MODES,
        },
        {
          type: "checkbox",
          id: "autoAcceptModal",
          label: "Auto-accept first-time peer connection notice",
          default: true,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("broadcast_start", {
          roomMode: event.options.roomMode || "default",
          roomId: String(event.options.roomId || "").trim(),
          requireJoinCode: event.options.requireJoinCode || "default",
          autoAcceptModal: event.options.autoAcceptModal !== false,
        });
      },
    },

    broadcast_toggle: {
      name: "Broadcast: Start / End Toggle",
      description:
        "Starts a Zip Captions broadcast when idle, or ends the active broadcast when live.",
      options: [
        {
          type: "dropdown",
          id: "roomMode",
          label: "Room Selection (when starting)",
          default: "default",
          choices: BROADCAST_ROOM_MODES,
        },
        {
          type: "textinput",
          id: "roomId",
          label: "Room ID (when Specific Room ID is selected)",
          default: "",
          isVisible: (options) => options.roomMode === "specific",
        },
        {
          type: "dropdown",
          id: "requireJoinCode",
          label: "Join Code Requirement (when starting)",
          default: "default",
          choices: BROADCAST_JOIN_CODE_MODES,
        },
        {
          type: "checkbox",
          id: "autoAcceptModal",
          label: "Auto-accept first-time peer connection notice",
          default: true,
        },
        {
          type: "checkbox",
          id: "confirmEnd",
          label: "Auto-confirm end broadcast modal",
          default: true,
        },
      ],
      callback: async (event) => {
        if (instance.state.broadcastActive) {
          instance.sendCommand("broadcast_end", {
            confirm: event.options.confirmEnd !== false,
          });
        } else {
          instance.sendCommand("broadcast_start", {
            roomMode: event.options.roomMode || "default",
            roomId: String(event.options.roomId || "").trim(),
            requireJoinCode: event.options.requireJoinCode || "default",
            autoAcceptModal: event.options.autoAcceptModal !== false,
          });
        }
      },
    },

    broadcast_end: {
      name: "Broadcast: End Broadcast",
      options: [
        {
          type: "checkbox",
          id: "confirm",
          label: "Auto-confirm end broadcast modal",
          default: true,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("broadcast_end", {
          confirm: Boolean(event.options.confirm),
        });
      },
    },

    tab_focus: {
      name: "Browser: Focus Zip Captions Tab",
      options: [
        {
          type: "checkbox",
          id: "openIfMissing",
          label: "Open Zip Captions if no tab is open",
          default: true,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("tab_focus", {
          openIfMissing: Boolean(event.options.openIfMissing),
        });
      },
    },

    tab_navigate: {
      name: "Browser: Navigate Tab to Route",
      options: [
        {
          type: "dropdown",
          id: "route",
          label: "Route",
          default: "/",
          choices: NAVIGATE_ROUTES,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("tab_navigate", { route: event.options.route });
      },
    },

    tab_reload: {
      name: "Browser: Reload Zip Captions Tab",
      options: [],
      callback: async () => {
        instance.sendCommand("tab_reload", {});
      },
    },

    window_state: {
      name: "Window: Set Window State",
      description:
        "Programmatically sets or toggles Chrome window fullscreen/normal/maximized/minimized state without requiring a browser gesture.",
      options: [
        {
          type: "dropdown",
          id: "state",
          label: "Window State",
          default: "toggle_fullscreen",
          choices: WINDOW_STATES,
        },
      ],
      callback: async (event) => {
        instance.sendCommand("window_state", { state: event.options.state });
      },
    },

    window_popout: {
      name: "Window: Popout / Dock Chromeless Window",
      description:
        "Pops Zip Captions into a compact chromeless floating window (default 640×320) or docks it back into the browser window.",
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Mode",
          default: "toggle",
          choices: [
            { id: "toggle", label: "Toggle Popout / Dock" },
            { id: "popout", label: "Popout (Chromeless Window)" },
            { id: "dock", label: "Dock Back to Browser Window" },
          ],
        },
        {
          type: "checkbox",
          id: "useBounds",
          label: "Customize window position & size (default: 640×320)",
          default: false,
        },
        {
          type: "number",
          id: "width",
          label: "Width (px)",
          default: 640,
          min: 200,
          max: 7680,
          isVisible: (options) => Boolean(options.useBounds),
        },
        {
          type: "number",
          id: "height",
          label: "Height (px)",
          default: 320,
          min: 100,
          max: 4320,
          isVisible: (options) => Boolean(options.useBounds),
        },
        {
          type: "number",
          id: "left",
          label: "Left X (px)",
          default: 0,
          min: -10000,
          max: 20000,
          isVisible: (options) => Boolean(options.useBounds),
        },
        {
          type: "number",
          id: "top",
          label: "Top Y (px)",
          default: 0,
          min: -10000,
          max: 20000,
          isVisible: (options) => Boolean(options.useBounds),
        },
      ],
      callback: async (event) => {
        const params = { mode: event.options.mode };
        if (event.options.useBounds) {
          params.width = Number(event.options.width);
          params.height = Number(event.options.height);
          params.left = Number(event.options.left);
          params.top = Number(event.options.top);
        }
        instance.sendCommand("window_popout", params);
      },
    },
  };
}

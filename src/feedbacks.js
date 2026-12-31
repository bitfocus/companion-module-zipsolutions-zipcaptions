import { renderAudioMeterImage } from "./audio-meter.js";
import {
  AUDIO_METER_STYLES,
  CAPTION_STATES,
  COLORS,
  MODEL_STATUSES,
  OBS_FEEDS,
  OBS_STATUSES,
  PANE_ORDERS,
  PIP_CONTENT_MODES,
  SPLIT_ORIENTATIONS,
  TAB_ROUTES,
  TEXT_FLOWS,
  TRANSLATION_LANGUAGES,
  TRANSLATION_MODES,
} from "./constants.js";

export function getFeedbackDefinitions(instance) {
  return {
    caption_state: {
      type: "boolean",
      name: "Captioning State",
      description:
        "Change button style based on recognition state (running, paused, stopped, error, unknown).",
      defaultStyle: {
        bgcolor: COLORS.brightGreen,
        color: COLORS.black,
      },
      options: [
        {
          type: "dropdown",
          label: "State",
          id: "state",
          default: "running",
          choices: CAPTION_STATES,
        },
      ],
      callback: (feedback) =>
        instance.state.captionState === feedback.options.state,
    },

    extension_connected: {
      type: "boolean",
      name: "Extension Connected",
      description:
        "True when the Chrome extension is connected (optionally also requiring an open Zip Captions tab).",
      defaultStyle: {
        bgcolor: COLORS.green,
        color: COLORS.white,
      },
      options: [
        {
          type: "checkbox",
          id: "requireTab",
          label: "Require Zip Captions tab open",
          default: false,
        },
      ],
      callback: (feedback) => {
        if (instance.clients.size === 0) return false;
        if (feedback.options.requireTab) return Boolean(instance.state.tabOpen);
        return true;
      },
    },

    tab_route: {
      type: "boolean",
      name: "Active Tab Route",
      description: "True when the bound Zip Captions tab is on a given route.",
      defaultStyle: {
        bgcolor: COLORS.blue,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "route",
          label: "Route",
          default: "captions",
          choices: TAB_ROUTES,
        },
      ],
      callback: (feedback) =>
        instance.state.tabRoute === feedback.options.route,
    },

    caption_activity: {
      type: "boolean",
      name: "Caption Activity Pulse",
      description: "Briefly true whenever new caption text arrives.",
      defaultStyle: {
        bgcolor: COLORS.teal,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.captionActivity),
    },

    translation_enabled: {
      type: "boolean",
      name: "Translation Enabled",
      description: "True when live caption translation is enabled.",
      defaultStyle: {
        bgcolor: COLORS.indigo,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.state.translationEnabled),
    },

    translation_mode: {
      type: "boolean",
      name: "Translation Display Mode",
      description: "True when translation display matches the selected mode.",
      defaultStyle: {
        bgcolor: COLORS.indigo,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "mode",
          label: "Mode",
          default: "split",
          choices: TRANSLATION_MODES,
        },
      ],
      callback: (feedback) =>
        instance.state.translationMode === feedback.options.mode,
    },

    translation_target_language: {
      type: "boolean",
      name: "Translation Target Language",
      description: "True when the selected target language is active.",
      defaultStyle: {
        bgcolor: COLORS.purple,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "language",
          label: "Language",
          default: "es",
          choices: TRANSLATION_LANGUAGES,
        },
      ],
      callback: (feedback) =>
        instance.state.targetLanguage === feedback.options.language,
    },

    translation_orientation: {
      type: "boolean",
      name: "Translation Split Orientation",
      description: "True when split panes match the selected orientation.",
      defaultStyle: {
        bgcolor: COLORS.indigo,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "orientation",
          label: "Orientation",
          default: "vertical",
          choices: SPLIT_ORIENTATIONS,
        },
      ],
      callback: (feedback) =>
        instance.state.splitOrientation === feedback.options.orientation,
    },

    translation_pane_order: {
      type: "boolean",
      name: "Translation Pane Order",
      description: "True when split panes match the selected order.",
      defaultStyle: {
        bgcolor: COLORS.indigo,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "order",
          label: "Pane Order",
          default: "original-first",
          choices: PANE_ORDERS,
        },
      ],
      callback: (feedback) =>
        instance.state.paneOrder === feedback.options.order,
    },

    translation_model_status: {
      type: "boolean",
      name: "Translation Model Status",
      description:
        "Highlight buttons when Chrome's on-device model is ready, needs download, is downloading, or is failing.",
      defaultStyle: {
        bgcolor: COLORS.amber,
        color: COLORS.black,
      },
      options: [
        {
          type: "dropdown",
          id: "status",
          label: "Model Status",
          default: "downloadable",
          choices: MODEL_STATUSES,
        },
      ],
      callback: (feedback) =>
        instance.state.translationModelStatus === feedback.options.status,
    },

    pip_active: {
      type: "boolean",
      name: "Document PiP Active",
      description: "True when the floating Document PiP window is open.",
      defaultStyle: {
        bgcolor: COLORS.teal,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.state.pipActive),
    },

    pip_content: {
      type: "boolean",
      name: "Document PiP Content Mode",
      description: "True when Document PiP is set to the selected feed.",
      defaultStyle: {
        bgcolor: COLORS.teal,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "content",
          label: "Content",
          default: "translated",
          choices: PIP_CONTENT_MODES,
        },
      ],
      callback: (feedback) =>
        instance.state.pipContent === feedback.options.content,
    },

    fullscreen_active: {
      type: "boolean",
      name: "Fullscreen Active",
      description:
        "True when DOM fullscreen or Chrome window fullscreen is active.",
      defaultStyle: {
        bgcolor: COLORS.blue,
        color: COLORS.white,
      },
      options: [],
      callback: () =>
        Boolean(
          instance.state.fullscreenActive ||
            instance.state.windowState === "fullscreen",
        ),
    },

    text_flow: {
      type: "boolean",
      name: "Text Flow Direction",
      description: "True when text flow matches the selected direction.",
      defaultStyle: {
        bgcolor: COLORS.blue,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "flow",
          label: "Direction",
          default: "top-down",
          choices: TEXT_FLOWS,
        },
      ],
      callback: (feedback) => instance.state.textFlow === feedback.options.flow,
    },

    obs_status: {
      type: "boolean",
      name: "OBS Connection Status",
      description:
        "True when OBS status in Zip Captions matches the selected state.",
      defaultStyle: {
        bgcolor: COLORS.green,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "status",
          label: "Status",
          default: "streaming",
          choices: OBS_STATUSES,
        },
      ],
      callback: (feedback) =>
        instance.state.obsStatus === feedback.options.status,
    },

    obs_feed: {
      type: "boolean",
      name: "OBS Caption Feed",
      description: "True when OBS caption feed matches original or translated.",
      defaultStyle: {
        bgcolor: COLORS.blue,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "feed",
          label: "Feed",
          default: "translated",
          choices: OBS_FEEDS,
        },
      ],
      callback: (feedback) => instance.state.obsFeed === feedback.options.feed,
    },

    broadcast_active: {
      type: "boolean",
      name: "Broadcast Active",
      description: "True when a Zip Captions broadcast session is active.",
      defaultStyle: {
        bgcolor: COLORS.red,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.state.broadcastActive),
    },

    transcription_enabled: {
      type: "boolean",
      name: "Transcription Saving Enabled",
      description: "True when transcript saving is enabled in settings.",
      defaultStyle: {
        bgcolor: COLORS.green,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.state.transcriptionEnabled),
    },

    shortcuts_enabled: {
      type: "boolean",
      name: "Keyboard Shortcuts Enabled",
      description:
        "True when in-app keyboard shortcuts are enabled in settings.",
      defaultStyle: {
        bgcolor: COLORS.blue,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.state.shortcutsEnabled),
    },

    window_popout: {
      type: "boolean",
      name: "Window Is Popout",
      description:
        "True when the Zip Captions tab is detached into a chromeless popout window.",
      defaultStyle: {
        bgcolor: COLORS.teal,
        color: COLORS.white,
      },
      options: [],
      callback: () => Boolean(instance.state.isPopout),
    },

    audio_meter: {
      type: "advanced",
      name: "Audio Level VU Meter",
      description:
        "Draws a segmented green/amber/red RGBA audio meter bar directly on the Stream Deck button (with optional peak hold).",
      options: [
        {
          type: "dropdown",
          id: "style",
          label: "Meter Style",
          default: "bar_bottom",
          choices: AUDIO_METER_STYLES,
        },
        {
          type: "checkbox",
          id: "showPeak",
          label: "Show peak hold indicator",
          default: true,
        },
      ],
      callback: (feedback) => {
        const level = instance.state.audioLevel || 0;
        const peak = feedback.options.showPeak
          ? Math.max(level, instance.audioPeakLevel || 0)
          : 0;
        return renderAudioMeterImage({
          level,
          peakLevel: peak,
          style: feedback.options.style || "bar_bottom",
          buttonWidth: feedback.image?.width || 72,
          buttonHeight: feedback.image?.height || 72,
        });
      },
    },

    audio_level_threshold: {
      type: "boolean",
      name: "Audio Level Threshold",
      description:
        "Changes button style when the audio input level meets or exceeds (or falls below) a threshold (0-100%).",
      defaultStyle: {
        bgcolor: COLORS.red,
        color: COLORS.white,
      },
      options: [
        {
          type: "dropdown",
          id: "comparison",
          label: "Condition",
          default: "gte",
          choices: [
            { id: "gte", label: "At or above (>=)" },
            { id: "lte", label: "At or below (<=)" },
          ],
        },
        {
          type: "number",
          id: "threshold",
          label: "Threshold (%)",
          default: 85,
          min: 0,
          max: 100,
        },
      ],
      callback: (feedback) => {
        const level = instance.state.audioLevel || 0;
        const threshold = Number(feedback.options.threshold ?? 85);
        return feedback.options.comparison === "lte"
          ? level <= threshold
          : level >= threshold;
      },
    },

    audio_silence: {
      type: "boolean",
      name: "Audio Silence Warning",
      description:
        "True when captions or broadcast are live, but the audio level is below the silence threshold.",
      defaultStyle: {
        bgcolor: COLORS.amber,
        color: COLORS.black,
      },
      options: [
        {
          type: "number",
          id: "threshold",
          label: "Silence Threshold (%)",
          default: 5,
          min: 1,
          max: 50,
        },
      ],
      callback: (feedback) => {
        const active =
          instance.state.captionState === "running" ||
          Boolean(instance.state.broadcastActive);
        if (!active) return false;
        const level = instance.state.audioLevel || 0;
        const threshold = Number(feedback.options.threshold ?? 5);
        return level < threshold;
      },
    },
  };
}

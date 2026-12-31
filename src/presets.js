import { COLORS, TRANSLATION_LANGUAGES } from "./constants.js";

function buttonPreset({
  category,
  name,
  text,
  size = "14",
  bgcolor = COLORS.darkBg,
  color = COLORS.white,
  actions = [],
  feedbacks = [],
}) {
  return {
    type: "button",
    category,
    name,
    style: {
      text,
      size,
      color,
      bgcolor,
    },
    steps: [
      {
        down: actions,
        up: [],
      },
    ],
    feedbacks,
  };
}

export function getPresetDefinitions(label = "zipcaptions") {
  const safeLabel = label || "zipcaptions";
  const v = (variableId) => `$(${safeLabel}:${variableId})`;

  const presets = {
    // --- Core Controls ---
    listen_toggle: buttonPreset({
      category: "Core Controls",
      name: "Listen / Stop",
      text: `LISTEN\n${v("caption_state")}`,
      size: "14",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "listen_control", options: { mode: "toggle" } }],
      feedbacks: [
        {
          feedbackId: "caption_state",
          options: { state: "running" },
          style: {
            bgcolor: COLORS.green,
            color: COLORS.white,
            text: "LIVE\nSTOP",
          },
        },
        {
          feedbackId: "caption_state",
          options: { state: "paused" },
          style: {
            bgcolor: COLORS.amber,
            color: COLORS.black,
            text: "PAUSED\nSTOP",
          },
        },
        {
          feedbackId: "caption_state",
          options: { state: "error" },
          style: {
            bgcolor: COLORS.red,
            color: COLORS.white,
            text: "MIC\nERROR",
          },
        },
      ],
    }),

    listen_with_meter: buttonPreset({
      category: "Core Controls",
      name: "Listen / Stop (with VU Meter)",
      text: `LISTEN\n${v("caption_state")}`,
      size: "14",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "listen_control", options: { mode: "toggle" } }],
      feedbacks: [
        {
          feedbackId: "caption_state",
          options: { state: "running" },
          style: {
            bgcolor: COLORS.green,
            color: COLORS.white,
            text: "LIVE\nSTOP",
          },
        },
        {
          feedbackId: "caption_state",
          options: { state: "paused" },
          style: {
            bgcolor: COLORS.amber,
            color: COLORS.black,
            text: "PAUSED\nSTOP",
          },
        },
        {
          feedbackId: "caption_state",
          options: { state: "error" },
          style: {
            bgcolor: COLORS.red,
            color: COLORS.white,
            text: "MIC\nERROR",
          },
        },
        {
          feedbackId: "audio_meter",
          options: { style: "bar_right", showPeak: true },
        },
      ],
    }),

    audio_meter: buttonPreset({
      category: "Core Controls",
      name: "Audio Level VU Meter",
      text: `MIC\n${v("audio_level")}%`,
      size: "18",
      bgcolor: COLORS.darkBg,
      feedbacks: [
        {
          feedbackId: "audio_silence",
          options: { threshold: 5 },
          style: { bgcolor: COLORS.amber, color: COLORS.black },
        },
        {
          feedbackId: "audio_level_threshold",
          options: { comparison: "gte", threshold: 85 },
          style: { bgcolor: COLORS.red, color: COLORS.white },
        },
        {
          feedbackId: "audio_meter",
          options: { style: "full_meter", showPeak: true },
        },
      ],
    }),

    pause_toggle: buttonPreset({
      category: "Core Controls",
      name: "Pause / Resume",
      text: "PAUSE\nRESUME",
      size: "14",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "pause_control", options: { mode: "toggle" } }],
      feedbacks: [
        {
          feedbackId: "caption_state",
          options: { state: "paused" },
          style: {
            bgcolor: COLORS.amber,
            color: COLORS.black,
            text: "PAUSED\nRESUME",
          },
        },
        {
          feedbackId: "caption_state",
          options: { state: "running" },
          style: {
            bgcolor: COLORS.green,
            color: COLORS.white,
            text: "RUNNING\nPAUSE",
          },
        },
      ],
    }),

    clear_screen: buttonPreset({
      category: "Core Controls",
      name: "Clear Screen",
      text: "CLEAR\nSCREEN",
      size: "14",
      bgcolor: COLORS.red,
      actions: [{ actionId: "clear_screen", options: {} }],
    }),

    last_word_monitor: buttonPreset({
      category: "Core Controls",
      name: "Last Word Monitor",
      text: v("last_word"),
      size: "auto",
      bgcolor: COLORS.darkBg,
      feedbacks: [
        {
          feedbackId: "caption_activity",
          options: {},
          style: { bgcolor: COLORS.teal, color: COLORS.white },
        },
      ],
    }),

    last_translated_word_monitor: buttonPreset({
      category: "Core Controls",
      name: "Last Translated Word",
      text: `${v("target_language")}\n${v("last_translated_word")}`,
      size: "auto",
      bgcolor: COLORS.darkBg,
      feedbacks: [
        {
          feedbackId: "translation_enabled",
          options: {},
          style: { bgcolor: COLORS.indigo, color: COLORS.white },
        },
      ],
    }),

    extension_status: buttonPreset({
      category: "Core Controls",
      name: "Extension / Tab Status",
      text: `ZC\n${v("connection_state")}`,
      size: "14",
      bgcolor: COLORS.red,
      actions: [{ actionId: "tab_focus", options: { openIfMissing: true } }],
      feedbacks: [
        {
          feedbackId: "extension_connected",
          options: { requireTab: false },
          style: {
            bgcolor: COLORS.amber,
            color: COLORS.black,
            text: "NO TAB\nOPEN",
          },
        },
        {
          feedbackId: "extension_connected",
          options: { requireTab: true },
          style: {
            bgcolor: COLORS.green,
            color: COLORS.white,
            text: "READY\nFOCUS",
          },
        },
      ],
    }),

    // --- Translation ---
    translation_toggle: buttonPreset({
      category: "Translation",
      name: "Toggle Translation",
      text: "TRANS\nOFF",
      size: "14",
      bgcolor: COLORS.slate,
      actions: [
        { actionId: "translation_enable", options: { mode: "toggle" } },
      ],
      feedbacks: [
        {
          feedbackId: "translation_enabled",
          options: {},
          style: {
            bgcolor: COLORS.indigo,
            color: COLORS.white,
            text: `TRANS ON\n${v("target_language")}`,
          },
        },
        {
          feedbackId: "translation_model_status",
          options: { status: "downloadable" },
          style: {
            bgcolor: COLORS.amber,
            color: COLORS.black,
            text: "DL MODEL\nIN CHROME",
          },
        },
        {
          feedbackId: "translation_model_status",
          options: { status: "failing" },
          style: {
            bgcolor: COLORS.red,
            color: COLORS.white,
            text: "TRANS\nERROR",
          },
        },
      ],
    }),

    translation_mode_split: buttonPreset({
      category: "Translation",
      name: "Mode: Split View",
      text: "MODE\nSPLIT",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "translation_mode", options: { mode: "split" } }],
      feedbacks: [
        {
          feedbackId: "translation_mode",
          options: { mode: "split" },
          style: { bgcolor: COLORS.indigo, color: COLORS.white },
        },
      ],
    }),

    translation_mode_translated: buttonPreset({
      category: "Translation",
      name: "Mode: Translated Only",
      text: "MODE\nTRANS",
      bgcolor: COLORS.slate,
      actions: [
        { actionId: "translation_mode", options: { mode: "translated-only" } },
      ],
      feedbacks: [
        {
          feedbackId: "translation_mode",
          options: { mode: "translated-only" },
          style: { bgcolor: COLORS.indigo, color: COLORS.white },
        },
      ],
    }),

    translation_mode_original: buttonPreset({
      category: "Translation",
      name: "Mode: Original Only",
      text: "MODE\nORIG",
      bgcolor: COLORS.slate,
      actions: [
        { actionId: "translation_mode", options: { mode: "original-only" } },
      ],
      feedbacks: [
        {
          feedbackId: "translation_mode",
          options: { mode: "original-only" },
          style: { bgcolor: COLORS.indigo, color: COLORS.white },
        },
      ],
    }),

    translation_mode_cycle: buttonPreset({
      category: "Translation",
      name: "Mode: Cycle",
      text: `CYCLE\n${v("translation_mode")}`,
      size: "12",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "translation_mode", options: { mode: "cycle" } }],
    }),

    translation_orientation_toggle: buttonPreset({
      category: "Translation",
      name: "Toggle Split Orientation",
      text: "SPLIT\nSTACKED",
      size: "14",
      bgcolor: COLORS.slate,
      actions: [
        {
          actionId: "translation_orientation",
          options: { orientation: "toggle" },
        },
      ],
      feedbacks: [
        {
          feedbackId: "translation_orientation",
          options: { orientation: "horizontal" },
          style: {
            bgcolor: COLORS.indigo,
            color: COLORS.white,
            text: "SPLIT\nSIDE/SIDE",
          },
        },
      ],
    }),

    translation_swap_panes: buttonPreset({
      category: "Translation",
      name: "Swap Caption Panes",
      text: "SWAP\nPANES",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "translation_swap_panes", options: {} }],
    }),

    translation_model_status: buttonPreset({
      category: "Translation",
      name: "Translation Model Status",
      text: `MODEL\n${v("translation_model_status")}`,
      size: "12",
      bgcolor: COLORS.slate,
      feedbacks: [
        {
          feedbackId: "translation_model_status",
          options: { status: "ready" },
          style: {
            bgcolor: COLORS.green,
            color: COLORS.white,
          },
        },
        {
          feedbackId: "translation_model_status",
          options: { status: "downloadable" },
          style: {
            bgcolor: COLORS.amber,
            color: COLORS.black,
            text: "DL MODEL\nIN CHROME",
          },
        },
        {
          feedbackId: "translation_model_status",
          options: { status: "downloading" },
          style: {
            bgcolor: COLORS.blue,
            color: COLORS.white,
            text: `DL ${v("translation_download_progress")}%`,
          },
        },
        {
          feedbackId: "translation_model_status",
          options: { status: "failing" },
          style: {
            bgcolor: COLORS.red,
            color: COLORS.white,
            text: "TRANS\nERROR",
          },
        },
      ],
    }),

    // --- Document PiP ---
    pip_toggle: buttonPreset({
      category: "Document PiP",
      name: "Toggle Document PiP",
      text: "OPEN\nPiP",
      bgcolor: COLORS.slate,
      actions: [
        {
          actionId: "pip_toggle",
          options: { mode: "toggle", shortcutKey: "", focusDelayMs: 150 },
        },
      ],
      feedbacks: [
        {
          feedbackId: "pip_active",
          options: {},
          style: {
            bgcolor: COLORS.teal,
            color: COLORS.white,
            text: "PiP ON\nCLOSE",
          },
        },
      ],
    }),

    pip_close: buttonPreset({
      category: "Document PiP",
      name: "Close PiP (Return)",
      text: "PiP\nCLOSED",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "pip_close", options: {} }],
      feedbacks: [
        {
          feedbackId: "pip_active",
          options: {},
          style: {
            bgcolor: COLORS.teal,
            color: COLORS.white,
            text: "CLOSE\nPiP",
          },
        },
      ],
    }),

    pip_feed_original: buttonPreset({
      category: "Document PiP",
      name: "PiP Feed: Original",
      text: "PiP\nORIG",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "pip_content", options: { content: "original" } }],
      feedbacks: [
        {
          feedbackId: "pip_content",
          options: { content: "original" },
          style: { bgcolor: COLORS.teal, color: COLORS.white },
        },
      ],
    }),

    pip_feed_translated: buttonPreset({
      category: "Document PiP",
      name: "PiP Feed: Translated",
      text: "PiP\nTRANS",
      bgcolor: COLORS.slate,
      actions: [
        { actionId: "pip_content", options: { content: "translated" } },
      ],
      feedbacks: [
        {
          feedbackId: "pip_content",
          options: { content: "translated" },
          style: { bgcolor: COLORS.teal, color: COLORS.white },
        },
      ],
    }),

    pip_feed_split: buttonPreset({
      category: "Document PiP",
      name: "PiP Feed: Split",
      text: "PiP\nSPLIT",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "pip_content", options: { content: "split" } }],
      feedbacks: [
        {
          feedbackId: "pip_content",
          options: { content: "split" },
          style: { bgcolor: COLORS.teal, color: COLORS.white },
        },
      ],
    }),

    pip_feed_cycle: buttonPreset({
      category: "Document PiP",
      name: "PiP Feed: Cycle",
      text: `PiP\n${v("pip_content")}`,
      size: "12",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "pip_content", options: { content: "cycle" } }],
      feedbacks: [
        {
          feedbackId: "pip_active",
          options: {},
          style: { bgcolor: COLORS.teal, color: COLORS.white },
        },
      ],
    }),

    // --- Display & Layout ---
    text_size_inc: buttonPreset({
      category: "Display & Layout",
      name: "Text Size +",
      text: "SIZE +",
      bgcolor: COLORS.blue,
      actions: [{ actionId: "text_size", options: { direction: "increase" } }],
    }),

    text_size_dec: buttonPreset({
      category: "Display & Layout",
      name: "Text Size -",
      text: "SIZE -",
      bgcolor: COLORS.blue,
      actions: [{ actionId: "text_size", options: { direction: "decrease" } }],
    }),

    line_height_inc: buttonPreset({
      category: "Display & Layout",
      name: "Line Height +",
      text: "LINE +",
      bgcolor: COLORS.blue,
      actions: [
        { actionId: "line_height", options: { direction: "increase" } },
      ],
    }),

    line_height_dec: buttonPreset({
      category: "Display & Layout",
      name: "Line Height -",
      text: "LINE -",
      bgcolor: COLORS.blue,
      actions: [
        { actionId: "line_height", options: { direction: "decrease" } },
      ],
    }),

    history_inc: buttonPreset({
      category: "Display & Layout",
      name: "History Lines +",
      text: `HIST +\n${v("render_history")}`,
      size: "14",
      bgcolor: COLORS.blue,
      actions: [
        { actionId: "render_history", options: { direction: "increase" } },
      ],
    }),

    history_dec: buttonPreset({
      category: "Display & Layout",
      name: "History Lines -",
      text: `HIST -\n${v("render_history")}`,
      size: "14",
      bgcolor: COLORS.blue,
      actions: [
        { actionId: "render_history", options: { direction: "decrease" } },
      ],
    }),

    text_flow_toggle: buttonPreset({
      category: "Display & Layout",
      name: "Toggle Text Flow",
      text: "FLOW\nUP",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "text_flow", options: { flow: "toggle" } }],
      feedbacks: [
        {
          feedbackId: "text_flow",
          options: { flow: "top-down" },
          style: {
            bgcolor: COLORS.blue,
            color: COLORS.white,
            text: "FLOW\nDOWN",
          },
        },
      ],
    }),

    // --- Window & Browser ---
    tab_focus: buttonPreset({
      category: "Window & Browser",
      name: "Focus / Open Tab",
      text: "FOCUS\nAPP",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "tab_focus", options: { openIfMissing: true } }],
    }),

    tab_reload: buttonPreset({
      category: "Window & Browser",
      name: "Reload Tab",
      text: "RELOAD\nTAB",
      bgcolor: COLORS.amber,
      color: COLORS.black,
      actions: [{ actionId: "tab_reload", options: {} }],
    }),

    window_fullscreen: buttonPreset({
      category: "Window & Browser",
      name: "Toggle Window Fullscreen",
      text: "FULL\nSCREEN",
      bgcolor: COLORS.slate,
      actions: [
        { actionId: "window_state", options: { state: "toggle_fullscreen" } },
      ],
      feedbacks: [
        {
          feedbackId: "fullscreen_active",
          options: {},
          style: {
            bgcolor: COLORS.blue,
            color: COLORS.white,
            text: "EXIT\nFULL",
          },
        },
      ],
    }),

    window_popout: buttonPreset({
      category: "Window & Browser",
      name: "Toggle Popout Window",
      text: "POPOUT\nWINDOW",
      bgcolor: COLORS.slate,
      actions: [
        {
          actionId: "window_popout",
          options: { mode: "toggle", useBounds: false },
        },
      ],
      feedbacks: [
        {
          feedbackId: "window_popout",
          options: {},
          style: {
            bgcolor: COLORS.teal,
            color: COLORS.white,
            text: "DOCK\nWINDOW",
          },
        },
      ],
    }),

    nav_captions: buttonPreset({
      category: "Window & Browser",
      name: "Go to Captions",
      text: "GO\nCAPTIONS",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "tab_navigate", options: { route: "/" } }],
      feedbacks: [
        {
          feedbackId: "tab_route",
          options: { route: "captions" },
          style: { bgcolor: COLORS.blue, color: COLORS.white },
        },
      ],
    }),

    nav_broadcast: buttonPreset({
      category: "Window & Browser",
      name: "Go to Broadcast",
      text: "GO\nSHARE",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "tab_navigate", options: { route: "/stream" } }],
      feedbacks: [
        {
          feedbackId: "tab_route",
          options: { route: "broadcast" },
          style: { bgcolor: COLORS.blue, color: COLORS.white },
        },
      ],
    }),

    nav_settings: buttonPreset({
      category: "Window & Browser",
      name: "Go to Settings",
      text: "GO\nSETTINGS",
      bgcolor: COLORS.slate,
      actions: [{ actionId: "tab_navigate", options: { route: "/settings" } }],
      feedbacks: [
        {
          feedbackId: "tab_route",
          options: { route: "settings" },
          style: { bgcolor: COLORS.amber, color: COLORS.black },
        },
      ],
    }),

    // --- OBS & Broadcast ---
    obs_status_monitor: buttonPreset({
      category: "OBS & Broadcast",
      name: "OBS Status",
      text: `OBS\n${v("obs_status")}`,
      size: "12",
      bgcolor: COLORS.slate,
      feedbacks: [
        {
          feedbackId: "obs_status",
          options: { status: "streaming" },
          style: { bgcolor: COLORS.green, color: COLORS.white },
        },
        {
          feedbackId: "obs_status",
          options: { status: "connected" },
          style: { bgcolor: COLORS.blue, color: COLORS.white },
        },
        {
          feedbackId: "obs_status",
          options: { status: "error" },
          style: { bgcolor: COLORS.red, color: COLORS.white },
        },
      ],
    }),

    broadcast_join_code: buttonPreset({
      category: "OBS & Broadcast",
      name: "Join Code Display",
      text: `JOIN\n${v("broadcast_join_code")}`,
      size: "14",
      bgcolor: COLORS.darkBg,
      feedbacks: [
        {
          feedbackId: "broadcast_active",
          options: {},
          style: { bgcolor: COLORS.red, color: COLORS.white },
        },
      ],
    }),

    broadcast_start: buttonPreset({
      category: "OBS & Broadcast",
      name: "Start Broadcast",
      text: "START\nSHARE",
      bgcolor: COLORS.teal,
      actions: [
        {
          actionId: "broadcast_start",
          options: {
            roomMode: "default",
            roomId: "",
            requireJoinCode: "default",
            autoAcceptModal: true,
          },
        },
      ],
      feedbacks: [
        {
          feedbackId: "broadcast_active",
          options: {},
          style: {
            bgcolor: COLORS.red,
            color: COLORS.white,
            text: `LIVE\n${v("broadcast_join_code")}`,
          },
        },
      ],
    }),

    broadcast_toggle: buttonPreset({
      category: "OBS & Broadcast",
      name: "Start / End Broadcast",
      text: "START\nSHARE",
      bgcolor: COLORS.teal,
      actions: [
        {
          actionId: "broadcast_toggle",
          options: {
            roomMode: "default",
            roomId: "",
            requireJoinCode: "default",
            autoAcceptModal: true,
            confirmEnd: true,
          },
        },
      ],
      feedbacks: [
        {
          feedbackId: "broadcast_active",
          options: {},
          style: {
            bgcolor: COLORS.red,
            color: COLORS.white,
            text: `END\n${v("broadcast_join_code")}`,
          },
        },
      ],
    }),

    broadcast_end: buttonPreset({
      category: "OBS & Broadcast",
      name: "End Broadcast",
      text: "END\nSHARE",
      bgcolor: COLORS.red,
      actions: [{ actionId: "broadcast_end", options: { confirm: true } }],
    }),
  };

  // --- Translation Languages ---
  for (const lang of TRANSLATION_LANGUAGES) {
    const codeUpper = lang.id.toUpperCase();
    presets[`lang_${lang.id}`] = buttonPreset({
      category: "Translation Languages",
      name: `Language: ${lang.label}`,
      text: `LANG\n${codeUpper}`,
      size: "18",
      bgcolor: COLORS.slate,
      actions: [
        {
          actionId: "translation_target_language",
          options: { language: lang.id },
        },
      ],
      feedbacks: [
        {
          feedbackId: "translation_target_language",
          options: { language: lang.id },
          style: { bgcolor: COLORS.purple, color: COLORS.white },
        },
      ],
    });
  }

  return presets;
}

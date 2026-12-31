import { MAX_TEXT_LENGTH, PROTOCOL_VERSION } from "./constants.js";

const DEFAULT_STATE = {
  // Browser / Tab
  tabOpen: false,
  tabFocused: false,
  tabRoute: "none",
  windowState: "unknown",
  isPopout: false,

  // Recognition
  captionState: "unknown",
  recognitionError: "",
  recognitionEngine: "unknown",
  spokenLanguage: "",
  spokenDialect: "",
  audioLevel: 0,

  // Captions
  lastWord: "",
  lastTranslatedWord: "",
  liveText: "",
  liveTranslatedText: "",
  lastLine: "",
  lastTranslatedLine: "",

  // Translation
  translationEnabled: false,
  translationMode: "off",
  targetLanguage: "",
  splitOrientation: "vertical",
  paneOrder: "original-first",
  translationModelStatus: "unknown",
  translationDownloadProgress: 0,

  // Document PiP & Fullscreen
  pipSupported: null,
  pipActive: false,
  pipContent: "translated",
  fullscreenActive: false,

  // Display
  textSize: "",
  lineHeight: "",
  renderHistory: 15,
  textFlow: "bottom-up",
  theme: "",
  fontFamily: "",
  shortcutsEnabled: true,
  togglePipShortcut: "KeyI",

  // OBS & Broadcast
  obsStatus: "none",
  obsFeed: "original",
  broadcastActive: false,
  broadcastRoomId: "",
  broadcastJoinCode: "",
  broadcastViewers: 0,
  transcriptionEnabled: false,
};

const STATE_FIELD_VALIDATORS = {
  tabOpen: (v) => (typeof v === "boolean" ? v : undefined),
  tabFocused: (v) => (typeof v === "boolean" ? v : undefined),
  tabRoute: (v) => (typeof v === "string" ? v : undefined),
  windowState: (v) => (typeof v === "string" ? v : undefined),
  isPopout: (v) => (typeof v === "boolean" ? v : undefined),

  captionState: (v) => (typeof v === "string" ? v : undefined),
  recognitionError: (v) =>
    typeof v === "string" ? truncateText(v) : undefined,
  recognitionEngine: (v) => (typeof v === "string" ? v : undefined),
  spokenLanguage: (v) => (typeof v === "string" ? v : undefined),
  spokenDialect: (v) => (typeof v === "string" ? v : undefined),
  audioLevel: (v) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.min(100, Math.round(v)))
      : undefined,

  lastWord: (v) => (typeof v === "string" ? truncateText(v) : undefined),
  lastTranslatedWord: (v) =>
    typeof v === "string" ? truncateText(v) : undefined,
  liveText: (v) => (typeof v === "string" ? truncateText(v) : undefined),
  liveTranslatedText: (v) =>
    typeof v === "string" ? truncateText(v) : undefined,
  lastLine: (v) => (typeof v === "string" ? truncateText(v) : undefined),
  lastTranslatedLine: (v) =>
    typeof v === "string" ? truncateText(v) : undefined,

  translationEnabled: (v) => (typeof v === "boolean" ? v : undefined),
  translationMode: (v) => (typeof v === "string" ? v : undefined),
  targetLanguage: (v) => (typeof v === "string" ? v : undefined),
  splitOrientation: (v) => (typeof v === "string" ? v : undefined),
  paneOrder: (v) => (typeof v === "string" ? v : undefined),
  translationModelStatus: (v) => (typeof v === "string" ? v : undefined),
  translationDownloadProgress: (v) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.min(100, Math.round(v)))
      : undefined,

  pipSupported: (v) => (typeof v === "boolean" ? v : undefined),
  pipActive: (v) => (typeof v === "boolean" ? v : undefined),
  pipContent: (v) => (typeof v === "string" ? v : undefined),
  fullscreenActive: (v) => (typeof v === "boolean" ? v : undefined),

  textSize: (v) => (typeof v === "string" ? v : undefined),
  lineHeight: (v) => (typeof v === "string" ? v : undefined),
  renderHistory: (v) =>
    typeof v === "number" && Number.isFinite(v) ? Math.round(v) : undefined,
  textFlow: (v) => (typeof v === "string" ? v : undefined),
  theme: (v) => (typeof v === "string" ? v : undefined),
  fontFamily: (v) => (typeof v === "string" ? v : undefined),
  shortcutsEnabled: (v) => (typeof v === "boolean" ? v : undefined),
  togglePipShortcut: (v) =>
    typeof v === "string" && v.trim() ? v.trim() : undefined,

  obsStatus: (v) => (typeof v === "string" ? v : undefined),
  obsFeed: (v) => (typeof v === "string" ? v : undefined),
  broadcastActive: (v) => (typeof v === "boolean" ? v : undefined),
  broadcastRoomId: (v) => (typeof v === "string" ? v : undefined),
  broadcastJoinCode: (v) => (typeof v === "string" ? v : undefined),
  broadcastViewers: (v) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(0, Math.round(v))
      : undefined,
  transcriptionEnabled: (v) => (typeof v === "boolean" ? v : undefined),
};

function truncateText(value) {
  if (value.length <= MAX_TEXT_LENGTH) return value;
  return value.slice(0, MAX_TEXT_LENGTH);
}

export function createDefaultState() {
  return { ...DEFAULT_STATE };
}

export function stateToVariableValues(state, extensionConnected) {
  return {
    connection_state: extensionConnected ? "connected" : "disconnected",
    tab_open: state.tabOpen,
    tab_focused: state.tabFocused,
    tab_route: state.tabRoute,
    window_state: state.windowState,
    is_popout: state.isPopout,

    caption_state: state.captionState,
    recognition_error: state.recognitionError,
    recognition_engine: state.recognitionEngine,
    spoken_language: state.spokenLanguage,
    spoken_dialect: state.spokenDialect,
    audio_level: state.audioLevel,
    audio_active: state.audioLevel > 0,

    last_word: state.lastWord,
    last_translated_word: state.lastTranslatedWord,
    live_text: state.liveText,
    live_translated_text: state.liveTranslatedText,
    last_line: state.lastLine,
    last_translated_line: state.lastTranslatedLine,

    translation_enabled: state.translationEnabled,
    translation_mode: state.translationMode,
    target_language: state.targetLanguage,
    split_orientation: state.splitOrientation,
    pane_order: state.paneOrder,
    translation_model_status: state.translationModelStatus,
    translation_download_progress: state.translationDownloadProgress,

    pip_supported: Boolean(state.pipSupported),
    pip_active: state.pipActive,
    pip_content: state.pipContent,
    toggle_pip_shortcut: state.togglePipShortcut,
    fullscreen_active: state.fullscreenActive,

    text_size: state.textSize,
    line_height: state.lineHeight,
    render_history: state.renderHistory,
    text_flow: state.textFlow,
    theme: state.theme,
    font_family: state.fontFamily,
    shortcuts_enabled: state.shortcutsEnabled,

    obs_status: state.obsStatus,
    obs_feed: state.obsFeed,
    broadcast_active: state.broadcastActive,
    broadcast_room_id: state.broadcastRoomId,
    broadcast_join_code: state.broadcastJoinCode,
    broadcast_viewers: state.broadcastViewers,
    transcription_enabled: state.transcriptionEnabled,
  };
}

function mergeDelta(currentState, delta) {
  const nextState = { ...currentState };
  const changedKeys = [];

  for (const [key, rawValue] of Object.entries(delta)) {
    const validator = STATE_FIELD_VALIDATORS[key];
    if (!validator) continue;
    const sanitized = validator(rawValue);
    if (sanitized === undefined) continue;
    if (nextState[key] !== sanitized) {
      nextState[key] = sanitized;
      changedKeys.push(key);
    }
  }

  const hadCaptionActivity = changedKeys.some(
    (key) =>
      (key === "lastWord" ||
        key === "liveText" ||
        key === "lastTranslatedWord" ||
        key === "liveTranslatedText") &&
      typeof nextState[key] === "string" &&
      nextState[key].trim().length > 0,
  );

  return { nextState, changedKeys, hadCaptionActivity };
}

export function applyIncomingMessage(currentState, rawMessage) {
  const messageString = String(rawMessage);

  if (messageString === "PONG") {
    return {
      kind: "pong",
      nextState: currentState,
      changedKeys: [],
      hadCaptionActivity: false,
    };
  }

  let data;
  try {
    data = JSON.parse(messageString);
  } catch (err) {
    return {
      kind: "invalid",
      error: err.message,
      nextState: currentState,
      changedKeys: [],
      hadCaptionActivity: false,
    };
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      kind: "invalid",
      error: "Expected a JSON object payload",
      nextState: currentState,
      changedKeys: [],
      hadCaptionActivity: false,
    };
  }

  // v2 protocol handshake
  if (data.v === PROTOCOL_VERSION && data.type === "hello") {
    return {
      kind: "hello",
      protocolVersion: PROTOCOL_VERSION,
      clientInfo: {
        client: typeof data.client === "string" ? data.client : "unknown",
        version: typeof data.version === "string" ? data.version : "unknown",
      },
      nextState: currentState,
      changedKeys: [],
      hadCaptionActivity: false,
    };
  }

  // v2 protocol state update
  if (
    data.v === PROTOCOL_VERSION &&
    data.type === "state" &&
    data.state &&
    typeof data.state === "object"
  ) {
    const merged = mergeDelta(currentState, data.state);
    return {
      kind: "state",
      ...merged,
    };
  }

  // Legacy v1 payload from zipkeys v3.0: { status, lastWord }
  const legacyDelta = {};
  if (typeof data.status === "string") {
    legacyDelta.captionState = data.status;
  }
  if (typeof data.lastWord === "string") {
    legacyDelta.lastWord = data.lastWord;
  }

  if (Object.keys(legacyDelta).length > 0) {
    const merged = mergeDelta(currentState, legacyDelta);
    return {
      kind: "state",
      ...merged,
    };
  }

  return {
    kind: "invalid",
    error: "Unrecognized message format",
    nextState: currentState,
    changedKeys: [],
    hadCaptionActivity: false,
  };
}

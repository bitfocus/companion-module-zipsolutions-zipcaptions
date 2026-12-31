import { combineRgb } from "@companion-module/base";

export const PROTOCOL_VERSION = 2;
export const DEFAULT_PORT = 8082;
export const PING_INTERVAL_MS = 10000;
export const CAPTION_ACTIVITY_MS = 1500;
export const AUDIO_PEAK_HOLD_MS = 900;
export const MAX_TEXT_LENGTH = 200;

export const COLORS = {
  black: combineRgb(0, 0, 0),
  white: combineRgb(255, 255, 255),
  green: combineRgb(0, 170, 85),
  brightGreen: combineRgb(0, 220, 100),
  amber: combineRgb(235, 165, 0),
  red: combineRgb(200, 40, 40),
  blue: combineRgb(35, 110, 210),
  indigo: combineRgb(85, 70, 185),
  purple: combineRgb(130, 65, 180),
  teal: combineRgb(0, 145, 150),
  slate: combineRgb(50, 58, 70),
  darkBg: combineRgb(20, 24, 30),
};

export const CHOICES_COMMANDS = [
  { id: "TOGGLE_LISTEN", label: "Toggle Listen (Start/Stop)" },
  { id: "PLAY_PAUSE", label: "Toggle Play/Pause" },
];

export const TRANSLATION_LANGUAGES = [
  { id: "fr", label: "French (FR)" },
  { id: "en", label: "English (EN)" },
  { id: "es", label: "Spanish (ES)" },
  { id: "de", label: "German (DE)" },
  { id: "it", label: "Italian (IT)" },
  { id: "pt", label: "Portuguese (PT)" },
  { id: "uk", label: "Ukrainian (UK)" },
  { id: "ar", label: "Arabic (AR)" },
  { id: "zh", label: "Chinese (ZH)" },
  { id: "ja", label: "Japanese (JA)" },
  { id: "ko", label: "Korean (KO)" },
  { id: "hi", label: "Hindi (HI)" },
  { id: "vi", label: "Vietnamese (VI)" },
  { id: "ru", label: "Russian (RU)" },
  { id: "nl", label: "Dutch (NL)" },
  { id: "pl", label: "Polish (PL)" },
  { id: "tr", label: "Turkish (TR)" },
];

export const TRANSLATION_MODES = [
  { id: "off", label: "Off" },
  { id: "split", label: "Split View" },
  { id: "translated-only", label: "Translated Only" },
  { id: "original-only", label: "Original Only (Broadcast Host)" },
];

export const TRANSLATION_MODE_ACTION_CHOICES = [
  { id: "cycle", label: "Cycle Modes" },
  ...TRANSLATION_MODES,
];

export const SPLIT_ORIENTATIONS = [
  { id: "vertical", label: "Stacked (Vertical)" },
  { id: "horizontal", label: "Side-by-Side (Horizontal)" },
];

export const PANE_ORDERS = [
  { id: "original-first", label: "Original First" },
  { id: "translated-first", label: "Translated First" },
];

export const PIP_CONTENT_MODES = [
  { id: "original", label: "Original" },
  { id: "translated", label: "Translated" },
  { id: "split", label: "Split (Original + Translated)" },
];

export const PIP_CONTENT_ACTION_CHOICES = [
  { id: "cycle", label: "Cycle PiP Feed" },
  ...PIP_CONTENT_MODES,
];

export const CAPTION_STATES = [
  { id: "running", label: "Running" },
  { id: "paused", label: "Paused" },
  { id: "stopped", label: "Stopped" },
  { id: "error", label: "Error" },
  { id: "unknown", label: "Unknown" },
];

export const MODEL_STATUSES = [
  { id: "ready", label: "Ready" },
  { id: "downloadable", label: "Download Required" },
  { id: "downloading", label: "Downloading" },
  { id: "failing", label: "Translation Failing" },
  { id: "unsupported", label: "Unsupported" },
  { id: "unknown", label: "Unknown" },
];

export const OBS_STATUSES = [
  { id: "streaming", label: "Streaming" },
  { id: "connected", label: "Connected (Idle)" },
  { id: "error", label: "Error" },
  { id: "disconnected", label: "Disconnected" },
  { id: "none", label: "Not Configured" },
];

export const OBS_FEEDS = [
  { id: "original", label: "Original" },
  { id: "translated", label: "Translated" },
];

export const TEXT_FLOWS = [
  { id: "bottom-up", label: "Bottom-Up" },
  { id: "top-down", label: "Top-Down" },
];

export const TAB_ROUTES = [
  { id: "captions", label: "Captions (/)" },
  { id: "broadcast", label: "Broadcast (/stream)" },
  { id: "viewer", label: "Viewer (/stream/view)" },
  { id: "settings", label: "Settings (/settings)" },
  { id: "transcripts", label: "Transcripts (/user/transcripts)" },
  { id: "other", label: "Other" },
  { id: "none", label: "No Tab Open" },
];

export const NAVIGATE_ROUTES = [
  { id: "/", label: "Captions (/)" },
  { id: "/stream", label: "Broadcast (/stream)" },
  { id: "/settings", label: "Settings (/settings)" },
  { id: "/user/transcripts", label: "Transcripts (/user/transcripts)" },
];

export const WINDOW_STATES = [
  { id: "toggle_fullscreen", label: "Toggle Window Fullscreen" },
  { id: "fullscreen", label: "Fullscreen" },
  { id: "normal", label: "Normal" },
  { id: "maximized", label: "Maximized" },
  { id: "minimized", label: "Minimized" },
];

export const AUDIO_METER_STYLES = [
  { id: "bar_bottom", label: "Horizontal Bar (Bottom)" },
  { id: "bar_right", label: "Vertical Bar (Right Edge)" },
  { id: "full_meter", label: "Wide VU Meter (Lower Third)" },
];

export const BROADCAST_ROOM_MODES = [
  { id: "default", label: "Default / Static Room" },
  { id: "anonymous", label: "Anonymous Room" },
  { id: "specific", label: "Specific Room ID" },
];

export const BROADCAST_JOIN_CODE_MODES = [
  { id: "default", label: "Keep Room Default" },
  { id: "require", label: "Require Join Code" },
  { id: "none", label: "No Join Code (Allow Anonymous)" },
];

export const LEGACY_COMMAND_MAP = {
  listen: { toggle: "TOGGLE_LISTEN" },
  pause: { toggle: "PLAY_PAUSE" },
};

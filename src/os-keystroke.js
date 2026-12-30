import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const EXEC_TIMEOUT_MS = 4000;

export const SHORTCUT_KEY_TABLE = [
  // Letters (ANSI virtual key codes from Carbon HIToolbox Events.h)
  { code: "KeyA", char: "a", macKeyCode: 0, winSendKeys: "a", xdotoolKey: "a" },
  {
    code: "KeyB",
    char: "b",
    macKeyCode: 11,
    winSendKeys: "b",
    xdotoolKey: "b",
  },
  { code: "KeyC", char: "c", macKeyCode: 8, winSendKeys: "c", xdotoolKey: "c" },
  { code: "KeyD", char: "d", macKeyCode: 2, winSendKeys: "d", xdotoolKey: "d" },
  {
    code: "KeyE",
    char: "e",
    macKeyCode: 14,
    winSendKeys: "e",
    xdotoolKey: "e",
  },
  { code: "KeyF", char: "f", macKeyCode: 3, winSendKeys: "f", xdotoolKey: "f" },
  { code: "KeyG", char: "g", macKeyCode: 5, winSendKeys: "g", xdotoolKey: "g" },
  { code: "KeyH", char: "h", macKeyCode: 4, winSendKeys: "h", xdotoolKey: "h" },
  {
    code: "KeyI",
    char: "i",
    macKeyCode: 34,
    winSendKeys: "i",
    xdotoolKey: "i",
  },
  {
    code: "KeyJ",
    char: "j",
    macKeyCode: 38,
    winSendKeys: "j",
    xdotoolKey: "j",
  },
  {
    code: "KeyK",
    char: "k",
    macKeyCode: 40,
    winSendKeys: "k",
    xdotoolKey: "k",
  },
  {
    code: "KeyL",
    char: "l",
    macKeyCode: 37,
    winSendKeys: "l",
    xdotoolKey: "l",
  },
  {
    code: "KeyM",
    char: "m",
    macKeyCode: 46,
    winSendKeys: "m",
    xdotoolKey: "m",
  },
  {
    code: "KeyN",
    char: "n",
    macKeyCode: 45,
    winSendKeys: "n",
    xdotoolKey: "n",
  },
  {
    code: "KeyO",
    char: "o",
    macKeyCode: 31,
    winSendKeys: "o",
    xdotoolKey: "o",
  },
  {
    code: "KeyP",
    char: "p",
    macKeyCode: 35,
    winSendKeys: "p",
    xdotoolKey: "p",
  },
  {
    code: "KeyQ",
    char: "q",
    macKeyCode: 12,
    winSendKeys: "q",
    xdotoolKey: "q",
  },
  {
    code: "KeyR",
    char: "r",
    macKeyCode: 15,
    winSendKeys: "r",
    xdotoolKey: "r",
  },
  { code: "KeyS", char: "s", macKeyCode: 1, winSendKeys: "s", xdotoolKey: "s" },
  {
    code: "KeyT",
    char: "t",
    macKeyCode: 17,
    winSendKeys: "t",
    xdotoolKey: "t",
  },
  {
    code: "KeyU",
    char: "u",
    macKeyCode: 32,
    winSendKeys: "u",
    xdotoolKey: "u",
  },
  { code: "KeyV", char: "v", macKeyCode: 9, winSendKeys: "v", xdotoolKey: "v" },
  {
    code: "KeyW",
    char: "w",
    macKeyCode: 13,
    winSendKeys: "w",
    xdotoolKey: "w",
  },
  { code: "KeyX", char: "x", macKeyCode: 7, winSendKeys: "x", xdotoolKey: "x" },
  {
    code: "KeyY",
    char: "y",
    macKeyCode: 16,
    winSendKeys: "y",
    xdotoolKey: "y",
  },
  { code: "KeyZ", char: "z", macKeyCode: 6, winSendKeys: "z", xdotoolKey: "z" },

  // Digits
  {
    code: "Digit0",
    char: "0",
    macKeyCode: 29,
    winSendKeys: "0",
    xdotoolKey: "0",
  },
  {
    code: "Digit1",
    char: "1",
    macKeyCode: 18,
    winSendKeys: "1",
    xdotoolKey: "1",
  },
  {
    code: "Digit2",
    char: "2",
    macKeyCode: 19,
    winSendKeys: "2",
    xdotoolKey: "2",
  },
  {
    code: "Digit3",
    char: "3",
    macKeyCode: 20,
    winSendKeys: "3",
    xdotoolKey: "3",
  },
  {
    code: "Digit4",
    char: "4",
    macKeyCode: 21,
    winSendKeys: "4",
    xdotoolKey: "4",
  },
  {
    code: "Digit5",
    char: "5",
    macKeyCode: 23,
    winSendKeys: "5",
    xdotoolKey: "5",
  },
  {
    code: "Digit6",
    char: "6",
    macKeyCode: 22,
    winSendKeys: "6",
    xdotoolKey: "6",
  },
  {
    code: "Digit7",
    char: "7",
    macKeyCode: 26,
    winSendKeys: "7",
    xdotoolKey: "7",
  },
  {
    code: "Digit8",
    char: "8",
    macKeyCode: 28,
    winSendKeys: "8",
    xdotoolKey: "8",
  },
  {
    code: "Digit9",
    char: "9",
    macKeyCode: 25,
    winSendKeys: "9",
    xdotoolKey: "9",
  },

  // Punctuation
  {
    code: "Equal",
    char: "=",
    macKeyCode: 24,
    winSendKeys: "=",
    xdotoolKey: "equal",
  },
  {
    code: "Minus",
    char: "-",
    macKeyCode: 27,
    winSendKeys: "-",
    xdotoolKey: "minus",
  },
  {
    code: "BracketLeft",
    char: "[",
    macKeyCode: 33,
    winSendKeys: "{[}",
    xdotoolKey: "bracketleft",
  },
  {
    code: "BracketRight",
    char: "]",
    macKeyCode: 30,
    winSendKeys: "{]}",
    xdotoolKey: "bracketright",
  },
  {
    code: "Backslash",
    char: "\\",
    macKeyCode: 42,
    winSendKeys: "\\",
    xdotoolKey: "backslash",
  },
  {
    code: "Semicolon",
    char: ";",
    macKeyCode: 41,
    winSendKeys: ";",
    xdotoolKey: "semicolon",
  },
  {
    code: "Quote",
    char: "'",
    macKeyCode: 39,
    winSendKeys: "'",
    xdotoolKey: "apostrophe",
  },
  {
    code: "Comma",
    char: ",",
    macKeyCode: 43,
    winSendKeys: ",",
    xdotoolKey: "comma",
  },
  {
    code: "Period",
    char: ".",
    macKeyCode: 47,
    winSendKeys: ".",
    xdotoolKey: "period",
  },
  {
    code: "Slash",
    char: "/",
    macKeyCode: 44,
    winSendKeys: "/",
    xdotoolKey: "slash",
  },
  {
    code: "Backquote",
    char: "`",
    macKeyCode: 50,
    winSendKeys: "`",
    xdotoolKey: "grave",
  },
];

const BY_CODE = new Map(
  SHORTCUT_KEY_TABLE.map((entry) => [entry.code.toLowerCase(), entry]),
);
const BY_CHAR = new Map(SHORTCUT_KEY_TABLE.map((entry) => [entry.char, entry]));
BY_CHAR.set("+", BY_CODE.get("equal"));
BY_CHAR.set("_", BY_CODE.get("minus"));

export function resolveShortcutKey(input) {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  const byCode = BY_CODE.get(trimmed.toLowerCase());
  if (byCode) return byCode;

  if (trimmed.length === 1) {
    return BY_CHAR.get(trimmed.toLowerCase()) || null;
  }

  return null;
}

export function isLocalRemoteAddress(address) {
  if (typeof address !== "string") return false;
  const normalized = address.trim().toLowerCase();
  if (!normalized) return false;
  if (
    normalized === "127.0.0.1" ||
    normalized === "::1" ||
    normalized === "::ffff:127.0.0.1" ||
    normalized === "localhost"
  ) {
    return true;
  }
  return /^127\./.test(normalized) || /^::ffff:127\./.test(normalized);
}

export function buildKeystrokeCommand(
  shortcutInput,
  platform = process.platform,
) {
  const entry = resolveShortcutKey(shortcutInput);
  if (!entry) {
    throw new Error(`Unsupported or invalid shortcut key "${shortcutInput}"`);
  }

  if (platform === "darwin") {
    return {
      file: "osascript",
      args: [
        "-e",
        `tell application "System Events" to key code ${entry.macKeyCode}`,
      ],
      options: { timeout: EXEC_TIMEOUT_MS },
    };
  }

  if (platform === "win32") {
    const psEscaped = entry.winSendKeys.replaceAll("'", "''");
    return {
      file: "powershell.exe",
      args: [
        "-NoProfile",
        "-NonInteractive",
        "-WindowStyle",
        "Hidden",
        "-Command",
        `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${psEscaped}')`,
      ],
      options: { timeout: EXEC_TIMEOUT_MS, windowsHide: true },
    };
  }

  if (platform === "linux") {
    return {
      file: "xdotool",
      args: ["key", "--clearmodifiers", entry.xdotoolKey],
      options: { timeout: EXEC_TIMEOUT_MS },
    };
  }

  throw new Error(
    `Local OS keystroke injection is not supported on platform "${platform}"`,
  );
}

export async function sendLocalKeystroke(
  shortcutInput,
  { platform = process.platform, execFileFn = execFileAsync } = {},
) {
  const cmd = buildKeystrokeCommand(shortcutInput, platform);
  try {
    await execFileFn(cmd.file, cmd.args, cmd.options);
  } catch (err) {
    const stderr = String(err?.stderr || "");
    const message = String(err?.message || err);

    if (
      platform === "darwin" &&
      /not allowed|assistive access|1002/i.test(`${stderr}\n${message}`)
    ) {
      throw new Error(
        "macOS blocked sending the PiP shortcut. Grant Companion permission in System Settings → Privacy & Security → Device Control and Data Access (macOS 27.0–27.2), System & App Protection Override (macOS 27.3+), or Accessibility (macOS 26 and earlier), plus Automation → System Events if prompted.",
      );
    }

    if (platform === "linux" && err?.code === "ENOENT") {
      throw new Error(
        "xdotool is required to send local hotkeys on Linux. Install it with: sudo apt install xdotool",
      );
    }

    const detail = stderr.trim() || message;
    throw new Error(detail);
  }
}

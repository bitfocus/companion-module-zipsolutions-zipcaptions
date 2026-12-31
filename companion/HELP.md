# Zip Captions for Bitfocus Companion

Control [Zip Captions](https://zipcaptions.app) via the **Zip Captions Companion Chrome Extension (v4.0+)**.

> **Backward compatibility:** Existing buttons using the legacy `Send Command` action and `caption_state` / `last_word` variables continue to work unchanged, and older v3.0 extensions remain supported for Toggle Listen and Play/Pause.

## Setup

1. Install the Zip Captions Companion Chrome Extension (v4.0+): https://tinyurl.com/zipcompanion
2. Open the extension popup in Chrome and set the **Companion Host**, **Port** (default `8082`), and **Protocol** (`ws` or `wss`).
   - Because the extension connects out from Chrome, you can run Companion either on the **same computer** (`localhost`) or on a **remote LAN host** such as CompanionPi.
3. Open `https://zipcaptions.app` in Chrome. Optionally pin a specific tab in the extension popup when multiple Zip Captions tabs are open.

## Actions

### Core Controls

- **Listen: Start / Stop / Toggle** (works across all 11 UI languages, Web Speech & Azure)
- **Recognition: Pause / Resume / Toggle**
- **Clear Caption Screen** (clears history + live line across local view, broadcast peers, and OBS)
- **Send Command (Legacy)** (`TOGGLE_LISTEN` / `PLAY_PAUSE`)

### Translation

- **Enable / Disable / Toggle Translation**
- **Set Display Mode** (`Off`, `Split View`, `Translated Only`, `Original Only`, or `Cycle`)
- **Set Target Language** (17 supported languages)
- **Split Orientation** (`Stacked`, `Side-by-Side`, or `Toggle`)
- **Swap Caption Panes**

### Document Picture-in-Picture & Fullscreen

- **Document PiP: Open / Close / Toggle** (one-button toggle for Chrome's always-on-top Document PiP overlay; optional shortcut override and focus settle delay)
- **Document PiP: Set Feed Content** (`Original`, `Translated`, `Split`, or `Cycle`)
- **Document PiP: Close (Return to Window)**
- **DOM Fullscreen: Exit**

> **Browser Security Note:** Chrome requires a trusted user gesture to _open_ Document PiP (`requestWindow()`), _enter_ DOM fullscreen (`requestFullscreen()`), or perform a _first-time_ on-device translation model download.
>
> - **Opening Document PiP (same machine):** **Document PiP: Open / Close / Toggle** automatically focuses the Zip Captions tab, blurs any active input, and sends the OS keystroke matching your configured `togglePip` shortcut (default `I`, auto-synced from Zip Captions). Note: captions must be started (**Listen** clicked at least once) on `/` or `/stream` for Zip Captions to open the PiP overlay.
>   - **macOS:** Grant Companion permission once in `System Settings → Privacy & Security → Device Control and Data Access` (macOS 27.0–27.2), `System & App Protection Override` (macOS 27.3+), or `Accessibility` (macOS 26 and earlier), plus `Automation → System Events` if prompted.
>   - **Windows:** Uses built-in PowerShell `SendKeys` (no extra install required).
>   - **Linux:** Requires `xdotool` (e.g., `sudo apt install xdotool`).
> - **Opening Document PiP (remote CompanionPi):** Closing PiP works over WebSocket from any machine, but OS keystroke opening only works when Companion and Chrome run on the same computer. For remote rigs, chain **Browser: Focus Zip Captions Tab** with **Bitfocus Listener** or **VICREO Listener** on the Chrome machine.
> - To get **gesture-free fullscreen**, use **Window: Set Window State → Toggle Window Fullscreen**.
> - Already-downloaded translation pairs switch seamlessly from Companion; buttons highlight amber if a pair needs a one-time download click inside Chrome.

### Display & Layout

- **Text Size** (`Increase` / `Decrease`)
- **Line Height** (`Increase` / `Decrease`)
- **History Lines** (`Increase` / `Decrease`)
- **Text Flow Direction** (`Bottom-Up`, `Top-Down`, or `Toggle`)

### Browser, Window & Broadcast

- **Focus / Open Zip Captions Tab**, **Navigate Tab to Route**, **Reload Tab**
- **Window State** (`Toggle Fullscreen`, `Fullscreen`, `Normal`, `Maximized`, `Minimized`)
- **Window Popout / Dock** (chromeless popup window with optional width, height, X, Y bounds)
- **Broadcast: Start Broadcast** (opens `/stream?tabIndex=1`, optionally chooses default/anonymous/specific room ID, join-code mode, and auto-accepts the one-time peer notice)
- **Broadcast: Start / End Toggle** (one-button broadcast toggle showing the live join code when active)
- **Broadcast: End Broadcast** (with optional auto-confirm)

> **Audio Meter Note:** `audio_level` (`0–100%` RMS magnitude) is sampled at ~10 Hz with peak hold from Zip Captions' existing desktop Web Audio meter—no extra microphone prompt is needed. Because Zip Captions drives its meter with `requestAnimationFrame`, Chrome throttles updates if the Zip Captions tab is completely hidden behind another tab; keep it visible, popped out, or in Document PiP for full responsiveness.

## Feedbacks

- `caption_state` (`running`, `paused`, `stopped`, `error`, `unknown`)
- `extension_connected` (optional: require Zip Captions tab open)
- `audio_meter` (advanced RGBA segmented green/amber/red VU bar with peak hold: `bar_bottom`, `bar_right`, `full_meter`)
- `audio_level_threshold` (highlight when audio level is `>=` or `<=` a threshold %, e.g. hot/clipping alert)
- `audio_silence` (warning when captions/broadcast are live but audio level stays below threshold)
- `tab_route`, `caption_activity` (pulse on new words)
- `translation_enabled`, `translation_mode`, `translation_target_language`, `translation_orientation`, `translation_pane_order`, `translation_model_status`
- `pip_active`, `pip_content`, `fullscreen_active`
- `text_flow`, `obs_status`, `obs_feed`, `broadcast_active`, `transcription_enabled`, `shortcuts_enabled`

## Variables

- **Connection & Browser:** `connection_state`, `tab_open`, `tab_focused`, `tab_route`, `window_state`, `is_popout`
- **Recognition & Audio:** `caption_state`, `recognition_error`, `recognition_engine`, `spoken_language`, `spoken_dialect`, `audio_level`, `audio_active`
- **Captions:** `last_word`, `last_translated_word`, `live_text`, `live_translated_text`, `last_line`, `last_translated_line`
- **Translation:** `translation_enabled`, `translation_mode`, `target_language`, `split_orientation`, `pane_order`, `translation_model_status`, `translation_download_progress`
- **PiP & Display:** `pip_supported`, `pip_active`, `pip_content`, `toggle_pip_shortcut`, `fullscreen_active`, `text_size`, `line_height`, `render_history`, `text_flow`, `theme`, `font_family`, `shortcuts_enabled`
- **OBS & Broadcast:** `obs_status`, `obs_feed`, `broadcast_active`, `broadcast_room_id`, `broadcast_join_code`, `broadcast_viewers`, `transcription_enabled`

## Presets

Drag-and-drop Stream Deck button presets are included under: **Core Controls**, **Translation**, **Translation Languages**, **Document PiP**, **Display & Layout**, **Window & Browser**, and **OBS & Broadcast**.

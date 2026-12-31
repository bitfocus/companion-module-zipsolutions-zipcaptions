# Zip Captions Bitfocus Companion Module

Control [Zip Captions](https://zipcaptions.app) from Bitfocus Companion using the **Zip Captions Companion Chrome Extension (v4.0+)**.

- Extension: https://tinyurl.com/zipcompanion
- Module setup & custom module instructions: https://github.com/bitfocus/companion/wiki/How-to-use-a-module-that-is-not-included-in-Companion-build
- Includes a one-button **Document PiP: Open / Close / Toggle** action (auto-detects Zip Captions' `togglePip` shortcut for same-machine OS hotkey opening; requires Device Control and Data Access / System & App Protection Override / Accessibility on macOS and `xdotool` on Linux).
- Supports **Broadcast: Start / Toggle / End** (room selection, join code toggle, connected viewer count) and a live graphical **Audio Level VU Meter** (`imageBuffer` with peak hold, plus clipping and silence warnings).
- Full action, feedback, variable, preset, and LAN/CompanionPi instructions are in [`companion/HELP.md`](./companion/HELP.md).

## Development

```bash
yarn install
yarn build
yarn lint
yarn test
```

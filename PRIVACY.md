# Privacy Policy — Native Speed for YouTube

**Effective date:** December 17, 2026  
**Project repository:** https://github.com/marodriguezd/youtube-native-speed

## Summary

**Native Speed for YouTube does not collect, store remotely, share, or sell any personal data, browsing history, analytics, or telemetry.**

## Data Stored Locally

The extension uses your browser's local extension storage (`storage.local`) strictly on your device to save your preferences:

- Extension enabled/disabled state
- Slider minimum/maximum speed and step increment
- Custom speed preset buttons
- Keyboard shortcut, mouse wheel, and speed-memory mode preferences
- Current active-tab speed in `sessionStorage` (default: per-session only, starting fresh at `1.0x` in new tabs/sessions)
- Last playback speed in `storage.local` (only when *Always (global)* memory mode is enabled)

This data never leaves your browser.

## Permissions Used

- **`storage`:** Saves and reads your local preferences and last playback speed.
- **`activeTab`:** Connects the toolbar popup to the active tab *only when you click the extension icon*, allowing live playback speed control for the current video.
- **YouTube host access (`youtube.com`, `m.youtube.com`, `youtube-nocookie.com`):** Injects the content script solely to upgrade YouTube's playback speed panel and keyboard shortcuts on YouTube video pages.

## Network Requests & Third Parties

This extension makes **zero external network requests**, includes **zero third-party SDKs**, and runs **no remote code**.

## Contact

For privacy questions or source code audits, open an issue at https://github.com/marodriguezd/youtube-native-speed/issues.

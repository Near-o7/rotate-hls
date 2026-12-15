<p align="center">
  <img src="macOS/Assets.xcassets/AppIcon.appiconset/icono-256@1x.png" width="128" height="128" alt="Rotate HLS logo">
</p>

<h1 align="center">Rotate HLS</h1>

<p align="center">
  A Safari extension for macOS that rotates the video of HLS playlists (<code>.m3u8</code>) opened directly in Safari.
</p>

---

Safari plays `.m3u8` playlists natively, but it can't rotate the picture. Videos recorded in portrait or with the wrong orientation show up sideways. Rotate HLS adds a small panel and keyboard shortcuts to rotate the video by 90° in either direction, in fullscreen too.

## Features

- Rotate the video 90° left or right, and reset it to its original orientation.
- Works in the window and in fullscreen, and keeps the orientation when entering or leaving fullscreen.
- The picture stays centered and scales to fit the available space without distortion.
- **Fixed controls** mode: Safari's native playback bar stays horizontal while the video is rotated.
- The panel starts hidden and appears with a shortcut, so it stays out of the way.
- Runs only on URLs ending in `.m3u8` and leaves every other page alone.
- Available in English and Spanish: the app and the panel follow your system language, and fall back to English for any other language.
- No dependencies, no build step for the JavaScript, and no network requests.

## Shortcuts

| Action | Button | Shortcut |
| --- | --- | --- |
| Rotate 90° left | ↶ | ⌥← |
| Rotate 90° right | ↷ | ⌥→ |
| Reset to original orientation | ⟲ | ⌥0 |
| Enter or exit fullscreen | ⛶ | ⌥F |
| Show or hide the panel | | ⌥G |
| Toggle horizontal controls | Fixed controls | ⌥C |

**Esc** exits fullscreen. A more detailed user guide is available in Spanish: [`RotateHLS/LEEME.md`](RotateHLS/LEEME.md).

## Requirements

- macOS 13 or later.
- Safari with the web developer features enabled.
- Xcode, to build the container app.

## Installation

### Option 1: build the app (recommended)

1. Clone the repository and build:

   ```sh
   git clone https://github.com/Near-o7/rotate-hls.git
   cd rotate-hls
   xcodebuild -project RotateHLS.xcodeproj -scheme "Rotate HLS" -derivedDataPath build build
   open build/Build/Products/Release/RotateHLS.app
   ```

   You can also open `RotateHLS.xcodeproj` in Xcode and run the **Rotate HLS** scheme.

2. In Safari, open **Settings → Advanced** and turn on **Show features for web developers**.
3. In the **Developer** tab, turn on **Allow unsigned extensions**.
4. In **Settings → Extensions**, turn on **Rotate HLS**. The app has a button that opens this screen directly.

The app is signed for local use only ("Sign to Run Locally"), so Safari asks you to turn on **Allow unsigned extensions** again every time it restarts.

### Option 2: temporary extension, no Xcode

1. Turn on **Show features for web developers**, as in step 2 above.
2. In **Settings → Developer**, choose **Add Temporary Extension…** and select the `RotateHLS` folder.

Safari removes temporary extensions when it quits or after 24 hours.

## Usage

1. Open an HTTP or HTTPS URL ending in `.m3u8` in Safari. URLs with query parameters work too.
2. If Safari asks for permission on the site, grant it and reload the tab.
3. Press **⌥G** to show the panel, or use the shortcuts directly.

To try it out, use [Apple's sample HLS playlist](https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8).

## Project structure

```
RotateHLS/                Web extension (Manifest V3)
  manifest.json
  rotate.js               Panel, shortcuts and rotation logic
  rotate.css
  images/               Extension icons
  _locales/             Panel texts in English (en) and Spanish (es)
  LEEME.md              User guide (Spanish)
macOS/                  macOS container app
  RotateHLSApp.swift      Window with instructions to enable the extension
  SafariWebExtensionHandler.swift
  Assets.xcassets/      App icon
  Localizable.xcstrings App texts in English and Spanish
  generar-icono.swift   Draws the logo and generates every icon
RotateHLS.xcodeproj       Xcode project (app + extension)
```

## Logo

The logo is drawn in code in [`macOS/generar-icono.swift`](macOS/generar-icono.swift). To change the design or colors, edit that file and regenerate the app and extension icons from the repository root:

```sh
swift macOS/generar-icono.swift
```

# Ink on Page

Write, draw and do rough work directly on top of any web page. A browser extension for Chrome and Edge.

## Features

- Pen in red, blue or green
- Eraser, plus an area eraser: circle some ink to delete it
- Stylus support: pressure-sensitive strokes, eraser end and palm rejection
- Ink scrolls with the page
- Switch drawing off to click and use the page, without losing your ink

## Install

1. Download the ZIP from this repository's **Releases** page(https://github.com/vyenkatesh909/ink-on-page/releases/tag/v1.0) and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the folder that contains `manifest.json`.
5. Pin **Ink on Page** to the toolbar (optional).

Keep the folder after installing. The browser loads the extension from it.

## How to use

Click the toolbar icon or press `Alt+Shift+D` to open the ink layer.

| Control | What it does |
|---|---|
| ✏️ On / 🖱️ Off (`Alt+D`) | Switch between drawing and using the page |
| ● ● ● | Pick red, blue or green |
| 🧽 | Eraser |
| ⭕ | Area eraser |
| Clear | Delete all ink |
| ✕ (`Alt+Shift+D`) | Close the ink layer |

To change the open/close shortcut, go to `chrome://extensions/shortcuts`.

## Permissions and privacy

| Permission | Why it is needed |
|---|---|
| `activeTab` | Access the current tab only when you click the icon or use the shortcut |
| `scripting` | Add the drawing layer to that tab |

The extension makes no network requests and collects or stores no data.

## Limitations

- Ink is not saved. Closing the layer or reloading the page erases it.
- It does not run on browser pages such as `chrome://` or on the Chrome Web Store, and may not work in the built-in PDF viewer.
- For local files, enable **Allow access to file URLs** in the extension's details.
- The drawing area is sized when opened (up to 15,000 px tall). Reopen it if the page grows or the window is resized; this clears the ink.
- On pages that scroll inside an inner panel, ink does not move with that panel.

## Project structure

```
manifest.json    Extension settings
background.js    Handles the icon click and shortcut
content.js       Drawing layer and toolbar
icons/           Extension icons
```

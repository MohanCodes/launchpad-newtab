# Launchpad New Tab - Chrome Extension

A minimal, keyboard-driven new tab page with customizable shortcuts.

## Features

- ⌨️ **Keyboard-first navigation** - Press single keys to activate shortcuts
- 🔍 **Quick search** - Built-in search shortcuts (Google, YouTube, and more)
- ⚡ **Sub-keys** - Chain keys together for more shortcuts (e.g., `g` then `h` for GitHub)
- 🎨 **Clean, dark interface** - Minimal design that stays out of your way
- 💾 **Import/Export** - Share shortcuts between devices
- 🕐 **Live clock** - Always know what time it is

## Installation

### Chrome/Edge/Brave

1. Download or clone this folder to your computer
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the folder containing these files
6. Open a new tab - you should see Launchpad!

### Firefox

Firefox requires a signed extension. For development:
1. Go to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select the `manifest.json` file

Note: Temporary add-ons are removed when Firefox restarts.

## Usage

### Basic Shortcuts

Press a key to activate a shortcut:
- `g` - Google search
- `y` - YouTube search

Add your own in Settings (⚙️ icon).

### Types of Shortcuts

**Search shortcuts** - Press the key, type your query, press Enter
- Example: `g` → type "cute dogs" → Enter

**Direct shortcuts** - Press the key, instantly navigate to URL
- Example: Add `h` → `https://github.com` to jump straight to GitHub

**Sub-key shortcuts** - Chain two keys for more options
- Example: `g` then `h` for GitHub, `g` then `m` for Gmail

### Managing Shortcuts

1. Click the ⚙️ gear icon
2. Add, edit, or remove shortcuts
3. Click "Save"

**Fields:**
- **Key** - Single letter (a-z)
- **Sub** - Optional second key for chaining
- **Type** - "Search" (needs query) or "Direct" (instant navigation)
- **Label** - Display name
- **URL** - Use `%s` as placeholder for search query

### Import/Export

Share shortcuts between devices:
1. Click ⚙️ → "Export"
2. Select shortcuts to export
3. Download JSON file
4. On another device: ⚙️ → "Import" → Choose file

## Customization

All shortcuts are stored in your browser's localStorage. Your data never leaves your device.

## Tips

- Use single letters for your most-used sites
- Use sub-keys to group related shortcuts (e.g., `g` for Google services)
- Keep labels short for the cleanest interface
- Press `Escape` or `Backspace` to cancel at any time

## Default Shortcuts

- `g` - Google search
- `y` - YouTube search

## License
Free to use and modify! Please credit [MohanCodes](https://github.com/MohanCodes/) at the top of your markdown file.

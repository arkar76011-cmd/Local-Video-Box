# 🎬 Local Video Box

**Local Video Box** is a lightweight, offline desktop video player, real-time codec inspector, and 5×5 Full HD thumbnail generator built with Python (`pywebview`) and modern web technologies (HTML5, CSS3, Vanilla JavaScript).

It streams local video files directly via an embedded multi-threaded HTTP range server, allowing smooth playback using your operating system's native codecs without needing an internet connection.

---

## ✨ Key Features

- **Offline Local Streaming:** Built-in local HTTP server with byte-range (`206 Partial Content`) support for instant seeking across large video files.
- **Folder & Batch Playlist:** Load entire folders (including subfolders) or multiple video files with automatic alphabetical sorting and `Auto Next` playback.
- **5×5 Full HD Thumbnail Grid Generator:** Automatically extracts 25 evenly spaced frames across the video timeline into a crisp `1920×1080` contact sheet with adjustable JPEG compression levels (`1` to `9`).
- **Instant Frame Screenshot:** Capture full-resolution PNG screenshots of the current video frame with a single click.
- **MediaInfo & Live Stream Stats:** Displays video resolution, quality tier (`4K UHD`, `1080p FHD`, etc.), aspect ratio, orientation, container/MIME info, codec estimates, and real-time decoded/dropped frame & bitrate statistics.
- **Subtitle Support:** Load `.srt` or `.vtt` subtitle files (with automatic `.srt` to `WebVTT` conversion).
- **Custom Fullscreen Experience:** Auto-hiding overlay controls, top-right window controls (Minimize, Exit Fullscreen, Close), and keyboard shortcuts.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `Arrow Left` / `Home` | Previous Video Track |
| `Arrow Right` / `End` | Next Video Track |
| `Arrow Up` | Volume Up (+5%) |
| `Arrow Down` | Volume Down (-5%) |

---

## 🛠️ Tech Stack

- **Backend:** Python 3, `pywebview`, `http.server` (`ThreadingHTTPServer`)
- **Frontend:** HTML5 Video API, HTML5 Canvas, Vanilla JavaScript, Custom CSS & Tailwind CSS
- **Packaging:** PyInstaller (`.spec` configured for standalone Windows `.exe`)

---

## 🚀 Getting Started

### 1. Prerequisites
Make sure you have **Python 3.10+** installed on your system.

### 2. Installation
Clone the repository and install the required dependencies:

```bash
git clone https://github.com/arkar76011-cmd/local-video-box.git
cd local-video-box
pip install -r requirements.txt
```

### 3. Run the Application
```bash
python app.py
```

---

## 📦 Building Standalone Executable (Windows)

This repository includes a pre-configured `Local Video Box.spec` file. To package the app into a standalone `.exe`:

```bash
pyinstaller "Local Video Box.spec"
```
The compiled executable will be generated inside the `dist/` folder.

---

## 📂 Project Structure

```text
├── app.py                  # Python backend, local range HTTP server & pywebview bridge
├── LVB.html                # Main desktop UI layout
├── LVB.css                 # Custom styling & fullscreen overlay transitions
├── LVB.js                  # Player logic, 5x5 canvas generator & live telemetry
├── tailwind.css            # Compiled utility CSS styles
├── app_icon.ico            # Application icon
├── Local Video Box.spec    # PyInstaller build configuration
├── requirements.txt        # Python dependencies
└── .gitignore              # Git ignore rules
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

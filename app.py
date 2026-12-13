import mimetypes
import os
import re
import socket
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

import webview

ALLOWED_VIDEO_EXTS = {
    ".mp4", ".webm", ".ogg", ".ogv", ".mov", ".m4v",
    ".mkv", ".avi", ".3gp", ".flv", ".wmv", ".hevc", ".h265", ".ts"
}

STREAM_CHUNK_SIZE = 524288  # 512 KB


def resource_path(relative_name: str) -> str:
    candidates = []
    if hasattr(sys, "_MEIPASS"):
        candidates.append(os.path.join(sys._MEIPASS, relative_name))
    exe_dir = os.path.dirname(os.path.abspath(sys.argv[0]))
    candidates.append(os.path.join(exe_dir, relative_name))
    candidates.append(os.path.join(os.path.abspath("."), relative_name))
    for p in candidates:
        if p and os.path.isfile(p):
            return p
    return candidates[0]


def get_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def is_safe_video_file(file_path: str) -> bool:
    if not file_path:
        return False
    norm_path = os.path.abspath(os.path.normpath(file_path))
    if not os.path.isfile(norm_path):
        return False
    _, ext = os.path.splitext(norm_path)
    return ext.lower() in ALLOWED_VIDEO_EXTS


def collect_videos_from_folder(folder_path: str) -> list[dict]:
    items = []
    root_abs = os.path.abspath(os.path.normpath(folder_path))
    for current_root, _, files in os.walk(root_abs):
        for fname in sorted(files, key=lambda s: s.lower()):
            _, ext = os.path.splitext(fname)
            if ext.lower() in ALLOWED_VIDEO_EXTS:
                full_p = os.path.join(current_root, fname)
                rel_p = os.path.relpath(full_p, root_abs)
                try:
                    stat = os.stat(full_p)
                    size = stat.st_size
                    mtime = stat.st_mtime * 1000
                except OSError:
                    size = 0
                    mtime = 0
                items.append({
                    "path": full_p,
                    "name": fname,
                    "relativePath": rel_p.replace(os.sep, "/"),
                    "size": size,
                    "lastModified": mtime,
                })
    items.sort(key=lambda x: x["relativePath"].lower())
    return items



def _set_win_fullscreen_chrome(window, fullscreen: bool):
    if sys.platform != "win32" or not window:
        return
    try:
        import ctypes
        from ctypes import wintypes

        user32 = ctypes.windll.user32
        GWL_STYLE = -16
        WS_CAPTION = 0x00C00000
        WS_THICKFRAME = 0x00040000
        WS_MINIMIZEBOX = 0x00020000
        WS_MAXIMIZEBOX = 0x00010000
        SWP_NOMOVE = 0x0002
        SWP_NOSIZE = 0x0001
        SWP_NOZORDER = 0x0004
        SWP_NOOWNERZORDER = 0x0200
        SWP_FRAMECHANGED = 0x0020

        hwnd = None
        for attr in ("hwnd", "native", "_hwnd"):
            val = getattr(window, attr, None)
            if isinstance(val, int) and val:
                hwnd = val
                break
        if not hwnd:
            hwnd = user32.FindWindowW(None, "Local Video Box")
        if not hwnd:
            return

        style = user32.GetWindowLongW(hwnd, GWL_STYLE)
        if not style:
            return

        if fullscreen:
            new_style = style & ~(WS_CAPTION | WS_THICKFRAME | WS_MINIMIZEBOX | WS_MAXIMIZEBOX)
        else:
            new_style = style | WS_CAPTION | WS_THICKFRAME | WS_MINIMIZEBOX | WS_MAXIMIZEBOX

        if new_style != style:
            user32.SetWindowLongW(hwnd, GWL_STYLE, new_style)
            user32.SetWindowPos(
                hwnd,
                0,
                0,
                0,
                0,
                0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER | SWP_NOOWNERZORDER | SWP_FRAMECHANGED,
            )
    except Exception:
        pass


class DesktopBridge:
    def __init__(self, port: int):
        self.port = port
        self.window = None

    def get_server_info(self):
        return {
            "port": self.port,
        }

    def set_fullscreen(self, enabled: bool):
        _set_win_fullscreen_chrome(self.window, bool(enabled))
        return True

    def minimize_window(self):
        if not self.window:
            return False
        try:
            if hasattr(self.window, "minimize"):
                self.window.minimize()
            return True
        except Exception:
            return False

    def close_window(self):
        if not self.window:
            return False
        try:
            if hasattr(self.window, "destroy"):
                self.window.destroy()
            elif hasattr(self.window, "close"):
                self.window.close()
            return True
        except Exception:
            return False

    def pick_videos(self):
        if not self.window:
            return []
        result = self.window.create_file_dialog(
            webview.OPEN_DIALOG,
            allow_multiple=True,
            file_types=(
                "Video Files (*.mp4;*.mkv;*.avi;*.mov;*.webm;*.m4v;*.ts;*.hevc;*.h265;*.flv;*.wmv;*.3gp)",
                "All files (*.*)",
            ),
        )
        if not result:
            return []
        items = []
        for p in sorted(result, key=lambda s: s.lower()):
            if is_safe_video_file(p):
                try:
                    stat = os.stat(p)
                    size = stat.st_size
                    mtime = stat.st_mtime * 1000
                except OSError:
                    size = 0
                    mtime = 0
                fname = os.path.basename(p)
                items.append({
                    "path": os.path.abspath(p),
                    "name": fname,
                    "relativePath": fname,
                    "size": size,
                    "lastModified": mtime,
                })
        return items

    def pick_folder(self):
        if not self.window:
            return []
        result = self.window.create_file_dialog(webview.FOLDER_DIALOG)
        if not result:
            return []
        folder = result[0] if isinstance(result, (list, tuple)) else result
        if not folder or not os.path.isdir(folder):
            return []
        return collect_videos_from_folder(folder)


def make_handler(base_dir: str):
    class LocalVideoBoxHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format, *args):
            pass

        def _send_headers(self, status: int, content_type: str, content_length: int | None = None, extra: dict | None = None):
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Cache-Control", "no-store")
            self.send_header("Access-Control-Allow-Origin", "*")
            if content_length is not None:
                self.send_header("Content-Length", str(content_length))
            if extra:
                for k, v in extra.items():
                    self.send_header(k, v)
            self.end_headers()

        def _serve_file_with_range(self, file_path: str, mime_type: str):
            try:
                file_size = os.path.getsize(file_path)
            except OSError:
                self._send_headers(404, "text/plain; charset=utf-8", 14)
                self.wfile.write(b"File not found")
                return

            range_header = self.headers.get("Range")
            start = 0
            end = file_size - 1
            status_code = 200

            if range_header:
                m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
                if m:
                    s_str, e_str = m.group(1), m.group(2)
                    if s_str:
                        start = int(s_str)
                        end = int(e_str) if e_str else file_size - 1
                    elif e_str:
                        suffix_len = int(e_str)
                        start = max(0, file_size - suffix_len)
                        end = file_size - 1
                    if start >= file_size or start > end:
                        self._send_headers(416, mime_type, 0, {"Content-Range": f"bytes */{file_size}"})
                        return
                    end = min(end, file_size - 1)
                    status_code = 206

            length = end - start + 1
            extra_headers = {"Accept-Ranges": "bytes"}
            if status_code == 206:
                extra_headers["Content-Range"] = f"bytes {start}-{end}/{file_size}"

            self._send_headers(status_code, mime_type, length, extra_headers)

            try:
                with open(file_path, "rb") as f:
                    f.seek(start)
                    remaining = length
                    while remaining > 0:
                        chunk = f.read(min(STREAM_CHUNK_SIZE, remaining))
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        remaining -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass

        def do_GET(self):
            parsed = urlparse(self.path)
            path = parsed.path

            if path in ("/", "/LVB.html"):
                html_path = resource_path("LVB.html")
                if not os.path.isfile(html_path):
                    msg = b"LVB.html not found"
                    self._send_headers(404, "text/plain; charset=utf-8", len(msg))
                    self.wfile.write(msg)
                    return
                with open(html_path, "rb") as f:
                    data = f.read()
                self._send_headers(200, "text/html; charset=utf-8", len(data))
                self.wfile.write(data)
                return

            if path == "/tailwind.css":
                css_path = resource_path("tailwind.css")
                if os.path.isfile(css_path):
                    with open(css_path, "rb") as f:
                        data = f.read()
                    self._send_headers(200, "text/css; charset=utf-8", len(data))
                    self.wfile.write(data)
                else:
                    self._send_headers(200, "text/css; charset=utf-8", 0)
                return

            if path == "/LVB.css":
                lvb_css_path = resource_path("LVB.css")
                if os.path.isfile(lvb_css_path):
                    with open(lvb_css_path, "rb") as f:
                        data = f.read()
                    self._send_headers(200, "text/css; charset=utf-8", len(data))
                    self.wfile.write(data)
                else:
                    self._send_headers(200, "text/css; charset=utf-8", 0)
                return

            if path == "/LVB.js":
                js_path = resource_path("LVB.js")
                if os.path.isfile(js_path):
                    with open(js_path, "rb") as f:
                        data = f.read()
                    self._send_headers(200, "application/javascript; charset=utf-8", len(data))
                    self.wfile.write(data)
                else:
                    self._send_headers(404, "text/plain; charset=utf-8", 13)
                    self.wfile.write(b"LVB.js missing")
                return

            if path == "/stream":
                qs = parse_qs(parsed.query)
                raw_file = qs.get("file", [""])[0]
                file_path = os.path.abspath(os.path.normpath(unquote(raw_file)))

                if not is_safe_video_file(file_path):
                    msg = b"Invalid or unsupported video file path"
                    self._send_headers(400, "text/plain; charset=utf-8", len(msg))
                    self.wfile.write(msg)
                    return

                _, ext = os.path.splitext(file_path)
                ext_l = ext.lower()
                ctype, _ = mimetypes.guess_type(file_path)
                mime = ctype or ("video/webm" if ext_l == ".webm" else "video/mp4")
                self._serve_file_with_range(file_path, mime)
                return

            rel = unquote(path.lstrip("/"))
            candidate = os.path.abspath(os.path.normpath(os.path.join(base_dir, rel)))
            if candidate.startswith(os.path.abspath(base_dir)) and os.path.isfile(candidate):
                ctype, _ = mimetypes.guess_type(candidate)
                with open(candidate, "rb") as f:
                    data = f.read()
                self._send_headers(200, ctype or "application/octet-stream", len(data))
                self.wfile.write(data)
                return

            msg = b"Not found"
            self._send_headers(404, "text/plain; charset=utf-8", len(msg))
            self.wfile.write(msg)

    return LocalVideoBoxHandler


def start_local_server(port: int, base_dir: str) -> ThreadingHTTPServer:
    handler = make_handler(base_dir)
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def hide_windows_console():
    if sys.platform != "win32":
        return
    try:
        import ctypes
        import subprocess

        kernel32 = ctypes.windll.kernel32
        user32 = ctypes.windll.user32
        hwnd = kernel32.GetConsoleWindow()

        # If launched with python.exe and --no-console-reexec hasn't run yet, re-spawn with pythonw.exe / DETACHED_PROCESS
        if hwnd and "--no-console" not in sys.argv:
            exe_dir = os.path.dirname(sys.executable)
            pythonw = os.path.join(exe_dir, "pythonw.exe")
            script_abs = os.path.abspath(__file__)
            new_args = [script_abs, "--no-console"] + [a for a in sys.argv[1:] if a != "--no-console"]
            if os.path.isfile(pythonw):
                subprocess.Popen(
                    [pythonw] + new_args,
                    close_fds=True,
                    creationflags=getattr(subprocess, "DETACHED_PROCESS", 0) | getattr(subprocess, "CREATE_NO_WINDOW", 0),
                )
                os._exit(0)

        if hwnd:
            user32.ShowWindow(hwnd, 0)  # SW_HIDE
            kernel32.FreeConsole()
    except Exception:
        pass


if __name__ == "__main__":
    hide_windows_console()
    app_dir = os.path.dirname(os.path.abspath(sys.argv[0]))
    if not os.path.isfile(os.path.join(app_dir, "LVB.html")):
        app_dir = os.path.abspath(".")

    port = get_free_port()
    server = start_local_server(port, app_dir)
    bridge = DesktopBridge(port)

    try:
        window = webview.create_window(
            title="Local Video Box",
            url=f"http://127.0.0.1:{port}/",
            width=1280,
            height=820,
            min_size=(960, 640),
            background_color="#060a12",
            js_api=bridge,
        )
        bridge.window = window

        def on_loaded():
            window.evaluate_js(f"window.__LVB_PORT__ = {port};")

        window.events.loaded += on_loaded
        webview.start()
    finally:
        server.shutdown()
        server.server_close()

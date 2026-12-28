"""Serve only the Assessor PWA runtime assets, never the repository itself."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parent.parent
ASSETS = {
    "index.html", "manifest.webmanifest", "sw.js", "adsbdb.js", "app.js",
    "assessor-core.js", "docking-icon.svg", "icon-192.png", "icon-512.png",
    "mictronics-data.js", "patch-icon-192.png", "patch-icon-512.png",
    "assessor-icon-192.png", "assessor-icon-512.png",
    "style-assessor.css", "style-extra.css", "style-final.css", "style.css",
    "update-ui.js", "vdgs-sync.js", "vrs-data.js", "DATABASE-BRON.txt",
}


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = unquote(urlsplit(self.path).path)
        name = "index.html" if path == "/" else path.removeprefix("/")
        if name not in ASSETS or not (ROOT / name).is_file() or (ROOT / name).is_symlink():
            self.send_error(404)
            return None
        self.path = "/" + name
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


if __name__ == "__main__":
    with ThreadingHTTPServer(("0.0.0.0", 8000), PreviewHandler) as server:
        print("Assessor preview: http://localhost:8000", flush=True)
        server.serve_forever()

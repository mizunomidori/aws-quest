#!/usr/bin/env python3
"""Cloud Practitioner クエスト（ローカル版）

Python標準ライブラリのみ。進捗はSQLiteに保存する。
既定では 127.0.0.1:8768 のみにバインドする（認証なしのためLAN公開しないこと）。
"""
import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE = Path(__file__).resolve().parent
STATIC = BASE / "static"
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE / "data"))
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8768"))

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
}


def db():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DATA_DIR / "progress.db")
    conn.execute(
        "CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)"
    )
    return conn


def load_progress():
    conn = db()
    try:
        row = conn.execute(
            "SELECT value FROM kv WHERE key = 'progress'"
        ).fetchone()
        return json.loads(row[0]) if row else {}
    finally:
        conn.close()


def save_progress(progress):
    conn = db()
    try:
        conn.execute(
            "INSERT INTO kv (key, value) VALUES ('progress', ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (json.dumps(progress, ensure_ascii=False),),
        )
        conn.commit()
    finally:
        conn.close()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/api/progress":
            return self.send_json({"progress": load_progress()})
        if path == "/":
            path = "/index.html"
        target = (STATIC / path.lstrip("/")).resolve()
        if STATIC.resolve() not in target.parents and target != STATIC.resolve():
            return self.send_json({"error": "not found"}, 404)
        if not target.is_file():
            return self.send_json({"error": "not found"}, 404)
        body = target.read_bytes()
        self.send_response(200)
        self.send_header(
            "Content-Type",
            CONTENT_TYPES.get(target.suffix, "application/octet-stream"),
        )
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path != "/api/progress":
            return self.send_json({"error": "not found"}, 404)
        length = int(self.headers.get("Content-Length", "0"))
        if length > 1024 * 1024:
            return self.send_json({"error": "too large"}, 413)
        try:
            payload = json.loads(self.rfile.read(length) or b"{}")
            progress = payload["progress"]
            if not isinstance(progress, dict):
                raise ValueError("progress must be an object")
        except Exception:
            return self.send_json({"error": "invalid json"}, 400)
        save_progress(progress)
        return self.send_json({"ok": True})


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Cloud Practitioner クエスト: http://{HOST}:{PORT}")
    server.serve_forever()

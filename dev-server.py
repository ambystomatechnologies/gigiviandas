#!/usr/bin/env python3
"""Servidor HTTP local sin caché para Gigi Viandas (uso con go.bat)."""

import http.server
import os
import socket
import socketserver
import sys
import threading
import time
import webbrowser

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))


class NoCacheHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def do_GET(self):
        # Evitar respuestas 304 Not Modified para asegurar recarga fresca siempre
        for hdr in ("If-Modified-Since", "If-None-Match"):
            if hdr in self.headers:
                del self.headers[hdr]
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


def find_free_port(start=8080, end=8099):
    for port in range(start, end + 1):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("0.0.0.0", port))
                return port
            except OSError:
                continue
    return 0


def get_lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return None


def main():
    no_open = "--no-open" in sys.argv
    preferred_port = 8080
    for arg in sys.argv[1:]:
        if arg.isdigit():
            preferred_port = int(arg)

    port = find_free_port(preferred_port, preferred_port + 20)
    if port == 0:
        print("Error: No se encontró un puerto libre.")
        sys.exit(1)

    url_local = f"http://localhost:{port}/"
    lan_ip = get_lan_ip()

    print("=" * 60)
    print("  GIGI VIANDAS — Servidor Local SIN CACHÉ")
    print("=" * 60)
    print(f"  PC (Local):   {url_local}")
    if lan_ip:
        print(f"  Celular WiFi: http://{lan_ip}:{port}/")
    print("  Headers:      Cache-Control: no-store, no-cache, max-age=0")
    print("  Detener:      Presioná Ctrl + C")
    print("=" * 60)

    if not no_open:
        def open_browser():
            time.sleep(0.6)
            webbrowser.open(f"{url_local}?v={int(time.time())}")

        threading.Thread(target=open_browser, daemon=True).start()

    with ReusableTCPServer(("0.0.0.0", port), NoCacheHTTPRequestHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido correctamente.")


if __name__ == "__main__":
    main()

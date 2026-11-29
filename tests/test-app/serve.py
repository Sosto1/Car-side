"""Spustí testovací aplikaci akceptačních testů Car-side.

Testy ovládají skutečnou aplikaci (src/index.html) v rámečku (iframe), proto
musí běžet přes HTTP ze stejného originu — z disku (file://) to prohlížeč
nedovolí. Server obslouží kořen repozitáře na http://127.0.0.1:8001.

Použití (z kořene repozitáře):
    python tests/test-app/serve.py              # spustí server a otevře prohlížeč
    python tests/test-app/serve.py --no-browser
"""
import functools
import http.server
import os
import socketserver
import sys
import webbrowser

PORT = 8001
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
URL = f"http://127.0.0.1:{PORT}/tests/test-app/index.html"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002 – podpis z knihovny
        pass

    def end_headers(self):
        # testy vždy načtou aktuální verzi aplikace
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    # konzole ve Windows (cp1252) neumí všechny české znaky — výpis nesmí shodit server
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(errors="replace")
        except (AttributeError, ValueError):
            pass

    handler = functools.partial(QuietHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"Testovací aplikace běží na {URL}")
        print("Ukončení: Ctrl+C")
        if "--no-browser" not in sys.argv:
            webbrowser.open(URL)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer byl ukončen.")


if __name__ == "__main__":
    main()

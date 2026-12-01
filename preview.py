#!/usr/bin/env python3
"""Local-only static preview with HTTP byte ranges for Safari video seeking."""
import argparse
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent

class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def send_head(self):
        self.byte_range = None
        path = self.translate_path(self.path)
        raw = self.headers.get('Range')
        if raw and os.path.isfile(path):
            size = os.path.getsize(path)
            match = re.fullmatch(r'bytes=(\d*)-(\d*)', raw.strip())
            if not match:
                self.send_error(416)
                return None
            start_s, end_s = match.groups()
            if not start_s and not end_s:
                self.send_error(416)
                return None
            start = int(start_s) if start_s else max(0, size-int(end_s))
            end = min(int(end_s),size-1) if start_s and end_s else size-1
            if start >= size or start > end:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.end_headers()
                return None
            source = open(path, 'rb')
            source.seek(start)
            self.byte_range = (start, end)
            self.send_response(206)
            self.send_header('Content-Type', self.guess_type(path))
            self.send_header('Content-Length', str(end-start+1))
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            self.end_headers()
            return source
        return super().send_head()

    def copyfile(self, source, outputfile):
        if self.byte_range:
            left = self.byte_range[1]-self.byte_range[0]+1
            while left > 0:
                chunk = source.read(min(128*1024, left))
                if not chunk:
                    break
                outputfile.write(chunk)
                left -= len(chunk)
        else:
            super().copyfile(source, outputfile)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8765)
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', args.port), PreviewHandler)
    print(f'ТОЧКА — локальный предпросмотр: http://127.0.0.1:{args.port}', flush=True)
    print('Для остановки нажмите Control+C.', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

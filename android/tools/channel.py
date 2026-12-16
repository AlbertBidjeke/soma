"""Produce one self-contained, versioned and authenticated Soma document."""
import argparse
import gzip
import re
import struct
from pathlib import Path

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

ROOT = Path(__file__).resolve().parents[2]
CHANNEL = ROOT / "android/channel.soma"
HEADER = b"SOMA-1\n"


def bundle():
    html = (ROOT / "index.html").read_text()
    html = re.sub('<link rel="(?:manifest|icon)"[^>]*>', '', html)
    html = html.replace('<link rel="stylesheet" href="style.css" />',
                        '<style>' + (ROOT / 'style.css').read_text() + '</style>')

    def script(match):
        code = (ROOT / match[1]).read_text()
        if match[1] == "app.js":
            code = code.split('if ("serviceWorker" in navigator')[0]
        return '<script>' + code + '</script>'

    return re.sub(r'<script src="([a-z]+\.js)"></script>', script, html).encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--keys", type=Path)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--html", type=Path)
    args = parser.parse_args()
    html = bundle()
    if args.html:
        args.html.write_bytes(html)
    previous = CHANNEL.read_bytes() if CHANNEL.exists() else b''
    if previous:
        version, = struct.unpack(">I", previous[7:11])
        public = serialization.load_der_public_key((ROOT / "android/updates.der").read_bytes())
        public.verify(previous[-384:], previous[:-384], padding.PKCS1v15(), hashes.SHA256())
        if gzip.decompress(previous[11:-384]) == html:
            print("Channel verified:", version)
            raise SystemExit(0)
    else:
        version = 0
    if args.check or not args.keys:
        raise SystemExit("Channel out of date")
    key = serialization.load_der_private_key((args.keys / 'updates.pk8').read_bytes(), None)
    if key.public_key().public_bytes(serialization.Encoding.DER,
            serialization.PublicFormat.SubjectPublicKeyInfo) != (ROOT / 'android/updates.der').read_bytes():
        raise SystemExit("Unexpected signing key")
    data = HEADER + struct.pack(">I", version + 1) + gzip.compress(html, mtime=0)
    signed = data + key.sign(data, padding.PKCS1v15(), hashes.SHA256())
    if len(signed) > 1024 * 1024 or len(html) > 4 * 1024 * 1024:
        raise SystemExit("Content too large")
    CHANNEL.write_bytes(signed)
    print("Signed revision", version + 1)

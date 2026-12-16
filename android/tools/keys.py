"""Create private, local signing keys once. Do not commit the output."""
import datetime as dt
import os
import sys
from pathlib import Path

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization as ser
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import NameOID

os.umask(0o077)
dest = Path(sys.argv[1]).resolve()
if Path(__file__).resolve().parents[2] in dest.parents:
    sys.exit("Choose a directory outside the repository")
dest.mkdir(mode=0o700, parents=True, exist_ok=False)
for purpose in ("apk", "updates"):
    key = rsa.generate_private_key(65537, 3072)
    (dest / (purpose + ".pk8")).write_bytes(key.private_bytes(
        ser.Encoding.DER, ser.PrivateFormat.PKCS8, ser.NoEncryption()))
    if purpose == "updates":
        (dest / "updates.der").write_bytes(key.public_key().public_bytes(
            ser.Encoding.DER, ser.PublicFormat.SubjectPublicKeyInfo))
    else:
        name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Soma Android")])
        cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name)
                .public_key(key.public_key()).serial_number(x509.random_serial_number())
                .not_valid_before(dt.datetime(2025, 1, 1, tzinfo=dt.timezone.utc))
                .not_valid_after(dt.datetime(2065, 1, 1, tzinfo=dt.timezone.utc))
                .sign(key, hashes.SHA256()))
        (dest / "apk.crt").write_bytes(cert.public_bytes(ser.Encoding.PEM))

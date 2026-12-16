#!/usr/bin/env bash
# No Gradle or network access required. All inputs are provided locally.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SOMA_KEYS:?Set SOMA_KEYS to a private folder outside the repository}"
: "${ANDROID_HOME:?Set ANDROID_HOME}"
TOOLS="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}"
API="${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}"
OUT=android/build
python3 android/tools/channel.py --check
mkdir -p "$OUT/assets"
cp android/channel.soma android/updates.der "$OUT/assets/"
"$TOOLS/aapt2" compile --dir android/res -o "$OUT/res.zip"
"$TOOLS/aapt2" link -I "$API" -A "$OUT/assets" --manifest android/AndroidManifest.xml -o "$OUT/base.apk" "$OUT/res.zip"
classes=$(mktemp -d "$OUT/classes.XXXXXX")
if [[ -n "${ECJ:-}" ]]; then
  java -jar "$ECJ" -1.8 -encoding UTF-8 -proc:none -classpath "$API" -d "$classes" android/src/*.java
else
  javac --release 8 -encoding UTF-8 -classpath "$API" -d "$classes" android/src/*.java
fi
"$TOOLS/d8" --lib "$API" --min-api 26 --output "$OUT" "$classes"/io/github/albertbidjeke/soma/*.class
(cd "$OUT" && zip -q base.apk classes.dex)
"$TOOLS/zipalign" -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" sign --key "$SOMA_KEYS/apk.pk8" --cert "$SOMA_KEYS/apk.crt" --out "$OUT/Soma.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" verify --verbose --print-certs "$OUT/Soma.apk"

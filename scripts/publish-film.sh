#!/bin/bash
# Put a rendered film where the gallery's player finds it, and make the phone file.
#   scripts/publish-film.sh <CompositionId>     (after: npx remotion render <Id> out/<Id>.mp4)
set -e
cd "$(dirname "$0")/.."; mkdir -p public/films
# phone loudness: one gain to -16 LUFS, peaks under -1.5 dB (never loudnorm: it turns whispers up)
LOUD="$(python3 scripts/phone_loudness.py "out/$1.mp4")"
# H.264 for the browser: every device plays it, and the index comes first so it can stream
ffmpeg -v error -y -i "out/$1.mp4" -vf scale=1280:720 -af "$LOUD" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -g 60 -movflags +faststart -c:a aac -b:a 96k "public/films/$1.mp4"
ffmpeg -v error -y -i "out/$1.mp4" -vf scale=1280:720 -af "$LOUD" -c:v libx265 -crf 27 -tag:v hvc1 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 64k "out/$1_phone.mp4" 2>/dev/null
ls -la "public/films/$1.mp4" "out/$1_phone.mp4"

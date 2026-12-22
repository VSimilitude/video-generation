#!/bin/bash
# Contact sheets of a rendered film for review: scripts/film-sheets.sh <mp4> <outdir> [seconds between frames]
set -e
mkdir -p "$2"; rm -f "$2"/sheet_*.jpg
ffmpeg -v error -y -i "$1" -vf "fps=1/${3:-2},scale=640:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.5,tile=4x6" -q:v 3 "$2/sheet_%02d.jpg" 2>/dev/null || \
ffmpeg -v error -y -i "$1" -vf "fps=1/${3:-2},scale=640:-1,tile=4x6" -q:v 3 "$2/sheet_%02d.jpg"
ls "$2"

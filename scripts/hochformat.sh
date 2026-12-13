#!/usr/bin/env bash
# Schneidet ein Video auf 9:16 (1080x1920) zu. Aufruf: scripts/hochformat.sh input.mp4 output.mp4
ffmpeg -y -i "$1" -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -c:v libx264 -c:a aac "$2"

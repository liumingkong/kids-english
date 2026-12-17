#!/usr/bin/env python3
"""Burn a review-only notice into a publishable video. Requires Pillow and ffmpeg."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--font', required=True, type=Path, help='A local Chinese TrueType/OpenType font')
    parser.add_argument('--label', required=True, help='Course code and date')
    parser.add_argument('--position', choices=('top-right', 'top-center'), default='top-right')
    parser.add_argument('--start', type=float, default=0, help='Start time in the original video, in seconds')
    args = parser.parse_args()
    if not 0 <= args.start < float('inf'):
        parser.error('Start time must be a finite non-negative number.')
    if args.output.exists():
        parser.error('Output already exists; choose a new file to preserve originals.')
    if not args.input.is_file() or not args.font.is_file():
        parser.error('Input video and font must exist.')
    info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', str(args.input)]))['streams'][0]
    size = max(14, round(info['width'] * .018))
    font = ImageFont.truetype(str(args.font), size)
    lines = [args.label, '仅供课程复习 · 请勿转载']
    width = int(max(font.getlength(line) for line in lines)) + 24
    badge = Image.new('RGBA', (width, size * 3 + 14), (20, 28, 24, 155))
    draw = ImageDraw.Draw(badge)
    for index, line in enumerate(lines):
        draw.text((12, 7 + index * (size + 9)), line, font=font, fill=(255, 255, 255, 235))
    x = '(W-w)/2' if args.position == 'top-center' else 'W-w-14'
    with tempfile.TemporaryDirectory() as tmp:
        stamp = Path(tmp) / 'notice.png'; badge.save(stamp)
        subprocess.run(['ffmpeg', '-v', 'error', '-n', '-ss', str(args.start), '-i', str(args.input), '-i', str(stamp), '-filter_complex', f'[0:v][1:v]overlay={x}:14:format=auto[v]', '-map', '[v]', '-map', '0:a:0?', '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-profile:v', 'main', '-level:v', '3.1', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', str(args.output)], check=True)
    print(args.output)


if __name__ == '__main__':
    main()

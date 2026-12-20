#!/bin/sh
# Builds dist/ for Netlify (publish directory: dist). Run from the project folder: sh build.sh
# Ships only what the page loads, plus the font and Lenis licences.
# Left out: img/src (full-size generated originals), tests/, WORKLOG.md, .impeccable/.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist/img
cp index.html styles.css script.js dist/
cp -r fonts vendor dist/
cp -r img/fruit img/can.webp img/favicon.svg img/og.jpg img/life-street.webp dist/img/
echo "dist built:"
du -sh dist

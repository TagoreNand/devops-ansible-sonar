#!/usr/bin/env bash
set -e
OUTDIR=${1:-artifacts}
echo "Signing artifacts in $OUTDIR (placeholder). Use GPG key and CI secret to sign properly."
for f in $(find "$OUTDIR" -type f); do
  echo "Signing $f -> $f.sig (placeholder)"
  echo "signed-by-placeholder" > "$f.sig"
done
echo "Signing complete."

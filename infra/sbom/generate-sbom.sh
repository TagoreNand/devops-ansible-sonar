#!/usr/bin/env bash
set -e
OUTDIR=${1:-artifacts}
mkdir -p "$OUTDIR"
echo "Generating SBOM using syft (placeholder)..."
# If syft installed: syft packages dir:. -o json > $OUTDIR/sbom.json
echo '{"sbom":"placeholder","generated_at":"'"$(date -u +"%Y-%m-%dT%H:%M:%SZ")"'"}' > $OUTDIR/sbom.json
echo "SBOM written to $OUTDIR/sbom.json"

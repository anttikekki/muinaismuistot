#!/usr/bin/env bash
set -euo pipefail

docker run --rm \
  --user "$(id -u):$(id -g)" \
  --volume "$PWD:/data" \
  --workdir /data \
  ghcr.io/osgeo/gdal:ubuntu-small-3.13.3 ogr2ogr "$@"

#!/bin/zsh
# Open the local configurator; no permanent service or global installation.
cd -- "${0:A:h}" || exit 1
python3 tools/display_preview/start_local.py --open
if [ $? -ne 0 ]; then
  read -r '?Pulsa Enter para cerrar.'
fi

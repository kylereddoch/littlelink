"""Generate browser widget configuration from deployment environment variables.

These are public, read-only client identifiers in the built site. Never supply
a Last.fm shared secret here. Keep values out of version control and build logs.
"""
import json
import os
from pathlib import Path

root = Path(__file__).resolve().parent.parent
config = {
    "lastfmUser": "beardedtechguy",
    "lastfmApiKey": os.environ.get("LASTFM_API_KEY", ""),
    "weatherApiKey": os.environ.get("OPENWEATHER_API_KEY", ""),
}
destination = root / "js/widget-config.js"
destination.parent.mkdir(exist_ok=True)
destination.write_text("export const widgetConfig = " + json.dumps(config, indent=2) + ";\n")
print("Generated browser widget configuration.")

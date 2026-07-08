---
name: AMap geocoding & map gotchas (步步有伴)
description: How activity addresses become coordinates and the AMap plugin/whitelist constraints
---

# Activity address → coordinates is automatic
Publishing an activity auto-geocodes the typed 集合地点 to lat/lng via AMap `Geocoder.getLocation` (debounced ~700ms). Map click is a manual override. ActivityModal renders the stored lat/lng.

# AMap plugins must be requested in the loader URL
`AMap.Geocoder` (and any other plugin) only exists if listed in the `plugin=` query of the `webapi.amap.com/maps` script tag in `artifacts/website/index.html`. A missing plugin silently makes `new window.AMap.Geocoder()` undefined — guard for it.

# Async geocode + manual-click race
Any flow mixing debounced async geocoding with a manual map click needs a monotonic sequence ref (`geoSeqRef`): bump it on every new address AND on manual click, capture it before the async call, and drop callbacks whose captured seq != current. On address change, clear lat/lng first so a stale/failed geocode can't submit coordinates that don't match the new address.

**Why:** Late geocode callbacks were overwriting newer input / manual selections, and a failed geocode kept the previous address's coordinates — submitting a mismatched point.

# Production whitelist
The AMap JS key requires a referrer whitelist configured in the 高德 console, or map/geocoding silently fails on the deployed domain (works in dev preview).

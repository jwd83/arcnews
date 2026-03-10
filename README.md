# ArcNews

ArcNews is a Chrome extension that opens Wayback Machine results for the current page.

It provides two actions from the toolbar popup:

- Open the newest archived snapshot for the current URL.
- Open the full Wayback history for that URL.

## Load locally

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click Load unpacked.
4. Select `C:\Users\jared\Projects\arcnews`.

## Notes

- The extension uses Manifest V3.
- It only requests `activeTab` plus host access to `https://archive.org/*` for the availability lookup.
- If you trigger ArcNews on an existing Wayback page, it tries to recover the original source URL before building links.
- If the latest snapshot lookup fails, the history button still works.
- Browser pages such as `chrome://`, `edge://`, and extension pages are intentionally blocked.

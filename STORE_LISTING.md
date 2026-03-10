# Chrome Web Store Submission Notes

## Suggested short description

Open the latest Wayback Machine snapshot or full archive history for the current page.

## Suggested description

ArcNews helps you quickly check whether a page has been archived by the Internet Archive's Wayback Machine.

Use the toolbar popup to:

- open the latest archived snapshot for the current page,
- open the full archive history for the current page.

ArcNews is designed for pages that have moved, gone offline, or changed over time.

## Privacy form guidance

- Single purpose: Open Wayback Machine results for the current page.
- Permission justification: `activeTab` is used to read the current tab URL only when the popup is opened.
- Host permission justification: `https://archive.org/*` is used to request Wayback availability information.
- Data handling: The extension sends the active tab URL to the Internet Archive to retrieve archive results. It does not run its own backend or store browsing history.

## Before submission

- Host `PRIVACY.md` as a public privacy policy page and use that public URL in the Web Store dashboard.
- Capture at least one screenshot of the popup.
- Zip the extension with `manifest.json` at the root.
- Verify the support/contact email in the developer dashboard.
- Test on live pages, 404 pages, and existing Wayback pages.

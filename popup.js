const statusEl = document.getElementById("status");
const pageTitleEl = document.getElementById("page-title");
const pageUrlEl = document.getElementById("page-url");
const snapshotSummaryEl = document.getElementById("snapshot-summary");
const openLatestBtn = document.getElementById("open-latest");
const openHistoryBtn = document.getElementById("open-history");

let latestArchiveUrl = "";
let historyArchiveUrl = "";

function setStatus(message) {
  statusEl.textContent = message;
}

function setSnapshotSummary(message) {
  snapshotSummaryEl.textContent = message;
}

function formatTimestamp(timestamp) {
  if (!/^\d{14}$/.test(timestamp)) {
    return "Unknown capture date";
  }

  const year = Number(timestamp.slice(0, 4));
  const month = Number(timestamp.slice(4, 6)) - 1;
  const day = Number(timestamp.slice(6, 8));
  const hour = Number(timestamp.slice(8, 10));
  const minute = Number(timestamp.slice(10, 12));
  const second = Number(timestamp.slice(12, 14));
  const captureDate = new Date(Date.UTC(year, month, day, hour, minute, second));

  return captureDate.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  });
}

function extractSourceUrl(rawUrl) {
  const parsed = new URL(rawUrl);

  if (parsed.hostname !== "web.archive.org") {
    return rawUrl;
  }

  const match = parsed.pathname.match(/^\/web\/[^/]+\/(.+)$/);
  if (!match) {
    return rawUrl;
  }

  const candidate = decodeURIComponent(match[1]);
  return /^(https?:)?\/\//.test(candidate) ? candidate : rawUrl;
}

function normalizePageUrl(rawUrl) {
  const sourceUrl = extractSourceUrl(rawUrl);
  const parsed = new URL(sourceUrl);

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("ArcNews only works on regular http(s) pages.");
  }

  parsed.hash = "";
  return parsed.toString();
}

function buildHistoryUrl(url) {
  return `https://web.archive.org/web/*/${encodeURIComponent(url)}`;
}

async function getCurrentTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const [tab] = tabs;

  if (!tab?.url) {
    throw new Error("Could not read the current tab URL.");
  }

  return tab;
}

async function getLatestSnapshot(url) {
  const response = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Wayback availability check failed.");
  }

  const data = await response.json();
  const snapshot = data?.archived_snapshots?.closest;

  if (!snapshot?.available || !snapshot?.url) {
    return null;
  }

  return {
    timestamp: snapshot.timestamp ?? "",
    url: String(snapshot.url).replace(/^http:\/\//, "https://")
  };
}

async function openTab(url) {
  await chrome.tabs.create({ url });
}

async function init() {
  setStatus("Checking the current page...");
  setSnapshotSummary("Looking for the newest archived copy.");

  try {
    const tab = await getCurrentTab();
    const normalizedUrl = normalizePageUrl(tab.url);
    historyArchiveUrl = buildHistoryUrl(normalizedUrl);

    pageTitleEl.textContent = tab.title?.trim() || new URL(normalizedUrl).hostname;
    pageUrlEl.textContent = normalizedUrl;
    openHistoryBtn.disabled = false;

    try {
      const latestSnapshot = await getLatestSnapshot(normalizedUrl);

      if (latestSnapshot) {
        latestArchiveUrl = latestSnapshot.url;
        openLatestBtn.disabled = false;
        setSnapshotSummary(`Newest capture: ${formatTimestamp(latestSnapshot.timestamp)} UTC.`);
        setStatus("Latest snapshot ready. Full archive history is available too.");
        return;
      }

      latestArchiveUrl = "";
      openLatestBtn.disabled = true;
      setSnapshotSummary("No archived snapshot was found yet. The history view may still show future captures.");
      setStatus("Nothing archived yet for this page.");
    } catch (error) {
      latestArchiveUrl = "";
      openLatestBtn.disabled = true;
      setSnapshotSummary("Latest snapshot lookup is unavailable right now. The history view still works.");
      setStatus(error instanceof Error ? error.message : "Latest snapshot lookup failed.");
    }
  } catch (error) {
    latestArchiveUrl = "";
    historyArchiveUrl = "";
    openLatestBtn.disabled = true;
    openHistoryBtn.disabled = true;
    pageTitleEl.textContent = "Unsupported page";
    pageUrlEl.textContent = "-";
    setSnapshotSummary("ArcNews works on standard web pages, not browser or extension URLs.");
    setStatus(error instanceof Error ? error.message : "Unexpected error.");
  }
}

openLatestBtn.addEventListener("click", async () => {
  if (!latestArchiveUrl) {
    return;
  }

  await openTab(latestArchiveUrl);
});

openHistoryBtn.addEventListener("click", async () => {
  if (!historyArchiveUrl) {
    return;
  }

  await openTab(historyArchiveUrl);
});

void init();

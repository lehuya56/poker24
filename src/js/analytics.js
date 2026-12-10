/*
 * Anonymous, cookieless analytics via Umami Cloud.
 *
 * Setup (one time):
 *   1. Create a free account at https://cloud.umami.is
 *   2. Add a website with the domain: lehuya56.github.io
 *   3. Copy its Website ID and paste it below.
 *   4. Commit + push. The GitHub Pages workflow deploys it.
 *
 * Nothing is loaded while WEBSITE_ID is empty. The ID is public (it is part
 * of the tracker script URL), not a secret.
 */
const WEBSITE_ID = ""; // e.g. "3f1c2a9e-8b7d-4c56-9a01-2d3e4f5a6b7c"
const SCRIPT_SRC = "https://cloud.umami.is/script.js";
const QUEUE_LIMIT = 50;

let initialized = false;
let queue = [];
let dropTimer = null;

function isLocalHost() {
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function isAllowed() {
  if (!WEBSITE_ID) return false;
  if (isLocalHost()) return false;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return false;
  if (navigator.globalPrivacyControl === true) return false;
  return true;
}

function flushQueue() {
  if (!isAllowed()) return;
  if (!window.umami || typeof window.umami.track !== "function") return;
  const items = queue;
  queue = [];
  items.forEach(function (item) {
    try {
      window.umami.track(item[0], item[1]);
    } catch (e) {
      /* analytics must never break the game */
    }
  });
}

export function analyticsEnabled() {
  return isAllowed();
}

export function initAnalytics() {
  if (initialized || !isAllowed()) return;
  initialized = true;

  const script = document.createElement("script");
  script.defer = true;
  script.src = SCRIPT_SRC;
  script.setAttribute("data-website-id", WEBSITE_ID);
  script.setAttribute("data-do-not-track", "true");
  script.addEventListener("load", function () {
    flushQueue();
    window.setTimeout(flushQueue, 500);
    window.setTimeout(flushQueue, 1500);
  });
  script.addEventListener("error", function () {
    queue = [];
  });
  document.head.appendChild(script);

  // If the tracker is blocked, don't keep events in memory forever.
  dropTimer = window.setTimeout(function () {
    queue = [];
    dropTimer = null;
  }, 10000);
}

export function track(event, data) {
  if (!isAllowed()) return;
  if (window.umami && typeof window.umami.track === "function") {
    try {
      window.umami.track(event, data);
    } catch (e) {
      /* ignore */
    }
    return;
  }
  queue.push([event, data]);
  if (queue.length > QUEUE_LIMIT) queue.shift();
}

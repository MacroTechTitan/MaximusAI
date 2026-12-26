// Maximus PDF — Chrome extension background (MV3 service worker).
// Sends PDF page loads to the bundled viewer. Nothing leaves the browser:
// the viewer fetches the PDF itself and renders it locally.

const VIEWER = chrome.runtime.getURL("index.html");

// Rule 1: links ending in .pdf. Rule 2: anything the server labels as a PDF
// (Content-Type: application/pdf), matched once its headers arrive.
// The URL goes in raw after "?file="; the viewer reads everything after it.
function rules() {
  const redirect = { type: "redirect", redirect: { regexSubstitution: `${VIEWER}?file=\\0` } };
  return [
    {
      id: 1,
      priority: 1,
      action: redirect,
      condition: { regexFilter: "^(https?|file)://[^#]*\\.pdf([?#].*)?$", isUrlFilterCaseSensitive: false, resourceTypes: ["main_frame"] },
    },
    {
      id: 2,
      priority: 1,
      action: redirect,
      condition: {
        regexFilter: "^https?://.*",
        resourceTypes: ["main_frame"],
        responseHeaders: [{ header: "content-type", values: ["application/pdf*"] }],
      },
    },
  ];
}

async function install() {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map((r) => r.id),
    addRules: rules(),
  });
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "open-link", title: "Open link in Maximus PDF", contexts: ["link"] });
  });
}

chrome.runtime.onInstalled.addListener(() => void install());
chrome.runtime.onStartup.addListener(() => void install());

// Toolbar button: open the viewer to pick a local file.
chrome.action.onClicked.addListener(() => void chrome.tabs.create({ url: VIEWER }));

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "open-link" && info.linkUrl) {
    void chrome.tabs.create({ url: `${VIEWER}?file=${encodeURIComponent(info.linkUrl)}` });
  }
});

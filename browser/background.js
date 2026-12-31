"use strict";

const api = globalThis.browser ?? globalThis.chrome;
const HOST = "io.github.stevebenner.shunt";
const SITES = { "claude.ai": "claude", "chatgpt.com": "chatgpt" };
const PATTERNS = ["https://claude.ai/*", "https://chatgpt.com/*"];
const CHATS_MAX = 8;
const TITLE_CHARS = 60;
const TITLE_OPEN = "Open Shunt";
const TITLE_AWAY = "Shunt does not run. Start Shunt.";
const TITLE_MISSING = "Shunt is not set up for this browser. Install Shunt.";

const seen = new Map();
let port = null;
let sent = "";
let chatCount = 0;
let heard = false;
let pending = null;
let retryMs = 1000;
let closing = null;

function mark(title) {
  api.action.setBadgeText({ text: title === TITLE_OPEN ? "" : "!" });
  api.action.setTitle({ title });
}

function connect() {
  if (port) return port;
  heard = false;
  sent = "";
  const opened = api.runtime.connectNative(HOST);
  opened.onMessage.addListener(receive);
  opened.onDisconnect.addListener(() => {
    void api.runtime.lastError;
    if (port !== opened) return;
    port = null;
    mark(heard ? TITLE_AWAY : TITLE_MISSING);
    if (chatCount > 0) {
      setTimeout(schedule, retryMs);
      retryMs = Math.min(retryMs * 2, 60000);
    }
  });
  port = opened;
  return port;
}

function disconnectSoon(wait) {
  clearTimeout(closing);
  closing = setTimeout(() => {
    if (chatCount > 0 || !port) return;
    const leaving = port;
    port = null;
    leaving.disconnect();
  }, wait);
}

function cleanTitle(title) {
  const plain = String(title ?? "").slice(0, 1000).replace(/[\p{Cc}\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF]/gu, "");
  return Array.from(plain).slice(0, TITLE_CHARS).join("");
}

function siteOf(url) {
  if (!url || !url.startsWith("https://")) return null;
  return SITES[new URL(url).hostname] ?? null;
}

async function listChats() {
  const tabs = await api.tabs.query({ url: PATTERNS });
  const stamp = (tab) => Math.max(seen.get(tab.id) ?? 0, tab.lastAccessed ?? 0);
  return tabs
    .filter((tab) => siteOf(tab.url))
    .sort((a, b) => stamp(b) - stamp(a))
    .slice(0, CHATS_MAX)
    .map((tab, at) => ({ id: "t" + tab.id, site: siteOf(tab.url), title: cleanTitle(tab.title), used: at === 0 }));
}

async function sync() {
  pending = null;
  const chats = await listChats();
  chatCount = chats.length;
  if (chats.length === 0) {
    if (port && sent !== "[]") {
      sent = "[]";
      port.postMessage({ say: "chats", chats });
      disconnectSoon(500);
    }
    return;
  }
  const next = JSON.stringify(chats);
  connect();
  if (next === sent) return;
  sent = next;
  port.postMessage({ say: "chats", chats });
}

function schedule() {
  if (pending === null) pending = setTimeout(sync, 300);
}

async function carry(order) {
  const tabId = Number(String(order.chat).slice(1));
  let tab;
  try {
    tab = await api.tabs.get(tabId);
    if (!siteOf(tab.url)) return "gone";
    if (order.say === "focus") {
      await api.tabs.update(tabId, { active: true });
      await api.windows.update(tab.windowId, { focused: true });
    }
  } catch {
    return "gone";
  }
  try {
    const answer = await api.tabs.sendMessage(tabId, { say: order.say, text: order.text }, { frameId: 0 });
    return answer?.outcome ?? "no-field";
  } catch {
    return "no-field";
  }
}

async function receive(message) {
  heard = true;
  retryMs = 1000;
  if (message.say === "state") {
    mark(message.running ? TITLE_OPEN : TITLE_AWAY);
    if (chatCount === 0) disconnectSoon(500);
    return;
  }
  if (message.say !== "focus" && message.say !== "insert") return;
  const outcome = await carry(message);
  port?.postMessage({ say: "done", job: message.job, outcome });
}

function press() {
  connect().postMessage({ say: "open" });
  if (chatCount === 0) disconnectSoon(5000);
}

function used(tabId) {
  seen.set(tabId, Date.now());
  schedule();
}

api.action.onClicked.addListener(press);
api.tabs.onActivated.addListener(({ tabId }) => used(tabId));
api.tabs.onRemoved.addListener((tabId) => {
  seen.delete(tabId);
  schedule();
});
api.tabs.onUpdated.addListener((tabId, change) => {
  if (change.status || change.title || change.url) schedule();
});
api.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === api.windows.WINDOW_ID_NONE) return;
  const [tab] = await api.tabs.query({ active: true, windowId });
  if (tab) used(tab.id);
});
api.runtime.onStartup.addListener(schedule);
api.runtime.onInstalled.addListener(schedule);
schedule();

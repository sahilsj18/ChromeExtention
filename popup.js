let currentTabId = null;
let isScraping = false;

const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const statusEl = document.getElementById("status");
const counterEl = document.getElementById("counter");
const countDisplay = document.getElementById("count");
const controlsDiv = document.getElementById("controls");

startBtn.onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab.url.includes("google.com/maps")) {
    statusEl.textContent = "Please open Google Maps search results first";
    statusEl.style.color = "#d93025";
    return;
  }

  currentTabId = tab.id;
  isScraping = true;

  startBtn.style.display = "none";
  stopBtn.style.display = "flex";
  counterEl.style.display = "block";
  countDisplay.textContent = "0";
  statusEl.textContent = "Scraping in progress...";
  statusEl.style.color = "#1a73e8";

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
};

stopBtn.onclick = () => {
  if (currentTabId) {
    chrome.tabs.sendMessage(currentTabId, { action: "STOP" });
    isScraping = false;
    stopBtn.style.display = "none";
    startBtn.style.display = "flex";
    statusEl.textContent = "Scraping stopped";
    statusEl.style.color = "#ea4335";
  }
};

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "UPDATE_COUNT") {
    countDisplay.textContent = msg.count;
  } else if (msg.action === "SCRAPING_COMPLETE") {
    stopBtn.style.display = "none";
    startBtn.style.display = "flex";
    statusEl.textContent = `Complete! Downloaded ${msg.count} results`;
    statusEl.style.color = "#188038";
  }
});
  
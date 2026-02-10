chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.action !== "DOWNLOAD") return;

    const today = new Date().toISOString().split("T")[0];
    const filename = "gmaps_scrape_" + today + "_" + msg.count + "results.csv";

    const url =
      "data:text/csv;charset=utf-8," +
      encodeURIComponent(msg.csv);

    chrome.downloads.download({
      url,
      filename,
      saveAs: false
    });

    // Notify popup that scraping is complete
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.runtime.sendMessage({
          action: "SCRAPING_COMPLETE",
          count: msg.count
        }).catch(() => {});
      }
    });
  });
  
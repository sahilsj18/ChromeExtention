(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    let stop = false;
  
    chrome.runtime.onMessage.addListener(msg => {
      if (msg.action === "STOP") stop = true;
    });
  
    const feed = document.querySelector('[role="feed"]');
    if (!feed) {
      alert("❌ Open Google Maps search results");
      return;
    }
  
    const scraped = new Set();
    const results = [];
  
    let lastHeight = 0;
    let stable = 0;
  
    while (!stop && stable < 6) {
      // 🔹 Find visible place cards
      const cards = [...document.querySelectorAll('a[href*="/maps/place/"]')];
  
      for (const card of cards) {
        if (stop) break;
  
        const url = card.href;
        if (scraped.has(url)) continue;
  
        scraped.add(url);
  
        // 🔹 Open place card IMMEDIATELY
        history.pushState({}, "", url);
        window.dispatchEvent(new Event("popstate"));
  
        await sleep(3000);
  
        // 🔹 Wait for place title
        let name = "";
        for (let i = 0; i < 10; i++) {
          name = document.querySelector("h1")?.innerText;
          if (name) break;
          await sleep(500);
        }
        if (!name) continue;
  
        // 🔹 Extract phone (hidden)
        let phone = "";
        const buttons = [...document.querySelectorAll("button")];
        for (const btn of buttons) {
          const label = btn.getAttribute("aria-label") || "";
          const match = label.match(/\+?\d[\d\s\-()]{8,}/);
          if (match) {
            phone = match[0];
            break;
          }
        }
  
        if (phone) {
          results.push({
            name: name.replace(/"/g, ""),
            phone: phone.trim()
          });
  
          chrome.runtime.sendMessage({
            action: "UPDATE_COUNT",
            count: results.length
          });
        }
  
        await sleep(1500);
      }
  
      // 🔹 Scroll a bit (human-like)
      feed.scrollBy(0, 2500);
      await sleep(2500);
  
      const newHeight = feed.scrollHeight;
      if (newHeight === lastHeight) stable++;
      else {
        stable = 0;
        lastHeight = newHeight;
      }
    }
  
    // 🔹 Create CSV
    let csv = "Name,Phone\n";
    results.forEach(r => {
      csv += `"${r.name}","${r.phone}"\n`;
    });
  
    chrome.runtime.sendMessage({
      action: "DOWNLOAD",
      csv,
      count: results.length
    });
  
    alert(`✅ Scraping complete! ${results.length} phone numbers extracted`);
  })();
  
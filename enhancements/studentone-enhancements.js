/* StudentOne Study Insights — local-only tools. No student data is uploaded. */
(() => {
  "use strict";
  const STORE_KEY = "studentone_enhancement_activity_v1";
  const read = () => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); }
    catch { return {}; }
  };
  const write = value => localStorage.setItem(STORE_KEY, JSON.stringify(value));
  const localDate = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  };

  function markStudySession(minutes = 25) {
    const data = read();
    data.sessions = Array.isArray(data.sessions) ? data.sessions : [];
    data.sessions.push({
      date: localDate(),
      minutes: Math.max(1, Math.min(600, Number(minutes) || 25))
    });
    write(data);
    renderStats();
    return getStudyStats();
  }

  function getStudyStats() {
    const sessions = Array.isArray(read().sessions) ? read().sessions : [];
    const dates = [...new Set(sessions.map(x => x.date))].sort().reverse();
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    if (dates[0] === localDate(cursor)) {
      for (const date of dates) {
        if (date === localDate(cursor)) {
          streak++;
          cursor.setDate(cursor.getDate() - 1);
        } else break;
      }
    } else {
      cursor.setDate(cursor.getDate() - 1);
      if (dates[0] === localDate(cursor)) {
        for (const date of dates) {
          if (date === localDate(cursor)) {
            streak++;
            cursor.setDate(cursor.getDate() - 1);
          } else break;
        }
      }
    }
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 6);
    const cutoffDate = localDate(cutoff);
    const week = sessions.filter(x => x.date >= cutoffDate);
    return {
      totalSessions: sessions.length,
      totalMinutes: sessions.reduce((n, x) => n + (Number(x.minutes) || 0), 0),
      weeklyMinutes: week.reduce((n, x) => n + (Number(x.minutes) || 0), 0),
      streakDays: streak
    };
  }

  function exportLocalData() {
    const localStorageData = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.toLowerCase().includes("studentone") || key.toLowerCase().includes("study"))) {
        localStorageData[key] = localStorage.getItem(key);
      }
    }
    const payload = {
      product: "StudentOne",
      version: 1,
      exportedAt: new Date().toISOString(),
      localStorage: localStorageData
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "studentone-backup-" + localDate() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importLocalData(file) {
    return new Promise((resolve, reject) => {
      if (!(file instanceof File)) return reject(new Error("Select a JSON backup file."));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("The selected file could not be read."));
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || ""));
          if (data.product !== "StudentOne" || !data.localStorage || typeof data.localStorage !== "object" || Array.isArray(data.localStorage)) {
            throw new Error("This is not a valid StudentOne backup.");
          }
          for (const [key, value] of Object.entries(data.localStorage)) {
            if (typeof value === "string" && (key.toLowerCase().includes("studentone") || key.toLowerCase().includes("study"))) {
              localStorage.setItem(key, value);
            }
          }
          renderStats();
          resolve(true);
        } catch (error) { reject(error); }
      };
      reader.readAsText(file);
    });
  }

  function setTextScale(scale) {
    const value = Math.max(0.9, Math.min(1.3, Number(scale) || 1));
    document.documentElement.style.fontSize = "calc(16px * " + value + ")";
    localStorage.setItem("studentone_text_scale", String(value));
  }

  function renderStats() {
    const panel = document.getElementById("studentone-insights");
    if (!panel) return;
    const stats = getStudyStats();
    panel.querySelector("#so-study-stats").textContent =
      stats.streakDays + "-day study streak · " + stats.weeklyMinutes +
      " minutes this week · " + stats.totalSessions + " sessions · " +
      stats.totalMinutes + " total minutes";
  }

  function addPanel() {
    if (document.getElementById("studentone-insights")) return;
    const panel = document.createElement("section");
    panel.id = "studentone-insights";
    panel.className = "card";
    panel.setAttribute("aria-label", "Study insights and data tools");
    panel.style.margin = "18px auto";
    panel.style.maxWidth = "1040px";
    panel.innerHTML = `
      <h2>Study Insights &amp; Data Tools</h2>
      <p id="so-study-stats" aria-live="polite"></p>
      <div class="row">
        <button class="btn" type="button" id="so-mark-session">Record 25-minute session</button>
        <button class="btn o" type="button" id="so-export">Export my data</button>
        <label class="btn o" for="so-import-file" style="display:inline-flex;align-items:center;margin:0">Restore backup</label>
        <input id="so-import-file" type="file" accept="application/json" hidden>
      </div>
      <label for="so-text-size">Text size</label>
      <select id="so-text-size" style="max-width:220px">
        <option value="1">Normal</option><option value="1.1">Large</option>
        <option value="1.2">Larger</option><option value="1.3">Largest</option>
      </select>
      <p id="so-data-status" class="note" role="status"></p>`;
    const main = document.querySelector("main");
    if (main) main.appendChild(panel);
    panel.querySelector("#so-mark-session").addEventListener("click", () => markStudySession(25));
    panel.querySelector("#so-export").addEventListener("click", exportLocalData);
    panel.querySelector("#so-import-file").addEventListener("change", async event => {
      try {
        await importLocalData(event.target.files[0]);
        panel.querySelector("#so-data-status").textContent = "Backup restored in this browser.";
      } catch (error) {
        panel.querySelector("#so-data-status").textContent = error.message;
      }
      event.target.value = "";
    });
    panel.querySelector("#so-text-size").addEventListener("change", event => setTextScale(event.target.value));
    const savedScale = localStorage.getItem("studentone_text_scale");
    if (savedScale) {
      panel.querySelector("#so-text-size").value = savedScale;
      setTextScale(savedScale);
    }
    renderStats();
  }

  window.StudentOneEnhancements = { markStudySession, getStudyStats, exportLocalData, importLocalData, setTextScale };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addPanel, { once: true });
  else addPanel();
})();

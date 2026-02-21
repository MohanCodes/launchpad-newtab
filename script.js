document.addEventListener('DOMContentLoaded', function() {

const DEFAULT_SHORTCUTS = [
  { key: "g", type: "search", label: "Google", url: "https://www.google.com/search?q=%s" },
  { key: "y", type: "search", label: "YouTube", url: "https://www.youtube.com/results?search_query=%s" },
];

let shortcuts = loadShortcuts();
let mode = null;
let pendingKey = null;

function loadShortcuts() {
  try {
    const d = localStorage.getItem("lp_shortcuts");
    return d ? JSON.parse(d) : [...DEFAULT_SHORTCUTS];
  } catch { return [...DEFAULT_SHORTCUTS]; }
}
function saveShortcuts() { localStorage.setItem("lp_shortcuts", JSON.stringify(shortcuts)); }

function tick() {
  const now = new Date();
  document.getElementById("clock").textContent =
    now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  document.getElementById("date").textContent =
    now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
}
tick();
setInterval(tick, 1000);

function renderChips() {
  const el = document.getElementById("shortcut-list");
  const groups = {};
  shortcuts.forEach(s => {
    if (!groups[s.key]) groups[s.key] = [];
    groups[s.key].push(s);
  });
  el.innerHTML = Object.entries(groups).map(([key, items]) => {
    if (items.length === 1 && !items[0].sub) {
      const s = items[0];
      return '<div class="sc-chip"><kbd>' + key + '</kbd> ' + s.label + '</div>';
    }
    const inner = items.map(s => '<kbd>' + key + (s.sub||'') + '</kbd> ' + s.label).join(' &nbsp;|&nbsp; ');
    return '<div class="sc-chip">' + inner + '</div>';
  }).join("");
}
renderChips();

const input = document.getElementById("search-input");
const badge = document.getElementById("mode-badge");
const status = document.getElementById("status");

function resetMode() {
  mode = null; pendingKey = null;
  badge.style.display = "none"; input.classList.remove("has-badge");
  input.value = ""; input.placeholder = "Type a shortcut or search…";
  status.textContent = "Press a shortcut key to begin";
}

function setBadge(text) {
  badge.textContent = text; badge.style.display = "block"; input.classList.add("has-badge");
}

function findByKey(k) { return shortcuts.filter(s => s.key === k.toLowerCase()); }

input.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && mode && mode.type === "search") {
    const q = input.value.trim();
    if (q) window.location.href = mode.url.replace("%s", encodeURIComponent(q));
    return;
  }
  if (e.key === "Escape") { resetMode(); return; }
  if (e.key === "Backspace") {
    if (pendingKey) { e.preventDefault(); resetMode(); return; }
    if (mode && mode.type === "search" && input.value === "") { e.preventDefault(); resetMode(); return; }
    return;
  }
  if (mode && mode.type === "search") return;

  if (pendingKey) {
    e.preventDefault();
    const sub = e.key;
    const match = shortcuts.find(s => s.key === pendingKey && s.sub === sub);
    if (match) {
      if (match.type === "search") {
        mode = { key: match.key, sub: match.sub, type: "search", url: match.url };
        pendingKey = null; setBadge(match.key + match.sub); input.value = "";
        input.placeholder = "Search " + match.label + "…";
        status.textContent = "Type your query and press Enter • Backspace to cancel";
      } else { window.location.href = match.url; }
    } else {
      status.textContent = 'No shortcut for "' + pendingKey + sub + '"';
      pendingKey = null; setTimeout(resetMode, 1200);
    }
    return;
  }

  if (!mode && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const matches = findByKey(e.key);
    if (matches.length === 0) return;
    e.preventDefault();
    const hasSubs = matches.some(s => s.sub);
    if (hasSubs) {
      pendingKey = e.key.toLowerCase(); setBadge(pendingKey + "?"); input.value = "";
      const opts = matches.map(s => s.key + (s.sub||"") + "→" + s.label).join(", ");
      status.textContent = "Press sub-key: " + opts + " • Backspace to cancel";
      return;
    }
    const s = matches[0];
    if (s.type === "search") {
      mode = { key: s.key, type: "search", url: s.url };
      setBadge(s.key); input.value = "";
      input.placeholder = "Search " + s.label + "…";
      status.textContent = "Type your query and press Enter • Backspace to cancel";
    } else { window.location.href = s.url; }
  }
});

/* Settings */
const overlay = document.getElementById("settings-overlay");
document.getElementById("gear-btn").addEventListener("click", openSettings);
document.getElementById("cancel-btn").addEventListener("click", () => overlay.classList.remove("open"));
document.getElementById("save-btn").addEventListener("click", saveSettings);
document.getElementById("add-shortcut-btn").addEventListener("click", () => addRow());
overlay.addEventListener("click", e => { if (e.target === overlay) overlay.classList.remove("open"); });

function openSettings() {
  const container = document.getElementById("settings-rows");
  container.innerHTML = "";
  shortcuts.forEach(s => addRow(s));
  overlay.classList.add("open");
}

function addRow(s) {
  const container = document.getElementById("settings-rows");
  const card = document.createElement("div");
  card.className = "setting-card";
  const keyVal = s ? s.key : "";
  const subVal = s && s.sub ? s.sub : "";
  const labelVal = s ? s.label : "";
  const urlVal = s ? s.url : "";
  const isDirect = s && s.type === "direct";
  const isSearch = s && s.type === "search";

  card.innerHTML =
    '<button class="del-btn-card" title="Remove">✕</button>' +
    '<div class="row-top">' +
      '<div class="field-group"><div class="field-label">Key</div><input class="key-input" placeholder="g" maxlength="1" value="' + keyVal + '"></div>' +
      '<div class="field-group"><div class="field-label">Sub</div><input class="sub-input" placeholder="–" maxlength="2" value="' + subVal + '"></div>' +
      '<div class="field-group"><div class="field-label">Type</div><select>' +
        '<option value="direct"' + (isDirect ? " selected" : "") + '>Direct</option>' +
        '<option value="search"' + (isSearch ? " selected" : "") + '>Search</option>' +
      '</select></div>' +
      '<div class="field-group grow"><div class="field-label">Label</div><input class="label-input" style="width:100%" placeholder="Google" value="' + labelVal + '"></div>' +
    '</div>' +
    '<div class="row-bottom">' +
      '<div class="field-group grow"><div class="field-label">URL</div><input class="url-input" placeholder="https://... (use %s for search query)" value="' + urlVal + '"></div>' +
    '</div>';
  card.querySelector(".del-btn-card").addEventListener("click", () => card.remove());
  container.appendChild(card);
}

function saveSettings() {
  const cards = document.querySelectorAll("#settings-rows .setting-card");
  const next = [];
  cards.forEach(card => {
    const key = card.querySelector(".key-input").value.trim().toLowerCase();
    const sub = card.querySelector(".sub-input").value.trim();
    const sel = card.querySelector("select");
    const label = card.querySelector(".label-input").value.trim();
    const url = card.querySelector(".url-input").value.trim();
    if (key && url) {
      const entry = { key, type: sel.value, label: label || key, url };
      if (sub) entry.sub = sub;
      next.push(entry);
    }
  });
  shortcuts = next; saveShortcuts(); renderChips();
  overlay.classList.remove("open"); resetMode();
}

/* Export */
const exportOverlay = document.getElementById("export-overlay");
const exportList = document.getElementById("export-list");

document.getElementById("export-btn").addEventListener("click", openExport);
document.getElementById("export-cancel-btn").addEventListener("click", () => exportOverlay.classList.remove("open"));
document.getElementById("export-download-btn").addEventListener("click", downloadExport);
document.getElementById("select-all-btn").addEventListener("click", () => toggleAllExport(true));
document.getElementById("select-none-btn").addEventListener("click", () => toggleAllExport(false));
exportOverlay.addEventListener("click", e => { if (e.target === exportOverlay) exportOverlay.classList.remove("open"); });

function openExport() {
  exportList.innerHTML = "";
  shortcuts.forEach((s, i) => {
    const item = document.createElement("div");
    item.className = "export-item selected";
    item.dataset.index = i;
    item.innerHTML =
      '<input type="checkbox" checked>' +
      '<span class="ei-key">' + s.key + (s.sub || "") + '</span>' +
      '<span class="ei-label">' + s.label + '</span>' +
      '<span class="ei-type">' + s.type + '</span>';
    item.addEventListener("click", (e) => {
      if (e.target.tagName === "INPUT") return;
      const cb = item.querySelector('input[type=checkbox]');
      cb.checked = !cb.checked;
      item.classList.toggle("selected", cb.checked);
    });
    item.querySelector('input[type=checkbox]').addEventListener("change", (e) => {
      item.classList.toggle("selected", e.target.checked);
    });
    exportList.appendChild(item);
  });
  exportOverlay.classList.add("open");
}

function toggleAllExport(state) {
  exportList.querySelectorAll(".export-item").forEach(item => {
    item.querySelector('input[type=checkbox]').checked = state;
    item.classList.toggle("selected", state);
  });
}

function downloadExport() {
  const selected = [];
  exportList.querySelectorAll(".export-item").forEach(item => {
    if (item.querySelector('input[type=checkbox]').checked) {
      const i = parseInt(item.dataset.index);
      selected.push(shortcuts[i]);
    }
  });
  if (selected.length === 0) return;
  const data = { launchpad: true, version: 1, shortcuts: selected };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "launchpad-shortcuts.json"; a.click();
  URL.revokeObjectURL(url);
  exportOverlay.classList.remove("open");
}

/* Import */
const importFile = document.getElementById("import-file");

document.getElementById("import-btn").addEventListener("click", () => {
  importFile.value = "";
  importFile.click();
});

importFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const data = JSON.parse(evt.target.result);
      let incoming = [];
      if (Array.isArray(data)) {
        incoming = data;
      } else if (data.shortcuts && Array.isArray(data.shortcuts)) {
        incoming = data.shortcuts;
      } else {
        alert("Invalid Launchpad JSON file.");
        return;
      }
      const valid = incoming.filter(s => s.key && s.url && s.type && s.label);
      if (valid.length === 0) {
        alert("No valid shortcuts found in file.");
        return;
      }
      /* Deduplicate: skip shortcuts that match an existing key + sub + url */
      const fresh = valid.filter(v =>
        !shortcuts.some(ex =>
          ex.key === v.key && (ex.sub || "") === (v.sub || "") && ex.url === v.url
        )
      );
      const dupeCount = valid.length - fresh.length;
      if (fresh.length === 0) {
        alert("All " + valid.length + " shortcut" + (valid.length > 1 ? "s" : "") + " already exist. Nothing to import.");
        return;
      }
      shortcuts = [...shortcuts, ...fresh];
      saveShortcuts();
      renderChips();
      const container = document.getElementById("settings-rows");
      container.innerHTML = "";
      shortcuts.forEach(s => addRow(s));
      let msg = "Imported " + fresh.length + " shortcut" + (fresh.length > 1 ? "s" : "");
      if (dupeCount > 0) msg += " (" + dupeCount + " duplicate" + (dupeCount > 1 ? "s" : "") + " skipped)";
      status.textContent = msg;
      setTimeout(() => { status.textContent = "Press a shortcut key to begin"; }, 3000);
    } catch (err) {
      alert("Failed to parse JSON: " + err.message);
    }
  };
  reader.readAsText(file);
});

document.body.addEventListener("click", e => {
  if (!overlay.classList.contains("open") && !exportOverlay.classList.contains("open") && e.target !== document.getElementById("gear-btn"))
    input.focus();
});
});
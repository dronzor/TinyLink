// ── State ─────────────────────────────────────────────────────────
let allLinks = [];
let sortCol  = "created_at";
let sortDir  = "desc";
let deleteTarget = null;

// ── DOM refs ──────────────────────────────────────────────────────
const tableBody     = document.getElementById("table-body");
const tableWrap     = document.getElementById("table-wrap");
const searchInput   = document.getElementById("search");
const countBadge    = document.getElementById("count-badge");
const totalLinksEl  = document.getElementById("stat-links");
const totalClicksEl = document.getElementById("stat-clicks");
const formUrl       = document.getElementById("form-url");
const formCode      = document.getElementById("form-code");
const formUrlErr    = document.getElementById("form-url-err");
const formCodeErr   = document.getElementById("form-code-err");
const submitBtn     = document.getElementById("submit-btn");
const panelHeader   = document.getElementById("panel-header");
const panelBody     = document.getElementById("panel-body");
const dialog        = document.getElementById("confirm-dialog");
const dialogCode    = document.getElementById("dialog-code");

// ── Load ──────────────────────────────────────────────────────────
async function loadLinks() {
  tableWrap.innerHTML = `<div class="state-loading"><div class="spinner"></div>Loading links…</div>`;
  try {
    const res  = await fetch("/api/links");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load");
    allLinks = data;
    renderStats();
    renderTable();
  } catch (err) {
    tableWrap.innerHTML = `<div class="state-error"><span class="icon">⚠</span><strong>Error loading links</strong><p>${err.message}</p></div>`;
  }
}

// ── Stats ─────────────────────────────────────────────────────────
function renderStats() {
  totalLinksEl.textContent  = allLinks.length;
  totalClicksEl.textContent = allLinks.reduce((s, l) => s + (l.clicks || 0), 0);
}

// ── Table ─────────────────────────────────────────────────────────
function renderTable() {
  const q       = (searchInput.value || "").toLowerCase().trim();
  let filtered  = q
    ? allLinks.filter(l => l.code.toLowerCase().includes(q) || l.target_url.toLowerCase().includes(q))
    : [...allLinks];

  // Sort
  filtered.sort((a, b) => {
    let va = a[sortCol], vb = b[sortCol];
    if (sortCol === "clicks") { va = va || 0; vb = vb || 0; }
    else if (sortCol === "last_clicked_at" || sortCol === "created_at") {
      va = va ? new Date(va).getTime() : 0;
      vb = vb ? new Date(vb).getTime() : 0;
    } else {
      va = (va || "").toString().toLowerCase();
      vb = (vb || "").toString().toLowerCase();
    }
    if (va < vb) return sortDir === "asc" ? -1 :  1;
    if (va > vb) return sortDir === "asc" ?  1 : -1;
    return 0;
  });

  countBadge.textContent = `${filtered.length} link${filtered.length !== 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    tableWrap.innerHTML = q
      ? `<div class="state-empty"><span class="icon">🔍</span><strong>No results for "${q}"</strong><p>Try a different search term.</p></div>`
      : `<div class="state-empty"><span class="icon">🔗</span><strong>No links yet</strong><p>Add your first short link above.</p></div>`;
    return;
  }

  const rows = filtered.map(link => {
    const short = shortUrl(link.code);
    return `<tr data-code="${esc(link.code)}">
      <td class="td-code">
        <a href="/code/${esc(link.code)}">${esc(link.code)}</a>
      </td>
      <td>
        <div style="display:flex;align-items:center;gap:0.5rem;">
          <span title="${esc(short)}" style="font-size:0.8rem;color:var(--muted);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px;">${esc(short)}</span>
          <button class="btn-copy" onclick="copyText('${esc(short)}', this)">Copy</button>
        </div>
      </td>
      <td class="td-url" title="${esc(link.target_url)}">
        <a href="${esc(link.target_url)}" target="_blank" rel="noopener" style="color:var(--muted);text-decoration:none;">${esc(link.target_url)}</a>
      </td>
      <td class="td-clicks">${link.clicks || 0}</td>
      <td class="td-date">${relativeTime(link.last_clicked_at)}</td>
      <td class="td-date">${relativeTime(link.created_at)}</td>
      <td class="td-actions">
        <button class="btn btn-danger" onclick="confirmDelete('${esc(link.code)}')">Delete</button>
      </td>
    </tr>`;
  }).join("");

  tableWrap.innerHTML = `
    <table>
      <thead>
        <tr>
          ${th("code",           "Code")}
          <th>Short URL</th>
          ${th("target_url",     "Target URL")}
          ${th("clicks",         "Clicks")}
          ${th("last_clicked_at","Last Click")}
          ${th("created_at",     "Created")}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody id="table-body">${rows}</tbody>
    </table>`;
}

function th(col, label) {
  const active  = sortCol === col ? "sorted" : "";
  const icon    = sortCol === col ? (sortDir === "asc" ? "↑" : "↓") : "↕";
  return `<th class="${active}" onclick="setSort('${col}')">${label} <span class="sort-icon">${icon}</span></th>`;
}

function setSort(col) {
  if (sortCol === col) sortDir = sortDir === "asc" ? "desc" : "asc";
  else { sortCol = col; sortDir = "desc"; }
  renderTable();
}

function esc(s) {
  return String(s)
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;")
    .replace(/'/g,"&#39;");
}

// ── Search ────────────────────────────────────────────────────────
searchInput.addEventListener("input", renderTable);

// ── Panel toggle ──────────────────────────────────────────────────
panelHeader.addEventListener("click", () => {
  panelHeader.classList.toggle("open");
  panelBody.classList.toggle("open");
});

// ── Form submit ───────────────────────────────────────────────────
document.getElementById("link-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let valid = true;

  // Reset errors
  formUrl.classList.remove("error");
  formCode.classList.remove("error");
  formUrlErr.classList.remove("visible");
  formCodeErr.classList.remove("visible");

  const url  = formUrl.value.trim();
  const code = formCode.value.trim();

  if (!url) {
    formUrl.classList.add("error");
    formUrlErr.textContent = "URL is required";
    formUrlErr.classList.add("visible");
    valid = false;
  } else {
    try { const u = new URL(url); if (u.protocol !== "http:" && u.protocol !== "https:") throw 0; }
    catch {
      formUrl.classList.add("error");
      formUrlErr.textContent = "Enter a valid http:// or https:// URL";
      formUrlErr.classList.add("visible");
      valid = false;
    }
  }
  if (code && !/^[A-Za-z0-9]{6,8}$/.test(code)) {
    formCode.classList.add("error");
    formCodeErr.textContent = "6–8 alphanumeric characters only";
    formCodeErr.classList.add("visible");
    valid = false;
  }
  if (!valid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving…";

  try {
    const res  = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, code: code || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 409) {
        formCode.classList.add("error");
        formCodeErr.textContent = data.error;
        formCodeErr.classList.add("visible");
      } else {
        showToast(data.error || "Something went wrong", "error");
      }
      return;
    }
    formUrl.value  = "";
    formCode.value = "";
    showToast(`✓ /${data.code} created`, "success");
    await loadLinks();
  } catch {
    showToast("Network error — please try again", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Shorten";
  }
});

// ── Delete ────────────────────────────────────────────────────────
function confirmDelete(code) {
  deleteTarget = code;
  dialogCode.textContent = code;
  dialog.classList.remove("hidden");
}
function closeDialog() {
  dialog.classList.add("hidden");
  deleteTarget = null;
}
async function doDelete() {
  if (!deleteTarget) return;
  const code = deleteTarget;
  closeDialog();
  try {
    const res = await fetch(`/api/links/${encodeURIComponent(code)}`, { method: "DELETE" });
    if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
    showToast(`✓ /${code} deleted`, "success");
    await loadLinks();
  } catch (err) {
    showToast(err.message || "Delete failed", "error");
  }
}

// ── Init ──────────────────────────────────────────────────────────
loadLinks();

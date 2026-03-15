const code = window.location.pathname.split("/code/")[1];

async function loadStats() {
  const container = document.getElementById("stats-container");
  try {
    const res  = await fetch(`/api/links/${encodeURIComponent(code)}`);
    if (res.status === 404) {
      container.innerHTML = `<div class="state-error"><span class="icon">⚠</span><strong>Link not found</strong><p>Code <strong>${esc(code)}</strong> doesn't exist.</p><br><a href="/" class="btn btn-ghost">← Dashboard</a></div>`;
      return;
    }
    const link = await res.json();
    const short = shortUrl(link.code);

    document.getElementById("code-display").textContent = link.code;
    document.getElementById("short-url-text").innerHTML = `<a href="${esc(short)}" target="_blank">${esc(short)}</a>`;
    document.getElementById("stat-clicks").textContent   = link.clicks || 0;
    document.getElementById("stat-created").textContent  = new Date(link.created_at).toLocaleString();
    document.getElementById("stat-last").textContent     = link.last_clicked_at ? new Date(link.last_clicked_at).toLocaleString() : "Never";
    document.getElementById("target-url").innerHTML = `<a href="${esc(link.target_url)}" target="_blank" rel="noopener">${esc(link.target_url)}</a>`;
    document.getElementById("copy-btn").onclick = () => copyText(short, document.getElementById("copy-btn"));
    document.getElementById("visit-btn").href   = short;
    container.style.display = "block";
    document.getElementById("loading-state").style.display = "none";
  } catch (err) {
    container.innerHTML = `<div class="state-error"><span class="icon">⚠</span><strong>Error loading stats</strong><p>${err.message}</p></div>`;
  }
}

function esc(s) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

loadStats();

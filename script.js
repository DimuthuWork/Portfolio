// Old links such as dimuthu.online/#projects go to the /projects page
if (location.hash === "#projects") location.replace("/projects");

// ===== Mobile menu =====
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => navLinks.classList.remove("open"))
);

// ===== Scroll reveal =====
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    }),
  { threshold: 0.15 }
);
function observeReveals() {
  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => observer.observe(el));
}

// ===== Load projects from projects.json =====
// To add a project: just add a new entry in projects.json. No code changes needed.
// "id" must be unique: it becomes the page address, e.g. /project?id=home-lab-soc
function projectCard(p) {
  const url = `/project?id=${encodeURIComponent(p.id)}`;
  return `
      <article class="card reveal">
        <a class="card-img" href="${url}">
          ${p.image ? `<img src="${p.image}" alt="${p.title}" loading="lazy" decoding="async" width="960" height="540" />` : p.title.charAt(0)}
        </a>
        <div class="card-body">
          <h3><a href="${url}">${p.title}</a></h3>
          <p>${p.description}</p>
          <div class="card-tools">${(p.tools || []).map((t) => `<span>${t}</span>`).join("")}</div>
          <a class="card-link" href="${url}">View Details &rarr;</a>
        </div>
      </article>`;
}

// Optional "docs" in projects.json: page images (01.webp, 02.webp ...) shown in a scrollable box
// "pages" is the last page number; optional "start" is the first page to show (default 1)
function projectDocs(d) {
  const first = d.start || 1;
  const pages = Array.from({ length: d.pages - first + 1 }, (_, i) => {
    const src = `${d.folder}/${String(first + i).padStart(2, "0")}.webp`; // page images are 01.webp, 02.webp ...
    return `<a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${d.title}, page ${i + 1}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" width="1105" height="${d.height || 1430}" /></a>`;
  }).join("");
  return `
      <aside class="docs">
        <h2>${d.title}</h2>
        <div class="docs-scroll" tabindex="0">${pages}</div>
        <p class="docs-hint">Scroll to read. Click a page to enlarge it.</p>
      </aside>`;
}

// Optional "reports" in projects.json: a list of PDF reports, each with a title, target, risk and pdf
function projectReports(list) {
  const rows = list.map((r, i) => `
        <a class="report" href="${r.pdf}" target="_blank" rel="noopener">
          <span class="report-num">${String(i + 1).padStart(2, "0")}</span>
          <span class="report-info"><strong>${r.title}</strong><small>${r.target}</small></span>
          <span class="risk risk-${r.risk.toLowerCase()}">${r.risk}</span>
        </a>`).join("");
  return `
      <aside class="docs">
        <h2>Reports</h2>
        <div class="reports">${rows}</div>
        <p class="docs-hint">Click a report to open the PDF.</p>
      </aside>`;
}

function projectDetail(p) {
  const main = `
      ${p.image ? `<img src="${p.image}" alt="${p.title}" fetchpriority="high" width="960" height="540" />` : ""}
      <p>${p.details || p.description}</p>
      ${p.room ? `<a class="btn" href="${p.room}" target="_blank" rel="noopener">View on TryHackMe &rarr;</a>` : ""}
      ${p.link ? `<a class="btn" href="${p.link}" target="_blank" rel="noopener">View on GitHub &rarr;</a>` : ""}
      ${p.pdf ? `<a class="btn" href="${p.pdf}" target="_blank" rel="noopener">View PDF Report &rarr;</a>` : ""}`;
  const head = `
      <h1 class="section-title">${p.title}</h1>
      <div class="card-tools">${(p.tools || []).map((t) => `<span>${t}</span>`).join("")}</div>`;
  // With documents, both titles start on the same line in two columns
  const side = p.docs ? projectDocs(p.docs) : p.reports ? projectReports(p.reports) : "";
  return side ? `<div class="detail-grid"><div>${head}${main}</div>${side}</div>` : head + main;
}

const PROJECTS_VERSION = 2;

async function loadProjects() {
  const grid = document.getElementById("projectGrid");
  const detail = document.getElementById("projectDetail");
  const target = grid || detail;
  if (!target) return;
  try {
    // Browsers can cache projects.json now. After editing projects.json, change PROJECTS_VERSION
    // here AND in the <link rel="preload"> line of index.html, projects.html and project.html.
    const res = await fetch(`projects.json?v=${PROJECTS_VERSION}`);
    const projects = await res.json();
    if (grid) {
      grid.innerHTML = projects.map(projectCard).join("");
    } else {
      const id = new URLSearchParams(location.search).get("id");
      const p = projects.find((x) => x.id === id);
      if (p) document.title = `${p.title} | Dimuthu Ekanayaka`;
      detail.classList.toggle("has-docs", Boolean(p && (p.docs || p.reports)));
      detail.innerHTML = p ? projectDetail(p) : "<p>Project not found.</p>";
    }
  } catch (err) {
    target.innerHTML =
      "<p>Could not load projects. Open this site with VS Code Live Server (not by double-clicking the file).</p>";
  }
  observeReveals();
}

// ===== Contact form (opens the visitor's email app) =====
document.getElementById("contactForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const message = document.getElementById("message").value;
  const subject = encodeURIComponent("Portfolio message from " + name);
  const body = encodeURIComponent(message + "\n\nFrom: " + name + " (" + email + ")");
  window.location.href = `mailto:dimuthuekanayaka1120@gmail.com?subject=${subject}&body=${body}`;
});

observeReveals();
loadProjects();

// ===== Dark / light theme toggle =====
// First visit: follows the browser/OS setting. After a click, the choice is saved.
(function () {
  const root = document.documentElement;
  const btn = document.getElementById("themeToggle");
  const media = matchMedia("(prefers-color-scheme: light)");
  const metaColor = document.querySelector('meta[name="theme-color"]');
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (metaColor) metaColor.content = theme === "light" ? "#f4f2fb" : "#05070d";
    if (btn) btn.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
  }
  apply(root.getAttribute("data-theme") || (media.matches ? "light" : "dark"));

  // If the user has not picked a theme, follow OS changes live
  media.addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (_) {}
    if (!saved) apply(e.matches ? "light" : "dark");
  });

  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", next); } catch (_) {}

    // Circle grows out from the button
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty("--tx", x + "px");
    root.style.setProperty("--ty", y + "px");
    root.style.setProperty("--tr", Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + "px");

    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(() => apply(next));
    } else {
      root.classList.add("theme-fade");
      apply(next);
      setTimeout(() => root.classList.remove("theme-fade"), 450);
    }
  });
})();

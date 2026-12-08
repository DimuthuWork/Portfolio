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
          ${p.image ? `<img src="${p.image}" alt="${p.title}" loading="lazy" />` : p.title.charAt(0)}
        </a>
        <div class="card-body">
          <h3><a href="${url}">${p.title}</a></h3>
          <p>${p.description}</p>
          <div class="card-tools">${(p.tools || []).map((t) => `<span>${t}</span>`).join("")}</div>
          <a class="card-link" href="${url}">View Details &rarr;</a>
        </div>
      </article>`;
}

function projectDetail(p) {
  return `
      <h1 class="section-title">${p.title}</h1>
      <div class="card-tools">${(p.tools || []).map((t) => `<span>${t}</span>`).join("")}</div>
      ${p.image ? `<img src="${p.image}" alt="${p.title}" />` : ""}
      <p>${p.details || p.description}</p>
      ${p.link ? `<a class="btn" href="${p.link}" target="_blank" rel="noopener">View on GitHub &rarr;</a>` : ""}`;
}

async function loadProjects() {
  const grid = document.getElementById("projectGrid");
  const detail = document.getElementById("projectDetail");
  const target = grid || detail;
  if (!target) return;
  try {
    const res = await fetch("projects.json");
    const projects = await res.json();
    if (grid) {
      grid.innerHTML = projects.map(projectCard).join("");
    } else {
      const id = new URLSearchParams(location.search).get("id");
      const p = projects.find((x) => x.id === id);
      if (p) document.title = `${p.title} | Dimuthu Ekanayaka`;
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
  // EDIT: put your real email here
  window.location.href = `mailto:your@email.com?subject=${subject}&body=${body}`;
});

observeReveals();
loadProjects();

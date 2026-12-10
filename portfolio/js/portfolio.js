
(() => {
  const data = window.OLIS_PORTFOLIO;
  if (!data) return;

  const params = new URLSearchParams(window.location.search);
  const selectedCategory = params.get("category");

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

  const categoryName = slug =>
    data.categories.find(category => category[1] === slug)?.[0] || slug;

  const gallery = document.getElementById("project-gallery");

  if (gallery) {
    const category = data.categories.find(item => item[1] === selectedCategory);

    const title = document.getElementById("gallery-title");
    const description = document.getElementById("gallery-description");

    if (!category) {
      title.textContent = "Category not found";
      description.textContent = "This category does not exist.";
      gallery.innerHTML = '<a href="index.html">Back to portfolio</a>';
      return;
    }

    document.title = `${category[0]} | The OLIS Brand`;
    title.textContent = category[0];
    description.textContent = "Selected projects by The OLIS Brand.";

    const projects = data.projects
  .filter(project => project.categories.includes(selectedCategory))
  .slice();

// Randomise the project order
for (let i = projects.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [projects[i], projects[j]] = [projects[j], projects[i]];
}

gallery.innerHTML = projects.length
  ? projects.map((project, index) => `
      <a class="project-card ${projects.length <= 2 || index % 5 >= 3 ? "project-card--wide" : ""}"
         href="project.html?id=${encodeURIComponent(project.id)}">

        <div class="project-image">
          <img src="${escapeHTML(project.image)}"
               alt="${escapeHTML(project.title)}"
               loading="lazy">
        </div>

        <div class="project-card-info">
          <h3>${escapeHTML(project.title)}</h3>
          <span>${project.categories.map(categoryName).join(" / ")}</span>
        </div>

      </a>
    `).join("")
  : `
      <div class="empty-state">
        <h2>Projects coming soon.</h2>
        <p>We're preparing this collection. Check back shortly.</p>
      </div>
    `;
  }

  const detail = document.getElementById("project-detail");

  if (detail) {
    const id = params.get("id");
    const project = data.projects.find(item => item.id === id);

    if (!project) {
      detail.innerHTML = `
        <div class="empty-state">
          <h1>Project not found.</h1>
          <a href="index.html">Back to portfolio</a>
        </div>`;
      return;
    }

    document.title = `${project.title} | The OLIS Brand`;

    detail.innerHTML = `
      <a class="back-link" href="javascript:history.back()">← BACK</a>

      <div class="project-detail-heading">
        <span class="eyebrow">SELECTED WORK</span>
        <h1>${escapeHTML(project.title)}</h1>
        <p>${escapeHTML(project.description)}</p>
      </div>

      <div class="project-meta">
        ${project.client ? `<span><b>CLIENT</b>${escapeHTML(project.client)}</span>` : ""}
        ${project.year ? `<span><b>YEAR</b>${escapeHTML(project.year)}</span>` : ""}
        <span>
          <b>CATEGORIES</b>
          ${project.categories.map(slug =>
            `<a href="projects.html?category=${encodeURIComponent(slug)}">${escapeHTML(categoryName(slug))}</a>`
          ).join(", ")}
        </span>
      </div>

      <img class="project-hero-image"
           src="${escapeHTML(project.image)}"
           alt="${escapeHTML(project.title)}">

      ${(project.gallery || []).map(image => `
        <img class="project-gallery-image"
             src="${escapeHTML(image)}"
             alt="${escapeHTML(project.title)}"
             loading="lazy">
      `).join("")}

      <a class="text-link" href="index.html">← Explore more projects</a>
    `;
  }
})();

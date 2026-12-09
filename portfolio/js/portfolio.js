
(() => {
  const data = window.OLIS_PORTFOLIO;
  if (!data) return;

  const allCategories = data.categories.flatMap(group =>
    group.items.map(([name, slug]) => ({ name, slug, group: group.group }))
  );

  const getCategory = slug =>
    allCategories.find(category => category.slug === slug);

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const projectCard = project => `
    <a class="project-card" href="project.html?id=${encodeURIComponent(project.id)}">
      <div class="project-image">
        <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.title)}" loading="lazy">
      </div>
      <div class="project-card-info">
        <h3>${escapeHTML(project.title)}</h3>
        <span>${escapeHTML(project.categories.map(id => getCategory(id)?.name).filter(Boolean).join(" / "))}</span>
      </div>
    </a>
  `;

  const header = `
    <header class="site-header">
      <a class="wordmark" href="index.html">THE OLIS BRAND<span>®</span></a>
      <nav><a href="../index.html">Main Website ↗</a></nav>
    </header>
  `;

  const footer = `
    <footer class="site-footer">
      <span>THE OLIS BRAND © ${new Date().getFullYear()}</span>
      <span>GO BEYOND.</span>
    </footer>
  `;

  document.querySelectorAll("[data-header]").forEach(el => el.innerHTML = header);
  document.querySelectorAll("[data-footer]").forEach(el => el.innerHTML = footer);

  // Homepage category directory
  const directory = document.getElementById("category-directory");
  if (directory) {
    directory.innerHTML = data.categories.map(group => `
      <section class="category-section">
        <div class="section-heading">
          <span class="eyebrow">EXPLORE THE WORK</span>
          <h2>${escapeHTML(group.group)}</h2>
        </div>
        <div class="category-grid">
          ${group.items.map(([name, slug]) => `
            <a class="category-card" href="projects.html?category=${encodeURIComponent(slug)}">
              <div class="category-image">
                <img src="assets/img/categories/${escapeHTML(slug)}.jpg"
                     alt="${escapeHTML(name)}" loading="lazy">
              </div>
              <div class="category-caption">
                <h3>${escapeHTML(name)}</h3>
                <span>VIEW PROJECTS ↗</span>
              </div>
            </a>
          `).join("")}
        </div>
      </section>
    `).join("");
  }

  // Category gallery
  const gallery = document.getElementById("project-gallery");
  if (gallery) {
    const slug = new URLSearchParams(location.search).get("category");
    const category = getCategory(slug);
    const heading = document.getElementById("gallery-title");
    const description = document.getElementById("gallery-description");

    if (category) {
      document.title = `${category.name} | The OLIS Brand`;
      heading.textContent = category.name;
      description.textContent = `${category.group} — Selected projects by The OLIS Brand.`;

      const projects = data.projects.filter(project =>
        project.categories.includes(slug)
      );

      gallery.innerHTML = projects.length
        ? projects.map(projectCard).join("")
        : `<div class="empty-state">
             <h2>Projects coming soon.</h2>
             <p>We're preparing this collection. Check back shortly.</p>
           </div>`;
    } else {
      heading.textContent = "Category not found";
      description.textContent = "This portfolio category does not exist.";
      gallery.innerHTML = `<a class="text-link" href="index.html">← Back to portfolio</a>`;
    }
  }

  // Individual project page
  const detail = document.getElementById("project-detail");
  if (detail) {
    const id = new URLSearchParams(location.search).get("id");
    const project = data.projects.find(item => item.id === id);

    if (!project) {
      detail.innerHTML = `
        <div class="empty-state">
          <h1>Project not found.</h1>
          <a class="text-link" href="index.html">Back to portfolio ↗</a>
        </div>`;
    } else {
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
          <span><b>CATEGORIES</b>${project.categories.map(id => {
            const category = getCategory(id);
            return category
              ? `<a href="projects.html?category=${encodeURIComponent(id)}">${escapeHTML(category.name)}</a>`
              : "";
          }).join(", ")}</span>
        </div>
        <img class="project-hero-image" src="${escapeHTML(project.image)}" alt="${escapeHTML(project.title)}">
        ${(project.gallery || []).map(image => `
          <img class="project-gallery-image" src="${escapeHTML(image)}" alt="${escapeHTML(project.title)}" loading="lazy">
        `).join("")}
        <a class="text-link" href="index.html">← Explore more projects</a>
      `;
    }
  }
})();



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

    
const projects = data.projects.filter(project =>
  project.categories.includes(selectedCategory)
);

const layouts = [
  "project-card--large",
  "project-card--small",
  "project-card--small",
  "project-card--wide",
  "project-card--small",
  "project-card--large",
  "project-card--small",
  "project-card--wide"
];

gallery.innerHTML = projects.length
  ? projects.map((project, index) => `
      <a class="project-card ${layouts[index % layouts.length]}"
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
    <p>${escapeHTML(project.description || "")}</p>
  </div>

  <div class="project-meta">
    ${project.client ? `<span><b>CLIENT</b>${escapeHTML(project.client)}</span>` : ""}
    ${project.date ? `<span><b>DATE</b>${escapeHTML(project.date)}</span>` : ""}
    ${project.year ? `<span><b>YEAR</b>${escapeHTML(project.year)}</span>` : ""}
    ${project.role ? `<span><b>ROLE</b>${escapeHTML(project.role)}</span>` : ""}
    <span>
      <b>CATEGORIES</b>
      ${project.categories.map(category => `
        <a href="projects.html?category=${encodeURIComponent(category)}">
          ${escapeHTML(categoryName(category))}
        </a>
      `).join(", ")}
    </span>
  </div>

  ${project.image ? `
    <img
      class="project-hero-image"
      src="${escapeHTML(project.image)}"
      alt="${escapeHTML(project.title)}"
    >
  ` : ""}

  ${project.concepts && project.concepts.length ? `
    <section class="project-concepts">
      ${project.concepts.map((concept, index) => `
        <article class="project-concept">
          <div class="project-concept-heading">
            <span class="eyebrow">CONCEPT ${String(index + 1).padStart(2, "0")}</span>
            <h2>${escapeHTML(concept.title)}</h2>
            <p class="concept-artists">${escapeHTML(concept.artists)}</p>
          </div>

          <div class="project-concept-images">
            <figure>
              <img
                src="${escapeHTML(concept.image)}"
                alt="${escapeHTML(concept.title)} original cover artwork"
                loading="lazy"
              >
              <figcaption>ORIGINAL ARTWORK</figcaption>
            </figure>

            <figure>
              <img
                src="${escapeHTML(concept.mockup)}"
                alt="${escapeHTML(concept.title)} cover mockup"
                loading="lazy"
              >
              <figcaption>MOCKUP PRESENTATION</figcaption>
            </figure>
          </div>

          <div class="project-concept-description">
            <p>${escapeHTML(concept.description)}</p>
          </div>
        </article>
      `).join("")}
    </section>
  ` : ""}

  <a class="text-link" href="index.html">← Explore more projects</a>
`;
  }
})();

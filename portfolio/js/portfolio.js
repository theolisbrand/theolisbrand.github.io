
(() => {
  const data = window.OLIS_PORTFOLIO;
  if (!data) return;

  /* SESSION-BASED PROJECT SHUFFLING */

  function shuffleProjectsForSession(projects, category) {
    const storageKey = `olis-project-order-${category}-v1`;
    const currentIds = projects.map(project => project.id);

    if (currentIds.length < 2) return projects;

    let savedOrder = null;

    try {
      savedOrder = JSON.parse(sessionStorage.getItem(storageKey));
    } catch (error) {
      savedOrder = null;
    }

    const isValidOrder =
      Array.isArray(savedOrder) &&
      savedOrder.length === currentIds.length &&
      currentIds.every(id => savedOrder.includes(id));

    if (!isValidOrder) {
      savedOrder = [...currentIds];

      for (let i = savedOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [savedOrder[i], savedOrder[j]] =
          [savedOrder[j], savedOrder[i]];
      }

      sessionStorage.setItem(storageKey, JSON.stringify(savedOrder));
    }

    const projectMap = new Map(
      projects.map(project => [project.id, project])
    );

    return savedOrder
      .map(id => projectMap.get(id))
      .filter(Boolean);
  }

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

  
/* BRANDING PROJECT SECTION RENDERER */

function renderProjectSections(sections) {
  return sections.map((section, index) => {
    const items = (section.items || []).map(item => {
      const caption = item.caption
        ? `<figcaption>${escapeHTML(item.caption)}</figcaption>`
        : "";

      if (item.type === "video") {
        return `
          <figure class="project-section-item">
            <video
              class="project-section-video"
              controls
              playsinline
              preload="metadata"
              ${item.poster ? `poster="${escapeHTML(item.poster)}"` : ""}
            >
              <source src="${escapeHTML(item.src)}" type="video/mp4">
              Your browser does not support this video.
            </video>
            ${caption}
          </figure>
        `;
      }

      if (item.type === "youtube") {
  return `
    <figure class="project-section-item">
      <div style="position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.videoId)}"
          title="${escapeHTML(item.title || section.title)}"
          style="position:absolute;inset:0;width:100%;height:100%;border:0;"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen>
        </iframe>
      </div>
      ${caption}
    </figure>
  `;
}

      return `
        <figure class="project-section-item">
          <img
            class="project-section-image"
            src="${escapeHTML(item.src)}"
            alt="${escapeHTML(item.alt || section.title)}"
            loading="lazy"
          >
          ${caption}
        </figure>
      `;
    }).join("");

    return `
      <section class="project-section">

        <div class="project-section-heading">
          <span class="eyebrow">
            ${String(index + 1).padStart(2, "0")}
          </span>

          <h2>${escapeHTML(section.title)}</h2>

          ${section.description ? `
            <p>${escapeHTML(section.description)}</p>
          ` : ""}
        </div>

        ${section.text ? `
          <div class="project-section-text">
            <p>${escapeHTML(section.text)}</p>
          </div>
        ` : ""}

        ${items ? `
          <div class="project-section-media project-section-media--${escapeHTML(section.layout || "grid")}">
            ${items}
          </div>
        ` : ""}

      </section>
    `;
  }).join("");
}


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

    
const projects = shuffleProjectsForSession(
  data.projects.filter(project =>
    project.categories.includes(selectedCategory)
  ),
  selectedCategory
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

    ${project.date || project.year ? `
      <div class="project-meta-item">
        <span class="meta-label">DATE</span>
        <span class="meta-value">${escapeHTML(project.date || project.year)}</span>
      </div>
    ` : ""}

    ${project.client ? `
      <div class="project-meta-item">
        <span class="meta-label">CLIENT</span>
        <span class="meta-value">${escapeHTML(project.client)}</span>
      </div>
    ` : ""}

    ${project.role ? `
      <div class="project-meta-item">
        <span class="meta-label">ROLE</span>
        <span class="meta-value">${escapeHTML(project.role)}</span>
      </div>
    ` : ""}

    <div class="project-meta-item">
      <span class="meta-label">CATEGORIES</span>
      <span class="meta-value meta-categories">
        ${project.categories.map(category => `
          <a href="projects.html?category=${encodeURIComponent(category)}">
            ${escapeHTML(categoryName(category))}
          </a>
        `).join(", ")}
      </span>
    </div>

  </div>

  ${project.sections && project.sections.length
  ? `
    ${project.gallery && project.gallery.length ? `
      <section class="project-gallery">
        ${project.gallery.map((image, index) => `
          <figure class="project-gallery-item">
            <img
              class="project-gallery-image"
              src="${escapeHTML(image)}"
              alt="${escapeHTML(project.title)} gallery image ${index + 1}"
              loading="lazy"
            >
          </figure>
        `).join("")}
      </section>
    ` : ""}

    ${renderProjectSections(project.sections)}
  `
  : `
    ${project.image ? `
      <img
        class="project-hero-image"
        src="${escapeHTML(project.image)}"
        alt="${escapeHTML(project.title)}"
      >
    ` : ""}

    ${project.gallery && project.gallery.length ? `
      <section class="project-gallery">
        ${project.gallery.map((image, index) => `
          <figure class="project-gallery-item">
            <img
              class="project-gallery-image"
              src="${escapeHTML(image)}"
              alt="${escapeHTML(project.title)} gallery image ${index + 1}"
              loading="lazy"
            >
          </figure>
        `).join("")}
      </section>
    ` : ""}

    ${project.concepts && project.concepts.length ? `
      <section class="project-concepts">
        ${project.concepts.map((concept, index) => `
          <article class="project-concept">
            <div class="project-concept-heading">
              <span class="eyebrow">
                CONCEPT ${String(index + 1).padStart(2, "0")}
              </span>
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
  `
}
  <a class="text-link" href="index.html">← Explore more projects</a>
`;
  }
})();


/* PORTFOLIO IMAGE LIGHTBOX */

document.addEventListener("click", function(event) {
  const image = event.target.closest(
    ".project-card img, .project-hero-image, .project-gallery-image, .project-concept-images img, .project-section-image"
  );

  if (!image) return;

  event.preventDefault();
  event.stopPropagation();

  let lightbox = document.querySelector(".portfolio-lightbox");

  if (!lightbox) {
    lightbox = document.createElement("div");
    lightbox.className = "portfolio-lightbox";

    lightbox.innerHTML = `
      <button class="portfolio-lightbox-close" aria-label="Close image viewer">
        &times;
      </button>
      <img src="" alt="">
    `;

    document.body.appendChild(lightbox);

    lightbox.addEventListener("click", function(e) {
      if (
        e.target === lightbox ||
        e.target.closest(".portfolio-lightbox-close")
      ) {
        lightbox.classList.remove("is-open");
        document.body.classList.remove("lightbox-open");
      }
    });
  }

  const lightboxImage = lightbox.querySelector("img");

  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt || "Portfolio project image";

  lightbox.classList.add("is-open");
  document.body.classList.add("lightbox-open");
});

document.addEventListener("keydown", function(event) {
  if (event.key === "Escape") {
    const lightbox = document.querySelector(".portfolio-lightbox");

    if (lightbox) {
      lightbox.classList.remove("is-open");
      document.body.classList.remove("lightbox-open");
    }
  }
});

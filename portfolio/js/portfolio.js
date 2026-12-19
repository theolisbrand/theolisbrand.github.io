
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

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(savedOrder));
    } catch (error) {
      // Continue without saved ordering if storage is unavailable.
    }
  }

  const projectMap = new Map(
    projects.map(project => [project.id, project])
  );

  return savedOrder
    .map(id => projectMap.get(id))
    .filter(Boolean);
}

  
/* CREATIVE ADS GALLERY HELPERS */


/* CREATIVE ADS GALLERY HELPERS */

function shuffleCreativeAdsForSession(items, sectionIndex) {
  const storageKey = `olis-creative-ads-order-${sectionIndex}-v1`;
  const currentIds = items.map(item => item.id);

  if (currentIds.length < 2) return items;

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

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(savedOrder));
    } catch (error) {
      // Continue without saved ordering if storage is unavailable.
    }
  }

  const itemMap = new Map(items.map(item => [item.id, item]));

  return savedOrder
    .map(id => itemMap.get(id))
    .filter(Boolean);
}


function getCreativeAdsSections(project) {
  const sections = [];
  const seenImages = new Set();
  const seenVideos = new Set();
  const groups = new Map();

  (project.sections || []).forEach((section, sectionIndex) => {
    const sectionData = {
      title: section.title,
      items: []
    };

    (section.items || []).forEach(item => {

      if (item.type === "youtube") {
        const id = `youtube-${item.videoId}`;

        if (seenVideos.has(id)) return;

        seenVideos.add(id);

        sectionData.items.push({
          id,
          type: "youtube",
          videoId: item.videoId,
          title: item.title || section.title
        });

        return;
      }

      if (!item.src) return;

      if (item.lightboxGroup) {
        const groupId = item.lightboxGroup;

        if (!groups.has(groupId)) {
          const group = {
            id: `group-${groupId}`,
            type: "group",
            group: groupId,
            images: []
          };

          groups.set(groupId, {
            group,
            sectionIndex
          });

          sectionData.items.push(group);
        }

        const existingGroup = groups.get(groupId).group;

        if (!seenImages.has(item.src)) {
          seenImages.add(item.src);

          existingGroup.images.push({
            src: item.src,
            alt: item.alt || section.title
          });
        }

        return;
      }

      if (seenImages.has(item.src)) return;

      seenImages.add(item.src);

      sectionData.items.push({
        id: `image-${item.src}`,
        type: "image",
        src: item.src,
        alt: item.alt || section.title
      });
    });

    sections.push(sectionData);
  });

  return sections
    .map((section, index) => ({
      ...section,
      items: shuffleCreativeAdsForSession(
        section.items.filter(item =>
          item.type !== "group" || item.images.length > 0
        ),
        index
      )
    }))
    .filter(section => section.items.length > 0);
}


function renderCreativeAdsGallery(project) {
  const sections = getCreativeAdsSections(project);

  return sections.map(section => `
    <section class="creative-ads-section">

      <div class="creative-ads-section-heading">
        <h2>${escapeHTML(section.title)}</h2>
      </div>

      <div class="creative-ads-section-grid">

        ${section.items.map(item => {

          if (item.type === "youtube") {
            const thumbnail =
              `https://img.youtube.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg`;

            return `
              <a class="creative-ad-tile creative-ad-video"
                 href="https://www.youtube.com/watch?v=${encodeURIComponent(item.videoId)}"
                 target="_blank"
                 rel="noopener noreferrer">

                <div class="creative-ad-image-wrap">
                  <img
                    class="creative-ad-youtube-thumb"
                    src="${thumbnail}"
                    alt="${escapeHTML(item.title)}"
                    loading="lazy">

                  <span class="creative-ad-play" aria-hidden="true">▶</span>
                </div>

              </a>
            `;
          }

          const isGroup = item.type === "group";
          const cover = isGroup ? item.images[0] : item;

          const groupAttribute = isGroup
            ? `data-lightbox-group="${escapeHTML(item.group)}"`
            : "";

          const hiddenImages = isGroup
            ? item.images.slice(1).map(image => `
                <img
                  class="creative-ad-hidden-image"
                  src="${escapeHTML(image.src)}"
                  alt="${escapeHTML(image.alt)}"
                  data-lightbox-group="${escapeHTML(item.group)}"
                  loading="lazy">
              `).join("")
            : "";

          return `
            <div class="creative-ad-tile">

              <div class="creative-ad-image-wrap">
                <img
                  class="creative-ad-image"
                  src="${escapeHTML(cover.src)}"
                  alt="${escapeHTML(cover.alt)}"
                  ${groupAttribute}
                  loading="lazy">

                ${isGroup && item.images.length > 1 ? `
                  <span class="creative-ad-count">
                    View all ${item.images.length}
                  </span>
                ` : ""}
              </div>

              ${hiddenImages}

            </div>
          `;
        }).join("")}

      </div>
    </section>
  `).join("");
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

  
/* LOGO DESIGN GALLERY */

const additionalLogoDesigns = [
  { name: "Abimbola Abayomi and Co.", industry: "Law", image: "assets/img/projects/abimbola-abayomi-and-co-logo.jpg" },
  { name: "D'Creative Contest", industry: "Creative Competition", image: "assets/img/projects/d-creative-contest-logo.jpg" },
  { name: "Dezonel", industry: "Oil & Gas", image: "assets/img/projects/dezonel-logo.jpg" },
  { name: "Beyond the Norm", industry: "Creative Event", image: "assets/img/projects/beyond-the-norm-logo.jpg" },
  { name: "EB Fashion Hub", industry: "Fashion", image: "assets/img/projects/eb-fashion-hub-logo.jpg" },
  { name: "ElanX", industry: "Creative Community", image: "assets/img/projects/elan-x-logo.jpg" },
  { name: "FitPlus", industry: "Fitness", image: "assets/img/projects/fit-plus-logo.jpg" },
  { name: "Imperial Accent International", industry: "Education", image: "assets/img/projects/imperial-accent-international-logo.jpg" },
  { name: "OCR Dallas Academy", industry: "Education", image: "assets/img/projects/ocr-dallas-academy-logo.jpg" },
  { name: "Sewa", industry: "Fashion", image: "assets/img/projects/shewa-logo.jpg" },
  { name: "Spirit of David", industry: "Dance Academy", image: "assets/img/projects/spirit-of-david-logo.jpg" },
  { name: "The Diaspora Consortium", industry: "Diaspora & Community", image: "assets/img/projects/the-diaspora-consortium-logo.jpg" },
  { name: "Unlock Naija", industry: "Brand Identity", image: "assets/img/projects/unlock-niger-logo.jpg" },
  { name: "Elora Effects", industry: "Brand Identity", image: "assets/img/projects/elora-effects-logo.jpg" },
  { name: "Boss Punk", industry: "Web3 / Cryptocurrency", image: "assets/img/projects/boss-punk-logo.jpg" }
];

const birdLogoDesigns = [
  { name: "Blue Crane", image: "assets/img/projects/blue-crane-logo.jpg" },
  { name: "Blue Magpie", image: "assets/img/projects/blue-magpie-logo.jpg" },
  { name: "Caloenas", image: "assets/img/projects/caloenas-logo.jpg" },
  { name: "Grey Crowned Crane", image: "assets/img/projects/grey-crowned-crane-logo.jpg" },
  { name: "Heron", image: "assets/img/projects/heron-logo.jpg" },
  { name: "Nicobar", image: "assets/img/projects/nicobar-logo.jpg" },
  { name: "Razorbill", image: "assets/img/projects/razorbill-logo.jpg" },
  { name: "Victoria Crown", image: "assets/img/projects/seat-victoria-crown-logo.jpg" },
  { name: "Warbler", image: "assets/img/projects/warbler-logo.jpg" }
];

function getExistingLogoDesigns() {
  const industryMap = {
    "9 Mileon": "Brand Identity",
    "Afam Anyika": "Personal Branding",
    "Benand University": "Education",
    "Canaan Valley Empowerment Foundation": "Nonprofit",
    "Chisco": "Business",
    "Coignite": "Business",
    "D’Light Ed": "Education",
    "Fauna Scents": "Fragrance",
    "Maison Tenuto": "Fragrance",
    "Pelora": "Beauty",
    "Siluxe": "Beauty",
    "The OLIS Brand": "Creative Agency"
  };

  return data.projects
    .filter(project => project.categories.includes("branding"))
    .map(project => {
      const logoSection = (project.sections || []).find(section =>
        /primary logo|logo identity/i.test(section.title || "")
      );

      const logoItem = logoSection?.items?.find(item =>
        item.src && item.type !== "video" && item.type !== "youtube"
      );

      if (!logoItem) return null;

      return {
        name: project.title
          .replace(/\s+Branding$/i, "")
          .replace(/\s+Personal Branding$/i, ""),
        industry: industryMap[project.title.replace(/\s+Branding$/i, "")] ||
                  industryMap[project.title] ||
                  "Brand Identity",
        image: logoItem.src
      };
    })
    .filter(Boolean);
}

function renderLogoDesignGallery() {
  const existing = getExistingLogoDesigns();

  const existingNames = new Set(
    existing.map(item => item.name.toLowerCase().trim())
  );

  const additional = additionalLogoDesigns.filter(item =>
    !existingNames.has(item.name.toLowerCase().trim())
  );

  const allLogos = [
    ...existing,
    ...additional,
    ...birdLogoDesigns.map(bird => ({
      ...bird,
      industry: "Bird Logo Series"
    }))
  ];

  const shuffled = shuffleProjectsForSession(
    allLogos.map((item, index) => ({
      ...item,
      id: `logo-design-${index}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
    })),
    "logo-designs"
  );

  const layouts = [
    "logo-tile--large",
    "logo-tile--small",
    "logo-tile--small",
    "logo-tile--wide",
    "logo-tile--small",
    "logo-tile--large",
    "logo-tile--small"
  ];

  return shuffled.map((logo, index) => `
    <figure class="logo-tile ${layouts[index % layouts.length]}">
      <div class="logo-tile-image">
        <img
          class="project-card-image"
          src="${escapeHTML(logo.image)}"
          alt="${escapeHTML(logo.name)}"
          loading="lazy"
        >
      </div>

      <figcaption class="logo-tile-caption">
        <h3>${escapeHTML(logo.name)}</h3>
        <span>${escapeHTML(logo.industry)}</span>
      </figcaption>
    </figure>
  `).join("");
}


  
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
  ${item.lightboxGroup ? `data-lightbox-group="${escapeHTML(item.lightboxGroup)}"` : ""}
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

    

const creativeAdsProject = data.projects.find(
  project => project.id === "creative-advertising-designs"
);


if (selectedCategory === "logo-designs") {

  gallery.classList.add("logo-design-gallery");
  gallery.innerHTML = renderLogoDesignGallery();

} else if (selectedCategory === "creative-ads" && creativeAdsProject) {

  gallery.classList.add("creative-ads-gallery");
  gallery.innerHTML = renderCreativeAdsGallery(creativeAdsProject);

} else {

  const projects = shuffleProjectsForSession(
    data.projects.filter(project =>
      project.categories.includes(selectedCategory) &&
      project.id !== "creative-advertising-designs"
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
    ${project.id.startsWith("hustle-bustle-issue-") ? "" : `
  ${project.image ? `
    <img
      class="project-hero-image"
      src="${escapeHTML(project.image)}"
      alt="${escapeHTML(project.title)}"
    >
  ` : ""}
`}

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



/* PORTFOLIO IMAGE LIGHTBOX WITH GALLERY NAVIGATION */

(() => {
  let lightbox = null;
  let galleryImages = [];
  let currentIndex = 0;
  let touchStartX = 0;

  function createLightbox() {
    if (lightbox) return;

    lightbox = document.createElement("div");
    lightbox.className = "portfolio-lightbox";

    lightbox.innerHTML = `
      <button class="portfolio-lightbox-close" aria-label="Close image viewer">
        &times;
      </button>

      <button class="portfolio-lightbox-nav portfolio-lightbox-prev"
        aria-label="Previous image">
        &#8249;
      </button>

      <img src="" alt="">

      <button class="portfolio-lightbox-nav portfolio-lightbox-next"
        aria-label="Next image">
        &#8250;
      </button>

      <div class="portfolio-lightbox-counter"></div>
    `;

    document.body.appendChild(lightbox);

    lightbox.querySelector(".portfolio-lightbox-close")
      .addEventListener("click", closeLightbox);

    lightbox.querySelector(".portfolio-lightbox-prev")
      .addEventListener("click", showPreviousImage);

    lightbox.querySelector(".portfolio-lightbox-next")
      .addEventListener("click", showNextImage);

    lightbox.addEventListener("click", function(event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener("touchstart", function(event) {
      touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener("touchend", function(event) {
      const touchEndX = event.changedTouches[0].screenX;
      const difference = touchEndX - touchStartX;

      if (Math.abs(difference) < 50) return;

      if (difference < 0) {
        showNextImage();
      } else {
        showPreviousImage();
      }
    }, { passive: true });
  }

  function openLightbox(image) {
    createLightbox();

    const group = image.dataset.lightboxGroup;

    if (group) {
      galleryImages = Array.from(
        document.querySelectorAll("[data-lightbox-group]")
      ).filter(item => item.dataset.lightboxGroup === group);
    } else {
      galleryImages = [image];
    }

    currentIndex = galleryImages.indexOf(image);

    if (currentIndex < 0) currentIndex = 0;

    updateLightbox();

    lightbox.classList.add("is-open");
    document.body.classList.add("lightbox-open");
  }

  function updateLightbox() {
    const image = galleryImages[currentIndex];
    if (!image) return;

    const lightboxImage = lightbox.querySelector("img");

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "Portfolio project image";

    const hasMultipleImages = galleryImages.length > 1;

    lightbox.querySelector(".portfolio-lightbox-prev")
      .style.display = hasMultipleImages ? "flex" : "none";

    lightbox.querySelector(".portfolio-lightbox-next")
      .style.display = hasMultipleImages ? "flex" : "none";

    const counter = lightbox.querySelector(".portfolio-lightbox-counter");

    counter.textContent = hasMultipleImages
      ? `${currentIndex + 1} of ${galleryImages.length}`
      : "";

    counter.style.display = hasMultipleImages ? "block" : "none";
  }

  function showNextImage() {
    if (galleryImages.length < 2) return;

    currentIndex = (currentIndex + 1) % galleryImages.length;
    updateLightbox();
  }

  function showPreviousImage() {
    if (galleryImages.length < 2) return;

    currentIndex =
      (currentIndex - 1 + galleryImages.length) % galleryImages.length;

    updateLightbox();
  }

  function closeLightbox() {
    if (!lightbox) return;

    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
  }

 document.addEventListener("click", function(event) {
    const image = event.target.closest(
      ".project-card img, .project-card-image, .project-hero-image, .project-gallery-image, .project-concept-images img, .project-section-image, .creative-ad-image"
    );

    if (!image) return;

    event.preventDefault();
    event.stopPropagation();

    openLightbox(image);
});
  
  document.addEventListener("keydown", function(event) {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeLightbox();
    }

    if (event.key === "ArrowRight") {
      showNextImage();
    }

    if (event.key === "ArrowLeft") {
      showPreviousImage();
    }
  });
})();


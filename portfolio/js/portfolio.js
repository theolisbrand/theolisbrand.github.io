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

  
function renderMemeDesignsGallery(project) {
  const images = project.gallery.map((src, index) => ({
    id: `meme-design-${index + 1}`,
    src
  }));

  const shuffledImages = shuffleProjectsForSession(
    images,
    "meme-designs-gallery"
  );

  const tileSizes = [
    "meme-tile-large",
    "meme-tile-small",
    "meme-tile-medium",
    "meme-tile-medium",
    "meme-tile-small",
    "meme-tile-large",
    "meme-tile-small",
    "meme-tile-medium"
  ];

  return `
    <section class="project-gallery meme-designs-gallery" aria-label="Meme Designs gallery">
      ${shuffledImages.map((item, index) => `
        <figure class="project-gallery-item meme-designs-gallery-item ${tileSizes[index % tileSizes.length]}">
          <img
            class="project-gallery-image meme-designs-gallery-image"
            src="${escapeHTML(item.src)}"
            alt="${escapeHTML(project.title)} gallery image ${index + 1}"
            data-lightbox-group="${escapeHTML(project.lightboxGroup)}"
            loading="lazy"
          >
        </figure>
      `).join("")}
    </section>
  `;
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
/* INDEPENDENT LOGO DESIGN GALLERY */

const logoDesignUnits = [

  // EXISTING BRAND IDENTITY WORK — NEW PRESENTATION IMAGES

  { id: "logo-9-mileon", name: "9Mileon", industry: "Business", image: "assets/img/projects/logo-presentations/9-mileon-presentation.jpeg" },
  { id: "logo-afam-anyika", name: "Afam Anyika", industry: "Personal Branding", image: "assets/img/projects/logo-presentations/afam-anyika-presentation.jpeg" },
  { id: "logo-d-light-ed", name: "D'Light Ed", industry: "Education", image: "assets/img/projects/logo-presentations/d-light-ed-presentation.jpeg" },
  { id: "logo-benand-university", name: "Benand University", industry: "Education", image: "assets/img/projects/logo-presentations/benand-university-presentation.jpeg" },
  { id: "logo-canaan-valley", name: "Canaan Valley Empowerment Foundation", industry: "Nonprofit", image: "assets/img/projects/logo-presentations/canaan-valley-presentation.jpeg" },
  { id: "logo-chisco", name: "Chisco", industry: "Manufacturing", image: "assets/img/projects/logo-presentations/chisco-presentation.jpeg" },
  { id: "logo-coignite", name: "Co-ignite", industry: "Creative Community", image: "assets/img/projects/logo-presentations/coignite-presentation.jpeg" },
  { id: "logo-fauna-scents", name: "Fauna Scents", industry: "Fragrance", image: "assets/img/projects/logo-presentations/fauna-scents-presentation.jpeg" },
  { id: "logo-maison-tenuto", name: "Maison Tenuto", industry: "Luxury Fragrance", image: "assets/img/projects/logo-presentations/maison-tenuto-presentation.jpeg" },
  { id: "logo-pelora", name: "Pelora", industry: "Beauty", image: "assets/img/projects/logo-presentations/pelora-presentation.jpeg" },
  { id: "logo-siluxe", name: "Siluxe", industry: "Fashion & Beauty", image: "assets/img/projects/logo-presentations/siluxe-presentation.jpeg" },
  { id: "logo-the-olis-brand", name: "The OLIS Brand", industry: "Creative Agency", image: "assets/img/projects/logo-presentations/the-olis-brand-presentation.jpeg" },

  // ADDITIONAL LOGO DESIGNS

  { id: "logo-abimbola-abayomi", name: "Abimbola Abayomi and Co.", industry: "Law", image: "assets/img/projects/logo-presentations/abimbola-abayomi-and-co-presentation.jpeg" },
  { id: "logo-d-creative-contest", name: "D'Creative Contest", industry: "Creative Competition", image: "assets/img/projects/logo-presentations/d-creative-contest-presentation.jpeg" },
  { id: "logo-dezonel", name: "Dezonel", industry: "Oil & Gas", image: "assets/img/projects/logo-presentations/dezonel-presentation.jpeg" },
  { id: "logo-beyond-the-norm", name: "Beyond the Norm", industry: "Creative Event", image: "assets/img/projects/logo-presentations/beyond-the-norm-presentation.jpeg" },
  { id: "logo-eb-fashion-hub", name: "EB Fashion Hub", industry: "Fashion", image: "assets/img/projects/logo-presentations/eb-fashion-hub-presentation.jpeg" },
  { id: "logo-elanx", name: "ElanX", industry: "Creative Community", image: "assets/img/projects/logo-presentations/elanx-presentation.jpeg" },
  { id: "logo-fitplus", name: "FitPlus", industry: "Fitness", image: "assets/img/projects/logo-presentations/fitplus-presentation.jpeg" },
  { id: "logo-imperial-accent", name: "Imperial Accent International", industry: "Education", image: "assets/img/projects/logo-presentations/imperial-accent-international-presentation.jpeg" },
  { id: "logo-ocr-dallas", name: "OTR Dallas Academy", industry: "Education", image: "assets/img/projects/logo-presentations/ocr-dallas-academy-presentation.jpeg" },
  { id: "logo-sewa", name: "Sewa", industry: "Fashion", image: "assets/img/projects/logo-presentations/sewa-presentation.jpeg" },
  { id: "logo-spirit-of-david", name: "Spirit of David", industry: "Dance Academy", image: "assets/img/projects/logo-presentations/spirit-of-david-presentation.jpeg" },
  { id: "logo-diaspora-consortium", name: "The Diaspora Consortium", industry: "Diaspora & Community", image: "assets/img/projects/logo-presentations/diaspora-consortium-presentation.jpeg" },
  { id: "logo-unlock-niger", name: "Unlock Naija", industry: "Politics", image: "assets/img/projects/logo-presentations/unlock-niger-presentation.jpeg" },
  { id: "logo-elora-effects", name: "Elora Effect", industry: "Beauty", image: "assets/img/projects/logo-presentations/elora-effects-presentation.jpeg" },
  { id: "logo-boss-punk", name: "Boss Punk", industry: "Web3 Coin", image: "assets/img/projects/logo-presentations/boss-punk-presentation.jpeg" },

  // BIRD LOGO SERIES — KEPT TOGETHER WHEN RANDOMISING

  {
    id: "bird-logo-series",
    isGroup: true,
    items: [
      { id: "bird-blue-crane", name: "Blue Crane", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-blue-crane-presentation.jpeg" },
      { id: "bird-blue-magpie", name: "Blue Magpie", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-blue-magpie-presentation.jpeg" },
      { id: "bird-caloenas", name: "Caloenas", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-caloenas-presentation.jpeg" },
      { id: "bird-grey-crowned-crane", name: "Grey Crowned Crane", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-grey-crowned-crane-presentation.jpeg" },
      { id: "bird-heron", name: "Heron", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-heron-presentation.jpeg" },
      { id: "bird-nicobar", name: "Nicobar", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-nicobar-presentation.jpeg" },
      { id: "bird-razorbill", name: "Razorbill", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-razorbill-presentation.jpeg" },
      { id: "bird-victorian-crown", name: "Victoria Crown", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-victorian-crown-presentation.jpeg" },
      { id: "bird-warbler", name: "Warbler", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-warbler-presentation.jpeg" },
      { id: "bird-tit", name: "Tit", industry: "Bird Logo Series", image: "assets/img/projects/logo-presentations/bird-tit-presentation.jpeg" }
    ]
  }
];


function renderLogoDesignGallery() {

  const units = shuffleProjectsForSession(
    logoDesignUnits,
    "logo-designs"
  );

  function renderCard(logo) {
    return `
      <article class="logo-card">

        <div class="logo-card-image-wrap">
          <img
            class="logo-presentation-image"
            src="${escapeHTML(logo.image)}"
            alt="${escapeHTML(logo.name)} logo presentation"
            loading="lazy"
          >
        </div>

        <div class="logo-card-caption">
          <h3>${escapeHTML(logo.name)}</h3>
          <span>${escapeHTML(logo.industry)}</span>
        </div>

      </article>
    `;
  }

  return units.map(unit => {

    if (unit.isGroup) {
      return `
        <div class="logo-bird-group">
          ${unit.items.map(renderCard).join("")}
        </div>
      `;
    }

    return renderCard(unit);

  }).join("");
}


/* PRODUCT PHOTOGRAPHY GALLERY */

const productPhotographyCollections = [
  {
    id: "ekwy-okafor-fashion",
    title: "Ekwy Okafor Fashion Photography",
    images: [
      "assets/img/projects/ekwy-okafor-1.jpg",
      "assets/img/projects/ekwy-okafor-2.jpg",
      "assets/img/projects/ekwy-okafor-3.jpg",
      "assets/img/projects/ekwy-okafor-4.jpg",
      "assets/img/projects/ekwy-okafor-5.jpg",
      "assets/img/projects/ekwy-okafor-6.jpg"
    ]
  },
  {
    id: "cake-photography",
    title: "Cake Photography",
    images: [
      "assets/img/projects/cake-photography-1.jpg",
      "assets/img/projects/cake-photography-2.jpg",
      "assets/img/projects/cake-photography-3.jpg",
      "assets/img/projects/cake-photography-4.jpg"
    ]
  },
  {
    id: "trophy-beer",
    title: "Trophy Beer",
    images: [
      "assets/img/projects/trophy-beer-1.jpg",
      "assets/img/projects/trophy-beer-2.jpg",
      "assets/img/projects/trophy-beer-3.jpg"
    ]
  },
  {
    id: "oraimo-wristwatch",
    title: "Oraimo Wristwatch",
    images: ["assets/img/projects/oraimo-wristwatch.jpg"]
  },
  {
    id: "calabash",
    title: "Calabash",
    images: ["assets/img/projects/calabash.jpg"]
  },
  {
    id: "nike-air-shoes",
    title: "Nike Air Shoes",
    images: ["assets/img/projects/nike-air-shoes.jpg"]
  },
  {
    id: "retro-radio",
    title: "Retro Radio",
    images: ["assets/img/projects/retro-radio.jpg"]
  },
  {
    id: "nigeria-globe",
    title: "Nigeria Globe",
    images: ["assets/img/projects/nigeria-globe.jpg"]
  },
  {
    id: "ucom-gamepad",
    title: "Ucom Gamepad",
    images: ["assets/img/projects/ucom-gamepad.jpg"]
  },
  {
    id: "lady-holding-cakes",
    title: "Lady Holding Cakes",
    images: ["assets/img/projects/lady-holding-cakes.jpg"]
  },
  {
    id: "game-cards",
    title: "Game Cards",
    images: [
      "assets/img/projects/game-cards-1.jpg",
      "assets/img/projects/game-cards-2.jpg",
      "assets/img/projects/game-cards-3.jpg"
    ]
  }
];

function renderProductPhotographyGallery() {
  return productPhotographyCollections.map(collection => {
    const lightboxGroup = `product-photography-${collection.id}`;
    const [representativeImage, ...additionalImages] = collection.images;

    return `
      <article class="product-photo-card">
        <div class="product-photo-image-wrap">
          <img
            class="product-photo-image"
            src="${escapeHTML(representativeImage)}"
            alt="${escapeHTML(collection.title)}"
            data-lightbox-group="${lightboxGroup}"
            loading="lazy"
          >
          ${additionalImages.map((image, index) => `
            <img
              class="product-photo-hidden-image"
              src="${escapeHTML(image)}"
              alt="${escapeHTML(collection.title)} image ${index + 2}"
              data-lightbox-group="${lightboxGroup}"
              loading="lazy"
            >
          `).join("")}
        </div>
        <div class="product-photo-caption">
          <h3>${escapeHTML(collection.title)}</h3>
          ${collection.images.length > 1
            ? `<span>${collection.images.length} photographs</span>`
            : ""}
        </div>
      </article>
    `;
  }).join("");
}

/* PACKAGING DESIGN GALLERY */

function renderPackagingDesignGallery() {
  const projects = shuffleProjectsForSession(
    data.packagingDesign,
    "packaging-design"
  );

  return projects.map(project => {
    const lightboxGroup = `packaging-design-${project.id}`;

    return `
      <article class="packaging-project-card">
        <div class="packaging-project-featured">
          <img
            class="packaging-project-image"
            src="${escapeHTML(project.featured)}"
            alt="${escapeHTML(project.title)} packaging mockup"
            data-lightbox-group="${lightboxGroup}"
            loading="lazy"
          >
          <span class="packaging-project-featured-label">Packaging mockup</span>
        </div>
        ${project.images.length ? `
          <div class="packaging-project-supporting">
            ${project.images.map(image => `
              <figure class="packaging-project-artwork">
                <img
                  class="packaging-project-image"
                  src="${escapeHTML(image.src)}"
                  alt="${escapeHTML(`${project.title} — ${image.label}`)}"
                  data-lightbox-group="${lightboxGroup}"
                  loading="lazy"
                >
                <figcaption>${escapeHTML(image.label)}</figcaption>
              </figure>
            `).join("")}
          </div>
        ` : ""}
        <h2 class="packaging-project-title">${escapeHTML(project.title)}</h2>
      </article>
    `;
  }).join("");
}

/* MERCH DESIGNS GALLERY */

function renderMerchDesignGallery() {
  const projects = shuffleProjectsForSession(
    data.merchDesign,
    "merch-designs"
  );

  return projects.map(project => {
    const lightboxGroup = `merch-design-${project.id}`;

    return `
      <article class="merch-design-project">
        <div class="merch-design-pair">
          <div class="merch-design-image-frame">
            <img
              class="merch-design-image"
              src="${escapeHTML(project.design)}"
              alt="${escapeHTML(`${project.title} original flat design`)}"
              data-lightbox-group="${lightboxGroup}"
              loading="lazy"
            >
          </div>
          <div class="merch-design-image-frame">
            <img
              class="merch-design-image"
              src="${escapeHTML(project.mockup)}"
              alt="${escapeHTML(`${project.title} merchandise mockup`)}"
              data-lightbox-group="${lightboxGroup}"
              loading="lazy"
            >
          </div>
        </div>
        <h2 class="merch-design-title">${escapeHTML(project.title)}</h2>
      </article>
    `;
  }).join("");
}


function renderCarouselDesignsGallery() {
  return `
    <section class="carousel-designs-gallery" aria-labelledby="carousel-designs-heading">
      <h2 id="carousel-designs-heading">Carousel Designs</h2>
      ${data.carouselDesigns.map(project => {
        const lightboxGroup = `carousel-design-${project.id}`;

        return `
          <article class="carousel-designs-project">
            <h3>${escapeHTML(project.title)}</h3>
            <div class="carousel-designs-track" aria-label="${escapeHTML(`${project.title} slides`)}">
              ${project.slides.map((slide, index) => {
                const source = `assets/img/projects/graphic-design/carousel-designs/${project.folder}/${slide}`;

                return `
                  <img
                    class="project-gallery-image carousel-designs-slide"
                    src="${escapeHTML(source)}"
                    alt="${escapeHTML(`${project.title}, slide ${index + 1}`)}"
                    data-lightbox-group="${escapeHTML(lightboxGroup)}"
                    data-lightbox-start-first="true"
                    loading="lazy"
                  >
                `;
              }).join("")}
            </div>
          </article>
        `;
      }).join("")}
    </section>
  `;
}

  function renderPlaystoreDesignsGallery() {
  return `
    <section class="carousel-designs-gallery" aria-label="Playstore Designs">
      ${data.playstoreDesigns.map(project => {
        const lightboxGroup = `playstore-design-${project.id}`;

        return `
          <article class="carousel-designs-project">
            <h3>${escapeHTML(project.title)}</h3>
            <div class="carousel-designs-track" aria-label="${escapeHTML(`${project.title} slides`)}">
              ${project.slides.map((slide, index) => {
                const source = `assets/img/projects/graphic-design/playstore-designs/${project.folder}/${slide}`;

                return `
                  <img
                    class="project-gallery-image carousel-designs-slide"
                    src="${escapeHTML(source)}"
                    alt="${escapeHTML(`${project.title}, slide ${index + 1}`)}"
                    data-lightbox-group="${escapeHTML(lightboxGroup)}"
                    data-lightbox-start-first="true"
                    loading="lazy"
                  >
                `;
              }).join("")}
            </div>
          </article>
        `;
      }).join("")}
    </section>
  `;
}

function renderCountdownDesignsGallery() {
  return `
    <section class="carousel-designs-gallery countdown-designs-gallery" aria-label="Countdown Designs">
      ${data.countdownDesigns.collections.map(collection => {
        const lightboxGroup = `countdown-design-${collection.id}`;

        return `
          <article class="carousel-designs-project countdown-designs-project">
            <h3>${escapeHTML(collection.title)}</h3>
            <div class="carousel-designs-track" aria-label="${escapeHTML(`${collection.title} countdown slides`)}">
              ${collection.images.map(image => {
                const countdownLabel = image.replace(/\.[^.]+$/, "");
                const source = `${collection.folder}/${image}`;

                return `
                  <img
                    class="project-gallery-image carousel-designs-slide"
                    src="${escapeHTML(source)}"
                    alt="${escapeHTML(`${collection.title}, ${countdownLabel}`)}"
                    data-lightbox-group="${escapeHTML(lightboxGroup)}"
                    data-lightbox-start-first="true"
                    loading="lazy"
                  >
                `;
              }).join("")}
            </div>
          </article>
        `;
      }).join("")}
    </section>
  `;
}

function renderChurchDesignsGallery() {
  const collectionCards = data.churchDesigns.collections.map(collection => ({
    id: collection.id,
    type: "collection",
    title: collection.title,
    image: `${collection.folder}/${collection.images[0]}`,
    images: collection.images.map(image => `${collection.folder}/${image}`)
  }));
  const standaloneCards = data.churchDesigns.standalone.map(image => ({
    id: `church-design-${image}`,
    type: "image",
    title: `Church design — ${image.replace(/\.[^.]+$/, "")}`,
    image: `assets/img/projects/graphic-design/church-designs/${image}`
  }));
  const cards = shuffleProjectsForSession(
    [...collectionCards, ...standaloneCards],
    "church-designs"
  );

  return `
    <section class="project-gallery church-designs-gallery" aria-label="Church Designs gallery">
      ${cards.map(card => {
        const lightboxGroup = card.type === "collection"
          ? `church-designs-${card.id}`
          : "";
        const alt = card.type === "collection"
          ? `${card.title} collection cover`
          : card.title;

        return `
          <figure class="project-gallery-item church-designs-gallery-item">
            <img
              class="project-gallery-image"
              src="${escapeHTML(card.image)}"
              alt="${escapeHTML(alt)}"
              ${lightboxGroup ? `data-lightbox-group="${escapeHTML(lightboxGroup)}" data-lightbox-start-first="true"` : ""}
              loading="lazy"
            >
            ${card.type === "collection" ? `
              ${card.images.slice(1).map((image, index) => `
                <img
                  class="church-designs-hidden-image"
                  src="${escapeHTML(image)}"
                  alt="${escapeHTML(`${card.title}, image ${index + 2}`)}"
                  data-lightbox-group="${escapeHTML(lightboxGroup)}"
                  hidden
                  loading="lazy"
                >
              `).join("")}
              <figcaption class="church-designs-caption">
                <strong>${escapeHTML(card.title)}</strong>
                <span>${card.images.length} images</span>
              </figcaption>
            ` : ""}
          </figure>
        `;
      }).join("")}
    </section>
  `;
}


/* MOTION DESIGN GALLERY */

const motionDesignCategories = [
  {
    id: "motion-ads",
    title: "Motion Ads",
    cover: "assets/img/projects/motion-design/category-covers/motion-ads-cover.jpeg"
  },
  {
    id: "animated-logos",
    title: "Animated Logos",
    cover: "assets/img/projects/motion-design/category-covers/animated-logos-cover.jpeg"
  },
  {
    id: "brand-reveals",
    title: "Brand Reveals",
    cover: "assets/img/projects/motion-design/category-covers/brand-reveals-cover.jpeg"
  },
  {
    id: "social-broadcast",
    title: "Social & Broadcast Intros/Outros",
    cover: "assets/img/projects/motion-design/category-covers/social-broadcast-cover.jpeg"
  },
  {
    id: "event-screen-graphics",
    title: "Event Screen Motion Graphics",
    cover: "assets/img/projects/motion-design/category-covers/event-screen-graphics-cover.jpeg"
  }
];

const motionViewerCollections = new Map();
let motionViewer = null;
let motionViewerMedia = [];
let motionViewerIndex = 0;
let motionViewerTouchStartX = 0;

function renderMotionViewerCard(id, title, media, note = "") {
  motionViewerCollections.set(id, { title, media });

  const firstItem = media[0];
  const previewSrc = firstItem.type === "youtube"
    ? `https://img.youtube.com/vi/${encodeURIComponent(firstItem.videoId)}/hqdefault.jpg`
    : firstItem.src;
  const count = media.length > 1
    ? `<span class="motion-media-count">${media.length} items</span>`
    : "";

  return `
    <button
      class="motion-entry motion-viewer-card"
      type="button"
      data-motion-viewer="${escapeHTML(id)}"
      aria-label="Open ${escapeHTML(title)} collection"
    >
      <span class="motion-entry-visual">
        <img
          src="${escapeHTML(previewSrc)}"
          alt=""
          loading="lazy"
        >
        ${firstItem.type === "youtube"
          ? '<span class="motion-play-icon" aria-hidden="true">▶</span>'
          : ""}
        ${count}
      </span>
      <span class="motion-entry-title">${escapeHTML(title)}</span>
      ${note ? `<span class="motion-entry-note">${escapeHTML(note)}</span>` : ""}
    </button>
  `;
}

function renderMotionEntry(entry, sectionId) {
  if (entry.type === "youtube") {
    return renderMotionViewerCard(entry.id, entry.title, [{
      type: "youtube",
      videoId: entry.videoId,
      title: entry.title
    }], entry.note);
  }

  if (entry.type === "image-variants") {
    return `
      <article class="motion-entry motion-logo-entry">
        <div class="motion-logo-variants">
          ${entry.images.map((src, index) => `
            <img
              src="${escapeHTML(src)}"
              alt="${escapeHTML(entry.title)} animation ${index + 1}"
              loading="lazy"
            >
          `).join("")}
        </div>
        <h3 class="motion-entry-title">${escapeHTML(entry.title)}</h3>
      </article>
    `;
  }

  const isLogo = sectionId === "animated-logos";
  const isBrandReveal = sectionId === "brand-reveals";

  return `
    <article class="motion-entry ${isLogo ? "motion-logo-entry" : ""}">
      <div class="motion-entry-visual ${isLogo ? "motion-logo-visual" : ""}">
        <img
          src="${escapeHTML(entry.src)}"
          alt="${escapeHTML(entry.title)}"
          loading="lazy"
        >
      </div>
      <h3 class="motion-entry-title">
        ${escapeHTML(entry.title)}
        ${isBrandReveal ? '<span class="motion-entry-type">Animated reveal</span>' : ""}
      </h3>
    </article>
  `;
}

function renderMotionDesignGallery(sectionId) {
  if (!sectionId) {
    return `
      <div class="motion-design-landing-grid">
        ${motionDesignCategories.map(category => `
          <a
            class="motion-category-card"
            href="projects.html?category=motion-design&section=${encodeURIComponent(category.id)}"
          >
            <span class="motion-category-cover">
              <img src="${escapeHTML(category.cover)}" alt="" loading="lazy">
            </span>
            <span class="motion-category-title">${escapeHTML(category.title)}</span>
          </a>
        `).join("")}
      </div>
    `;
  }

  if (sectionId === "event-screen-graphics") {
    const eventSection = data.motionDesign.eventScreenGraphics;
    const clients = shuffleProjectsForSession(
      eventSection.clients,
      `motion-design-${eventSection.id}-clients`
    );

    return clients.map(client => {
      const collections = shuffleProjectsForSession(
        client.collections,
        `motion-design-${eventSection.id}-${client.id}-collections`
      );

      return `
        <section class="motion-event-client" aria-labelledby="motion-client-${escapeHTML(client.id)}">
          <h2 id="motion-client-${escapeHTML(client.id)}">${escapeHTML(client.title)}</h2>
          <div class="motion-gallery-grid motion-event-grid">
            ${collections.map(collection =>
              renderMotionViewerCard(
                collection.id,
                `${client.title} — ${collection.title}`,
                collection.media
              )
            ).join("")}
          </div>
        </section>
      `;
    }).join("");
  }

  const section = data.motionDesign.sections.find(item => item.id === sectionId);
  if (!section) return "";

  const entries = shuffleProjectsForSession(
    section.entries,
    `motion-design-${section.id}`
  );

  return `
    <div class="motion-gallery-grid ${section.id === "animated-logos" ? "motion-logo-grid" : ""}">
      ${entries.map(entry => renderMotionEntry(entry, section.id)).join("")}
    </div>
  `;
}

function createMotionViewer() {
  if (motionViewer) return;

  motionViewer = document.createElement("div");
  motionViewer.className = "motion-viewer";
  motionViewer.setAttribute("role", "dialog");
  motionViewer.setAttribute("aria-modal", "true");
  motionViewer.setAttribute("aria-label", "Motion Design media viewer");
  motionViewer.innerHTML = `
    <button class="motion-viewer-close" type="button" aria-label="Close media viewer">&times;</button>
    <button class="motion-viewer-nav motion-viewer-prev" type="button" aria-label="Previous item">&#8249;</button>
    <div class="motion-viewer-main">
      <div class="motion-viewer-media"></div>
      <div class="motion-viewer-caption">
        <h2 class="motion-viewer-title"></h2>
        <span class="motion-viewer-counter"></span>
      </div>
    </div>
    <button class="motion-viewer-nav motion-viewer-next" type="button" aria-label="Next item">&#8250;</button>
  `;

  document.body.appendChild(motionViewer);
  motionViewer.querySelector(".motion-viewer-close")
    .addEventListener("click", closeMotionViewer);
  motionViewer.querySelector(".motion-viewer-prev")
    .addEventListener("click", showPreviousMotionItem);
  motionViewer.querySelector(".motion-viewer-next")
    .addEventListener("click", showNextMotionItem);
  motionViewer.addEventListener("click", event => {
    if (event.target === motionViewer) closeMotionViewer();
  });
  motionViewer.addEventListener("touchstart", event => {
    motionViewerTouchStartX = event.changedTouches[0].screenX;
  }, { passive: true });
  motionViewer.addEventListener("touchend", event => {
    const difference = event.changedTouches[0].screenX - motionViewerTouchStartX;
    if (Math.abs(difference) < 50 || motionViewerMedia.length < 2) return;

    if (difference < 0) {
      showNextMotionItem();
    } else {
      showPreviousMotionItem();
    }
  }, { passive: true });
}

function renderMotionViewerItem() {
  const item = motionViewerMedia[motionViewerIndex];
  if (!item) return;

  const mediaContainer = motionViewer.querySelector(".motion-viewer-media");
  if (item.type === "youtube") {
    mediaContainer.innerHTML = `
      <iframe
        src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.videoId)}"
        title="${escapeHTML(item.title || "Motion Design video")}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
    `;
  } else {
    mediaContainer.innerHTML = `
      <img src="${escapeHTML(item.src)}" alt="${escapeHTML(item.title || "Animated motion graphic")}">
    `;
  }

  const hasMultiple = motionViewerMedia.length > 1;
  motionViewer.querySelector(".motion-viewer-title").textContent =
    item.title || motionViewer.dataset.collectionTitle;
  const counter = motionViewer.querySelector(".motion-viewer-counter");
  counter.textContent = hasMultiple
    ? `${motionViewerIndex + 1} of ${motionViewerMedia.length}`
    : "";
  counter.hidden = !hasMultiple;
  motionViewer.querySelector(".motion-viewer-prev").hidden = !hasMultiple;
  motionViewer.querySelector(".motion-viewer-next").hidden = !hasMultiple;
}

function openMotionViewer(id) {
  const collection = motionViewerCollections.get(id);
  if (!collection || !collection.media.length) return;

  createMotionViewer();
  motionViewerMedia = collection.media;
  motionViewerIndex = 0;
  motionViewer.dataset.collectionTitle = collection.title;
  renderMotionViewerItem();
  motionViewer.classList.add("is-open");
  document.body.classList.add("motion-viewer-open");
  motionViewer.querySelector(".motion-viewer-close").focus();
}

function moveMotionViewer(direction) {
  if (motionViewerMedia.length < 2) return;

  motionViewerIndex =
    (motionViewerIndex + direction + motionViewerMedia.length) % motionViewerMedia.length;
  renderMotionViewerItem();
}

function showNextMotionItem() {
  moveMotionViewer(1);
}

function showPreviousMotionItem() {
  moveMotionViewer(-1);
}

function closeMotionViewer() {
  if (!motionViewer) return;

  motionViewer.classList.remove("is-open");
  motionViewer.querySelector(".motion-viewer-media").replaceChildren();
  document.body.classList.remove("motion-viewer-open");
}

document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-motion-viewer]");
  if (trigger) openMotionViewer(trigger.dataset.motionViewer);
});

document.addEventListener("keydown", event => {
  if (!motionViewer || !motionViewer.classList.contains("is-open")) return;
  if (event.key === "Escape") closeMotionViewer();
  if (event.key === "ArrowRight") showNextMotionItem();
  if (event.key === "ArrowLeft") showPreviousMotionItem();
});

  
/* PHOTO MANIPULATION DETAILS */

function renderPhotoManipulationDetails(project) {
  const comparison = project.beforeImage
    ? `
      <section class="photo-comparison-section">
        <div class="photo-manipulation-heading">
          <span class="eyebrow">THE TRANSFORMATION</span>
          <h2>Before & After</h2>
          <p>Drag the divider to compare the original photograph with the final artwork.</p>
        </div>

        <div class="photo-before-after" data-before-after>
          <img
            class="photo-before-image"
            src="${escapeHTML(project.beforeImage)}"
            alt="${escapeHTML(project.title)} original photograph"
          >

          <div class="photo-after-layer">
            <img
              class="photo-after-image"
              src="${escapeHTML(project.image)}"
              alt="${escapeHTML(project.title)} final manipulation"
            >
          </div>

          <div class="photo-comparison-line"></div>

          <div class="photo-comparison-label photo-label-before">
            BEFORE
          </div>

          <div class="photo-comparison-label photo-label-after">
            AFTER
          </div>

          <input
            class="photo-comparison-range"
            type="range"
            min="0"
            max="100"
            value="50"
            aria-label="Compare original photograph and final manipulation"
          >
        </div>
      </section>
    `
    : "";

  return `
    ${comparison}

    <section class="photo-final-artwork">
      <div class="photo-manipulation-heading">
        <span class="eyebrow">FINAL ARTWORK</span>
        <h2>The Finished Image</h2>
      </div>

      <a class="photo-final-artwork-link" href="${escapeHTML(project.image)}">
        <img
          class="photo-final-image"
          src="${escapeHTML(project.image)}"
          alt="${escapeHTML(project.title)} final artwork"
          loading="lazy"
        >
      </a>
    </section>

    <section class="photo-concept-section">
      <div class="photo-manipulation-heading">
        <span class="eyebrow">BEHIND THE ARTWORK</span>
        <h2>The Concept</h2>
      </div>

      <div class="photo-concept-text">
        <p>${escapeHTML(project.photoManipulation.concept)}</p>
      </div>
    </section>
  `;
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
    const categoryLink = document.querySelector(".page-heading .text-link");

    if (!category) {
      title.textContent = "Category not found";
      description.textContent = "This category does not exist.";
      gallery.innerHTML = '<a href="index.html">Back to portfolio</a>';
    } else {
      document.title = `${category[0]} | The OLIS Brand`;
      title.textContent = category[0];
      description.textContent = "Selected projects by The OLIS Brand.";

      if (selectedCategory === "logo-designs") {
        gallery.classList.add("logo-design-gallery");
        gallery.innerHTML = renderLogoDesignGallery();
      } else if (selectedCategory === "product-photography") {
        gallery.classList.add("product-photography-gallery");
        gallery.innerHTML = renderProductPhotographyGallery();
      } else if (selectedCategory === "packaging-design") {
        gallery.classList.add("packaging-design-gallery");
        description.textContent = "Packaging concepts, artwork and mockups by The OLIS Brand.";
        gallery.innerHTML = renderPackagingDesignGallery();
      } else if (selectedCategory === "merch-designs") {
        gallery.classList.add("merch-design-gallery");
        description.textContent = "";
        gallery.innerHTML = renderMerchDesignGallery();
      } else if (selectedCategory === "motion-design") {
        gallery.classList.add("motion-design-gallery");
        const selectedMotionSection = params.get("section");
        const motionCategory = motionDesignCategories.find(
          item => item.id === selectedMotionSection
        );

        if (selectedMotionSection && !motionCategory) {
          title.textContent = "Category not found";
          description.textContent = "This Motion Design category does not exist.";
          categoryLink.href = "projects.html?category=motion-design";
          categoryLink.textContent = "← Back to Motion Design";
          gallery.innerHTML = `
            <div class="empty-state">
              <p>This Motion Design category does not exist.</p>
              <a href="projects.html?category=motion-design">Back to Motion Design</a>
            </div>
          `;
        } else {
          const pageTitle = motionCategory?.title || category[0];
          document.title = `${pageTitle} | The OLIS Brand`;
          title.textContent = pageTitle;
          description.textContent = motionCategory
            ? ""
            : "Explore the Motion Design work of The OLIS Brand.";

          if (motionCategory) {
            categoryLink.href = "projects.html?category=motion-design";
            categoryLink.textContent = "← Back to Motion Design";
            gallery.classList.add("motion-design-section-page");
          }

          gallery.innerHTML = renderMotionDesignGallery(selectedMotionSection);
        }
      } else {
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

        const projectCards = projects.length
          ? projects.map((project, index) => {
              const cover = project.randomGalleryCover && project.gallery?.length
                ? project.gallery[Math.floor(Math.random() * project.gallery.length)]
                : project.image;

              return `
              <a class="project-card ${layouts[index % layouts.length]}${project.carouselDesignsCollection ? " carousel-designs-collection-card" : ""}${project.churchDesignsCollection ? " church-designs-project-card" : ""}${project.countdownDesignsCollection ? " countdown-designs-project-card" : ""}${project.playstoreDesignsCollection ? " playstore-designs-project-card" : ""}"
                 href="project.html?id=${encodeURIComponent(project.id)}">
                <div class="project-image">
                  <img${project.eventPhotographyCollection ? ' class="event-photo-cover"' : ""}
                       src="${escapeHTML(cover)}"
                       alt="${escapeHTML(project.title)}"
                       loading="lazy">
                </div>
                <div class="project-card-info">
                  <h3>${escapeHTML(project.title)}</h3>
                  <span>${project.categories.map(categoryName).join(" / ")}</span>
                </div>
              </a>
            `;
            }).join("")
          : `
              <div class="empty-state">
                <h2>Projects coming soon.</h2>
                <p>We're preparing this collection. Check back shortly.</p>
              </div>
            `;

        gallery.innerHTML = projectCards;
      }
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

    if (project.churchDesignsCollection) {
      document.title = `${project.title} | The OLIS Brand`;
      detail.innerHTML = `
        <a class="back-link" href="projects.html?category=graphic-designs">← BACK</a>
        <div class="project-detail-heading">
          <h1>${escapeHTML(project.title)}</h1>
        </div>
        ${renderChurchDesignsGallery()}
      `;
      return;
    }

    if (project.countdownDesignsCollection) {
      document.title = `${project.title} | The OLIS Brand`;
      detail.innerHTML = `
        <a class="back-link" href="projects.html?category=graphic-designs">← BACK</a>
        <div class="project-detail-heading">
          <h1>${escapeHTML(project.title)}</h1>
        </div>
        ${renderCountdownDesignsGallery()}
      `;
      return;
    }

    if (project.playstoreDesignsCollection) {
  document.title = `${project.title} | The OLIS Brand`;
  detail.innerHTML = `
    <a class="back-link" href="projects.html?category=graphic-designs">← BACK</a>
    <div class="project-detail-heading">
      <h1>${escapeHTML(project.title)}</h1>
    </div>
    ${renderPlaystoreDesignsGallery()}
  `;
  return;
}
 
    document.title = `${project.title} | The OLIS Brand`;
    

    if (project.carouselDesignsCollection) {
      detail.innerHTML = `
        <a class="back-link" href="projects.html?category=graphic-designs">← BACK</a>
        <div class="project-detail-heading">
          <h1>${escapeHTML(project.title)}</h1>
        </div>
        ${renderCarouselDesignsGallery()}
      `;
      return;
    }

    
detail.innerHTML = `
  <a class="back-link" href="javascript:history.back()">← BACK</a>

  <div class="project-detail-heading">
    ${project.collectionOnly ? "" : '<span class="eyebrow">SELECTED WORK</span>'}
    <h1>${escapeHTML(project.title)}</h1>
    ${project.collectionOnly ? "" : `<p>${escapeHTML(project.description || "")}</p>`}
  </div>

  ${project.collectionOnly ? "" : `<div class="project-meta">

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

  </div>`}

  ${project.photoManipulation
    ? renderPhotoManipulationDetails(project)
    : ""}

  ${project.sections && project.sections.length
  ? `
    ${project.gallery && project.gallery.length ? `
      <section class="project-gallery${project.eventPhotographyCollection ? " project-gallery--event-photography" : ""}">
        ${project.gallery.map((image, index) => `
          <figure class="project-gallery-item">
            <img
              class="project-gallery-image"
              src="${escapeHTML(image)}"
              alt="${escapeHTML(project.title)} gallery image ${index + 1}"
              ${project.lightboxGroup ? `data-lightbox-group="${escapeHTML(project.lightboxGroup)}"` : ""}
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
  ${project.image && !project.photoManipulation && !project.collectionOnly && project.id !== "meme-designs" ? `
    <img
      class="project-hero-image"
      src="${escapeHTML(project.image)}"
      alt="${escapeHTML(project.title)}"
    >
  ` : ""}
`}

    
    ${project.gallery && project.gallery.length
      ? project.id === "meme-designs"
        ? renderMemeDesignsGallery(project)
        : `
          <section class="project-gallery${project.eventPhotographyCollection ? " project-gallery--event-photography" : ""}">
            ${project.gallery.map((image, index) => `
              <figure class="project-gallery-item">
                <img
                  class="project-gallery-image"
                  src="${escapeHTML(image)}"
                  alt="${escapeHTML(project.title)} gallery image ${index + 1}"
                  ${project.lightboxGroup ? `data-lightbox-group="${escapeHTML(project.lightboxGroup)}"` : ""}
                  loading="lazy"
                >
              </figure>
            `).join("")}
          </section>
        `
      : ""}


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


/* PHOTO MANIPULATION BEFORE / AFTER SLIDER */

(() => {
  document.addEventListener("input", function(event) {
    const range = event.target.closest(".photo-comparison-range");

    if (!range) return;

    const comparison = range.closest("[data-before-after]");
    if (!comparison) return;

    const value = Number(range.value);

    const afterLayer = comparison.querySelector(".photo-after-layer");
    const comparisonLine = comparison.querySelector(".photo-comparison-line");

    afterLayer.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    comparisonLine.style.left = `${value}%`;
  });
})();


/* PORTFOLIO IMAGE LIGHTBOX WITH GALLERY NAVIGATION */

(() => {
  let lightbox = null;
  let galleryImages = [];
  let currentIndex = 0;
  let touchStartX = 0;
  let imageRequestId = 0;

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

      <div class="portfolio-lightbox-media">
        <div class="portfolio-lightbox-spinner" aria-hidden="true"></div>
        <div class="portfolio-lightbox-error" role="status">
          This image could not be loaded.
        </div>
        <img src="" alt="">
      </div>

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

    currentIndex = image.dataset.lightboxStartFirst === "true"
      ? 0
      : galleryImages.indexOf(image);

    if (currentIndex < 0) currentIndex = 0;

    updateLightbox();

    lightbox.classList.add("is-open");
    document.body.classList.add("lightbox-open");
  }

  function updateLightbox() {
    const image = galleryImages[currentIndex];
    if (!image) return;

    const media = lightbox.querySelector(".portfolio-lightbox-media");
    const lightboxImage = media.querySelector("img");
    const requestId = ++imageRequestId;
    const source = image.getAttribute
      ? (image.getAttribute("src") || image.src)
      : image.src;
    media.classList.remove("is-ready", "has-error");
    media.classList.add("is-loading");
    lightboxImage.alt = image.alt || "Portfolio project image";

    const requestedImage = new Image();
    requestedImage.onload = function() {
      if (requestId !== imageRequestId) return;

      lightboxImage.src = source;
      requestAnimationFrame(() => {
        if (requestId !== imageRequestId) return;
        media.classList.remove("is-loading");
        media.classList.add("is-ready");
      });
    };
    requestedImage.onerror = function() {
      if (requestId !== imageRequestId) return;

      media.classList.remove("is-loading");
      media.classList.add("has-error");
    };
    requestedImage.src = source;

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

    imageRequestId++;
    lightbox.querySelector(".portfolio-lightbox-media")
      .classList.remove("is-loading");
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
  }

 document.addEventListener("click", function(event) {
    const image = event.target.closest(
      ".project-card img:not(.event-photo-cover), .project-card-image, .logo-presentation-image, .product-photo-image, .photo-final-image, .project-hero-image, .project-gallery-image, .project-concept-images img, .project-section-image, .creative-ad-image, .motion-gallery-grid .motion-entry:not(.motion-viewer-card) img, .packaging-project-image, .merch-design-image"
    );

    if (!image) return;
    if (image.closest(".carousel-designs-collection-card")) return;
    if (image.closest(".church-designs-project-card")) return;
    if (image.closest(".countdown-designs-project-card")) return;
   if (image.closest(".playstore-designs-project-card")) return;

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

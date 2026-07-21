const PAGE_SIZE = 20;
let currentPage = 0;
let allProducts = [];
let revealObserver = null;

const DATA_URL =
  "https://script.google.com/macros/s/AKfycbzxxV0dsXpYT-ow4Hz8GlR7E4sYx0smyzPxKX8TySPUx_ZT6cP-d-6xhbAAtAPsQxHaUg/exec";
  //"https://script.google.com/macros/s/AKfycbwPAGueJH4A7CgFb6CgXWGSywRwc9DMbyIo7UQONfqv9hrmTQCn0SYkueBVhwtWuSjXzQ/exec";

const grid = document.getElementById("gallery-grid");
const pagination = document.getElementById("pagination");
const filters = document.getElementById("filters");

/*
=====================================
CARGAR DATOS
=====================================
*/
async function fetchProducts() {
  const response = await fetch(DATA_URL, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Error cargando catálogo");
  }

  const data = await response.json();

  return data.map((item, index) => ({
    id: index,
    nombre: item.nombre,
    small: item.small,
    medium: item.medium,
    large: item.large,
    category: "producto"
  }));
}

/*
=====================================
IMAGEN RESPONSIVE
=====================================
*/
function getImage(item) {
  if (window.innerWidth < 600) {
    return item.small;
  }

  if (window.innerWidth < 1200) {
    return item.medium;
  }

  return item.large;
}

/*
=====================================
ANIMACIONES REVEAL
=====================================
*/
function initRevealObserver() {
  if (revealObserver) return;

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );
}

function observeRevealElements(scope = document) {
  initRevealObserver();

  const elements = scope.querySelectorAll("[data-reveal]");

  elements.forEach((element) => {
    if (!element.classList.contains("in-view")) {
      revealObserver.observe(element);
    }
  });
}

/*
=====================================
CREAR TARJETA
=====================================
*/
function createCard(product) {
  const card = document.createElement("article");
  card.className = "gallery-item";
  card.setAttribute("data-reveal", "");

  card.innerHTML = `
    <img
      src="${getImage(product)}"
      loading="lazy"
      alt="${product.nombre}">
    <div class="gallery-item__overlay">
      <span class="gallery-item__cat">
        ${product.category}
      </span>
      <span class="gallery-item__label">
        ${product.nombre.replace(/\.[^/.]+$/, "")}
      </span>
    </div>
  `;

  const img = card.querySelector("img");

  img.onerror = () => {
    img.src =
      "data:image/svg+xml;charset=UTF-8," +
      encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800">
          <rect width="100%" height="100%" fill="#eeeeee"/>
          <text
            x="50%"
            y="50%"
            text-anchor="middle"
            fill="#777"
            font-size="30"
            font-family="Arial, sans-serif">
            Imagen no disponible
          </text>
        </svg>
      `);
  };

  return card;
}

/*
=====================================
MOSTRAR PAGINA
=====================================
*/
function renderPage(page, shouldScroll = true) {
  currentPage = page;
  grid.innerHTML = "";

  const start = page * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  const products = allProducts.slice(start, end);

  products.forEach((product) => {
    grid.appendChild(createCard(product));
  });

  renderPagination();
  observeRevealElements(grid);

  if (shouldScroll) {
    const catalogSection = document.querySelector("#catalog");

    if (catalogSection) {
      window.scrollTo({
        top: catalogSection.offsetTop,
        behavior: "smooth"
      });
    }
  }
}

/*
=====================================
PAGINACION
=====================================
*/
function renderPagination() {
  pagination.innerHTML = "";

  const totalPages = Math.ceil(allProducts.length / PAGE_SIZE);

  for (let i = 0; i < totalPages; i++) {
    const button = document.createElement("button");
    button.textContent = i + 1;

    if (i === currentPage) {
      button.classList.add("active");
    }

    button.onclick = () => {
      renderPage(i);
    };

    pagination.appendChild(button);
  }
}

/*
=====================================
FILTROS
=====================================
*/
function initFilters() {
  if (!filters) return;

  filters.innerHTML = `
    <button class="filter-btn active">
      Todos
    </button>
  `;
}

/*
=====================================
ACTUALIZAR IMAGENES AL REDIMENSIONAR
=====================================
*/
function refreshVisibleImages() {
  const cards = grid.querySelectorAll(".gallery-item img");

  const start = currentPage * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  const products = allProducts.slice(start, end);

  cards.forEach((img, index) => {
    const product = products[index];
    if (!product) return;

    const newSrc = getImage(product);

    if (img.src !== newSrc) {
      img.src = newSrc;
    }
  });
}

let resizeTimeout = null;

window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);

  resizeTimeout = setTimeout(() => {
    if (allProducts.length) {
      renderPage(currentPage, false);
    }
  }, 180);
});

/*
=====================================
INICIO
=====================================
*/
async function init() {
  try {
    allProducts = await fetchProducts();
    initFilters();
    observeRevealElements(document);
    renderPage(0, false);
  } catch (error) {
    console.error(error);

    grid.innerHTML = `
      <p>No se pudo cargar el catálogo.</p>
    `;
  }
}

init();
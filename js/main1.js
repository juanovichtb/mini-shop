/* ============================================
   js/main.js - Mini Shop
   Slider automático + menú móvil
   ============================================ */

// ============================================
// 1. SLIDER AUTOMÁTICO (solo index.html)
// ============================================
const slider = document.getElementById('slider');

if (slider) {
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  let currentIndex = 0;
  const totalSlides = slides.length;
  const slideInterval = 4000;

  function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));

    if (index >= totalSlides) currentIndex = 0;
    else if (index < 0) currentIndex = totalSlides - 1;
    else currentIndex = index;

    slides[currentIndex].classList.add('active');
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetTimer();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetTimer();
    });
  }

  let slideTimer = setInterval(nextSlide, slideInterval);

  function resetTimer() {
    clearInterval(slideTimer);
    slideTimer = setInterval(nextSlide, slideInterval);
  }

  showSlide(0);
}

// ============================================
// 2. MENÚ MÓVIL (todas las páginas)
// ============================================
const menuToggle = document.getElementById('menuToggle');
const menu = document.querySelector('.menu');

if (menuToggle && menu) {
  menuToggle.addEventListener('click', () => {
    menu.classList.toggle('active');

    const icon = menuToggle.querySelector('i');
    if (!icon) return;

    if (menu.classList.contains('active')) {
      icon.classList.remove('fa-bars');
      icon.classList.add('fa-times');
    } else {
      icon.classList.remove('fa-times');
      icon.classList.add('fa-bars');
    }
  });

  menu.querySelectorAll('a').forEach(enlace => {
    enlace.addEventListener('click', () => {
      menu.classList.remove('active');

      const icon = menuToggle.querySelector('i');
      if (!icon) return;

      icon.classList.remove('fa-times');
      icon.classList.add('fa-bars');
    });
  });
}

// ============================================
// 3. FUNCIONES AUXILIARES
// ============================================
function crearBotonWhatsApp(nombreProducto, precio) {
  const numero = '593984928135';
  const mensaje = `Hola 👋, me interesa: ${nombreProducto} - $${precio} 📱`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

function renderProductos(listaProductos, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  listaProductos.forEach(producto => {
    const urlWhatsApp = crearBotonWhatsApp(producto.nombre, producto.precio);

    const productoHTML = `
      <div class="producto-card">
        <img src="${producto.imagen}" alt="${producto.nombre}">
        <h3>${producto.nombre}</h3>
        <p class="descripcion">${producto.descripcion}</p>
        <p class="precio">$${producto.precio}</p>
        <a href="${urlWhatsApp}" class="btn btn-primary" target="_blank">🛒 Comprar</a>
      </div>
    `;

    container.insertAdjacentHTML('beforeend', productoHTML);
  });
}

// ============================================
// 4. INICIALIZACIÓN
// ============================================
const isHomePage = window.location.pathname.includes('index.html') &&
  !window.location.pathname.includes('/ropa/') &&
  !window.location.pathname.includes('/zapatos/') &&
  !window.location.pathname.includes('/accesorios/') &&
  !window.location.pathname.includes('/contacto/');

if (isHomePage) {
  console.log('🚀 Mini Shop - Home cargada');
} else {
  console.log('📦 Mini Shop - Página cargada');
}

document.querySelectorAll('.btn-whatsapp').forEach(btn => {
  btn.addEventListener('click', () => {
    const producto = btn.dataset.producto || '';
    const numero = '593999541732';
    const mensaje = `Hola 👋, me interesa: ${producto}`;
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  });
});
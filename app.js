const products = [
  {
    id: "contacto-aqua",
    name: "Lentes de contacto Aqua Daily",
    category: "Contacto",
    needs: ["Miopía"],
    price: 38,
    stock: 24,
    image: "assets/producto-lentes-contacto.png",
    badge: "Más vendido",
    description: "Paquete diario con hidratación prolongada y reemplazo práctico.",
  },
  {
    id: "armazon-lumina",
    name: "Armazón Lumina Flex Graphite",
    category: "Armazones",
    needs: ["Miopía", "Astigmatismo"],
    price: 118,
    stock: 8,
    image: "assets/producto-armazon.png",
    badge: "Nuevo",
    description: "Montura ligera para uso diario con ajuste cómodo y diseño sobrio.",
  },
  {
    id: "sol-brisa",
    name: "Lentes de sol Brisa UV",
    category: "Sol",
    needs: [],
    price: 92,
    stock: 5,
    image: "assets/producto-sol.png",
    badge: "UV400",
    description: "Protección solar con marco liviano y acabado elegante.",
  },
  {
    id: "kit-cuidado",
    name: "Kit de cuidado óptico",
    category: "Cuidado",
    needs: [],
    price: 26,
    stock: 32,
    image: "assets/producto-cuidado.png",
    badge: "Esencial",
    description: "Spray, paño y estuche compacto para mantener tus lentes impecables.",
  },
  {
    id: "contacto-toric",
    name: "Lentes tóricos Comfort",
    category: "Contacto",
    needs: ["Astigmatismo"],
    price: 64,
    stock: 11,
    image: "assets/producto-lentes-contacto.png",
    badge: "Astigmatismo",
    description: "Diseñados para estabilidad visual y comodidad durante todo el día.",
  },
  {
    id: "multifocal-line",
    name: "Armazón multifocal Linea",
    category: "Armazones",
    needs: ["Multifocal"],
    price: 154,
    stock: 0,
    image: "assets/producto-armazon.png",
    badge: "Próximo",
    description: "Montura preparada para cristales progresivos y ajuste profesional.",
  },
];

const state = {
  category: "Todos",
  search: "",
  price: 220,
  stockOnly: true,
  sort: "featured",
  needs: new Set(),
  cart: [],
};

const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#site-search");
const priceRange = document.querySelector("#price-range");
const priceOutput = document.querySelector("#price-output");
const stockOnly = document.querySelector("#stock-only");
const cartDrawer = document.querySelector(".cart-drawer");
const scrim = document.querySelector(".scrim");
const cartItems = document.querySelector("[data-cart-items]");
const cartCount = document.querySelector("[data-cart-count]");
const cartTotal = document.querySelector("[data-cart-total]");

function formatPrice(value) {
  return `$${value.toFixed(0)}`;
}

function filteredProducts() {
  const activeNeeds = Array.from(state.needs);
  const query = state.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory = state.category === "Todos" || product.category === state.category;
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query);
    const matchesPrice = product.price <= state.price;
    const matchesStock = !state.stockOnly || product.stock > 0;
    const matchesNeeds =
      activeNeeds.length === 0 || activeNeeds.some((need) => product.needs.includes(need));

    return matchesCategory && matchesSearch && matchesPrice && matchesStock && matchesNeeds;
  });

  if (state.sort === "price") {
    return filtered.sort((a, b) => a.price - b.price);
  }

  return filtered.sort((a, b) => b.stock - a.stock);
}

function productCard(product) {
  const needs = product.needs.length ? product.needs : ["Lifestyle"];
  const stockLabel = product.stock > 8 ? "Disponible" : product.stock > 0 ? `Quedan ${product.stock}` : "Sin stock";
  const stockClass = product.stock > 8 ? "" : "low";

  return `
    <article class="product-card">
      <div class="product-media">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <span class="product-badge">${product.badge}</span>
      </div>
      <div class="product-body">
        <h3>${product.name}</h3>
        <p class="product-meta">
          <span>${product.category}</span>
          ${needs.map((need) => `<span>${need}</span>`).join("")}
        </p>
        <p class="product-description">${product.description}</p>
      </div>
      <div class="product-footer">
        <div>
          <span class="price">${formatPrice(product.price)}</span>
          <span class="stock ${stockClass}">${stockLabel}</span>
        </div>
        <button class="add-button" type="button" data-add="${product.id}" ${product.stock === 0 ? "disabled" : ""}>
          <i data-lucide="plus"></i>
          Agregar
        </button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const list = filteredProducts();
  grid.innerHTML = list.length
    ? list.map(productCard).join("")
    : `<div class="empty-state">No hay productos que coincidan con estos filtros.</div>`;

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function renderCart() {
  const grouped = state.cart.reduce((acc, id) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  const lines = Object.entries(grouped).map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return { product, quantity };
  });

  cartItems.innerHTML = lines.length
    ? lines
        .map(
          ({ product, quantity }) => `
            <div class="cart-line">
              <img src="${product.image}" alt="${product.name}" />
              <div>
                <h3>${product.name}</h3>
                <p>${quantity} x ${formatPrice(product.price)}</p>
              </div>
              <strong>${formatPrice(product.price * quantity)}</strong>
            </div>
          `,
        )
        .join("")
    : `<div class="empty-state">Tu carrito está vacío.</div>`;

  const total = state.cart.reduce((sum, id) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price;
  }, 0);

  cartCount.textContent = state.cart.length;
  cartTotal.textContent = formatPrice(total);
}

function setCategory(category) {
  state.category = category;
  document.querySelectorAll("[data-category]").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === category);
  });
  renderProducts();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  scrim.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  scrim.classList.remove("open");
}

document.querySelector(".hero-search").addEventListener("submit", (event) => {
  event.preventDefault();
  state.search = searchInput.value;
  renderProducts();
  document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderProducts();
});

document.querySelector("[data-focus-search]").addEventListener("click", () => {
  searchInput.focus();
});

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => setCategory(button.dataset.category));
});

priceRange.addEventListener("input", (event) => {
  state.price = Number(event.target.value);
  priceOutput.textContent = formatPrice(state.price);
  renderProducts();
});

stockOnly.addEventListener("change", (event) => {
  state.stockOnly = event.target.checked;
  renderProducts();
});

document.querySelectorAll("[data-need]").forEach((checkbox) => {
  checkbox.addEventListener("change", (event) => {
    if (event.target.checked) {
      state.needs.add(event.target.value);
    } else {
      state.needs.delete(event.target.value);
    }
    renderProducts();
  });
});

document.querySelectorAll("[data-sort]").forEach((button) => {
  button.addEventListener("click", () => {
    state.sort = button.dataset.sort;
    document.querySelectorAll("[data-sort]").forEach((item) => {
      item.classList.toggle("active", item === button);
    });
    renderProducts();
  });
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  state.cart.push(button.dataset.add);
  renderCart();
  openCart();
});

document.querySelectorAll("[data-cart-open]").forEach((button) => {
  button.addEventListener("click", openCart);
});

document.querySelectorAll("[data-cart-close]").forEach((button) => {
  button.addEventListener("click", closeCart);
});

document.querySelector(".appointment-form").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
});

renderProducts();
renderCart();

if (window.lucide) {
  window.lucide.createIcons();
}

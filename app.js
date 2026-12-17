const PHOTO_PLACEHOLDER = "images/ВСТАВИТЬ ФОТО.jpg";
const products = [
  {id:1,brand:"Nike",name:"Кроссовки для бега",category:"Обувь",price:12990,oldPrice:14990,badge:"ХИТ",colors:["#171914","#d6d8d0"],image:PHOTO_PLACEHOLDER},
  {id:2,brand:"adidas",name:"Кроссовки для города",category:"Обувь",price:10990,oldPrice:null,badge:"НОВИНКА",colors:["#e8e9e0","#252620"],image:PHOTO_PLACEHOLDER},
  {id:3,brand:"Reebok",name:"Кроссовки для тренировок",category:"Обувь",price:8990,oldPrice:10990,badge:"-18%",colors:["#c9c9c2","#23251f"],image:PHOTO_PLACEHOLDER},
  {id:4,brand:"Columbia",name:"Куртка для треккинга",category:"Outdoor",price:18990,oldPrice:null,badge:"OUTDOOR",colors:["#555e4b","#d3d2c5"],image:PHOTO_PLACEHOLDER},
  {id:5,brand:"Puma",name:"Футболка спортивная",category:"Одежда",price:3990,oldPrice:null,badge:"",colors:["#171914","#e5e4de"],image:PHOTO_PLACEHOLDER},
  {id:6,brand:"New Balance",name:"Кроссовки для ходьбы",category:"Обувь",price:13990,oldPrice:15990,badge:"ХИТ",colors:["#81877d","#deded8"],image:PHOTO_PLACEHOLDER},
  {id:7,brand:"The North Face",name:"Рюкзак городской",category:"Аксессуары",price:7990,oldPrice:null,badge:"OUTDOOR",colors:["#292b27","#b4b8a9"],image:PHOTO_PLACEHOLDER},
  {id:8,brand:"ASICS",name:"Кроссовки для бега",category:"Обувь",price:14990,oldPrice:null,badge:"НОВИНКА",colors:["#d4d8d0","#30342e"],image:PHOTO_PLACEHOLDER},
  {id:9,brand:"Converse",name:"Кеды высокие",category:"Обувь",price:7490,oldPrice:8990,badge:"-17%",colors:["#171914","#f0eee8"],image:PHOTO_PLACEHOLDER},
  {id:10,brand:"Vans",name:"Кеды для скейтборда",category:"Обувь",price:6990,oldPrice:null,badge:"",colors:["#171914","#d8d7d0"],image:PHOTO_PLACEHOLDER},
  {id:11,brand:"Under Armour",name:"Худи для тренировок",category:"Одежда",price:8490,oldPrice:null,badge:"",colors:["#383b34","#b7b9ae"],image:PHOTO_PLACEHOLDER},
  {id:12,brand:"Skechers",name:"Кроссовки для ходьбы",category:"Обувь",price:9990,oldPrice:11990,badge:"-16%",colors:["#d4d3cc","#292b26"],image:PHOTO_PLACEHOLDER},
  {id:13,brand:"Salomon",name:"Треккинговые кроссовки",category:"Outdoor",price:16990,oldPrice:null,badge:"OUTDOOR",colors:["#656d55","#292c26"],image:PHOTO_PLACEHOLDER},
  {id:14,brand:"Timberland",name:"Ботинки для прогулок",category:"Outdoor",price:19990,oldPrice:null,badge:"OUTDOOR",colors:["#9b744c","#292b26"],image:PHOTO_PLACEHOLDER},
  {id:15,brand:"Jordan",name:"Баскетбольная футболка",category:"Одежда",price:5990,oldPrice:null,badge:"",colors:["#171914","#c9443b"],image:PHOTO_PLACEHOLDER},
  {id:16,brand:"New Era",name:"Кепка с козырьком",category:"Аксессуары",price:3490,oldPrice:null,badge:"",colors:["#171914","#b8b8af"],image:PHOTO_PLACEHOLDER},
  {id:17,brand:"Champion",name:"Худи базовое",category:"Одежда",price:6990,oldPrice:7990,badge:"-12%",colors:["#9da094","#262822"],image:PHOTO_PLACEHOLDER},
  {id:18,brand:"Fila",name:"Кроссовки повседневные",category:"Обувь",price:7990,oldPrice:null,badge:"",colors:["#e1dfd6","#20221d"],image:PHOTO_PLACEHOLDER},
  {id:19,brand:"Nike",name:"Шорты спортивные",category:"Одежда",price:4490,oldPrice:null,badge:"",colors:["#171914","#73786b"],image:PHOTO_PLACEHOLDER},
  {id:20,brand:"adidas",name:"Рюкзак для города",category:"Аксессуары",price:4990,oldPrice:null,badge:"",colors:["#252720","#cacbc2"],image:PHOTO_PLACEHOLDER},
  {id:21,brand:"Columbia",name:"Флисовая кофта",category:"Outdoor",price:8990,oldPrice:9990,badge:"-10%",colors:["#777d69","#292b27"],image:PHOTO_PLACEHOLDER},
  {id:22,brand:"Reebok",name:"Спортивные брюки",category:"Одежда",price:5990,oldPrice:null,badge:"",colors:["#252720","#b9bbb1"],image:PHOTO_PLACEHOLDER},
  {id:23,brand:"Puma",name:"Сумка через плечо",category:"Аксессуары",price:3290,oldPrice:null,badge:"",colors:["#171914","#b7b9ae"],image:PHOTO_PLACEHOLDER},
  {id:24,brand:"The North Face",name:"Ветровка для походов",category:"Outdoor",price:15990,oldPrice:null,badge:"OUTDOOR",colors:["#555c49","#252720"],image:PHOTO_PLACEHOLDER}
];
const allBrands = [...new Set(products.map(p => p.brand))];
let selectedCategory = "Все", selectedBrand = "Все", query = "", sortMode = "featured";
let cart = new Map(), favorites = new Set();
try { cart = new Map(JSON.parse(localStorage.getItem("violent_shop_cart") || "[]")); } catch { cart = new Map(); }
try { favorites = new Set(JSON.parse(localStorage.getItem("violent_shop_favorites") || "[]")); } catch { favorites = new Set(); }
const money = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
const grid = document.getElementById("productGrid");
const brandFilters = document.getElementById("brandFilters");
const categoryFilters = document.getElementById("categoryFilters");
const toast = document.getElementById("toast");
let toastTimer;

function renderBrands() {
  brandFilters.innerHTML = ["Все", ...allBrands].map(brand => `<button type="button" class="brand-chip ${selectedBrand === brand ? "active" : ""}" data-brand="${brand}">${brand}</button>`).join("");
}
function filteredProducts() {
  let result = products.filter(p => (selectedCategory === "Все" || p.category === selectedCategory) && (selectedBrand === "Все" || p.brand === selectedBrand) && (!query || `${p.brand} ${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase())));
  if (sortMode === "price-asc") result.sort((a,b) => a.price-b.price);
  if (sortMode === "price-desc") result.sort((a,b) => b.price-a.price);
  return result;
}
function renderProducts() {
  const result = filteredProducts();
  const endings = result.length % 10 >= 2 && result.length % 10 <= 4 && !(result.length % 100 >= 12 && result.length % 100 <= 14) ? "товара" : result.length % 10 === 1 && result.length % 100 !== 11 ? "товар" : "товаров";
  document.getElementById("resultCount").textContent = `${result.length} ${endings}`;
  document.getElementById("emptyResults").hidden = result.length !== 0;
  grid.innerHTML = result.map(p => `
    <article class="product-card"><div class="product-visual">
      ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
      <button class="favorite-button ${favorites.has(p.id) ? "saved" : ""}" type="button" data-favorite="${p.id}" aria-label="Добавить в избранное">${favorites.has(p.id) ? "♥" : "♡"}</button>
      <img src="${p.image}" alt="${p.brand} — ${p.name}" onload="this.nextElementSibling.style.display='none'" onerror="this.style.display='none'"><span class="photo-hint">ВСТАВИТЬ ФОТО</span>
    </div><div class="product-info"><div class="product-meta"><span>${p.brand}</span><span>${p.category}</span></div><h3 class="product-name">${p.name}</h3>
      <div class="product-colors">Цвет <span class="color-dot" style="background:${p.colors[0]}"></span><span class="color-dot" style="background:${p.colors[1]}"></span></div>
      <div class="product-bottom"><div class="price-group"><span class="price">${money(p.price)}</span>${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span>` : ""}</div><button class="add-button" type="button" data-add="${p.id}">В корзину +</button></div>
    </div></article>`).join("");
}
function notify(message) {
  toast.textContent = message; toast.classList.add("show"); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function saveCart() { localStorage.setItem("violent_shop_cart", JSON.stringify([...cart.entries()])); }
function addToCart(id) { cart.set(id, (cart.get(id) || 0) + 1); saveCart(); renderCart(); notify("Добавлено в корзину"); }
function renderCart() {
  const count = [...cart.values()].reduce((sum,n) => sum+n, 0);
  document.getElementById("cartCount").textContent = count;
  const entries = [...cart.entries()].filter(([id]) => products.some(p => p.id === Number(id)));
  const items = document.getElementById("cartItems");
  if (!entries.length) items.innerHTML = `<p class="cart-empty">Корзина пока пустая.<br>Добавь сюда то, что понравилось.</p>`;
  else items.innerHTML = entries.map(([id,qty]) => {
    const p = products.find(product => product.id === Number(id));
    return `<div class="cart-item"><div class="cart-thumb">ВСТАВИТЬ<br>ФОТО</div><div><div class="cart-item-brand">${p.brand}</div><div class="cart-item-name">${p.name}</div><div class="cart-item-price">${money(p.price * qty)}</div><div class="quantity-controls"><button type="button" data-qty="${id}" data-delta="-1" aria-label="Уменьшить количество">−</button><span>${qty}</span><button type="button" data-qty="${id}" data-delta="1" aria-label="Увеличить количество">+</button></div></div><button class="remove-item" type="button" data-remove="${id}" aria-label="Удалить товар">×</button></div>`;
  }).join("");
  const total = entries.reduce((sum,[id,qty]) => sum + products.find(p => p.id === Number(id)).price * qty, 0);
  document.getElementById("cartTotal").textContent = money(total);
}
function openCart() { document.getElementById("cartDrawer").classList.add("open"); document.getElementById("drawerBackdrop").classList.add("open"); document.getElementById("cartDrawer").setAttribute("aria-hidden","false"); document.body.style.overflow="hidden"; }
function closeCart() { document.getElementById("cartDrawer").classList.remove("open"); document.getElementById("drawerBackdrop").classList.remove("open"); document.getElementById("cartDrawer").setAttribute("aria-hidden","true"); document.body.style.overflow=""; }

renderBrands(); renderProducts(); renderCart();
brandFilters.addEventListener("click", event => { const button = event.target.closest("[data-brand]"); if (!button) return; selectedBrand = button.dataset.brand; renderBrands(); renderProducts(); });
categoryFilters.addEventListener("click", event => { const button = event.target.closest("[data-category]"); if (!button) return; selectedCategory = button.dataset.category; categoryFilters.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active", chip === button)); renderProducts(); });
document.getElementById("searchInput").addEventListener("input", event => { query = event.target.value.trim(); renderProducts(); });
document.getElementById("sortSelect").addEventListener("change", event => { sortMode = event.target.value; renderProducts(); });
grid.addEventListener("click", event => {
  const add = event.target.closest("[data-add]"); const favorite = event.target.closest("[data-favorite]");
  if (add) addToCart(Number(add.dataset.add));
  if (favorite) { const id = Number(favorite.dataset.favorite); favorites.has(id) ? favorites.delete(id) : favorites.add(id); localStorage.setItem("violent_shop_favorites", JSON.stringify([...favorites])); renderProducts(); }
});
document.getElementById("cartItems").addEventListener("click", event => {
  const qtyButton = event.target.closest("[data-qty]"); const removeButton = event.target.closest("[data-remove]");
  if (qtyButton) { const id = Number(qtyButton.dataset.qty); const next = (cart.get(id) || 0) + Number(qtyButton.dataset.delta); if (next <= 0) cart.delete(id); else cart.set(id,next); saveCart(); renderCart(); }
  if (removeButton) { cart.delete(Number(removeButton.dataset.remove)); saveCart(); renderCart(); }
});
document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("drawerBackdrop").addEventListener("click", closeCart);
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });
document.getElementById("checkoutButton").addEventListener("click", () => notify("Это демо-магазин: подключите оформление заказа и оплату."));

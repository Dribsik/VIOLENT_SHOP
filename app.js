
/* =========================================================
   VIOLENT_SHOP — COMPLETE APP.JS
   Catalog / Cart / Favorites / Account / Checkout
   Formspree / Reviews / AI Stylist
========================================================= */

"use strict";

/* =========================
   CONFIGURATION
========================= */

const CONFIG = {
    formspree: "https://formspree.io/f/mwlbnqkv",
    freeShippingFrom: 2500,
    novaPostPrice: 80,
    courierPrice: 120,
    storagePrefix: "violent_shop_"
};

const STORAGE = {
    cart: CONFIG.storagePrefix + "cart_v1",
    favorites: CONFIG.storagePrefix + "favorites_v1",
    users: CONFIG.storagePrefix + "users_v1",
    session: CONFIG.storagePrefix + "session_v1",
    orders: CONFIG.storagePrefix + "orders_v1",
    reviews: CONFIG.storagePrefix + "reviews_v1"
};

/* =========================
   PRODUCT CATALOG
   Замени товары на свои.
   image: "images/photo.jpg"
========================= */

const products = [
    {
        id: 1,
        name: "Nike Air Max 270",
        brand: "Nike",
        category: "Взуття",
        price: 4599,
        oldPrice: 5299,
        badge: "ХІТ",
        image: "",
        description: "Повсякденні кросівки"
    },
    {
        id: 2,
        name: "Adidas Ultraboost",
        brand: "adidas",
        category: "Взуття",
        price: 4999,
        oldPrice: 0,
        badge: "NEW",
        image: "",
        description: "Комфорт для бігу"
    },
    {
        id: 3,
        name: "Salomon XT-6",
        brand: "Salomon",
        category: "Outdoor",
        price: 6499,
        oldPrice: 0,
        badge: "OUTDOOR",
        image: "",
        description: "Для міста та маршрутів"
    },
    {
        id: 4,
        name: "Nike Tech Fleece",
        brand: "Nike",
        category: "Одяг",
        price: 3899,
        oldPrice: 4299,
        badge: "SALE",
        image: "",
        description: "Спортивний комплект"
    },
    {
        id: 5,
        name: "Adidas Originals Hoodie",
        brand: "adidas",
        category: "Одяг",
        price: 2199,
        oldPrice: 0,
        badge: "",
        image: "",
        description: "Худі для міста"
    },
    {
        id: 6,
        name: "Puma RS-X",
        brand: "Puma",
        category: "Взуття",
        price: 3299,
        oldPrice: 3799,
        badge: "SALE",
        image: "",
        description: "Міський стиль"
    },
    {
        id: 7,
        name: "The North Face Jacket",
        brand: "The North Face",
        category: "Outdoor",
        price: 5799,
        oldPrice: 0,
        badge: "OUTDOOR",
        image: "",
        description: "Куртка для активного відпочинку"
    },
    {
        id: 8,
        name: "Nike Sportswear T-Shirt",
        brand: "Nike",
        category: "Одяг",
        price: 1199,
        oldPrice: 1499,
        badge: "",
        image: "",
        description: "Футболка"
    },
    {
        id: 9,
        name: "New Balance 9060",
        brand: "New Balance",
        category: "Взуття",
        price: 5399,
        oldPrice: 0,
        badge: "NEW",
        image: "",
        description: "Кросівки для міста"
    },
    {
        id: 10,
        name: "Nike Heritage Backpack",
        brand: "Nike",
        category: "Аксесуари",
        price: 1499,
        oldPrice: 0,
        badge: "",
        image: "",
        description: "Міський рюкзак"
    },
    {
        id: 11,
        name: "Puma Cap",
        brand: "Puma",
        category: "Аксесуари",
        price: 799,
        oldPrice: 999,
        badge: "SALE",
        image: "",
        description: "Кепка"
    },
    {
        id: 12,
        name: "Columbia Outdoor Shoes",
        brand: "Columbia",
        category: "Outdoor",
        price: 4199,
        oldPrice: 0,
        badge: "",
        image: "",
        description: "Взуття для активного відпочинку"
    }
];

/* =========================
   BASIC HELPERS
========================= */

const $ = id => document.getElementById(id);

const money = value =>
    new Intl.NumberFormat("uk-UA").format(Number(value) || 0) + " ₴";

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

function loadStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        notify("Не вдалося зберегти дані браузера.");
    }
}

function notify(message) {
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);
}

function randomId() {
    return "VS-" + Date.now().toString(36).toUpperCase() +
        Math.random().toString(36).slice(2, 6).toUpperCase();
}

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* =========================
   APPLICATION STATE
========================= */

let cart = new Map(
    loadStorage(STORAGE.cart, []).map(item => [
        Number(item.id),
        Number(item.quantity)
    ])
);

let favorites = new Set(
    loadStorage(STORAGE.favorites, []).map(Number)
);

let users = loadStorage(STORAGE.users, []);
let orders = loadStorage(STORAGE.orders, []);
let reviews = loadStorage(STORAGE.reviews, []);

let currentUserEmail =
    loadStorage(STORAGE.session, null);

let activeCategory = "Все";
let activeBrand = "Усі бренди";
let searchQuery = "";
let activeSort = "featured";
let selectedDelivery = "nova";
let selectedPayment = "cod";

/* =========================
   STORAGE
========================= */

function saveCart() {
    saveStorage(STORAGE.cart,
        [...cart].map(([id, quantity]) => ({ id, quantity }))
    );
}

function saveFavorites() {
    saveStorage(STORAGE.favorites, [...favorites]);
}

function saveUsers() {
    saveStorage(STORAGE.users, users);
}

function saveOrders() {
    saveStorage(STORAGE.orders, orders);
}

function saveReviews() {
    saveStorage(STORAGE.reviews, reviews);
}

function getCurrentUser() {
    if (!currentUserEmail) return null;

    return users.find(user =>
        user.email === currentUserEmail
    ) || null;
}

/* =========================
   CATALOG
========================= */

function renderBrands() {
    const container = $("brandTabs");
    if (!container) return;

    const brands = [...new Set(products.map(p => p.brand))];

    container.innerHTML = `
        <button class="brand-tab all ${activeBrand === "Усі бренди" ? "active" : ""}"
            data-brand="Усі бренди" type="button">
            <span class="bt-name">Усі бренди</span>
            <span class="bt-count">${products.length} ТОВАРІВ</span>
        </button>
        ${brands.map(brand => {
            const count = products.filter(p => p.brand === brand).length;

            return `
                <button class="brand-tab ${activeBrand === brand ? "active" : ""}"
                    data-brand="${escapeHTML(brand)}" type="button">
                    <span class="bt-name">${escapeHTML(brand)}</span>
                    <span class="bt-count">${count} ТОВАРІВ</span>
                </button>
            `;
        }).join("")}
    `;
}

function getFilteredProducts() {
    let result = [...products];

    if (activeCategory !== "Все") {
        result = result.filter(p => p.category === activeCategory);
    }

    if (activeBrand !== "Усі бренди") {
        result = result.filter(p => p.brand === activeBrand);
    }

    if (searchQuery) {
        const query = searchQuery.toLowerCase();

        result = result.filter(p =>
            `${p.name} ${p.brand} ${p.category} ${p.description}`
                .toLowerCase()
                .includes(query)
        );
    }

    if (activeSort === "price-asc") {
        result.sort((a, b) => a.price - b.price);
    }

    if (activeSort === "price-desc") {
        result.sort((a, b) => b.price - a.price);
    }

    return result;
}

function renderProducts() {
    const grid = $("productGrid");
    if (!grid) return;

    const list = getFilteredProducts();

    grid.innerHTML = list.map(product => {
        const saved = favorites.has(product.id);

        return `
            <article class="product-card">
                <div class="product-visual">
                    <span class="photo-hint">
                        ${product.image ? "" : "ДОДАЙ ФОТО ТОВАРУ"}
                    </span>

                    ${product.image ? `
                        <img src="${escapeHTML(product.image)}"
                            alt="${escapeHTML(product.name)}"
                            loading="lazy"
                            onerror="this.style.display='none'">
                    ` : ""}

                    ${product.badge ? `
                        <span class="product-badge ${product.badge === "SALE" ? "sale" : ""}">
                            ${escapeHTML(product.badge)}
                        </span>
                    ` : ""}

                    <button class="favorite-button ${saved ? "saved" : ""}"
                        data-favorite="${product.id}"
                        type="button"
                        aria-label="Додати в обране">
                        ${saved ? "♥" : "♡"}
                    </button>
                </div>

                <div class="product-info">
                    <div class="product-meta">
                        <span>${escapeHTML(product.brand)}</span>
                        <span>${escapeHTML(product.category)}</span>
                    </div>

                    <h3 class="product-name">
                        ${escapeHTML(product.name)}
                    </h3>

                    <div class="product-colors">
                        ${escapeHTML(product.description)}
                    </div>

                    <div class="product-bottom">
                        <div class="price-group">
                            <span class="price">${money(product.price)}</span>
                            ${product.oldPrice ? `
                                <span class="old-price">${money(product.oldPrice)}</span>
                            ` : ""}
                        </div>

                        <button class="add-button"
                            data-add="${product.id}" type="button">
                            + У кошик
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    if ($("resultCount")) {
        $("resultCount").textContent = `Знайдено: ${list.length}`;
    }

    if ($("emptyResults")) {
        $("emptyResults").hidden = list.length !== 0;
    }

    if ($("statProducts")) {
        $("statProducts").textContent = products.length;
    }

    if ($("statBrands")) {
        $("statBrands").textContent =
            new Set(products.map(p => p.brand)).size;
    }

    renderBrands();
    updateFavoriteCount();
}

function resetFilters() {
    activeCategory = "Все";
    activeBrand = "Усі бренди";
    searchQuery = "";

    if ($("searchInput")) $("searchInput").value = "";
    if ($("sortSelect")) $("sortSelect").value = "featured";

    document.querySelectorAll("[data-category]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === "Все"
        );
    });

    renderProducts();
}

/* =========================
   CART
========================= */

function getCartItems() {
    return [...cart.entries()]
        .map(([id, quantity]) => {
            const product = products.find(p => p.id === id);

            if (!product || quantity <= 0) return null;

            return {
                ...product,
                quantity
            };
        })
        .filter(Boolean);
}

function getCartSubtotal() {
    return getCartItems().reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );
}

function getCartCount() {
    return [...cart.values()].reduce((sum, q) => sum + q, 0);
}

function addToCart(id) {
    id = Number(id);

    if (!products.some(p => p.id === id)) return;

    cart.set(id, (cart.get(id) || 0) + 1);

    saveCart();
    renderCart();

    notify("Товар додано до кошика");
}

function changeQuantity(id, amount) {
    id = Number(id);

    const next = (cart.get(id) || 0) + amount;

    if (next <= 0) {
        cart.delete(id);
    } else {
        cart.set(id, next);
    }

    saveCart();
    renderCart();
}

function removeFromCart(id) {
    cart.delete(Number(id));
    saveCart();
    renderCart();
}

function renderCart() {
    const container = $("cartItems");
    if (!container) return;

    const items = getCartItems();
    const subtotal = getCartSubtotal();

    container.innerHTML = items.length
        ? items.map(item => `
            <div class="cart-item">
                <div class="cart-thumb">
                    ${item.image
                        ? `<img src="${escapeHTML(item.image)}" alt="">`
                        : "VIOLENT SHOP"}
                </div>

                <div>
                    <div class="cart-item-brand">
                        ${escapeHTML(item.brand)}
                    </div>

                    <div class="cart-item-name">
                        ${escapeHTML(item.name)}
                    </div>

                    <div class="cart-item-price">
                        ${money(item.price * item.quantity)}
                    </div>

                    <div class="quantity-controls">
                        <button data-quantity="${item.id}" data-change="-1"
                            type="button">−</button>
                        <span>${item.quantity}</span>
                        <button data-quantity="${item.id}" data-change="1"
                            type="button">+</button>
                    </div>
                </div>

                <button class="remove-item" data-remove="${item.id}"
                    type="button" aria-label="Видалити">×</button>
            </div>
        `).join("")
        : `<div class="cart-empty">
            Твій кошик поки порожній.<br>
            Саме час знайти щось цікаве!
        </div>`;

    if ($("cartTotal")) {
        $("cartTotal").textContent = money(subtotal);
    }

    if ($("cartCount")) {
        $("cartCount").textContent = getCartCount();
    }

    if ($("freeShip")) {
        const remaining = Math.max(
            0,
            CONFIG.freeShippingFrom - subtotal
        );

        const percent = Math.min(
            100,
            subtotal / CONFIG.freeShippingFrom * 100
        );

        $("freeShip").innerHTML = remaining > 0
            ? `Додай ще ${money(remaining)} для безкоштовної доставки
                <div class="bar"><i style="width:${percent}%"></i></div>`
            : `Вітаємо! Ти отримуєш безкоштовну доставку ✳
                <div class="bar"><i style="width:100%"></i></div>`;
    }

    updateFavoriteCount();
}

function openCart() {
    $("cartDrawer")?.classList.add("open");
    $("drawerBackdrop")?.classList.add("open");
    $("cartDrawer")?.setAttribute("aria-hidden", "false");
}

function closeCart() {
    $("cartDrawer")?.classList.remove("open");
    $("drawerBackdrop")?.classList.remove("open");
    $("cartDrawer")?.setAttribute("aria-hidden", "true");
}

/* =========================
   FAVORITES
========================= */

function toggleFavorite(id) {
    id = Number(id);

    if (favorites.has(id)) {
        favorites.delete(id);
        notify("Видалено з обраного");
    } else {
        favorites.add(id);
        notify("Додано до обраного");
    }

    saveFavorites();
    renderProducts();
    renderCabinetFavorites();
}

function updateFavoriteCount() {
    if ($("favCount")) {
        $("favCount").textContent = favorites.size;
    }
}

function renderCabinetFavorites() {
    const container = $("cab-favs");
    if (!container) return;

    const items = products.filter(p => favorites.has(p.id));

    container.innerHTML = items.length
        ? items.map(item => `
            <div class="cab-fav-item">
                <div>
                    <strong>${escapeHTML(item.name)}</strong>
                    <span>${money(item.price)}</span>
                </div>
                <button type="button" data-fav-remove="${item.id}">
                    Видалити
                </button>
            </div>
        `).join("")
        : `
            <div class="cab-empty">
                <span>♡</span>
                <h3>Тут поки порожньо</h3>
                <p>Додавай товари до обраного.</p>
            </div>
        `;
}

/* =========================
   DRAWERS AND MODALS
========================= */

function openModal(id) {
    const modal = $(id);
    if (!modal) return;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeModal(modal) {
    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    if (!document.querySelector(".modal.open")) {
        document.body.style.overflow = "";
    }
}

function closeAllModals() {
    document.querySelectorAll(".modal.open").forEach(closeModal);
}

/* =========================
   PASSWORD HASHING
========================= */

async function hashPassword(password) {
    if (!window.crypto?.subtle) {
        throw new Error(
            "Для реєстрації відкрий сайт через HTTPS."
        );
    }

    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return [...new Uint8Array(hash)]
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

/* =========================
   ACCOUNT
========================= */

function openAccount() {
    updateAccountLabel();

    const user = getCurrentUser();

    $("authView").hidden = !!user;
    $("cabinetView").hidden = !user;

    if (user) {
        renderCabinet();
    } else {
        setAuthTab("login");
    }

    openModal("accountModal");
}

function updateAccountLabel() {
    const user = getCurrentUser();

    if ($("accountLabel")) {
        $("accountLabel").textContent =
            user ? user.name.split(" ")[0] : "Кабінет";
    }
}

function setAuthTab(tab) {
    const isLogin = tab === "login";

    $("loginForm").hidden = !isLogin;
    $("registerForm").hidden = isLogin;

    document.querySelectorAll("[data-auth]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.auth === tab
        );
    });

    $("accountTitle").innerHTML =
        isLogin ? "Вхід<span>.</span>" : "Реєстрація<span>.</span>";
}

function renderCabinet() {
    const user = getCurrentUser();
    if (!user) return;

    $("cabName").textContent = user.name;

    const form = $("profileForm");

    form.elements.fullName.value = user.name || "";
    form.elements.email.value = user.email || "";
    form.elements.phone.value = user.phone || "";
    form.elements.city.value = user.city || "";

    renderCabinetOrders();
    renderCabinetFavorites();
    setCabTab("profile");
}

function setCabTab(tab) {
    document.querySelectorAll("[data-cab]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.cab === tab
        );
    });

    ["profile", "orders", "favs"].forEach(name => {
        const panel = $("cab-" + name);
        if (panel) panel.hidden = name !== tab;
    });

    if (tab === "orders") renderCabinetOrders();
    if (tab === "favs") renderCabinetFavorites();
}

function renderCabinetOrders() {
    const container = $("cab-orders");
    if (!container) return;

    const user = getCurrentUser();

    if (!user) {
        container.innerHTML = "";
        return;
    }

    const myOrders = orders
        .filter(order => order.email === user.email)
        .sort((a, b) => b.createdAt - a.createdAt);

    container.innerHTML = myOrders.length
        ? myOrders.map(order => `
            <article class="cab-order">
                <div class="cab-order-head">
                    <strong>${escapeHTML(order.id)}</strong>
                    <span>${escapeHTML(order.status || "Прийнято")}</span>
                </div>

                <p>
                    ${new Date(order.createdAt).toLocaleString("uk-UA")}
                    · ${escapeHTML(order.delivery)}
                </p>

                <div class="cab-order-products">
                    ${order.items.map(item => `
                        <div>
                            <span>${escapeHTML(item.name)} × ${item.quantity}</span>
                            <b>${money(item.price * item.quantity)}</b>
                        </div>
                    `).join("")}
                </div>

                <div class="cab-order-total">
                    <span>Разом</span>
                    <strong>${money(order.total)}</strong>
                </div>
            </article>
        `).join("")
        : `
            <div class="cab-empty">
                <span>📦</span>
                <h3>Замовлень поки немає</h3>
                <p>Тут з'явиться історія твоїх покупок.</p>
            </div>
        `;
}

function logout() {
    currentUserEmail = null;
    saveStorage(STORAGE.session, null);

    updateAccountLabel();
    closeAllModals();
    notify("Ти вийшов з кабінету");
}

async function registerAccount(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const name = form.elements.fullName.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const password2 = form.elements.password2.value;
    const error = $("registerError");

    error.textContent = "";

    if (name.length < 2) {
        error.textContent = "Введи своє ім'я.";
        return;
    }

    if (!validEmail(email)) {
        error.textContent = "Введи правильний email.";
        return;
    }

    if (password.length < 6) {
        error.textContent = "Пароль повинен містити мінімум 6 символів.";
        return;
    }

    if (password !== password2) {
        error.textContent = "Паролі не збігаються.";
        return;
    }

    if (users.some(user => user.email === email)) {
        error.textContent = "Цей email вже зареєстрований.";
        return;
    }

    try {
        const passwordHash = await hashPassword(password);

        users.push({
            name,
            email,
            passwordHash,
            phone: "",
            city: "",
            createdAt: Date.now()
        });

        saveUsers();

        currentUserEmail = email;
        saveStorage(STORAGE.session, email);

        form.reset();
        $("authView").hidden = true;
        $("cabinetView").hidden = false;

        updateAccountLabel();
        renderCabinet();

        notify("Кабінет успішно створено!");
    } catch (errorObject) {
        error.textContent = errorObject.message;
    }
}

async function loginAccount(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const error = $("loginError");

    error.textContent = "";

    if (!validEmail(email) || !password) {
        error.textContent = "Заповни email і пароль.";
        return;
    }

    try {
        const passwordHash = await hashPassword(password);

        const user = users.find(item =>
            item.email === email &&
            item.passwordHash === passwordHash
        );

        if (!user) {
            error.textContent = "Неправильний email або пароль.";
            return;
        }

        currentUserEmail = email;
        saveStorage(STORAGE.session, email);

        form.reset();

        $("authView").hidden = true;
        $("cabinetView").hidden = false;

        updateAccountLabel();
        renderCabinet();

        notify("Вітаємо в VIOLENT SHOP!");
    } catch (errorObject) {
        error.textContent = errorObject.message;
    }
}

/* =========================
   PROFILE
========================= */

function saveProfile(event) {
    event.preventDefault();

    const user = getCurrentUser();
    if (!user) return;

    const form = event.currentTarget;
    const name = form.elements.fullName.value.trim();

    if (name.length < 2) {
        $("profileMsg").textContent = "Вкажи ім'я.";
        return;
    }

    user.name = name;
    user.phone = form.elements.phone.value.trim();
    user.city = form.elements.city.value.trim();

    saveUsers();

    $("cabName").textContent = user.name;
    updateAccountLabel();

    $("profileMsg").textContent = "Дані успішно збережено.";
    notify("Профіль оновлено");
}

function deleteAccount() {
    const user = getCurrentUser();
    if (!user) return;

    const confirmed = confirm(
        "Ти дійсно хочеш видалити кабінет? Це також видалить локальну історію замовлень цього акаунта."
    );

    if (!confirmed) return;

    users = users.filter(item => item.email !== user.email);
    orders = orders.filter(item => item.email !== user.email);

    saveUsers();
    saveOrders();

    logout();
}

/* =========================
   DELIVERY AND PAYMENT
========================= */

const deliveryMethods = [
    {
        id: "nova",
        title: "Нова пошта — відділення",
        description: "Доставка до відділення або поштомата",
        price: CONFIG.novaPostPrice
    },
    {
        id: "courier",
        title: "Кур'єрська доставка",
        description: "Доставка за адресою",
        price: CONFIG.courierPrice
    },
    {
        id: "pickup",
        title: "Самовивіз",
        description: "Місце та час потрібно узгодити з менеджером",
        price: 0
    }
];

const paymentMethods = [
    {
        id: "cod",
        title: "Оплата при отриманні",
        description: "Готівкою або карткою перевізнику"
    },
    {
        id: "card",
        title: "Карткою",
        description: "Менеджер узгодить спосіб оплати окремо"
    }
];

function renderCheckoutOptions() {
    $("deliveryOptions").innerHTML = deliveryMethods.map(method => `
        <label class="option-card">
            <input type="radio" name="delivery"
                value="${method.id}"
                ${method.id === selectedDelivery ? "checked" : ""}>
            <span class="option-content">
                <strong>${escapeHTML(method.title)}</strong>
                <small>${escapeHTML(method.description)}</small>
            </span>
            <span class="option-price">
                ${method.price === 0 ? "Безкоштовно" : money(method.price)}
            </span>
        </label>
    `).join("");

    $("paymentOptions").innerHTML = paymentMethods.map(method => `
        <label class="option-card">
            <input type="radio" name="payment"
                value="${method.id}"
                ${method.id === selectedPayment ? "checked" : ""}>
            <span class="option-content">
                <strong>${escapeHTML(method.title)}</strong>
                <small>${escapeHTML(method.description)}</small>
            </span>
        </label>
    `).join("");

    updateAddressLabel();
}

function getDeliveryFee() {
    const subtotal = getCartSubtotal();

    if (selectedDelivery === "pickup") return 0;

    if (
        selectedDelivery === "nova" &&
        subtotal >= CONFIG.freeShippingFrom
    ) {
        return 0;
    }

    return selectedDelivery === "courier"
        ? CONFIG.courierPrice
        : CONFIG.novaPostPrice;
}

function updateAddressLabel() {
    const label = $("addressLabel");
    const field = $("addressField");

    if (!label || !field) return;

    const input = field.querySelector("input");

    if (selectedDelivery === "nova") {
        label.textContent = "Відділення / поштомат *";
        input.placeholder = "№ відділення або поштомата";
        input.required = true;
    } else if (selectedDelivery === "courier") {
        label.textContent = "Вулиця, будинок, квартира *";
        input.placeholder = "Введи повну адресу";
        input.required = true;
    } else {
        label.textContent = "Коментар щодо самовивозу";
        input.placeholder = "За бажанням";
        input.required = false;
    }
}

function renderCheckoutSummary() {
    const items = getCartItems();
    const subtotal = getCartSubtotal();
    const fee = getDeliveryFee();

    $("checkoutItems").innerHTML = items.map(item => `
        <div class="checkout-item">
            <span>${escapeHTML(item.name)} × ${item.quantity}</span>
            <strong>${money(item.price * item.quantity)}</strong>
        </div>
    `).join("");

    $("sumSub").textContent = money(subtotal);
    $("sumFee").textContent = fee === 0
        ? "Безкоштовно"
        : money(fee);

    $("sumTotal").textContent = money(subtotal + fee);
}

function fillCheckoutFromProfile() {
    const user = getCurrentUser();
    const form = $("checkoutForm");

    if (!user) return;

    form.elements.fullName.value = user.name || "";
    form.elements.email.value = user.email || "";
    form.elements.phone.value = user.phone || "";
    form.elements.city.value = user.city || "";
}

function openCheckout() {
    if (!getCartItems().length) {
        notify("Спочатку додай товари до кошика.");
        return;
    }

    closeCart();

    $("checkoutFormView").hidden = true;
    $("checkoutDone").hidden = true;
    $("checkoutFormView").hidden = false;

    $("checkoutForm").reset();

    selectedDelivery = "nova";
    selectedPayment = "cod";

    renderCheckoutOptions();
    renderCheckoutSummary();
    fillCheckoutFromProfile();

    $("checkoutError").textContent = "";

    openModal("checkoutModal");
}

/* =========================
   FORMSPREE ORDER SUBMISSION
========================= */

async function sendOrderToFormspree(order) {
    const response = await fetch(CONFIG.formspree, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify({
            _subject: `VIOLENT SHOP — замовлення ${order.id}`,

            order_number: order.id,
            customer_name: order.name,
            customer_phone: order.phone,
            customer_email: order.email,

            city: order.city,
            address: order.address,

            delivery: order.delivery,
            payment: order.payment,
            comment: order.comment || "Без коментаря",

            products: order.items.map(item =>
                `${item.name} × ${item.quantity} — ${money(item.price * item.quantity)}`
            ).join("\n"),

            subtotal: money(order.subtotal),
            delivery_price: money(order.deliveryFee),
            total: money(order.total)
        })
    });

    let result = {};

    try {
        result = await response.json();
    } catch {
        result = {};
    }

    if (!response.ok) {
        const message = result.errors
            ?.map(error => error.message)
            .join(", ");

        throw new Error(
            message || "Formspree не прийняв замовлення. Спробуй ще раз."
        );
    }

    return result;
}

async function submitCheckout(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const error = $("checkoutError");
    const submitButton = $("checkoutSubmit");

    error.textContent = "";

    const items = getCartItems();

    if (!items.length) {
        error.textContent = "Кошик порожній.";
        return;
    }

    const name = form.elements.fullName.value.trim();
    const phone = form.elements.phone.value.trim();
    const email = form.elements.email.value.trim();
    const city = form.elements.city.value.trim();
    const address = form.elements.address.value.trim();
    const comment = form.elements.comment.value.trim();
    const agree = form.elements.agree.checked;

    if (name.length < 2) {
        error.textContent = "Вкажи ім'я та прізвище.";
        return;
    }

    if (phone.replace(/\D/g, "").length < 10) {
        error.textContent = "Введи правильний номер телефону.";
        return;
    }

    if (!validEmail(email)) {
        error.textContent = "Введи правильний email.";
        return;
    }

    if (!city) {
        error.textContent = "Вкажи місто.";
        return;
    }

    if (selectedDelivery !== "pickup" && !address) {
        error.textContent = "Вкажи адресу або відділення доставки.";
        return;
    }

    if (!agree) {
        error.textContent = "Потрібна згода на обробку даних.";
        return;
    }

    const subtotal = getCartSubtotal();
    const deliveryFee = getDeliveryFee();

    const order = {
        id: randomId(),
        name,
        email,
        phone,
        city,
        address: address || "Самовивіз — деталі узгодити",
        comment,

        delivery: deliveryMethods.find(
            method => method.id === selectedDelivery
        ).title,

        payment: paymentMethods.find(
            method => method.id === selectedPayment
        ).title,

        deliveryFee,
        subtotal,
        total: subtotal + deliveryFee,

        items: items.map(item => ({
            id: item.id,
            name: item.name,
            brand: item.brand,
            price: item.price,
            quantity: item.quantity
        })),

        status: "Прийнято",
        createdAt: Date.now()
    };

    submitButton.disabled = true;
    submitButton.textContent = "Відправляємо замовлення...";

    try {
        await sendOrderToFormspree(order);

        orders.push(order);
        saveOrders();

        // Оновлюємо дані профілю, якщо покупець увійшов.
        const user = getCurrentUser();

        if (user && user.email === email) {
            user.name = name;
            user.phone = phone;
            user.city = city;
            saveUsers();
        }

        cart.clear();
        saveCart();
        renderCart();

        $("checkoutFormView").hidden = true;
        $("checkoutDone").hidden = false;

        $("doneText").innerHTML = `
            Твоє замовлення <strong>${escapeHTML(order.id)}</strong>
            успішно відправлено!<br>
            Сума замовлення: <strong>${money(order.total)}</strong>.<br>
            Менеджер зв'яжеться з тобою для підтвердження.
        `;

        notify("Замовлення успішно відправлено!");

    } catch (err) {
        error.textContent =
            err.message || "Помилка відправлення. Перевір інтернет.";
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML =
            'Підтвердити замовлення <span>↗</span>';
    }
}

/* =========================
   REVIEWS
========================= */

const defaultReviews = [
    {
        name: "Олександр",
        product: "Nike Air Max",
        rating: 5,
        text: "Все сподобалось. Зручне взуття та гарний сервіс."
    },
    {
        name: "Андрій",
        product: "Adidas",
        rating: 5,
        text: "Швидко отримав замовлення. Товар відповідає опису."
    },
    {
        name: "Ірина",
        product: "Одяг",
        rating: 5,
        text: "Гарний вибір та стильний магазин."
    }
];

function renderReviews() {
    const container = $("reviewList");
    if (!container) return;

    const allReviews = [...defaultReviews, ...reviews];

    container.innerHTML = allReviews.map(review => `
        <article class="review-card">
            <div class="review-stars">
                ${"★".repeat(Number(review.rating))}
                ${"☆".repeat(5 - Number(review.rating))}
            </div>
            <p>${escapeHTML(review.text)}</p>
            <strong>${escapeHTML(review.name)}</strong>
            <small>${escapeHTML(review.product || "VIOLENT SHOP")}</small>
        </article>
    `).join("");

    const average = allReviews.reduce(
        (sum, item) => sum + Number(item.rating), 0
    ) / allReviews.length;

    if ($("ratingSummary")) {
        $("ratingSummary").innerHTML = `
            <strong>${average.toFixed(1)}</strong>
            <span>★ ★ ★ ★ ★</span>
            <small>${allReviews.length} відгуків</small>
        `;
    }
}

function renderReviewProducts() {
    const select = $("reviewProduct");
    if (!select) return;

    select.innerHTML = `
        <option value="">Загальний відгук</option>
        ${products.map(product => `
            <option value="${escapeHTML(product.name)}">
                ${escapeHTML(product.name)}
            </option>
        `).join("")}
    `;
}

function submitReview(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const name = form.elements.reviewName.value.trim();
    const product = form.elements.reviewProduct.value;
    const rating = Number(form.elements.rating.value);
    const text = form.elements.reviewText.value.trim();

    const error = $("reviewError");
    error.textContent = "";

    if (name.length < 2) {
        error.textContent = "Вкажи ім'я.";
        return;
    }

    if (!rating) {
        error.textContent = "Обери оцінку.";
        return;
    }

    if (text.length < 10) {
        error.textContent = "Відгук повинен містити мінімум 10 символів.";
        return;
    }

    reviews.unshift({
        name,
        product,
        rating,
        text,
        createdAt: Date.now()
    });

    saveReviews();
    renderReviews();

    form.reset();
    notify("Дякуємо за відгук!");
}

/* =========================
   INFORMATION TABS
========================= */

function setupInfoTabs() {
    document.querySelectorAll("[data-info]").forEach(button => {
        button.addEventListener("click", () => {
            const selected = button.dataset.info;

            document.querySelectorAll("[data-info]").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            ["pay", "ship", "return"].forEach(name => {
                const panel = $("info-" + name);
                if (panel) panel.hidden = name !== selected;
            });
        });
    });

    if ($("deliveryTable")) {
        $("deliveryTable").innerHTML = `
            <div class="delivery-row">
                <strong>Нова пошта</strong>
                <span>${money(CONFIG.novaPostPrice)}</span>
            </div>
            <div class="delivery-row">
                <strong>Кур'єр</strong>
                <span>${money(CONFIG.courierPrice)}</span>
            </div>
            <div class="delivery-row">
                <strong>Самовивіз</strong>
                <span>Безкоштовно</span>
            </div>
        `;
    }

    if ($("freeShipNote")) {
        $("freeShipNote").textContent =
            `Безкоштовна доставка Новою поштою при замовленні від ${money(CONFIG.freeShippingFrom)}.`;
    }
}

/* =========================
   AI STYLIST
   Локальний помічник без API.
========================= */

let aiHistory = [];

function openAssistant() {
    $("assistantPanel")?.classList.add("open");
    $("assistantPanel")?.setAttribute("aria-hidden", "false");
    $("assistantFab")?.setAttribute("aria-expanded", "true");

    if (!aiHistory.length) {
        addAIMessage(
            "assistant",
            "Привіт! Я ШІ-стиліст VIOLENT SHOP ✦ Допоможу підібрати взуття, одяг та аксесуари. Що шукаємо?"
        );

        renderAIChips();
    }
}

function closeAssistant() {
    $("assistantPanel")?.classList.remove("open");
    $("assistantPanel")?.setAttribute("aria-hidden", "true");
    $("assistantFab")?.setAttribute("aria-expanded", "false");
}

function addAIMessage(role, text) {
    aiHistory.push({ role, text });

    const container = $("aiMessages");
    if (!container) return;

    const message = document.createElement("div");
    message.className = "ai-message " + role;
    message.textContent = text;

    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
}

function renderAIChips() {
    const chips = $("aiChips");
    if (!chips) return;

    chips.innerHTML = `
        <button type="button" data-ai-prompt="Підбери кросівки для бігу">Кросівки для бігу</button>
        <button type="button" data-ai-prompt="Підбери міський образ">Міський образ</button>
        <button type="button" data-ai-prompt="Покажи товари до 3000 грн">До 3000 ₴</button>
    `;
}

function getAIResponse(message) {
    const query = message.toLowerCase();

    let matches = products.filter(product => {
        const text =
            `${product.name} ${product.brand} ${product.category} ${product.description}`
                .toLowerCase();

        return query.split(/\s+/).some(word =>
            word.length > 2 && text.includes(word)
        );
    });

    const priceMatch = query.match(/до\s*(\d+)/);
    if (priceMatch) {
        const maxPrice = Number(priceMatch[1]);
        matches = products.filter(p => p.price <= maxPrice);
    }

    if (query.includes("біг") || query.includes("бігов")) {
        matches = products.filter(p =>
            /running|ultraboost|air max/i.test(p.name)
        );
    }

    if (query.includes("образ") || query.includes("міст")) {
        matches = products.filter(p =>
            ["Взуття", "Одяг", "Аксесуари"].includes(p.category)
        ).slice(0, 5);
    }

    if (!matches.length) {
        return "Поки не знайшов точного збігу. Спробуй написати бренд, категорію або бюджет.";
    }

    return "Ось товари, які можуть тобі підійти:\n" +
        matches.slice(0, 5).map(p =>
            `• ${p.name} — ${money(p.price)}`
        ).join("\n") +
        "\n\nЦе рекомендація за каталогом магазину.";
}

function resetAssistant() {
    aiHistory = [];

    if ($("aiMessages")) $("aiMessages").innerHTML = "";

    openAssistant();
}

function submitAI(event) {
    event.preventDefault();

    const input = $("aiInput");
    const message = input.value.trim();

    if (!message) return;

    addAIMessage("user", message);
    input.value = "";

    setTimeout(() => {
        addAIMessage("assistant", getAIResponse(message));
    }, 250);
}

/* =========================
   EVENT LISTENERS
========================= */

// Catalog filters
$("categoryFilters")?.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    activeCategory = button.dataset.category;

    document.querySelectorAll("[data-category]").forEach(item => {
        item.classList.toggle("active", item === button);
    });

    renderProducts();
});

$("brandTabs")?.addEventListener("click", event => {
    const button = event.target.closest("[data-brand]");
    if (!button) return;

    activeBrand = button.dataset.brand;
    renderProducts();
});

$("searchInput")?.addEventListener("input", event => {
    searchQuery = event.target.value.trim();
    renderProducts();
});

$("sortSelect")?.addEventListener("change", event => {
    activeSort = event.target.value;
    renderProducts();
});

$("resetFilters")?.addEventListener("click", resetFilters);

// Product buttons
$("productGrid")?.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add]");
    const favButton = event.target.closest("[data-favorite]");

    if (addButton) {
        addToCart(addButton.dataset.add);
    }

    if (favButton) {
        toggleFavorite(favButton.dataset.favorite);
    }
});

// Cart buttons
$("cartItems")?.addEventListener("click", event => {
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");

    if (quantityButton) {
        changeQuantity(
            quantityButton.dataset.quantity,
            Number(quantityButton.dataset.change)
        );
    }

    if (removeButton) {
        removeFromCart(removeButton.dataset.remove);
    }
});

$("openCart")?.addEventListener("click", openCart);
$("closeCart")?.addEventListener("click", closeCart);
$("drawerBackdrop")?.addEventListener("click", closeCart);
$("checkoutButton")?.addEventListener("click", openCheckout);

// Favorites
$("favToggle")?.addEventListener("click", () => {
    const button = $("favToggle");

    if (button) {
        button.classList.toggle("active");
    }

    activeCategory = "Все";
    activeBrand = "Усі бренди";
    searchQuery = "";

    if ($("searchInput")) $("searchInput").value = "";

    document.querySelectorAll("[data-category]").forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.category === "Все"
        );
    });

    renderProducts();

    if (favorites.size === 0) {
        notify("Обране поки порожнє");
        return;
    }

    $("catalogTitle").innerHTML = "Обране<span>.</span>";

    const favoriteProducts = products.filter(p => favorites.has(p.id));
    $("productGrid").innerHTML = favoriteProducts.map(product => `
        <article class="product-card">
            <div class="product-visual">
                ${product.image
                    ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">`
                    : `<span class="photo-hint">ДОДАЙ ФОТО ТОВАРУ</span>`}
                <button class="favorite-button saved"
                    data-favorite="${product.id}" type="button">♥</button>
            </div>
            <div class="product-info">
                <div class="product-meta">${escapeHTML(product.brand)}</div>
                <h3 class="product-name">${escapeHTML(product.name)}</h3>
                <div class="product-bottom">
                    <span class="price">${money(product.price)}</span>
                    <button class="add-button" data-add="${product.id}" type="button">+ У кошик</button>
                </div>
            </div>
        </article>
    `).join("");

    $("catalog").scrollIntoView({ behavior: "smooth" });
});

// Modal close buttons and backdrops
document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.closest(".modal"));
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeAllModals();
        closeCart();
        closeAssistant();
    }
});

// Account
$("accountBtn")?.addEventListener("click", openAccount);

$("authTabs")?.addEventListener("click", event => {
    const button = event.target.closest("[data-auth]");
    if (button) setAuthTab(button.dataset.auth);
});

$("cabTabs")?.addEventListener("click", event => {
    const button = event.target.closest("[data-cab]");
    if (button) setCabTab(button.dataset.cab);
});

$("registerForm")?.addEventListener("submit", registerAccount);
$("loginForm")?.addEventListener("submit", loginAccount);
$("profileForm")?.addEventListener("submit", saveProfile);
$("logoutBtn")?.addEventListener("click", logout);
$("deleteAccount")?.addEventListener("click", deleteAccount);

$("cab-favs")?.addEventListener("click", event => {
    const button = event.target.closest("[data-fav-remove]");
    if (!button) return;

    toggleFavorite(button.dataset.favRemove);
});

// Checkout
$("checkoutForm")?.addEventListener("submit", submitCheckout);

$("deliveryOptions")?.addEventListener("change", event => {
    if (event.target.name !== "delivery") return;

    selectedDelivery = event.target.value;
    updateAddressLabel();
    renderCheckoutSummary();
});

$("paymentOptions")?.addEventListener("change", event => {
    if (event.target.name !== "payment") return;

    selectedPayment = event.target.value;
});

$("doneClose")?.addEventListener("click", () => {
    closeModal($("checkoutModal"));
});

$("doneOrders")?.addEventListener("click", () => {
    closeModal($("checkoutModal"));
    openAccount();

    if (getCurrentUser()) {
        setCabTab("orders");
    } else {
        notify("Увійди, щоб переглянути історію замовлень.");
    }
});

// Reviews
$("reviewForm")?.addEventListener("submit", submitReview);

// AI stylist
$("assistantFab")?.addEventListener("click", openAssistant);
$("heroAssistant")?.addEventListener("click", openAssistant);
$("aiClose")?.addEventListener("click", closeAssistant);
$("aiReset")?.addEventListener("click", resetAssistant);
$("aiForm")?.addEventListener("submit", submitAI);

$("aiChips")?.addEventListener("click", event => {
    const button = event.target.closest("[data-ai-prompt]");
    if (!button) return;

    $("aiInput").value = button.dataset.aiPrompt;
    $("aiForm").requestSubmit();
});

/* =========================
   INITIALIZATION
========================= */

function initializeApp() {
    renderProducts();
    renderCart();
    renderBrands();

    renderCheckoutOptions();
    renderReviewProducts();
    renderReviews();

    setupInfoTabs();

    updateFavoriteCount();
    updateAccountLabel();

    // Відновлення авторизації після перезавантаження.
    if (currentUserEmail && !getCurrentUser()) {
        currentUserEmail = null;
        saveStorage(STORAGE.session, null);
    }

    console.log("VIOLENT_SHOP initialized successfully.");
}

initializeApp();

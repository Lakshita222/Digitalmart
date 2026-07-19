/**
 * app.js
 * ------
 * Single source of truth for the whole split-screen app.
 *
 * There is ONE `state` object. The shop (left) reads from it and writes
 * to it via checkout(). The dashboard (right) reads from it and writes
 * to it via the control inputs. After every mutation we call
 * saveState() + renderAll(), so both halves always reflect the same
 * data instantly — that's the "live dashboard controls the website"
 * behaviour the assignment asks for.
 */

const STORAGE_KEY = "techbulk_state_v1";

let state = null;
let cart = {}; // { productId: qty }

// ---------- state lifecycle ----------

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      state = JSON.parse(raw);
      return;
    } catch (e) {
      console.warn("Corrupt saved state, resetting to defaults.");
    }
  }
  state = {
    products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)).map(p => ({
      ...p,
      sold: 0,
      revenue: 0,
    })),
    transactions: [],
  };
  saveState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetData() {
  if (!confirm("Reset all stock, sales and prices back to day-1 defaults?")) return;
  localStorage.removeItem(STORAGE_KEY);
  cart = {};
  loadState();
  renderAll();
}

// Keep two open tabs/windows of this page in sync (bonus: true multi-window "live" sync)
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) {
    loadState();
    renderAll();
  }
});

// ---------- helpers ----------

function formatINR(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function getProduct(id) {
  return state.products.find(p => p.id === id);
}

// Highest discount tier the quantity qualifies for
function getDiscountForQty(product, qty) {
  let best = { pct: 0, minQty: 0 };
  for (const tier of product.discountTiers) {
    if (qty >= tier.minQty && tier.pct > best.pct) best = tier;
  }
  return best;
}

function unitPriceAfterDiscount(product, qty) {
  const { pct } = getDiscountForQty(product, qty);
  return product.price * (1 - pct / 100);
}

function nextTier(product, qty) {
  const upcoming = product.discountTiers
    .filter(t => t.minQty > qty)
    .sort((a, b) => a.minQty - b.minQty)[0];
  return upcoming || null;
}

// ---------- cart / checkout ----------

function setCartQty(id, qty) {
  qty = Math.max(0, Math.floor(qty) || 0);
  if (qty === 0) delete cart[id];
  else cart[id] = qty;
  renderShop();
  renderCart();
}

function buyNow(id, qty, clickedEl) {
  cart = { [id]: qty };
  checkout(clickedEl);
}

function checkout(clickedEl) {
  const ids = Object.keys(cart);
  if (ids.length === 0) return;

  let anySuccess = false;
  let orderTotal = 0;
  const receiptLines = [];

  ids.forEach(id => {
    const product = getProduct(id);
    const qty = cart[id];
    if (!product || !product.enabled) return;
    const available = Math.min(qty, product.stock);
    if (available <= 0) return;

    const unitPrice = unitPriceAfterDiscount(product, available);
    const lineTotal = unitPrice * available;

    product.stock -= available;
    product.sold += available;
    product.revenue += lineTotal;

    orderTotal += lineTotal;
    receiptLines.push(`${available} × ${product.name}`);
    anySuccess = true;
  });

  if (!anySuccess) {
    alert("Sorry — the items in your cart just went out of stock.");
    cart = {};
    renderAll();
    return;
  }

  state.transactions.unshift({
    time: new Date().toISOString(),
    items: receiptLines,
    total: orderTotal,
  });
  state.transactions = state.transactions.slice(0, 25);

  saveState();
  cart = {};
  renderAll();

  playJingle();
  celebrate(clickedEl);
  pulseDivider();
}

// Signature element: a signal pulse travels down the divider between
// the shop and the control room whenever a sale updates the dashboard.
function pulseDivider() {
  const divider = document.getElementById("pulseDivider");
  divider.classList.remove("divider-pulse");
  // force reflow so the animation can retrigger on back-to-back purchases
  void divider.offsetWidth;
  divider.classList.add("divider-pulse");
}

// ---------- SHOP (left half) ----------

function renderShop() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = "";

  state.products.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card" + (product.enabled ? "" : " product-disabled");

    const qtyInCart = cart[product.id] || 1;
    const discount = getDiscountForQty(product, qtyInCart);
    const unitPrice = unitPriceAfterDiscount(product, qtyInCart);
    const upcoming = nextTier(product, qtyInCart);
    const outOfStock = product.stock <= 0 || !product.enabled;

    card.innerHTML = `
      <div class="card-top">
        <span class="card-icon">${product.icon}</span>
        <span class="stock-badge ${outOfStock ? "stock-out" : product.stock < 20 ? "stock-low" : "stock-ok"}">
          ${outOfStock ? "Out of stock" : product.stock + " in stock"}
        </span>
      </div>
      <h3 class="card-title">${product.name}</h3>
      <p class="card-category">${product.category}</p>

      <div class="price-row">
        <span class="price-now">${formatINR(unitPrice)}</span>
        ${discount.pct > 0 ? `<span class="price-mrp">${formatINR(product.price)}</span>` : ""}
        ${discount.pct > 0 ? `<span class="discount-chip">-${discount.pct}%</span>` : ""}
      </div>
      <p class="tier-hint">
        ${upcoming ? `Buy ${upcoming.minQty}+ for ${upcoming.pct}% off` : "Max bulk discount unlocked"}
      </p>

      <div class="qty-row">
        <label>Qty</label>
        <input type="number" min="1" value="${qtyInCart}" class="qty-input" data-id="${product.id}" ${outOfStock ? "disabled" : ""}/>
      </div>

      <div class="btn-row">
        <button class="btn btn-outline" data-action="cart" data-id="${product.id}" ${outOfStock ? "disabled" : ""}>Add to Cart</button>
        <button class="btn btn-solid" data-action="buy" data-id="${product.id}" ${outOfStock ? "disabled" : ""}>Buy Now</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // wire up events (delegation would also work; card count is small so this is fine)
  grid.querySelectorAll(".qty-input").forEach(input => {
    input.addEventListener("change", e => {
      const id = e.target.dataset.id;
      setCartQty(id, parseInt(e.target.value, 10));
    });
  });
  grid.querySelectorAll('[data-action="cart"]').forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.dataset.id;
      const qtyInput = grid.querySelector(`.qty-input[data-id="${id}"]`);
      setCartQty(id, parseInt(qtyInput.value, 10) || 1);
    });
  });
  grid.querySelectorAll('[data-action="buy"]').forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.dataset.id;
      const qtyInput = grid.querySelector(`.qty-input[data-id="${id}"]`);
      buyNow(id, parseInt(qtyInput.value, 10) || 1, e.target);
    });
  });
}

function renderCart() {
  const panel = document.getElementById("cartPanel");
  const ids = Object.keys(cart);

  if (ids.length === 0) {
    panel.innerHTML = `<p class="cart-empty">Your cart is empty. Add products to see bulk pricing here.</p>`;
    return;
  }

  let total = 0;
  const rows = ids.map(id => {
    const product = getProduct(id);
    const qty = cart[id];
    const unitPrice = unitPriceAfterDiscount(product, qty);
    const lineTotal = unitPrice * qty;
    total += lineTotal;
    return `<div class="cart-row">
      <span>${product.icon} ${product.name} × ${qty}</span>
      <span>${formatINR(lineTotal)}</span>
    </div>`;
  }).join("");

  panel.innerHTML = `
    ${rows}
    <div class="cart-total-row">
      <strong>Order Total</strong>
      <strong>${formatINR(total)}</strong>
    </div>
    <button class="btn btn-solid btn-checkout" id="checkoutBtn">Checkout All</button>
  `;

  document.getElementById("checkoutBtn").addEventListener("click", e => checkout(e.target));
}

// ---------- DASHBOARD (right half) ----------

function renderDashboard() {
  renderKpis();
  renderControlTable();
  renderTransactions();
}

function renderKpis() {
  const totalRevenue = state.products.reduce((s, p) => s + p.revenue, 0);
  const totalSold = state.products.reduce((s, p) => s + p.sold, 0);
  const totalStock = state.products.reduce((s, p) => s + p.stock, 0);
  const lowStockCount = state.products.filter(p => p.stock > 0 && p.stock < 20).length;
  const outOfStockCount = state.products.filter(p => p.stock <= 0).length;

  document.getElementById("kpiRevenue").textContent = formatINR(totalRevenue);
  document.getElementById("kpiSold").textContent = totalSold.toLocaleString("en-IN");
  document.getElementById("kpiStock").textContent = totalStock.toLocaleString("en-IN");
  document.getElementById("kpiAlerts").textContent = `${lowStockCount} low · ${outOfStockCount} out`;
}

function renderControlTable() {
  const body = document.getElementById("controlTableBody");
  body.innerHTML = "";

  state.products.forEach(product => {
    const pctOfDailyReq = product.dailyRequirement > 0
      ? Math.min(100, Math.round((product.sold / product.dailyRequirement) * 100))
      : 0;

    const row = document.createElement("tr");
    row.className = product.enabled ? "" : "row-disabled";
    row.innerHTML = `
      <td class="cell-name">${product.icon} ${product.name}</td>
      <td><input type="number" min="0" class="dash-input" data-field="price" data-id="${product.id}" value="${product.price}"/></td>
      <td><input type="number" min="0" class="dash-input" data-field="stock" data-id="${product.id}" value="${product.stock}"/></td>
      <td><input type="number" min="0" class="dash-input" data-field="dailyRequirement" data-id="${product.id}" value="${product.dailyRequirement}"/></td>
      <td class="cell-sold">${product.sold}</td>
      <td class="cell-progress">
        <div class="progress-track"><div class="progress-fill" style="width:${pctOfDailyReq}%"></div></div>
        <span class="progress-label">${pctOfDailyReq}% of today's target</span>
      </td>
      <td>
        <label class="switch">
          <input type="checkbox" class="dash-toggle" data-id="${product.id}" ${product.enabled ? "checked" : ""}/>
          <span class="slider"></span>
        </label>
      </td>
    `;
    body.appendChild(row);
  });

  body.querySelectorAll(".dash-input").forEach(input => {
    input.addEventListener("change", e => {
      const id = e.target.dataset.id;
      const field = e.target.dataset.field;
      const val = Math.max(0, parseFloat(e.target.value) || 0);
      getProduct(id)[field] = val;
      saveState();
      renderAll();
    });
  });
  body.querySelectorAll(".dash-toggle").forEach(toggle => {
    toggle.addEventListener("change", e => {
      const id = e.target.dataset.id;
      getProduct(id).enabled = e.target.checked;
      saveState();
      renderAll();
    });
  });
}

function renderTransactions() {
  const list = document.getElementById("txList");
  if (state.transactions.length === 0) {
    list.innerHTML = `<p class="cart-empty">No sales yet today. Purchases from the shop will appear here in real time.</p>`;
    return;
  }
  list.innerHTML = state.transactions.map(tx => {
    const time = new Date(tx.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    return `<div class="tx-row">
      <div>
        <div class="tx-items">${tx.items.join(", ")}</div>
        <div class="tx-time">${time}</div>
      </div>
      <div class="tx-total">${formatINR(tx.total)}</div>
    </div>`;
  }).join("");
}

// ---------- boot ----------

function renderAll() {
  renderShop();
  renderCart();
  renderDashboard();
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  renderAll();
  document.getElementById("resetBtn").addEventListener("click", resetData);
});

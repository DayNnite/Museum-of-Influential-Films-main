// /js/shop.js
const CART_KEY = 'museumCartV1';

function readCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Called by: <button onclick="addToCart(this)">
function addToCart(btn) {
  const card      = btn.closest('.souvenir-item');
  const id        = btn.dataset.id;
  const name      = btn.dataset.name;
  const unitPrice = Number(btn.dataset.price);
  const image     = btn.dataset.image;

  if (!id || !name || !isFinite(unitPrice)) {
    console.warn('AddToCart missing/invalid data-* on button', btn);
    return;
  }

  let cart = readCart();
  const i = cart.findIndex(it => it.id === id);
  if (i >= 0) cart[i].qty += 1;
  else cart.push({ id, name, unitPrice, qty: 1, image });

  writeCart(cart);

  // Qty badge on the card
  const badge = card?.querySelector('.qty-badge');
  if (badge) {
    const item = cart.find(it => it.id === id);
    badge.textContent = item ? `Qty: ${item.qty}` : '';
  }
}

// /js/cart.js
const TAX_RATE = 0.102;
const MEMBER_DISCOUNT_RATE = 0.15;
const SHIPPING_RATE = 25.00;
const DISCOUNT_CHOICE_KEY = 'museumDiscountChoice'; // 'member' | 'volume'

function render() {
  const root = document.getElementById('cart-root');
  const memberToggle = document.getElementById('memberToggle');
  let cart = readCart();

  if (!cart.length) {
    root.innerHTML = `<section class="panel"><p>Your cart is empty.</p><p>Subtotal: $0.00</p></section>`;
    localStorage.removeItem(DISCOUNT_CHOICE_KEY);
    hookActions();
    return;
  }

  // Item total
  let itemTotal = 0;
  for (let i = 0; i < cart.length; i++) {
    itemTotal += cart[i].unitPrice * cart[i].qty;
  }

  // Volume tiers
  let volumeRate = 0;
  if (itemTotal >= 200) volumeRate = 0.15;
  else if (itemTotal >= 100) volumeRate = 0.10;
  else if (itemTotal >= 50)  volumeRate = 0.05;

  const memberEligible = !!memberToggle?.checked;
  const volumeEligible = volumeRate > 0;

  let chosen = localStorage.getItem(DISCOUNT_CHOICE_KEY);
  let applied = null;

  if (memberEligible && volumeEligible) {
    if (chosen !== 'member' && chosen !== 'volume') {
      const pickMember = confirm(
        `Both Member (15%) and Volume (${(volumeRate*100).toFixed(0)}%) discounts are available.\n` +
        `OK = MEMBER   |   Cancel = VOLUME`
      );
      chosen = pickMember ? 'member' : 'volume';
      localStorage.setItem(DISCOUNT_CHOICE_KEY, chosen);
    }
    applied = chosen;
  } else if (memberEligible) {
    applied = 'member';
    localStorage.setItem(DISCOUNT_CHOICE_KEY, 'member');
  } else if (volumeEligible) {
    applied = 'volume';
    localStorage.setItem(DISCOUNT_CHOICE_KEY, 'volume');
  } else {
    localStorage.removeItem(DISCOUNT_CHOICE_KEY);
  }

  let memberDiscount = (applied === 'member') ? itemTotal * MEMBER_DISCOUNT_RATE : 0;
  let volumeDiscount = (applied === 'volume') ? itemTotal * volumeRate : 0;

  const shipping = SHIPPING_RATE;
  const taxableBase = itemTotal - memberDiscount - volumeDiscount + shipping;
  const taxAmount   = taxableBase * TAX_RATE;
  const invoiceTotal = taxableBase + taxAmount;

  const fmt = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
  const paren = n => n < 0 ? `(${fmt.format(Math.abs(n))})` : fmt.format(n);

  // Lines
  let lines = '';
  for (let i = 0; i < cart.length; i++) {
    const it = cart[i];
    const lineTotal = it.unitPrice * it.qty;
    lines += `
      <div class="cart-line" data-id="${it.id}">
        <img class="thumb" src="${it.image}" alt="${it.name}">
        <div class="line-name"><strong>${it.name}</strong><br><small>Qty: ${it.qty}</small></div>
        <div class="line-price amounts">${fmt.format(it.unitPrice)}</div>
        <div class="line-total amounts">${fmt.format(lineTotal)}</div>
        <button class="remove-line" data-id="${it.id}">Remove</button>
      </div>`;
  }

  // Single render injection
  root.innerHTML = `
    <section class="panel">
      <div class="cart-list">${lines}</div>
    </section>

    <section class="panel cart-summary">
      <div class="rows">
        <span>Subtotal of ItemTotals</span><span class="amounts">${fmt.format(itemTotal)}</span>
        <span>Volume Discount</span><span class="amounts">${volumeDiscount ? paren(-volumeDiscount) : fmt.format(0)}</span>
        <span>Member Discount</span><span class="amounts">${memberDiscount ? paren(-memberDiscount) : fmt.format(0)}</span>
        <span>Shipping</span><span class="amounts">${fmt.format(shipping)}</span>
        <hr>
        <span>Subtotal (Taxable amount)</span><span class="amounts">${fmt.format(taxableBase)}</span>
        <span>Tax Rate</span><span class="amounts">${(TAX_RATE*100).toFixed(1)}%</span>
        <span>Tax Amount</span><span class="amounts">${fmt.format(taxAmount)}</span>
        <strong>Invoice Total</strong><strong class="amounts">${fmt.format(invoiceTotal)}</strong>
      </div>
    </section>
  `;

  // Events
  root.onclick = (e) => {
    const btn = e.target.closest('.remove-line');
    if (!btn) return;
    const id = btn.dataset.id;
    writeCart(readCart().filter(it => it.id !== id));
    render();
  };

  memberToggle?.addEventListener('change', () => {
    localStorage.removeItem(DISCOUNT_CHOICE_KEY);
    render();
  });

  hookActions();
}

function hookActions() {
  document.getElementById('clearCart')?.addEventListener('click', () => {
    writeCart([]);
    localStorage.removeItem(DISCOUNT_CHOICE_KEY);
    render();
  });
  document.getElementById('keepShopping')?.addEventListener('click', () => {
    location.href = 'shop.html';
  });
}

document.addEventListener('DOMContentLoaded', render);

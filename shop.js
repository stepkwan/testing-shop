// ═════════════════════════════════════════════════════════════
// 1. TRACKING HELPERS: the part to study
// ═════════════════════════════════════════════════════════════

// Sends one ecommerce event to the dataLayer.
// The first push clears the previous ecommerce object. GTM remembers values
// between pushes, so without it old products can leak into the next event.
// "extra" is optional: values that sit beside ecommerce, not inside it.
function track(eventName, ecommerce, extra) {
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push(Object.assign({ event: eventName, ecommerce: ecommerce }, extra));
}

// Converts one of our products into the item format GA4 expects.
// price    = the unit price the customer really pays
// discount = how much was taken off EACH unit (sale + promo code)
function toItem(product, quantity, coupon) {
  var price = unitPrice(product, coupon);
  var discount = round((product.listPrice || product.price) - price);
  var item = {
    item_id: product.id,
    item_name: product.name,
    item_brand: BRAND,
    item_category: CATEGORIES[product.category],
    price: price,
    quantity: quantity || 1
  };
  if (discount > 0) item.discount = discount;
  if (coupon) item.coupon = coupon;
  return item;
}

// Revenue rule: value = the sum of (price × quantity). No shipping, no tax.
function sumItems(items) {
  return round(items.reduce(function (sum, i) { return sum + i.price * i.quantity; }, 0));
}

// Builds the ecommerce object for cart, checkout and purchase events.
function cartEcommerce() {
  var data = { currency: CURRENCY, value: cartTotal(), items: cartItems() };
  if (getCoupon()) data.coupon = getCoupon();
  return data;
}

// ═════════════════════════════════════════════════════════════
// 2. SHOP HELPERS: cart storage and small utilities
// ═════════════════════════════════════════════════════════════
function $(selector) { return document.querySelector(selector); }
function param(name) { return new URLSearchParams(location.search).get(name); }
function money(n) { return 'HK$' + n.toLocaleString('en-HK', { maximumFractionDigits: 2 }); }
function round(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }   // avoids 70.2000000001
function getCoupon() { var c = localStorage.getItem('coupon'); return COUPONS[c] ? c : ''; }
function unitPrice(product, coupon) { return round(product.price * (1 - (COUPONS[coupon] || 0))); }
function stockStatus(product) {
  return product.stock === 0 ? 'out_of_stock' : product.stock <= 3 ? 'low_stock' : 'in_stock';
}
function priceHtml(product) {
  return (product.listPrice ? '<s>' + money(product.listPrice) + '</s> ' : '') + money(product.price);
}
function findProduct(id) { return PRODUCTS.find(function (p) { return p.id === id; }); }

// The cart is an object such as { "TEA-001": 2 }, kept in this browser only.
function getCart() { return JSON.parse(localStorage.getItem('cart') || '{}'); }
function saveCart(cart) { localStorage.setItem('cart', JSON.stringify(cart)); updateCartCount(); }
function cartLines() {
  var cart = getCart();
  return Object.keys(cart).filter(findProduct).map(function (id) {
    return { product: findProduct(id), quantity: cart[id] };
  });
}
function cartItems() { return cartLines().map(function (l) { return toItem(l.product, l.quantity, getCoupon()); }); }
function cartTotal() { return sumItems(cartItems()); }
function updateCartCount() {
  $('#cart-count').textContent = cartLines().reduce(function (sum, l) { return sum + l.quantity; }, 0);
}

function tin(product) {
  return '<div class="tin ' + product.category + '" style="--tin:' + product.color + '"><span>' + product.name + '</span></div>';
}
function productCard(product) {
  return '<a class="card" href="product.html?id=' + product.id + '" data-product-id="' + product.id + '">' +
    tin(product) + '<h3>' + product.name + '</h3><p>' + priceHtml(product) + '</p>' +
    (product.stock === 0 ? '<span class="tag">Out of stock</span>' : '') + '</a>';
}

// Shows a product grid and tells the dataLayer which list was seen.
function showList(products, listId, listName) {
  $('#products').innerHTML = products.map(productCard).join('');
  if (!products.length) return;

  track('view_item_list', {
    item_list_id: listId,
    item_list_name: listName,
    items: products.map(function (p, i) {
      var item = toItem(p);
      item.index = i;
      return item;
    })
  });

  document.querySelectorAll('#products .card').forEach(function (card, i) {
    card.addEventListener('click', function () {
      var product = products[i];
      // EXERCISE 1: push "select_item" here.
      // You have: product, listId, listName, i
    });
  });
}

// ═════════════════════════════════════════════════════════════
// 3. HEADER AND FOOTER: the same on every page
// ═════════════════════════════════════════════════════════════
$('#header').innerHTML =
  '<p class="notice">Practice site for learning GTM and GA4. Nothing here is for sale.</p>' +
  '<div class="bar"><a class="logo" href="index.html">Fake Leaf</a>' +
  '<nav><a href="category.html?cat=tea">Tea</a><a href="category.html?cat=teaware">Teaware</a></nav>' +
  '<form id="search-form" action="category.html"><input name="q" type="search" aria-label="Search products" placeholder="Search products"></form>' +
  '<a id="account-link" href="account.html">' + (getUser() ? 'Account' : 'Log in') + '</a>' +
  '<a class="cart-link" href="cart.html">Cart <b id="cart-count">0</b></a></div>';

$('#footer').innerHTML =
  '<form id="newsletter-form"><label for="newsletter-email">Tea news, once a month</label>' +
  '<div><input id="newsletter-email" type="email" required placeholder="test@example.com"><button>Sign up</button></div>' +
  '<p id="newsletter-done" hidden>Thanks. This is a fake form, so nothing was sent.</p></form>' +
  '<p><a id="outbound-link" href="https://developers.google.com/analytics/devguides/collection/ga4/ecommerce" target="_blank" rel="noopener">GA4 ecommerce guide</a></p>';

updateCartCount();

$('#newsletter-form').addEventListener('submit', function (e) {
  e.preventDefault();
  $('#newsletter-done').hidden = false;
  // EXERCISE 4: push "newsletter_signup" here. Never include the email address.
});

// ═════════════════════════════════════════════════════════════
// 4. PAGES: each function runs only on its own page
// ═════════════════════════════════════════════════════════════
var pages = {

  home: function () {
    showList(PRODUCTS.slice(0, 3), 'home_featured', 'Home featured');
  },

  category: function () {
    var query = param('q');
    if (query !== null) {
      var found = PRODUCTS.filter(function (p) {
        return (p.name + ' ' + CATEGORIES[p.category]).toLowerCase().includes(query.trim().toLowerCase());
      });
      $('#title').textContent = 'Search results for "' + query + '": ' + found.length;
      showList(found, 'search_results', 'Search results');
      return;
    }
    var cat = CATEGORIES[param('cat')] ? param('cat') : 'tea';
    $('#title').textContent = CATEGORIES[cat];
    document.title = CATEGORIES[cat] + ' | Fake Leaf';
    showList(PRODUCTS.filter(function (p) { return p.category === cat; }), 'category_' + cat, CATEGORIES[cat]);
  },

  product: function () {
    var product = findProduct(param('id')) || PRODUCTS[0];
    document.title = product.name + ' | Fake Leaf';
    $('#product').innerHTML = tin(product) +
      '<div><h1>' + product.name + '</h1><p class="price">' + priceHtml(product) + '</p><p>' + product.text + '</p>' +
      '<p id="stock"><span class="tag">' + { in_stock: 'In stock', low_stock: 'Only ' + product.stock + ' left', out_of_stock: 'Out of stock' }[stockStatus(product)] + '</span></p>' +
      '<label for="qty">Quantity</label><input id="qty" type="number" min="1" max="20" value="1">' +
      '<button id="add-to-cart"' + (product.stock ? '' : ' aria-disabled="true"') + '>Add to cart</button><p id="added" role="status"></p></div>';

    track('view_item',
      { currency: CURRENCY, value: product.price, items: [toItem(product)] },
      { stock_status: stockStatus(product) });

    $('#add-to-cart').addEventListener('click', function () {
      var qty = Math.min(20, Math.max(1, parseInt($('#qty').value, 10) || 1));
      $('#qty').value = qty;
      var cart = getCart();

      // Stock check FIRST. If it fails we stop here, so add_to_cart is never
      // pushed. The button was still clicked, so a click trigger would count it.
      if ((cart[product.id] || 0) + qty > product.stock) {
        $('#added').textContent = product.stock ? 'Not added. Only ' + product.stock + ' in stock.' : 'Not added. This product is out of stock.';
        // EXERCISE 5: push "stock_blocked" here.
        // You have: product, qty, stockStatus(product)
        return;
      }

      cart[product.id] = (cart[product.id] || 0) + qty;
      saveCart(cart);
      $('#added').innerHTML = 'Added. <a href="cart.html">View cart</a>';

      // value = price × the quantity added now, not the whole cart
      track('add_to_cart', { currency: CURRENCY, value: product.price * qty, items: [toItem(product, qty)] });
    });
  },

  cart: function () {
    function draw() {
      var lines = cartLines();
      if (!lines.length) {
        $('#cart').innerHTML = '<p>Your cart is empty. <a href="category.html?cat=tea">Browse tea</a></p>';
        return;
      }
      $('#cart').innerHTML = lines.map(function (l) {
        return '<div class="line"><span>' + l.product.name + ' × ' + l.quantity + '</span>' +
          '<span>' + money(unitPrice(l.product, getCoupon()) * l.quantity) + '</span>' +
          '<button class="remove" data-id="' + l.product.id + '" aria-label="Remove ' + l.product.name + '">Remove</button></div>';
      }).join('') +
        '<form id="coupon-form"><label for="coupon">Promo code</label>' +
        '<input id="coupon" placeholder="TEA10" value="' + getCoupon() + '"><button id="apply-coupon">Apply</button>' +
        '<span id="coupon-message" role="status">' + (getCoupon() ? COUPONS[getCoupon()] * 100 + '% off applied' : '') + '</span></form>' +
        '<div class="line total"><span>Total</span><span>' + money(cartTotal()) + '</span></div>' +
        '<a class="button" id="checkout-button" href="checkout.html">Go to checkout</a>';

      $('#coupon-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var code = $('#coupon').value.trim().toUpperCase();
        var valid = !!COUPONS[code];
        localStorage.setItem('coupon', valid ? code : '');
        // EXERCISE 6: push "promo_code" here.
        // You have: code, valid. Only send the code itself when it is valid.
        draw();
        if (!valid) $('#coupon-message').textContent = code ? 'That code is not valid.' : 'No code applied.';
      });

      document.querySelectorAll('.remove').forEach(function (button) {
        button.addEventListener('click', function () {
          var cart = getCart();
          var product = findProduct(button.dataset.id);
          var quantity = cart[product.id];
          delete cart[product.id];
          saveCart(cart);
          // EXERCISE 2: push "remove_from_cart" here.
          // You have: product, quantity
          draw();
        });
      });
    }
    draw();
    if (cartLines().length) {
      track('view_cart', cartEcommerce());
    }
  },

  checkout: function () {
    if (!cartLines().length) {
      $('#checkout').innerHTML = '<p>Your cart is empty. <a href="category.html?cat=tea">Browse tea</a></p>';
      return;
    }
    var shippingCost = { standard: 30, express: 60 };
    function shippingTier() { return $('input[name=shipping]:checked').value; }
    function drawTotal() { $('#total').textContent = money(cartTotal() + shippingCost[shippingTier()]); }
    drawTotal();

    track('begin_checkout', cartEcommerce());

    document.querySelectorAll('input[name=shipping]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        drawTotal();
        // EXERCISE 3: push "add_shipping_info" here.
        // You have: shippingTier(), cartEcommerce()
      });
    });

    $('#checkout-form').addEventListener('submit', function (e) {
      e.preventDefault();

      // Last stock check. If it fails there is no order, no thank-you page
      // and no purchase event, so no revenue. The button was still clicked.
      var soldOut = $('#simulate-sold-out').checked ||
        cartLines().some(function (l) { return l.quantity > l.product.stock; });
      if (soldOut) {
        $('#checkout-message').textContent = 'Sorry, an item just sold out. Your order was not placed.';
        // EXERCISE 7: push "order_blocked" here.
        // You have: cartTotal()
        return;
      }

      // Save the order, empty the cart, then go to the thank-you page.
      localStorage.setItem('lastOrder', JSON.stringify({
        id: 'TEST-' + Date.now(),
        value: cartTotal(),
        shipping: shippingCost[shippingTier()],
        coupon: getCoupon(),
        items: cartItems(),
        tracked: false,
        cancelled: false
      }));
      saveCart({});
      localStorage.removeItem('coupon');
      location.href = 'thank-you.html';
    });
  },

  'thank-you': function () {
    var order = JSON.parse(localStorage.getItem('lastOrder') || 'null');
    if (!order) {
      $('#order').textContent = 'No order yet. Complete a checkout first.';
      return;
    }
    $('#order').textContent = 'Order ' + order.id + ', ' + money(order.value + order.shipping) + ' including shipping.';

    function showCancel() {
      $('#cancel-order').hidden = order.cancelled;
      if (order.cancelled) $('#order').textContent = 'Order ' + order.id + ' was cancelled.';
    }
    showCancel();
    $('#cancel-order').addEventListener('click', function () {
      order.cancelled = true;
      localStorage.setItem('lastOrder', JSON.stringify(order));
      showCancel();
      // EXERCISE 8: push "refund" here so GA4 takes the revenue back.
      // You have: order.id, order.value, order.items
    });

    // Only send the purchase once, even if this page is refreshed.
    if (!order.tracked) {
      var purchase = {
        transaction_id: order.id,
        currency: CURRENCY,
        value: order.value,       // products only; shipping is sent separately
        shipping: order.shipping,
        tax: 0,
        items: order.items
      };
      if (order.coupon) purchase.coupon = order.coupon;
      track('purchase', purchase);
      order.tracked = true;
      localStorage.setItem('lastOrder', JSON.stringify(order));
    }
  },

  account: function () {
    var user = getUser();
    if (user) {
      $('#account').innerHTML = '<p>You are logged in. Your user ID is <b id="user-id">' + user.id + '</b>.</p>' +
        '<button id="logout">Log out</button>';
      $('#logout').addEventListener('click', function () {
        localStorage.removeItem('user');
        location.reload();
      });
      return;
    }

    $('#account').innerHTML = '<p>Use made-up details only. They stay in this browser and are never sent anywhere.</p>' +
      '<form id="login-form"><label for="email">Email</label><input id="email" type="email" required value="test@example.com">' +
      '<label for="phone">Phone</label><input id="phone" type="tel" value="+852 5555 0100">' +
      '<button id="login-button">Log in</button></form>';

    $('#login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = $('#email').value.trim().toLowerCase();

      // The same email always gets the same random ID, like a customer database.
      var ids = JSON.parse(localStorage.getItem('userIds') || '{}');
      ids[email] = ids[email] || 'U-' + Math.random().toString(36).slice(2, 10).toUpperCase();
      localStorage.setItem('userIds', JSON.stringify(ids));
      localStorage.setItem('user', JSON.stringify({ id: ids[email], email: email, phone: $('#phone').value }));

      // The ID goes to the dataLayer. The email and phone number do not.
      window.dataLayer.push({ event: 'login', method: 'email', login_status: 'logged_in', user_id: ids[email] });

      $('#account-link').textContent = 'Account';
      pages.account();
    });
  }
};

pages[document.body.dataset.page]();

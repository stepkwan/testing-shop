// ═════════════════════════════════════════════════════════════
// 1. TRACKING HELPERS: the part to study
// ═════════════════════════════════════════════════════════════

// Sends one ecommerce event to the dataLayer.
// The first push clears the previous ecommerce object. GTM remembers values
// between pushes, so without it old products can leak into the next event.
function track(eventName, ecommerce) {
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event: eventName, ecommerce: ecommerce });
}

// Converts one of our products into the item format GA4 expects.
function toItem(product, quantity) {
  return {
    item_id: product.id,
    item_name: product.name,
    item_brand: BRAND,
    item_category: CATEGORIES[product.category],
    price: product.price,
    quantity: quantity || 1
  };
}

// ═════════════════════════════════════════════════════════════
// 2. SHOP HELPERS: cart storage and small utilities
// ═════════════════════════════════════════════════════════════
function $(selector) { return document.querySelector(selector); }
function param(name) { return new URLSearchParams(location.search).get(name); }
function money(n) { return 'HK$' + n.toLocaleString('en-HK'); }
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
function cartItems() { return cartLines().map(function (l) { return toItem(l.product, l.quantity); }); }
function cartTotal() { return cartLines().reduce(function (sum, l) { return sum + l.product.price * l.quantity; }, 0); }
function updateCartCount() {
  $('#cart-count').textContent = cartLines().reduce(function (sum, l) { return sum + l.quantity; }, 0);
}

function tin(product) {
  return '<div class="tin ' + product.category + '" style="--tin:' + product.color + '"><span>' + product.name + '</span></div>';
}
function productCard(product) {
  return '<a class="card" href="product.html?id=' + product.id + '" data-product-id="' + product.id + '">' +
    tin(product) + '<h3>' + product.name + '</h3><p>' + money(product.price) + '</p></a>';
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
      '<div><h1>' + product.name + '</h1><p class="price">' + money(product.price) + '</p><p>' + product.text + '</p>' +
      '<label for="qty">Quantity</label><input id="qty" type="number" min="1" max="20" value="1">' +
      '<button id="add-to-cart">Add to cart</button><p id="added" role="status"></p></div>';

    track('view_item', { currency: CURRENCY, value: product.price, items: [toItem(product)] });

    $('#add-to-cart').addEventListener('click', function () {
      var qty = Math.min(20, Math.max(1, parseInt($('#qty').value, 10) || 1));
      $('#qty').value = qty;
      var cart = getCart();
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
          '<span>' + money(l.product.price * l.quantity) + '</span>' +
          '<button class="remove" data-id="' + l.product.id + '" aria-label="Remove ' + l.product.name + '">Remove</button></div>';
      }).join('') +
        '<div class="line total"><span>Total</span><span>' + money(cartTotal()) + '</span></div>' +
        '<a class="button" id="checkout-button" href="checkout.html">Go to checkout</a>';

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
      track('view_cart', { currency: CURRENCY, value: cartTotal(), items: cartItems() });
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

    track('begin_checkout', { currency: CURRENCY, value: cartTotal(), items: cartItems() });

    document.querySelectorAll('input[name=shipping]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        drawTotal();
        // EXERCISE 3: push "add_shipping_info" here.
        // You have: shippingTier(), cartTotal(), cartItems()
      });
    });

    $('#checkout-form').addEventListener('submit', function (e) {
      e.preventDefault();
      // Save the order, empty the cart, then go to the thank-you page.
      localStorage.setItem('lastOrder', JSON.stringify({
        id: 'TEST-' + Date.now(),
        value: cartTotal(),
        shipping: shippingCost[shippingTier()],
        items: cartItems(),
        tracked: false
      }));
      saveCart({});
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

    // Only send the purchase once, even if this page is refreshed.
    if (!order.tracked) {
      track('purchase', {
        transaction_id: order.id,
        currency: CURRENCY,
        value: order.value,       // products only; shipping is sent separately
        shipping: order.shipping,
        tax: 0,
        items: order.items
      });
      order.tracked = true;
      localStorage.setItem('lastOrder', JSON.stringify(order));
    }
  }
};

pages[document.body.dataset.page]();

# Exercise answers

Try each one first. Paste each answer at its `EXERCISE` comment in `shop.js`.

## 1. select_item

```js
var item = toItem(product);
item.index = i;
track('select_item', { item_list_id: listId, item_list_name: listName, items: [item] });
```

No `currency` or `value`: choosing a product isn't worth money yet.

## 2. remove_from_cart

```js
track('remove_from_cart', {
  currency: CURRENCY,
  value: product.price * quantity,
  items: [toItem(product, quantity)]
});
```

`value` is what was removed, not what is left in the cart.

## 3. add_shipping_info

```js
track('add_shipping_info', {
  currency: CURRENCY,
  value: cartTotal(),
  shipping_tier: shippingTier(),
  items: cartItems()
});
```

This only fires when the shopper changes the option. Anyone who keeps Standard is never counted. How would you fix that? One way is to push it when the order is placed instead.

## 4. newsletter_signup

```js
window.dataLayer.push({ event: 'newsletter_signup', form_location: 'footer' });
```

It doesn't use `track()`, because there is no ecommerce data. In GTM, give it its own Custom Event trigger and GA4 Event tag. Read `form_location` with a Data Layer Variable and send it as an event parameter. Never send the email address: Google's policies don't allow personal data in GA4.

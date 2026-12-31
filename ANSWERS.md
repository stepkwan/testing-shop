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
  value: sumItems([toItem(product, quantity, getCoupon())]),
  items: [toItem(product, quantity, getCoupon())]
});
```

`value` is what was removed, not what is left in the cart. Passing `getCoupon()` keeps any promo discount in the price.

## 3. add_shipping_info

```js
var data = cartEcommerce();
data.shipping_tier = shippingTier();
track('add_shipping_info', data);
```

This only fires when the shopper changes the option. Anyone who keeps Standard is never counted. How would you fix that? One way is to push it when the order is placed instead.

## 4. newsletter_signup

```js
window.dataLayer.push({ event: 'newsletter_signup', form_location: 'footer' });
```

It doesn't use `track()`, because there is no ecommerce data. In GTM, give it its own Custom Event trigger and GA4 Event tag. Read `form_location` with a Data Layer Variable and send it as an event parameter. Never send the email address: Google's policies don't allow personal data in GA4.

## 5. stock_blocked

```js
window.dataLayer.push({
  event: 'stock_blocked',
  blocked_item_id: product.id,
  blocked_quantity: qty,
  stock_status: stockStatus(product)
});
```

This is not `add_to_cart`: nothing was added. It is a separate signal that shows lost demand.

## 6. promo_code

```js
window.dataLayer.push({
  event: 'promo_code',
  promo_result: valid ? 'valid' : 'invalid',
  promo_code: valid ? code : undefined
});
```

People can type anything into the box, even an email address, so an invalid entry is never sent. Setting `undefined` also clears a valid code left from an earlier push.

## 7. order_blocked

```js
window.dataLayer.push({ event: 'order_blocked', block_reason: 'sold_out', blocked_value: cartTotal() });
```

The amount is called `blocked_value`, not `value`, so nobody mistakes it for revenue.

## 8. refund

```js
track('refund', {
  transaction_id: order.id,
  currency: CURRENCY,
  value: order.value,
  items: order.items
});
```

`transaction_id` must be the same as in the purchase. For a partial refund, send only the returned items, their quantity and their value.

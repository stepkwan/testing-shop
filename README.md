# Fake Leaf: a GTM and GA4 practice shop

A small fake shop. No real payments and no personal data. The cart lives in your own browser.

## 1. Put it online with GitHub Pages

1. On GitHub, create a new **public** repository called `fake-shop`.
2. Choose **uploading an existing file**, drag in everything inside this folder, and commit.
3. Go to **Settings > Pages**. Under "Deploy from a branch", choose `main` and `/ (root)`, then save.
4. After a minute or two the shop is at `https://YOUR-USERNAME.github.io/fake-shop/`.

## 2. Connect GTM

1. Create a **Web** container at tagmanager.google.com.
2. On GitHub, open `gtm-loader.js`, click the pencil, and replace `GTM-XXXXXXX` with your ID. Commit.
3. Reload the shop. The dark bar at the bottom should show your ID.

You don't need to paste Google's snippet. `gtm-loader.js` already contains it.

## 3. Connect GA4

1. In GA4, create a property and a **Web** data stream using your GitHub Pages URL. Copy the `G-` measurement ID.
2. In GTM, add a **Google tag** with that ID. Trigger: **Initialization - All Pages**.
3. Add a trigger. Type: **Custom Event**, with **Use regex matching** ticked. Event name:
   `^(view_item_list|view_item|add_to_cart|view_cart|begin_checkout|purchase)$`
4. Add a **Google Analytics: GA4 Event** tag:
   - Measurement ID: the same `G-` ID
   - Event name: `{{Event}}` (enable this built-in variable if it isn't listed)
   - More settings > Ecommerce: tick **Send Ecommerce data**, source **Data Layer**
   - Trigger: the one from step 3
5. Click **Preview**, enter your shop URL, and buy something.
6. Check GA4 under **Admin > DebugView**. Publish the container when it looks right.

## 4. What already fires

| Page or action | Event |
|---|---|
| Home, category, search results | `view_item_list` |
| Product page | `view_item` |
| Add to cart button | `add_to_cart` |
| Cart page | `view_cart` |
| Checkout page | `begin_checkout` |
| Thank-you page | `purchase` (once per order) |

Every event goes through one function, `track()`, at the top of `shop.js`. Start reading there.

## 5. Exercises

Search `shop.js` for `EXERCISE`. Answers are in `ANSWERS.md`.

1. `select_item`: click a product in a list
2. `remove_from_cart`: click Remove in the cart
3. `add_shipping_info`: change the delivery option
4. `newsletter_signup`: submit the footer form

After adding each one, add its name to the regex trigger. Number 4 isn't an ecommerce event, so think about whether it belongs in the same tag.

Things to try without touching the code:

- Track the "Shop tea" button with a click trigger on its ID, `hero-button`.
- Set up a Form Submission trigger for the newsletter form, once with **Check Validation** on and once with it off. Compare the results.
- Delete the `ecommerce: null` line in `track()`. Then compare the Data Layer tab in Preview before and after.

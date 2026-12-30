// ─────────────────────────────────────────────────────────────
// STEP 1: put your GTM container ID here. This is the only place.
// ─────────────────────────────────────────────────────────────
var GTM_ID = 'GTM-TQVW52HH';

// The dataLayer must exist before anything pushes to it.
window.dataLayer = window.dataLayer || [];

// This is Google's standard GTM snippet. On a client site it is normally
// pasted straight into <head>. Here it sits in one shared file so you only
// edit the ID once instead of on six pages.
if (GTM_ID !== 'GTM-XXXXXXX') {
  (function (w, d, s, l, i) {
    w[l] = w[l] || [];
    w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var f = d.getElementsByTagName(s)[0],
      j = d.createElement(s),
      dl = l != 'dataLayer' ? '&l=' + l : '';
    j.async = true;
    j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
    f.parentNode.insertBefore(j, f);
  })(window, document, 'script', 'dataLayer', GTM_ID);
}

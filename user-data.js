// Runs BEFORE gtm-loader.js on every page. That order matters: GTM must
// already know who is logged in when its first tag (Initialization) fires.
window.dataLayer = window.dataLayer || [];

// The logged-in user, kept in this browser only: { id, email, phone }
function getUser() { return JSON.parse(localStorage.getItem('user') || 'null'); }

(function () {
  var user = getUser();
  var data = { login_status: user ? 'logged_in' : 'logged_out' };

  // Only the shop's own random ID goes in. Never the email or phone number.
  // When nobody is logged in we leave user_id out: no blank or dummy values.
  if (user) data.user_id = user.id;

  window.dataLayer.push(data);
})();

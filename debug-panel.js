// Shows every dataLayer push at the bottom of the page.
// This is a learning aid only. A real shop would not have it.
(function () {
  var log = JSON.parse(sessionStorage.getItem('dlLog') || '[]');
  var seen = 0;
  var page = document.body.dataset.page;
  var gtmOn = GTM_ID !== 'GTM-XXXXXXX';

  var panel = document.createElement('details');
  panel.id = 'debug';
  panel.open = sessionStorage.getItem('dlOpen') === 'yes';
  panel.innerHTML = '<summary>dataLayer <b></b><i></i></summary>' +
    '<div class="tools"><button type="button">Clear list</button><span>Newest first. Click a row to see its contents.</span></div><div class="rows"></div>';
  document.body.appendChild(panel);
  panel.querySelector('i').textContent = gtmOn ? GTM_ID : 'GTM ID not added yet';
  panel.querySelector('button').addEventListener('click', function () { log = []; save(); draw(); });

  function save() { sessionStorage.setItem('dlLog', JSON.stringify(log)); }

  function toText(push) {
    try { return JSON.stringify(push, null, 2); } catch (e) { return '(contains page elements, view it in the console)'; }
  }

  function draw() {
    panel.querySelector('b').textContent = log.length;
    var rows = panel.querySelector('.rows');
    rows.textContent = '';
    log.slice().reverse().forEach(function (entry) {
      var row = document.createElement('details');
      var title = document.createElement('summary');
      var body = document.createElement('pre');
      title.textContent = entry.name + '  ·  ' + entry.page;
      body.textContent = entry.text;
      row.append(title, body);
      rows.appendChild(row);
    });
  }

  // Look for new pushes, including GTM's own (gtm.js, gtm.dom, gtm.load, gtm.click).
  function collect() {
    if (window.dataLayer.length < seen) seen = 0;
    if (window.dataLayer.length === seen) return;
    for (; seen < window.dataLayer.length; seen++) {
      var push = window.dataLayer[seen];
      var name = push.event || (push.ecommerce === null ? 'clear ecommerce' : (push.login_status ? 'page data' : 'no event name'));
      log.push({ name: name, page: page, text: toText(push) });
    }
    log = log.slice(-60);
    save();
    draw();
  }

  draw();
  collect();
  setInterval(collect, 300);
  window.addEventListener('pagehide', function () {
    collect(); // catch pushes made just before leaving
    sessionStorage.setItem('dlOpen', panel.open ? 'yes' : 'no');
  });
})();

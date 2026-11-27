(function () {
  var s = document.currentScript;
  var base = new URL(s.src).origin;
  document.querySelectorAll('[data-proofdesk]').forEach(function (el) {
    var slug = el.getAttribute('data-proofdesk');
    fetch(base + '/api/wall/' + slug).then(function (r) { return r.json(); }).then(function (d) {
      var box = el.attachShadow({ mode: 'open' });
      var css = '.g{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));font-family:system-ui,sans-serif}' +
        '.c{background:#fff;border:1px solid #e3e6ea;border-radius:10px;padding:16px;color:#14213d}' +
        '.st{color:#e8a200;letter-spacing:2px}.t{margin:8px 0;line-height:1.5}.a{font-weight:600;font-size:14px}';
      var html = d.testimonials.map(function (t) {
        var e = function (x) { var p = document.createElement('p'); p.textContent = x; return p.innerHTML; };
        return '<div class="c"><div class="st">' + '★'.repeat(t.rating) + '</div><p class="t">' + e(t.text) + '</p><div class="a">' + e(t.author) + '</div></div>';
      }).join('');
      box.innerHTML = '<style>' + css + '</style><div class="g">' + html + '</div>';
    });
  });
})();

(function () {
  // Valikko mobiilissa
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Tapahtumaseuranta: data-track="Nimi" -> Plausible / GA4
  function track(name, props) {
    try {
      if (window.plausible) window.plausible(name, { props: props || {} });
      if (window.gtag) window.gtag('event', 'cta_click', Object.assign({ cta: name }, props || {}));
      if (window.fbq && /^Ilmoittaudu|^Tarjous/.test(name)) window.fbq('track', 'Lead');
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-track]');
    if (el) track(el.getAttribute('data-track'));
  });

  // Mobiilin ilmoittautumispalkki näkyy kun herosta on rullattu ohi
  var sticky = document.getElementById('sticky-cta');
  var hero = document.querySelector('.hero');
  if (sticky && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle('show', !entries[0].isIntersecting);
    }).observe(hero);
  } else if (sticky) {
    sticky.classList.add('show');
  }

  // Prototyyppi: ilmoittautumisen tilan vaihto
  var buttons = document.querySelectorAll('.proto-toggle button');
  function setIlmo(state) {
    document.body.classList.toggle('ilmo-kiinni', state === 'kiinni');
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ilmo') === state ? 'true' : 'false'); });
    try { sessionStorage.setItem('ilmo', state); } catch (e) {}
  }
  if (buttons.length) {
    var initial = document.body.classList.contains('ilmo-kiinni') ? 'kiinni' : 'auki';
    try { initial = sessionStorage.getItem('ilmo') || initial; } catch (e) {}
    setIlmo(initial);
    buttons.forEach(function (b) { b.addEventListener('click', function () { setIlmo(b.getAttribute('data-ilmo')); }); });
  }

  // Lomakkeet: Formspree-tyyppinen endpoint tai valmis sähköpostiviesti
  document.querySelectorAll('form[data-lomake]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var name = form.getAttribute('data-lomake');
      var done = form.parentNode.querySelector('.form-done');
      function finish(msg) {
        track(name === 'yritys' ? 'Tarjouspyyntö lähetetty' : 'Kiinnostus lähetetty');
        if (done) { if (msg) done.querySelector('p').textContent = msg; done.hidden = false; form.hidden = true; done.focus(); }
      }
      if (form.hasAttribute('data-prototype')) {
        finish('Prototyypissä lomaketta ei lähetetä. Oikealla sivulla viesti menee seuran sähköpostiin, ja vahvistus näkyy tässä.');
        return;
      }
      var endpoint = form.getAttribute('data-endpoint');
      if (endpoint) {
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(); finish(); })
          .catch(function () { mailto(); });
      } else {
        mailto();
      }
      function mailto() {
        var lines = [];
        data.forEach(function (v, k) { if (v) lines.push(k + ': ' + v); });
        var subject = form.getAttribute('data-subject') || 'Yhteydenotto';
        window.location.href = 'mailto:' + form.getAttribute('data-to') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        finish('Sähköpostiohjelmasi avautui valmiin viestin kanssa. Lähetä viesti sieltä.');
      }
    });
  });
})();

/* Convention GNI 2027 — interactions (vanilla JS, sans dépendance) */
(function () {
  'use strict';
  var C = window.GNI_CONFIG || {};
  var doc = document, body = doc.body;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var soon = function (t, sub) { return '<p class="soon">' + esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</p>'; };
  if (reduced) doc.documentElement.classList.add('reduced');

  /* ---------- INTRO ---------- */
  function startIntro() {
    var seen = false;
    try { seen = sessionStorage.getItem('gni-intro') === '1'; } catch (e) {}
    if (reduced || seen) { body.classList.add('no-intro'); ready(); return; }
    var el = $('[data-intro-year]'), y = 2007, t0 = performance.now(), dur = 1300;
    function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(y + 20 * e);
      if (p < 1) requestAnimationFrame(step); else setTimeout(ready, 450);
    }
    setTimeout(function () { requestAnimationFrame(function (t) { t0 = t; step(t); }); }, 500);
    try { sessionStorage.setItem('gni-intro', '1'); } catch (e) {}
  }
  function ready() {
    body.classList.remove('is-loading');
    requestAnimationFrame(function () { body.classList.add('is-ready'); });
  }

  /* ---------- LIENS PARAMÉTRABLES ---------- */
  function bindLinks() {
    var L = C.liens || {};
    $$('[data-link]').forEach(function (a) {
      var url = L[a.getAttribute('data-link')];
      if (url) {
        a.href = url;
        if (L.nouvelOnglet) { a.target = '_blank'; a.rel = 'noopener'; }
      } else {
        a.classList.add('is-soon');
        a.setAttribute('aria-disabled', 'true');
        a.removeAttribute('href');
        if (a.parentNode && a.parentNode.classList.contains('ticket__action')) {
          a.insertAdjacentHTML('afterend', '<p class="ticket__soon">Ouverture des inscriptions prochainement</p>');
        } else {
          a.textContent = a.textContent.trim() + ' · bientôt disponible';
        }
      }
    });
    var P = C.pages || {};
    $$('[data-page]').forEach(function (a) { var u = P[a.getAttribute('data-page')]; if (u) a.href = u; });
  }

  /* ---------- COMPTE À REBOURS ---------- */
  function countdown() {
    var target = new Date(C.dateEvenement || '2027-06-28T00:00:00+02:00').getTime();
    var f = { j: $('[data-cd="j"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var pad = function (n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; };
    function tick() {
      var d = Math.max(0, target - Date.now());
      f.j.textContent = pad(Math.floor(d / 864e5), 3);
      f.h.textContent = pad(Math.floor(d / 36e5) % 24);
      f.m.textContent = pad(Math.floor(d / 6e4) % 60);
      f.s.textContent = pad(Math.floor(d / 1e3) % 60);
      if (d === 0) { $('.countdown__label').textContent = 'C\'est aujourd\'hui !'; return; }
      setTimeout(tick, 1000 - (Date.now() % 1000));
    }
    tick();
  }

  /* ---------- CONTENUS DEPUIS LA CONFIG ---------- */
  function fill(sel, html) { var el = $('[data-slot="' + sel + '"]'); if (el) el.innerHTML = html; }

  function renderContent() {
    var conf = C.conference || {}, soir = C.soiree || {};
    fill('conf-horaires', conf.horaires ? '<p class="soon">' + esc(conf.horaires) + '</p>' : soon('Horaires à venir', 'Communiqués prochainement.'));
    fill('conf-programme', (conf.programme || []).length
      ? '<ul class="prog">' + conf.programme.map(function (p) { return '<li><b>' + esc(p.heure) + '</b><div>' + esc(p.titre) + (p.detail ? '<br><small>' + esc(p.detail) + '</small>' : '') + '</div></li>'; }).join('') + '</ul>'
      : soon('Programme dévoilé prochainement', 'Conférences, temps d\'échange et prises de parole seront annoncés ici.'));
    fill('conf-thematiques', (conf.thematiques || []).length
      ? '<ul class="tags">' + conf.thematiques.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'
      : soon('Thématiques à venir'));

    var sp = conf.intervenants || [];
    var spHtml = sp.length
      ? sp.map(function (s) { return '<article class="speaker reveal"><div class="speaker__img">' + (s.photo ? '<img src="' + esc(s.photo) + '" alt="' + esc(s.nom) + '" loading="lazy">' : '<span class="q">?</span>') + '</div><h4>' + esc(s.nom) + '</h4><p>' + esc(s.role) + '</p></article>'; }).join('')
      : '<p class="soon speakers__soon">Intervenants dévoilés prochainement.</p>';
    // Silhouettes : d'autres intervenants arrivent
    var nAv = sp.length ? (conf.intervenantsAVenir || 0) : 0, sil = '';
    for (var si = 0; si < nAv; si++) {
      sil += '<article class="speaker speaker--soon reveal" aria-label="Intervenant à venir"><div class="speaker__img"><svg class="speaker__sil" viewBox="0 0 120 160" aria-hidden="true"><circle cx="60" cy="66" r="25"/><path d="M12 160c0-35 21-60 48-60s48 25 48 60z"/></svg><span class="speaker__q">?</span></div><h4>À venir</h4><p>Intervenant dévoilé prochainement</p></article>';
    }
    if (sil) spHtml += sil;
    fill('conf-intervenants', spHtml);

    fill('soiree-horaires', soir.horaires ? esc(soir.horaires) : '');

    // Photos optionnelles des lieux
    if (conf.photo) { var v = $('[data-config-photo="conference"]'); v.innerHTML = '<img src="' + esc(conf.photo) + '" alt="Auditorium de la conférence, Grotte Cosquer, Marseille" loading="lazy"><figcaption>L\'auditorium — Grotte Cosquer, Marseille</figcaption>'; }
    if (soir.photo) { var a = $('[data-config-photo="soiree"]'); a.innerHTML = '<img src="' + esc(soir.photo) + '" alt="Soirée au coucher du soleil sur le R2 Rooftop, Marseille" loading="lazy"><figcaption>R2 Rooftop — Marseille</figcaption>'; }
    fill('soiree-galerie', (soir.galerie || []).map(function (g) {
      return '<figure class="vg vg--' + esc(g.format || 'large') + ' reveal"><img src="' + esc(g.src) + '" alt="' + esc(g.legende) + ' — R2 Rooftop, Marseille" loading="lazy" decoding="async"><figcaption>' + esc(g.legende) + '</figcaption></figure>';
    }).join(''));

    // Horaires globaux
    if (conf.horaires || soir.horaires) fill('horaires-detail', esc([conf.horaires && 'Conférence : ' + conf.horaires, soir.horaires && 'Soirée : ' + soir.horaires].filter(Boolean).join(' · ')));

    // Frise
    var fr = C.frise || [];
    var track = $('[data-timeline-track]');
    if (track) track.innerHTML = fr.map(function (e, i) {
      var todo = /compléter/i.test(e.titre), last = i === fr.length - 1;
      return '<article class="tl' + (todo ? ' tl--todo' : '') + (last ? ' tl--last' : '') + '"><p class="tl__year">' + esc(e.annee) + '</p>' +
        (e.photo ? '<div class="tl__img has-img"><img src="' + esc(e.photo) + '" alt="' + esc(e.titre) + '" loading="lazy"></div>' : '') +
        '<h3>' + esc(e.titre) + '</h3><p>' + esc(e.texte) + '</p></article>';
    }).join('');

    // Chiffres
    var ch = C.chiffres || [];
    fill('chiffres', ch.map(function (c, i) {
      return '<div class="fig reveal' + (i === 0 ? ' fig--main' : '') + '">' + (i === 0 && c.prefixe ? '<span class="fig__pre">' + esc(c.prefixe) + '</span>' : '') +
        '<span class="fig__v" data-count="' + esc(c.valeur) + '">' + esc(c.valeur) + '</span><p class="fig__l">' + (i !== 0 && c.prefixe ? esc(c.prefixe) + ' ' : '') + esc(c.libelle) + '</p></div>';
    }).join(''));

    // Lieux
    var lieux = C.lieux || {};
    $$('[data-venue]').forEach(function (li) {
      var l = lieux[li.getAttribute('data-venue')]; if (!l) return;
      $('[data-venue-nom]', li).innerHTML = esc(l.nom) + (l.sousTitre ? '<small>' + esc(l.sousTitre) + '</small>' : '');
      var q = encodeURIComponent(l.nom + ', ' + (l.adresse || 'Marseille'));
      $('[data-venue-adresse]', li).innerHTML = esc(l.adresse || 'Marseille') + ' · <a href="https://www.openstreetmap.org/search?query=' + q + '" target="_blank" rel="noopener">Itinéraire</a>';
    });

    // Tête d'affiche de la soirée : 4e temps fort + rappel dans l'en-tête
    var ta = C.teteAffiche || {}, hm = $('[data-hl-moment]');
    if (ta.afficher && ta.nom) {
      if (hm) {
        // 04 : mis en avant sur toute la largeur, sous les trois premiers temps forts
        var lay = $('.act2__layout'), ft = doc.createElement('div');
        ft.className = 'hl-feature reveal';
        ft.innerHTML = (ta.photo ? '<div class="hl-feature__photo"><span class="hl-feature__beam" aria-hidden="true"></span><span class="hl-feature__ghost" aria-hidden="true">' + ta.nom.split(' ').map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</span><span class="hl-feature__glow" aria-hidden="true"></span><img src="' + esc(ta.photo) + '" alt="' + esc(ta.nom) + ', tête d\'affiche de la soirée des 20 ans" width="586" height="661" loading="lazy" decoding="async">' + (ta.credit ? '<small>' + esc(ta.credit) + '</small>' : '') + '</div>' : '') +
          '<div class="hl-feature__text"><p class="hl-feature__label"><b>04</b>En tête d\'affiche</p>' +
          '<h3 class="hl-feature__name">' + esc(ta.nom) + '</h3>' +
          (ta.role ? '<p class="hl-feature__role">' + esc(ta.role) + '</p>' : '') +
          (ta.accroche ? '<p class="hl-feature__pitch">' + esc(ta.accroche) + '</p>' : '') +
          '<p class="hl-feature__meta">Le soir · R2 Rooftop · 28.06.27</p>' +
          (ta.confirme ? '' : '<p class="hl-feature__tbc">Sous réserve de confirmation</p>') + '</div>';
        if (lay) { lay.parentNode.insertBefore(ft, lay.nextSibling); hm.remove(); }
        // Au défilement : les deux lignes du filigrane glissent en sens opposé, la photo monte légèrement
        if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
          var tick = false, upd = function () {
            tick = false;
            var r = ft.getBoundingClientRect(), vh = window.innerHeight;
            if (r.bottom < -200 || r.top > vh + 200) return;
            var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
            ft.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
          };
          window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
          upd();
        }
      }
      var hh = $('[data-hl-hero]'); if (hh) { $('[data-hl-hero-nom]', hh).textContent = ta.nom; if (!ta.confirme) hh.insertAdjacentHTML('beforeend', ' <small>sous réserve</small>'); hh.hidden = false; }
    }

    // Trajet A → B : durées renseignées, sinon calcul en direct sur Google Maps
    var A = lieux.conference, B = lieux.soiree, tr = C.trajet || {};
    if (A && B) {
      var pt = function (l) { return encodeURIComponent(l.itineraire || (l.lat + ',' + l.lng)); };
      var gm = function (mode) { return 'https://www.google.com/maps/dir/?api=1&origin=' + pt(A) + '&destination=' + pt(B) + '&travelmode=' + mode; };
      $$('[data-trip]').forEach(function (el) { el.href = gm(el.getAttribute('data-trip')); el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim() + ' — itinéraire sur Google Maps (nouvel onglet)'); });
      $$('[data-trip-val]').forEach(function (el) { var v = tr[el.getAttribute('data-trip-val')]; if (v) el.textContent = v; else el.innerHTML = 'Calculer <span aria-hidden="true">↗</span>'; });
      // Distance à vol d'oiseau, calculée à partir des coordonnées
      var R = 6371, toR = Math.PI / 180, dLat = (B.lat - A.lat) * toR, dLng = (B.lng - A.lng) * toR;
      var k = 2 * R * Math.asin(Math.sqrt(Math.pow(Math.sin(dLat / 2), 2) + Math.cos(A.lat * toR) * Math.cos(B.lat * toR) * Math.pow(Math.sin(dLng / 2), 2)));
      var dist = $('[data-trip-dist]');
      if (dist) dist.textContent = tr.distance ? tr.distance : '≈ ' + k.toFixed(1).replace('.', ',') + ' km à vol d\'oiseau';
    }

    // Parkings
    var pk = C.parkings || [];
    fill('parkings', pk.length
      ? '<ul class="pk">' + pk.map(function (x, i) {
          var near = lieux[x.pres];
          return '<li><span class="p-pin">P' + (pk.length > 1 ? (i + 1) : '') + '</span><div><strong>' + (x.lien ? '<a href="' + esc(x.lien) + '" target="_blank" rel="noopener">' + esc(x.nom) + '</a>' : esc(x.nom)) + '</strong>' +
            '<small>' + [x.adresse, near ? 'près de ' + near.nom + (x.aPied ? ' · ' + x.aPied + ' à pied' : '') : (x.aPied ? x.aPied + ' à pied' : '')].filter(Boolean).map(esc).join(' · ') + '</small></div></li>';
        }).join('') + '</ul>'
      : '<p class="pk__soon">Sélection de parkings conseillés à venir. En attendant&nbsp;:</p><div class="pk__links">' +
        ['conference', 'soiree'].filter(function (k) { return lieux[k]; }).map(function (k) {
          var l = lieux[k];
          return '<a class="pk__link" href="https://www.google.com/maps/search/parking/@' + l.lat + ',' + l.lng + ',16z" target="_blank" rel="noopener"><span class="p-pin">P</span>Près de ' + esc(l.nom) + ' <span aria-hidden="true">↗</span></a>';
        }).join('') + '</div>');

    // Repères « P » sur le plan schématique (projection simple à partir du point A)
    var g = $('[data-map-parkings]');
    if (g && A && pk.length) {
      g.innerHTML = pk.filter(function (x) { return x.lat && x.lng; }).map(function (x, i) {
        var px = 270 + (x.lng - A.lng) * 81000 * .5, py = 780 - (x.lat - A.lat) * 111000 * .5;
        return '<g transform="translate(' + px.toFixed(0) + ' ' + py.toFixed(0) + ')"><rect x="-18" y="-18" width="36" height="36" rx="7" fill="#2F6FB5"/><text y="8" text-anchor="middle" fill="#fff" font-family="Montserrat" font-weight="800" font-size="21">P</text></g>';
      }).join('');
      $$('[data-legend-p]').forEach(function (e) { e.hidden = false; });
    }

    fill('acces', C.acces ? '<p>' + esc(C.acces) + '</p>' : soon('Informations à venir', 'Accès et stationnement pour chacun des deux lieux.'));
    fill('transports', C.transports ? '<p>' + esc(C.transports) + '</p>' : soon('Informations à venir', 'Gare Saint-Charles, aéroport, transports en commun : les détails arrivent.'));
    var h = C.hebergements || [];
    fill('hebergements', h.length
      ? '<ul class="hotels">' + h.map(function (x) { return '<li><strong>' + (x.lien ? '<a href="' + esc(x.lien) + '" target="_blank" rel="noopener">' + esc(x.nom) + '</a>' : esc(x.nom)) + '</strong> ' + esc(x.detail || '') + '</li>'; }).join('') + '</ul>'
      : soon('Sélection à venir', 'Une liste d\'hébergements recommandés sera proposée.'));

    // Contact & réseaux
    var ct = C.contact || {};
    fill('contact', (ct.email || ct.telephone)
      ? (ct.email ? '<p><a href="mailto:' + esc(ct.email) + '">' + esc(ct.email) + '</a></p>' : '') + (ct.telephone ? '<p><a href="tel:' + esc(ct.telephone.replace(/\s/g, '')) + '">' + esc(ct.telephone) + '</a></p>' : '')
      : '<p class="muted">Coordonnées à venir</p>');
    fill('reseaux', (C.reseaux || []).map(function (r) {
      return '<li>' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.nom) + ' ↗</a>' : '<span class="muted">' + esc(r.nom) + '</span>') + '</li>';
    }).join(''));
  }

  /* ---------- GALERIE + LIGHTBOX ---------- */
  function gallery() {
    var items = C.galerie || [], grid = $('[data-gallery]');
    if (!grid) return;
    var VISIBLES = 7;
    grid.innerHTML = items.slice(0, VISIBLES).map(function (g, i) {
      return '<button class="g reveal" type="button" data-i="' + i + '" data-cap="' + esc(g.legende) + '" aria-label="Agrandir : ' + esc(g.legende) + '">' +
        '<img src="' + esc(g.mini || g.src) + '" srcset="' + esc(g.mini || g.src) + ' 640w, ' + esc(g.src) + ' 1600w" sizes="(max-width: 900px) 50vw, 60vw" alt="' + esc(g.legende) + ' — convention GNI, édition précédente" loading="lazy" decoding="async"></button>';
    }).join('');

    var lb = $('[data-lightbox]'), img = $('[data-lb-img]'), cap = $('[data-lb-cap]'), cur = 0, last;
    function show(i) { cur = (i + items.length) % items.length; img.src = items[cur].src; img.alt = items[cur].legende; cap.textContent = items[cur].legende + '  ·  ' + (cur + 1) + ' / ' + items.length; }
    function open(i) { last = doc.activeElement; show(i); lb.hidden = false; body.style.overflow = 'hidden'; $('[data-lb-close]').focus(); }
    function close() { lb.hidden = true; body.style.overflow = ''; if (last) last.focus(); }
    grid.addEventListener('click', function (e) { var b = e.target.closest('.g'); if (b) open(+b.getAttribute('data-i')); });
    var all = $('[data-gallery-all]');
    if (all) { if (items.length > VISIBLES) { all.textContent = 'Voir les ' + items.length + ' photos'; all.addEventListener('click', function () { open(0); }); } else all.parentNode.hidden = true; }
    $('[data-lb-close]').addEventListener('click', close);
    $('[data-lb-prev]').addEventListener('click', function () { show(cur - 1); });
    $('[data-lb-next]').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__fig')) close(); });
    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    var sx = 0;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  }

  /* ---------- « 20 » rempli de photos ---------- */
  function photo20() {
    var el = $('.twenty__big-txt'); if (!el) return;
    var pics = [5, 13, 3, 15, 14, 20, 23, 12].map(function (n) { return 'assets/img/editions/edition-' + (n < 10 ? '0' : '') + n + '-s.webp'; });
    pics.forEach(function (p) { var i = new Image(); i.src = p; });
    var k = 0;
    el.style.backgroundImage = 'url(' + pics[0] + ')';
    if (reduced) return;
    var timer, io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { timer = setInterval(function () { k = (k + 1) % pics.length; el.style.backgroundImage = 'url(' + pics[k] + ')'; }, 900); }
      else clearInterval(timer);
    });
    io.observe(el);
  }

  /* ---------- APPARITIONS AU DÉFILEMENT ---------- */
  function reveals() {
    // Découpe du manifeste en mots
    $$('.reveal-words').forEach(function (p) {
      var walk = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = doc.createDocumentFragment();
            n.textContent.split(/([ \t\n\r]+)/).forEach(function (w) {
              if (!w) return;
              if (/^[ \t\n\r]+$/.test(w)) frag.appendChild(doc.createTextNode(w));
              else { var s = doc.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); }
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(p);
    });
    if (reduced || !('IntersectionObserver' in window)) { $$('.reveal').forEach(function (e) { e.classList.add('in'); }); $$('.w').forEach(function (w) { w.classList.add('on'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.reveal').forEach(function (e, i) {
      // Léger décalage pour les éléments voisins
      var sib = e.parentNode ? Array.prototype.indexOf.call(e.parentNode.children, e) : 0;
      e.style.transitionDelay = Math.min(sib, 4) * 80 + 'ms';
      io.observe(e);
    });
  }

  /* ---------- DÉFILEMENT : parallaxe, frise, soleil, nav ---------- */
  function scrollFx() {
    var nav = $('[data-nav]'), hero = $('.hero'), layers = $$('[data-depth]');
    var act2 = $('[data-sunrise]'), tl = $('[data-timeline]'), track = $('[data-timeline-track]'), prog = $('[data-timeline-progress]');
    var words = $$('.reveal-words .w'), manifeste = $('.manifeste');
    var mcta = $('[data-mobile-cta]'), tickets = $('#inscriptions'), footer = $('.footer');
    var lastY = 0, ticking = false, mobile = window.matchMedia('(max-width: 900px)');

    function update() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;

      // Navigation : fond plein après le hero, masquée en descendant
      nav.classList.toggle('is-solid', y > vh * .6);
      nav.classList.toggle('is-hidden', y > vh && y > lastY && !doc.querySelector('.menu.is-open'));
      lastY = y;

      // Le 20 descend lentement dans la mer (parallaxe)
      if (!reduced && y < vh * 1.2) layers.forEach(function (l) { l.style.setProperty('--py', (y * parseFloat(l.getAttribute('data-depth'))) + 'px'); });

      // Manifeste : les mots s'allument au fil de la lecture
      if (words.length && !reduced) {
        var r = manifeste.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .9)));
        var n = Math.floor(p * words.length);
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
      }

      // Acte 02 : le soleil « se lève » et dévoile la soirée
      if (act2 && !reduced) {
        var a = act2.getBoundingClientRect();
        var pr = Math.min(1, Math.max(0, (vh - a.top) / (vh * .9)));
        act2.style.setProperty('--r', (pr * 150) + '%');
      }

      // Frise horizontale épinglée (desktop)
      if (tl && !mobile.matches) {
        var t = tl.getBoundingClientRect(), total = tl.offsetHeight - vh;
        var tp = Math.min(1, Math.max(0, -t.top / total));
        var max = track.scrollWidth - window.innerWidth;
        track.style.transform = 'translate3d(' + (-tp * max) + 'px,0,0)';
        prog.style.width = (tp * 100) + '%';
      }

      // Barre de réservation mobile
      if (mcta) {
        var tk = tickets.getBoundingClientRect(), ft = footer.getBoundingClientRect();
        var inTickets = tk.top < vh && tk.bottom > 0;
        mcta.classList.toggle('is-visible', y > vh * .8 && !inTickets && ft.top > vh);
      }

      // Lien actif dans la nav
      $$('.nav__links a').forEach(function (l) {
        var s = $(l.getAttribute('href')); if (!s) return;
        var b = s.getBoundingClientRect();
        l.classList.toggle('is-active', b.top < vh * .4 && b.bottom > vh * .4);
      });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }


  /* ---------- BOULES À FACETTES (canvas) ----------
     data-ball="day"    : reflète un ciel bleu délavé et le sable
     data-ball="sunset" : reflète un ciel de coucher de soleil */
  var PALETTES = {
    gold:   { skyLow: [244, 242, 234], skyHigh: [138, 168, 192], hz1: [255, 246, 220], hz2: [255, 255, 250], gLow: [246, 204, 128], gHigh: [176, 120, 50], gap: 'rgba(50,36,20,.55)', base: '#2e2114', dark: 1.1 },
    day:    { skyLow: [246, 236, 214], skyHigh: [120, 160, 190], hz1: [255, 250, 236], hz2: [255, 255, 250], gLow: [232, 206, 162], gHigh: [176, 142, 100], gap: 'rgba(60,64,70,.45)', base: '#5d646b' },
    sunset: { skyLow: [252, 236, 212], skyHigh: [214, 196, 186], hz1: [255, 222, 170], hz2: [255, 246, 226], gLow: [236, 170, 110], gHigh: [150, 104, 84],  gap: 'rgba(80,60,50,.45)', base: '#6b625c' }
  };
  function discoBall() { $$('[data-ball]').forEach(function (el) { makeBall(el.querySelector('canvas'), PALETTES[el.getAttribute('data-ball')] || PALETTES.day); }); }
  function makeBall(cv, P) {
    if (!cv) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), S, R;
    function size() { var w = cv.getBoundingClientRect().width || 300; S = Math.round(w * dpr); cv.width = cv.height = S; R = S / 2 * .985; }
    size(); window.addEventListener('resize', size);
    var ROWS = 26, COLS = 52, seed = [];
    for (var i = 0; i < ROWS * COLS; i++) { var x = Math.sin(i * 12.9898) * 43758.5453; seed.push(x - Math.floor(x)); }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function env(ry, j) {
      if (ry > .06) return mix(P.skyLow, P.skyHigh, Math.pow(Math.min(1, (ry - .06) / .7), .7));
      if (ry > -.06) return mix(P.hz1, P.hz2, (ry + .06) / .12);
      var gc = mix(mix(P.gLow, P.gHigh, Math.min(1, (-ry - .06) / .6)), P.gHigh, j * (P.dark || .4));
      if (P.dark > 1) { if (j < .22) gc = mix(gc, [40, 28, 16], .75); else if (j > .88) gc = mix(gc, [255, 236, 190], .7); }
      return gc;
    }
    var L = [.45, .55, .7], ll = Math.hypot(L[0], L[1], L[2]); L = [L[0] / ll, L[1] / ll, L[2] / ll];
    var rot = Math.random() * 6, last = 0, running = true;
    function draw(ts) {
      var dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
      rot += dt * .22;
      ctx.clearRect(0, 0, S, S);
      var cx = S / 2, cy = S / 2, gap = Math.max(.6, S / 520);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = P.base; ctx.fillRect(0, 0, S, S);
      for (var r = 0; r < ROWS; r++) {
        var la0 = -Math.PI / 2 + Math.PI * r / ROWS, la1 = -Math.PI / 2 + Math.PI * (r + 1) / ROWS, lam = (la0 + la1) / 2;
        var n = Math.max(6, Math.round(Math.cos(lam) * COLS));
        for (var c = 0; c < n; c++) {
          var p0 = rot + Math.PI * 2 * c / n, p1 = rot + Math.PI * 2 * (c + 1) / n, pm = (p0 + p1) / 2;
          var nz = Math.cos(pm) * Math.cos(lam); if (nz <= .02) continue;
          var nx = Math.sin(pm) * Math.cos(lam), ny = Math.sin(lam);
          var j = seed[(r * COLS + c) % seed.length];
          nx += (j - .5) * .06; ny += (seed[(r * 7 + c * 3) % seed.length] - .5) * .06;
          var ry = 2 * nz * ny, rx = 2 * nz * nx, rz = 2 * nz * nz - 1;
          var col = env(ry, j);
          var spec = Math.pow(Math.max(0, rx * L[0] + ry * L[1] + rz * L[2]), 60) * 1.5;
          var k = (.84 + j * .28) * (.6 + .4 * nz);
          ctx.fillStyle = 'rgb(' + (Math.min(255, col[0] * k + 255 * spec) | 0) + ',' + (Math.min(255, col[1] * k + 250 * spec) | 0) + ',' + (Math.min(255, col[2] * k + 240 * spec) | 0) + ')';
          var pts = [[la0, p0], [la0, p1], [la1, p1], [la1, p0]];
          ctx.beginPath();
          for (var q = 0; q < 4; q++) {
            var X = cx + R * Math.sin(pts[q][1]) * Math.cos(pts[q][0]), Y = cy - R * Math.sin(pts[q][0]);
            if (q) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
          }
          ctx.closePath(); ctx.fill();
          ctx.lineWidth = gap; ctx.strokeStyle = P.gap; ctx.stroke();
        }
      }
      var g = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(.72, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,16,12,.45)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      ctx.restore();
      // Éclats de soleil
      var tt = ts / 1000;
      for (var s2 = 0; s2 < 4; s2++) {
        var a = Math.max(0, Math.sin(tt * 1.3 + s2 * 1.9)); if (a < .2) continue;
        var sx = cx + R * (.15 + .5 * Math.sin(s2 * 2.3 + 1)) * (s2 % 2 ? -1 : 1) * .9, sy = cy - R * (.2 + .35 * Math.cos(s2 * 1.7)), len = R * .22 * a;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, len * .5);
        sg.addColorStop(0, 'rgba(255,252,240,' + a + ')'); sg.addColorStop(1, 'rgba(255,240,210,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, len * .5, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,252,240,' + a * .9 + ')'; ctx.lineWidth = S / 400;
        ctx.beginPath(); ctx.moveTo(sx - len, sy); ctx.lineTo(sx + len, sy); ctx.moveTo(sx, sy - len); ctx.lineTo(sx, sy + len); ctx.stroke();
        ctx.restore();
      }
      if (running && !reduced) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
      var v = e[0].isIntersecting; if (v && !running) { running = true; last = 0; requestAnimationFrame(draw); } running = v;
    }).observe(cv);
  }

  /* ---------- Reflets lumineux qui balaient les sections ---------- */
  function spots() {
    $$('[data-spots]').forEach(function (box) {
      var n = window.innerWidth < 700 ? 14 : 28, h = '';
      for (var i = 0; i < n; i++) {
        var sz = 3 + Math.random() * 9;
        h += '<span class="spot" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 88).toFixed(1) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;--t:' + (10 + Math.random() * 10).toFixed(1) + 's;--dl:-' + (Math.random() * 20).toFixed(1) + 's;--o:' + (.35 + Math.random() * .6).toFixed(2) + '"></span>';
      }
      box.innerHTML = reduced ? '' : h;
    });
  }

  /* ---------- Acte 01 : lumière de torche ---------- */
  function torch() {
    var s = $('[data-torch]'); if (!s || reduced) return;
    var raf;
    s.addEventListener('pointermove', function (e) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = s.getBoundingClientRect();
        s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        s.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Menu mobile ---------- */
  function menu() {
    var btn = $('[data-burger]'), m = $('[data-menu]');
    function set(open) {
      btn.setAttribute('aria-expanded', open);
      if (open) { m.hidden = false; requestAnimationFrame(function () { m.classList.add('is-open'); }); body.style.overflow = 'hidden'; }
      else { m.classList.remove('is-open'); body.style.overflow = ''; setTimeout(function () { if (!m.classList.contains('is-open')) m.hidden = true; }, 700); }
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('is-open')) set(false); });
  }

  /* ---------- Carte interactive (chargée sur demande) ---------- */
  function map() {
    var btn = $('[data-map-load]'); if (!btn) return;
    function load(src, cb) { var t = src.slice(-3) === 'css' ? doc.createElement('link') : doc.createElement('script'); if (t.tagName === 'LINK') { t.rel = 'stylesheet'; t.href = src; t.onload = cb; } else { t.src = src; t.onload = cb; } t.onerror = cb; doc.head.appendChild(t); }
    btn.addEventListener('click', function () {
      btn.disabled = true; btn.textContent = 'Chargement…';
      load('assets/vendor/leaflet/leaflet.css', function () { load('assets/vendor/leaflet/leaflet.js', draw); });
    });
    function draw() {
      var L0 = C.lieux || {}, a = L0.conference, b = L0.soiree, live = $('[data-map-live]');
      live.hidden = false; $('.map__consent').hidden = true;
      if (!window.L) { // repli : carte OpenStreetMap intégrée
        var pad = .006;
        live.innerHTML = '<iframe title="Carte des lieux de la convention" loading="lazy" referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=' +
          [Math.min(a.lng, b.lng) - pad * 2, Math.min(a.lat, b.lat) - pad, Math.max(a.lng, b.lng) + pad * 2, Math.max(a.lat, b.lat) + pad].join('%2C') + '&layer=mapnik"></iframe>';
        return;
      }
      live.innerHTML = '<div id="carte"></div>';
      var m = L.map('carte', { scrollWheelZoom: false, attributionControl: true });
      m.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; contributeurs <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
      function pin(cls, txt) { return L.divIcon({ className: '', html: '<span class="lf-pin ' + cls + '">' + txt + '</span>', iconSize: [34, 34], iconAnchor: [17, 17] }); }
      var pts = [];
      [['conference', 'a', 'A'], ['soiree', 'b', 'B']].forEach(function (v) {
        var l = L0[v[0]]; if (!l) return;
        L.marker([l.lat, l.lng], { icon: pin(v[1], v[2]), title: l.nom }).addTo(m).bindPopup('<strong>' + esc(l.nom) + '</strong><br>' + esc(l.adresse || ''));
        pts.push([l.lat, l.lng]);
      });
      if (pts.length === 2) L.polyline(pts, { color: '#C99A45', weight: 3, dashArray: '2 9', lineCap: 'round' }).addTo(m);
      (C.parkings || []).forEach(function (x) {
        if (!x.lat || !x.lng) return;
        L.marker([x.lat, x.lng], { icon: pin('p', 'P'), title: x.nom }).addTo(m).bindPopup('<strong>' + esc(x.nom) + '</strong>' + (x.adresse ? '<br>' + esc(x.adresse) : '') + (x.aPied ? '<br>' + esc(x.aPied) + ' à pied' : ''));
        pts.push([x.lat, x.lng]);
      });
      m.fitBounds(pts, { padding: [50, 50] });
    }
  }

  doc.documentElement.classList.remove('no-js');
  bindLinks();
  renderContent();

  /* Fil horaire : le point avance au défilement */
  function filProgress() {
    var wrap = $('.fil-wrap'); if (!wrap) return;
    var steps = $$('.fil__step', wrap), ticking = false;
    function upd() {
      ticking = false;
      var vh = window.innerHeight, r = wrap.getBoundingClientRect();
      var pts = steps.map(function (li) { var b = li.getBoundingClientRect(); return { x: b.left - r.left + 7.5, y: b.top - r.top + 7.5 }; });
      var vert = Math.abs(pts[1].x - pts[0].x) < 2;
      var a = vert ? pts[0].y : pts[0].x, z = vert ? pts[pts.length - 1].y : pts[pts.length - 1].x, p;
      if (reduced) p = 1;
      else if (vert) p = (vh * 0.6 - r.top - a) / (z - a);
      else p = (vh * 0.88 - r.top) / (vh * 0.5);
      p = Math.max(0, Math.min(1, p));
      var pos = a + (z - a) * p, x = vert ? pts[0].x : pos, y = vert ? pos : pts[0].y;
      wrap.style.setProperty('--fx', x + 'px'); wrap.style.setProperty('--fy', y + 'px');
      steps.forEach(function (li, i) { li.classList.toggle('is-on', (vert ? pts[i].y : pts[i].x) <= pos + 1); });
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
    window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); upd();
  }

  gallery();
  reveals();
  filProgress();
  photo20();
  countdown();

  discoBall();
  spots();
  torch();
  menu();
  map();
  scrollFx();
  if (doc.readyState === 'complete') startIntro(); else window.addEventListener('load', startIntro);
  // Filet de sécurité : l'intro ne bloque jamais plus de 4 s
  setTimeout(function () { if (!body.classList.contains('is-ready')) ready(); }, 4000);
})();

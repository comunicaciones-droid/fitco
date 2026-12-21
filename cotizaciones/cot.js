/* Cotizador Fitco (uso interno de ejecutivos).
 * - Para cambiar un precio de plan: edita PRECIOS (mismos valores que /precios, precio mensual).
 * - Para cambiar la lista de add-ons: edita ADDONS.
 * - PAY_URL es la pagina donde el cliente ve y paga la cotizacion. El link lleva la
 *   cotizacion completa codificada en el parametro ?c= (no se guarda en el servidor). */
(function () {
  'use strict';

  var root = document.querySelector('.fcot');
  if (!root) return;

  var PAY_URL = 'https://www.fitcolatam.com/pagar/';

  /* Precio mensual por moneda (igual que fitcolatam.com/precios). */
  var PRECIOS = {
    Lite: {
      USD: { trimestral: 59, anual: 49 }, MXN: { trimestral: 999, anual: 849 }, PEN: { trimestral: 209, anual: 169 },
      CLP: { trimestral: 54999, anual: 45999 }, ARS: { trimestral: 87999, anual: 72999 }, COP: { trimestral: 190999, anual: 158999 }
    },
    Core: {
      USD: { trimestral: 99, anual: 89 }, MXN: { trimestral: 1999, anual: 1699 }, PEN: { trimestral: 339, anual: 309 },
      CLP: { trimestral: 91999, anual: 82999 }, ARS: { trimestral: 146999, anual: 131999 }, COP: { trimestral: 320999, anual: 287999 }
    },
    Growth: {
      USD: { trimestral: 169, anual: 149 }, MXN: { trimestral: 3299, anual: 2799 }, PEN: { trimestral: 579, anual: 509 },
      CLP: { trimestral: 156999, anual: 138999 }, ARS: { trimestral: 249999, anual: 219999 }, COP: { trimestral: 546999, anual: 481999 }
    }
  };
  var SIMBOLO = { USD: '$', ARS: '$', MXN: '$', CLP: '$', COP: '$', PEN: 'S/' };
  var SIN_DECIMALES = { CLP: 1, COP: 1, ARS: 1 };
  var MESES = { trimestral: 3, anual: 12 };

  /* Add-ons de /precios. tipo: 'u' = pago unico, 'm' = mensual (se cobra por cada mes del ciclo). */
  var ADDONS = [
    { n: 'App personalizada', d: 'Reservas y pagos desde su propia app', t: 'm' },
    { n: 'Web personalizada', d: 'Su logo, colores y dominio propio', t: 'u' },
    { n: 'Migración avanzada', d: 'Cambio de sistema sin errores', t: 'u' },
    { n: 'Clases online', d: 'Para alumnos a distancia', t: 'm' },
    { n: 'Clases pre grabadas', d: 'Contenido on demand', t: 'm' },
    { n: 'Factura electrónica', d: 'Emitir facturas desde el sistema', t: 'm' },
    { n: 'Acceso con torniquete', d: 'Control de acceso al centro', t: 'u' },
    { n: 'Acceso biométrico', d: 'Control de acceso con huella', t: 'u' },
    { n: 'Dominio personalizado', d: 'Dominio propio para su web', t: 'u' }
  ];

  var K_EJ = 'fcot_ejecutivo', K_DRAFT = 'fcot_borrador', K_RECENT = 'fcot_recientes';

  function $(s, c) { return (c || root).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  var form = $('#fc-form');
  var F = function (name) { return form.elements[name]; };

  function money(n, cur) {
    var dec = SIN_DECIMALES[cur] ? 0 : 2;
    var hasCents = Math.round(n * 100) % 100 !== 0;
    return SIMBOLO[cur] + ' ' + n.toLocaleString('es-PE', { minimumFractionDigits: hasCents && dec ? 2 : 0, maximumFractionDigits: dec }) + ' ' + cur;
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function todayISO(addDays) {
    var d = new Date();
    d.setDate(d.getDate() + (addDays || 0));
    var m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function newId() {
    var d = new Date();
    var ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    var r = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
    return 'COT-' + ymd + '-' + r;
  }
  function b64url(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  var toastT;
  function toast(msg) {
    var t = $('[data-toast]');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------- add-ons ---------- */
  var adBox = $('[data-addons]');
  function addonRow(a, custom) {
    var row = document.createElement('div');
    row.className = 'fc-ad' + (a.on ? ' on' : '');
    row.setAttribute('data-ad', '');
    if (custom) row.setAttribute('data-custom', '');
    row.innerHTML =
      '<label class="fc-ad-n"><input type="checkbox" data-ad-on' + (a.on ? ' checked' : '') + '>' +
        (custom
          ? '<input class="fc-ad-name" data-ad-name placeholder="Concepto (ej. Implementación)" value="' + esc(a.n) + '">'
          : '<span><strong data-ad-label>' + esc(a.n) + '</strong><small>' + esc(a.d) + '</small></span>') +
      '</label>' +
      '<div class="fc-money"><i data-sym>' + SIMBOLO[F('moneda').value] + '</i><input type="number" min="0" step="0.01" inputmode="decimal" placeholder="0" data-ad-price aria-label="Precio" value="' + (a.p ? esc(a.p) : '') + '"></div>' +
      '<select data-ad-type aria-label="Tipo de cobro"><option value="u"' + (a.t === 'u' ? ' selected' : '') + '>Pago único</option><option value="m"' + (a.t === 'm' ? ' selected' : '') + '>Mensual</option></select>' +
      (custom ? '<button type="button" class="fc-ad-x" data-ad-del aria-label="Quitar">×</button>' : '<span></span>');
    adBox.appendChild(row);
    return row;
  }
  function buildAddons(saved) {
    adBox.innerHTML = '';
    var byName = {};
    (saved || []).forEach(function (s) { if (!s.c) byName[s.n] = s; });
    ADDONS.forEach(function (a) {
      var s = byName[a.n];
      addonRow({ n: a.n, d: a.d, t: s ? s.t : a.t, p: s ? s.p : '', on: s ? s.on : false });
    });
    (saved || []).filter(function (s) { return s.c; }).forEach(function (s) { addonRow(s, true); });
  }
  function readAddons() {
    return $$('[data-ad]', adBox).map(function (r) {
      var custom = r.hasAttribute('data-custom');
      return {
        c: custom ? 1 : 0,
        n: custom ? $('[data-ad-name]', r).value.trim() : $('[data-ad-label]', r).textContent,
        p: $('[data-ad-price]', r).value,
        t: $('[data-ad-type]', r).value,
        on: $('[data-ad-on]', r).checked
      };
    });
  }

  /* ---------- precios de lista ---------- */
  function listPrice(plan, ciclo, cur) {
    return PRECIOS[plan] && PRECIOS[plan][cur] ? PRECIOS[plan][cur][ciclo] : null;
  }
  function refreshRefs() {
    var cur = F('moneda').value, ciclo = form.querySelector('[name=ciclo]:checked').value;
    $$('[data-ref]').forEach(function (el) {
      var p = listPrice(el.getAttribute('data-ref'), ciclo, cur);
      el.textContent = p != null ? money(p, cur) + ' /mes' : 'Precio a medida';
    });
    $$('[data-sym]').forEach(function (el) { el.textContent = SIMBOLO[cur]; });
  }
  function applyListPrice() {
    var plan = form.querySelector('[name=plan]:checked').value;
    var p = listPrice(plan, form.querySelector('[name=ciclo]:checked').value, F('moneda').value);
    F('precio').value = p != null ? p : '';
  }
  function priceHint() {
    var plan = form.querySelector('[name=plan]:checked').value, cur = F('moneda').value;
    var p = listPrice(plan, form.querySelector('[name=ciclo]:checked').value, cur);
    var h = $('[data-precio-hint]');
    if (p == null) { h.textContent = 'Enterprise: ingresa el precio mensual acordado.'; return; }
    var v = num(F('precio').value);
    h.textContent = v && v !== p ? 'Precio especial · lista: ' + money(p, cur) : 'Precio de lista';
  }

  /* ---------- calculo ---------- */
  function compute() {
    var cur = F('moneda').value;
    var ciclo = form.querySelector('[name=ciclo]:checked').value;
    var meses = MESES[ciclo];
    var plan = form.querySelector('[name=plan]:checked').value;
    var precio = num(F('precio').value);
    var lines = [{ n: 'Plan ' + plan + ' · ' + (ciclo === 'anual' ? 'Anual' : 'Trimestral'), d: money(precio, cur) + ' x ' + meses + ' meses', v: round2(precio * meses) }];
    var mensualAddons = 0;
    var ads = readAddons().filter(function (a) { return a.on && a.n && num(a.p) > 0; }).map(function (a) {
      var p = num(a.p);
      var v = a.t === 'm' ? round2(p * meses) : p;
      if (a.t === 'm') mensualAddons += p;
      lines.push({ n: a.n, d: a.t === 'm' ? money(p, cur) + ' x ' + meses + ' meses' : 'Pago único', v: v });
      return { n: a.n, p: p, t: a.t };
    });
    var sub = round2(lines.reduce(function (s, l) { return s + l.v; }, 0));
    var planTotal = lines[0].v;
    var dTipo = F('desc_tipo').value, dVal = num(F('desc_valor').value);
    var desc = dTipo === 'pct' ? round2(planTotal * Math.min(dVal, 100) / 100) : Math.min(round2(dVal), planTotal);
    var tasa = Math.min(num(F('impuesto').value), 100);
    var base = round2(sub - desc);
    var imp = round2(base * tasa / 100);
    var total = round2(base + imp);
    var renovPlan = round2(precio * meses * (dTipo === 'pct' ? (1 - Math.min(dVal, 100) / 100) : 1));
    var renov = round2((renovPlan + mensualAddons * meses) * (1 + tasa / 100));
    return { cur: cur, ciclo: ciclo, meses: meses, plan: plan, precio: precio, lines: lines, ads: ads, sub: sub, desc: desc, dTipo: dTipo, dVal: dVal, tasa: tasa, imp: imp, total: total, renov: renov };
  }

  function render() {
    var c = compute();
    var S = function (k) { return $('[data-s="' + k + '"]'); };
    S('id').textContent = state.id;
    S('vence').textContent = fmtDate(F('vence').value);
    S('negocio').textContent = F('cl_negocio').value.trim() || 'Nombre del negocio';
    var cont = [F('cl_contacto').value.trim(), F('cl_email').value.trim()].filter(Boolean).join(' · ');
    S('contacto').textContent = cont || 'Contacto · email';
    S('lines').innerHTML = c.lines.map(function (l) {
      return '<li><span>' + esc(l.n) + '<small>' + esc(l.d) + '</small></span><b>' + money(l.v, c.cur) + '</b></li>';
    }).join('');
    S('sub').textContent = money(c.sub, c.cur);
    $('[data-row="desc"]').hidden = !c.desc;
    S('desc').textContent = '- ' + money(c.desc, c.cur) + (c.dTipo === 'pct' ? ' (' + c.dVal + '% plan)' : '');
    $('[data-row="imp"]').hidden = !c.imp;
    S('imp-l').textContent = 'Impuesto (' + c.tasa + '%)';
    S('imp').textContent = money(c.imp, c.cur);
    S('total').textContent = money(c.total, c.cur);
    S('renew').textContent = c.precio
      ? 'Renovación: ' + money(c.renov, c.cur) + ' cada ' + (c.meses === 12 ? '12 meses' : '3 meses') + ' (plan + add-ons mensuales' + (c.desc && c.dTipo === 'monto' ? ', sin el descuento por monto' : '') + ').'
      : '';
    var ejl = [F('ej_nombre').value.trim(), F('ej_email').value.trim(), F('ej_wsp').value.trim()].filter(Boolean).join(' · ');
    S('pinfo').innerHTML = (F('notas').value.trim() ? '<p>' + esc(F('notas').value.trim()) + '</p>' : '') +
      (ejl ? '<p><b>Tu ejecutivo Fitco:</b> ' + esc(ejl) + '</p>' : '');
    priceHint();
    return c;
  }

  /* ---------- estado / borrador ---------- */
  var state = { id: newId(), link: '' };

  function snapshot() {
    var d = { id: state.id, link: state.link, ad: readAddons() };
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.closest('[data-ad]')) return;
      if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; }
      else d[el.name] = el.value;
    });
    return d;
  }
  function restore(d) {
    Object.keys(d).forEach(function (k) {
      if (k === 'ad' || k === 'id' || k === 'link') return;
      var el = form.elements[k];
      if (!el) return;
      if (el instanceof RadioNodeList || (el.length && el[0] && el[0].type === 'radio')) {
        $$('[name="' + k + '"]', form).forEach(function (r) { r.checked = r.value === d[k]; });
      } else el.value = d[k];
    });
    if (d.id) state.id = d.id;
    buildAddons(d.ad);
  }
  function saveDraft() {
    store(K_DRAFT, snapshot());
    store(K_EJ, { n: F('ej_nombre').value, e: F('ej_email').value, w: F('ej_wsp').value });
  }
  function invalidateLink() {
    if (!state.link) return;
    state.link = '';
    $('[data-linkbox]').hidden = true;
    $('[data-generate]').textContent = 'Generar link de pago';
  }

  /* ---------- validacion ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function validate() {
    var errs = [];
    $$('.fc-invalid', form).forEach(function (el) { el.classList.remove('fc-invalid'); });
    function req(name, label, test) {
      var el = F(name), v = el.value.trim();
      if (!v || (test && !test(v))) { errs.push(label); (el.closest('.fc-money') || el).classList.add('fc-invalid'); }
    }
    req('ej_nombre', 'tu nombre');
    req('ej_email', 'tu email (válido)', function (v) { return EMAIL.test(v); });
    req('cl_negocio', 'nombre del negocio');
    req('cl_contacto', 'persona de contacto');
    req('cl_email', 'email del cliente (válido)', function (v) { return EMAIL.test(v); });
    req('precio', 'precio mensual del plan', function (v) { return num(v) > 0; });
    $$('[data-ad]', adBox).forEach(function (r) {
      if (!$('[data-ad-on]', r).checked) return;
      var p = $('[data-ad-price]', r), nm = $('[data-ad-name]', r);
      if (nm && !nm.value.trim()) { nm.classList.add('fc-invalid'); errs.push('nombre del concepto adicional'); }
      if (!(num(p.value) > 0)) { p.closest('.fc-money').classList.add('fc-invalid'); errs.push('precio de ' + (nm ? (nm.value.trim() || 'concepto adicional') : $('[data-ad-label]', r).textContent)); }
    });
    var box = $('[data-err]');
    box.hidden = !errs.length;
    box.textContent = errs.length ? 'Falta completar: ' + errs.join(', ') + '.' : '';
    if (errs.length) { var first = $('.fc-invalid', form); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return !errs.length;
  }

  /* ---------- link de pago ---------- */
  function payload(c) {
    return {
      v: 1,
      id: state.id,
      f: todayISO(0),
      ve: F('vence').value,
      ej: { n: F('ej_nombre').value.trim(), e: F('ej_email').value.trim(), w: F('ej_wsp').value.trim() },
      cl: {
        n: F('cl_negocio').value.trim(), c: F('cl_contacto').value.trim(), e: F('cl_email').value.trim(), t: F('cl_tel').value.trim(),
        p: F('cl_pais').value, d: F('cl_doc').value.trim(), ti: F('cl_tipo').value, s: parseInt(F('cl_sedes').value, 10) || 1
      },
      cur: c.cur,
      pl: { n: c.plan, c: c.ciclo, m: c.meses, pr: c.precio },
      ad: c.ads,
      ds: c.desc ? { t: c.dTipo, v: c.dVal, m: c.desc } : null,
      tx: c.tasa,
      no: F('notas').value.trim(),
      tot: { sub: c.sub, desc: c.desc, imp: c.imp, total: c.total, renov: c.renov }
    };
  }
  function message(c) {
    var name = F('cl_contacto').value.trim().split(' ')[0];
    return 'Hola ' + name + ', te comparto la cotización ' + state.id + ' de Fitco para ' + F('cl_negocio').value.trim() + ':\n\n' +
      '• Plan ' + c.plan + ' (' + (c.ciclo === 'anual' ? 'anual' : 'trimestral') + ')\n' +
      c.ads.map(function (a) { return '• ' + a.n + '\n'; }).join('') +
      '\nTotal: ' + money(c.total, c.cur) + '\n\n' +
      'Puedes revisarla y pagar aquí:\n' + state.link + '\n\n' +
      (F('vence').value ? 'Válida hasta el ' + fmtDate(F('vence').value) + '.\n' : '') +
      'Cualquier duda, escríbeme.\n' + F('ej_nombre').value.trim() + ' · Fitco';
  }
  function generate() {
    if (!validate()) return;
    var c = render();
    state.link = PAY_URL + '?c=' + b64url(JSON.stringify(payload(c)));
    var box = $('[data-linkbox]');
    box.hidden = false;
    $('[data-link]').value = state.link;
    var msg = message(c);
    var tel = F('cl_tel').value.replace(/\D/g, '');
    $('[data-wsp]').href = 'https://wa.me/' + tel + '?text=' + encodeURIComponent(msg);
    $('[data-mail]').href = 'mailto:' + encodeURIComponent(F('cl_email').value.trim()) +
      '?subject=' + encodeURIComponent('Tu cotización Fitco ' + state.id) + '&body=' + encodeURIComponent(msg);
    $('[data-open]').href = state.link;
    $('[data-generate]').textContent = 'Actualizar link';
    var rec = (load(K_RECENT) || []).filter(function (r) { return r.id !== state.id; });
    rec.unshift({ id: state.id, n: F('cl_negocio').value.trim(), t: money(c.total, c.cur), l: state.link, f: todayISO(0) });
    store(K_RECENT, rec.slice(0, 15));
    renderRecent();
    saveDraft();
    copy(state.link, 'Link generado y copiado');
    if (typeof window.gtag === 'function') window.gtag('event', 'cotizacion_generada', { plan: c.plan, moneda: c.cur, value: c.total });
  }
  function copy(text, msg) {
    function done() { toast(msg || 'Copiado'); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('No se pudo copiar, copia el link manualmente'); }
      ta.remove();
    }
  }

  function renderRecent() {
    var rec = load(K_RECENT) || [];
    var box = $('[data-recent-box]');
    box.hidden = !rec.length;
    $('[data-recent]').innerHTML = rec.map(function (r, i) {
      return '<li><div><strong>' + esc(r.n) + '</strong><small>' + esc(r.id) + ' · ' + esc(r.t) + ' · ' + fmtDate(r.f) + '</small></div><button type="button" data-recent-copy="' + i + '">Copiar link</button></li>';
    }).join('');
  }

  function reset() {
    if (!window.confirm('¿Empezar una nueva cotización? Se borrarán los datos del cliente actual.')) return;
    var ej = { n: F('ej_nombre').value, e: F('ej_email').value, w: F('ej_wsp').value };
    form.reset();
    F('ej_nombre').value = ej.n; F('ej_email').value = ej.e; F('ej_wsp').value = ej.w;
    state = { id: newId(), link: '' };
    F('vence').value = todayISO(7);
    F('moneda').value = 'PEN';
    buildAddons();
    refreshRefs();
    applyListPrice();
    invalidateLink();
    $('[data-linkbox]').hidden = true;
    $('[data-err]').hidden = true;
    $$('.fc-invalid', form).forEach(function (el) { el.classList.remove('fc-invalid'); });
    render();
    saveDraft();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- eventos ---------- */
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('[data-ad-on]')) t.closest('[data-ad]').classList.toggle('on', t.checked);
    if (t.matches('[data-ad-price]') && num(t.value) > 0) {
      var cb = $('[data-ad-on]', t.closest('[data-ad]'));
      if (!cb.checked) { cb.checked = true; t.closest('[data-ad]').classList.add('on'); }
    }
    if (t.classList.contains('fc-invalid')) t.classList.remove('fc-invalid');
    var m = t.closest('.fc-money'); if (m) m.classList.remove('fc-invalid');
    invalidateLink();
    render();
    saveDraft();
  });
  form.addEventListener('change', function (e) {
    var n = e.target.name;
    if (n === 'cl_pais') {
      var o = e.target.selectedOptions[0];
      F('moneda').value = o.getAttribute('data-cur');
      n = 'moneda';
    }
    if (n === 'plan' || n === 'ciclo' || n === 'moneda') { refreshRefs(); applyListPrice(); }
    invalidateLink();
    render();
    saveDraft();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button, a');
    if (!b) return;
    if (b.hasAttribute('data-add-extra')) { var r = addonRow({ n: '', p: '', t: 'u', on: true }, true); $('[data-ad-name]', r).focus(); invalidateLink(); render(); saveDraft(); }
    else if (b.hasAttribute('data-ad-del')) { b.closest('[data-ad]').remove(); invalidateLink(); render(); saveDraft(); }
    else if (b.hasAttribute('data-generate')) generate();
    else if (b.hasAttribute('data-copy')) copy(state.link, 'Link copiado');
    else if (b.hasAttribute('data-print')) window.print();
    else if (b.hasAttribute('data-reset')) reset();
    else if (b.hasAttribute('data-recent-copy')) {
      var rec = load(K_RECENT) || [], it = rec[Number(b.getAttribute('data-recent-copy'))];
      if (it) copy(it.l, 'Link de ' + it.n + ' copiado');
    }
  });

  /* ---------- inicio ---------- */
  var draft = load(K_DRAFT), ej = load(K_EJ);
  if (draft) {
    restore(draft);
  } else {
    buildAddons();
    F('vence').value = todayISO(7);
  }
  if (ej) {
    if (!F('ej_nombre').value) F('ej_nombre').value = ej.n || '';
    if (!F('ej_email').value) F('ej_email').value = ej.e || '';
    if (!F('ej_wsp').value) F('ej_wsp').value = ej.w || '';
  }
  refreshRefs();
  if (!draft || !F('precio').value) applyListPrice();
  render();
  renderRecent();
})();

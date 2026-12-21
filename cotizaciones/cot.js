/* Armar propuesta (uso interno de ejecutivos) · fitcolatam.com/cotizaciones
 * Replica la vista "Armar propuesta (ejecutivo)" del prototipo "Fitco · Landing de compra".
 * El link lleva la propuesta completa codificada en ?c= (no se guarda en el servidor).
 * La pagina de pago (PAY_URL) lee ese mismo formato: {plan, per, desc, dur, perm, add, sedes, pais, cur, lock, ej, wa, neg, con, vig, msg, v}.
 * Precios y complementos: catalogo de abajo (Mi plan Fitco, QA dic-2026). */
(function () {
  'use strict';
  if (!document.querySelector('.fcot')) return;

  var PAY_URL = 'https://www.fitcolatam.com/pagar/';

  /* ===================== CATÁLOGO ===================== */
  var PER = { m: { n: 'Mensual', meses: 1, u: 'mes' }, t: { n: 'Trimestral', meses: 3, u: 'trimestre' }, a: { n: 'Anual', meses: 12, u: 'año' } };
  var PLANS = [
    { id: 'lite', n: 'Fitco Lite' },
    { id: 'core', n: 'Fitco Core' },
    { id: 'growth', n: 'Fitco Growth' },
    { id: 'ent', n: 'Fitco Enterprise' }
  ];
  // Precio por mes, antes de impuestos. USD: "Reglas de cobro Fitco" (3-dic-2026). MXN, PEN y CLP: fitcolatam.com/precios.
  // Enterprise en MXN: hoja "Precio Planes"; en PEN y CLP no hay precio publicado. El mensual cuesta lo mismo que el trimestral (Lite no tiene mensual).
  var PRECIOS = {
    lite: { USD: { t: 59, a: 49 }, MXN: { t: 999, a: 849 }, PEN: { t: 209, a: 169 }, CLP: { t: 54999, a: 45999 } },
    core: { USD: { t: 99, a: 89 }, MXN: { t: 1999, a: 1699 }, PEN: { t: 339, a: 309 }, CLP: { t: 91999, a: 82999 } },
    growth: { USD: { t: 169, a: 149 }, MXN: { t: 3299, a: 2799 }, PEN: { t: 579, a: 509 }, CLP: { t: 156999, a: 138999 } },
    ent: { USD: { t: 349, a: 308 }, MXN: { t: 6999, a: 5999 } }
  };
  // Onboarding: el periodo empieza a contar al terminarlo.
  var ONB = { lite: 7, core: 7, growth: 15, ent: 15 };
  var NIVEL = { lite: 0, core: 1, growth: 2, ent: 3 };
  var CATS = [
    { id: 'res', n: 'Reservas y clases', ic: '📅' },
    { id: 'ven', n: 'Ventas, membresías y pagos', ic: '💳' },
    { id: 'mkt', n: 'Marketing y experiencia', ic: '📣' },
    { id: 'rep', n: 'Reportes y operaciones', ic: '📊' },
    { id: 'ope', n: 'Operaciones / Configuración', ic: '⚙️' }
  ];
  // min = desde qué plan se puede comprar; incl = planes que ya lo traen; mes = USD por mes; unico = USD pago único.
  var ADDONS = [
    { id: 'crm', cat: 'ven', n: 'CRM', d: 'Gestiona tus prospectos y ventas en un solo lugar.', min: 'lite', mes: 150, incl: ['ent'], nota: 'Las plantillas de WhatsApp y la IA se pagan aparte.' },
    { id: 'crmimpl', cat: 'ven', n: 'Implementación y entrenamiento del CRM', d: 'Configuramos tu CRM y entrenamos a tu equipo.', min: 'lite', unico: 150 },
    { id: 'zoom', cat: 'res', n: 'Clases en vivo (Zoom)', d: 'Dicta clases en vivo por Zoom para tus clientes.', min: 'core', mes: 25 },
    { id: 'vimeo', cat: 'res', n: 'Clases pregrabadas (Vimeo)', d: 'Ofrece clases pregrabadas para ver cuando quieran.', min: 'core', mes: 50 },
    { id: 'biometrico', cat: 'res', n: 'Control de acceso biométrico', d: 'Controla el acceso con lector de huella o reconocimiento facial.', min: 'growth', unico: 150 },
    { id: 'torniquete', cat: 'res', n: 'Control de acceso con torniquete', d: 'Controla el acceso con torniquetes conectados al sistema.', min: 'growth', unico: 150 },
    { id: 'salas', cat: 'res', n: 'Salas personalizadas', d: 'Configura salas y la ubicación de cada cliente en clase.', min: 'core', mes: 12, incl: ['growth', 'ent'] },
    { id: 'establecimiento', cat: 'res', n: 'Lista de espera, cancelaciones y tiempos de reserva', d: 'Administra lista de espera, cancelaciones y tiempos de reserva.', min: 'core', mes: 36, incl: ['lite', 'core', 'growth', 'ent'] },
    { id: 'liberadas', cat: 'res', n: 'Reservas liberadas', d: 'Libera las reservas no confirmadas para otros clientes.', min: 'core', mes: 20, incl: ['growth', 'ent'] },
    { id: 'wellhub', cat: 'res', n: 'Wellhub + Totalpass', d: 'Integración con Wellhub (Gympass) y Totalpass.', min: 'core', mes: 20, incl: ['lite', 'core', 'growth', 'ent'] },
    { id: 'classpass', cat: 'res', n: 'ClassPass', d: 'Integración con ClassPass.', min: 'core', mes: 20, incl: ['lite', 'core', 'growth', 'ent'], nota: 'Principalmente clientes de Chile.' },
    { id: 'checkin', cat: 'res', n: 'App Fitco check-in', d: 'Check-in manual o automático de clientes desde la app.', min: 'core', mes: 29, incl: ['core', 'growth', 'ent'] },
    { id: 'qr', cat: 'res', n: 'Código QR', d: 'Asistencia o reservas con código QR.', min: 'core', mes: 20, incl: ['ent'] },
    { id: 'agenda', cat: 'res', n: 'Agenda web y app', d: 'Gestiona servicios y disponibilidad desde la web y la app.', min: 'growth', mes: 39, incl: ['growth', 'ent'] },
    { id: 'limite', cat: 'res', n: 'Límite de reservas diarias', d: 'Define cuántas reservas puede hacer un cliente en un mismo día.', min: 'core', mes: 20 },
    { id: 'anticipadas', cat: 'res', n: 'Reservas anticipadas en planes de suscripción', d: 'Reserva con anticipación todas las clases del plan, respetando el límite mensual.', min: 'growth', mes: 25 },
    { id: 'fe', cat: 'ven', n: 'Facturación electrónica', d: 'Emite facturas electrónicas desde el sistema.', min: 'growth', unico: 150, mes: 19, nota: 'Implementación de USD 150 (pago único) + USD 19 al mes.' },
    { id: 'inventario', cat: 'ven', n: 'Inventario', d: 'Gestiona stock, precios y ventas de productos en tiempo real.', min: 'lite', mes: 20, incl: ['core', 'growth', 'ent'] },
    { id: 'ventaonline', cat: 'ven', n: 'Venta online con pago presencial', d: 'Tus clientes compran online y pagan en el centro.', min: 'core', mes: 12 },
    { id: 'meta', cat: 'ven', n: 'Meta de ventas de membresías y productos', d: 'Configura metas de venta de membresías y productos.', min: 'core', mes: 12, incl: ['growth', 'ent'] },
    { id: 'autonro', cat: 'ven', n: 'Autogenerar número de comprobante', d: 'Genera solos los números de comprobante de venta.', min: 'core', mes: 12, incl: ['growth', 'ent'] },
    { id: 'tiquetera', cat: 'ven', n: 'Impresión con tiquetera', d: 'Imprime comprobantes al vender productos.', min: 'core', mes: 12, incl: ['growth', 'ent'] },
    { id: 'cargo', cat: 'ven', n: 'Cargo a tarjetas desde el sistema', d: 'Cobra tarjetas sin terminal físico.', min: 'core', mes: 20, incl: ['growth', 'ent'], nota: 'Solo clientes en México (Stripe).' },
    { id: 'matricula', cat: 'ven', n: 'Matrícula obligatoria', d: 'Suma un cobro de matrícula aparte del plan mensual.', min: 'growth', mes: 20, incl: ['ent'] },
    { id: 'noshow', cat: 'ven', n: 'No-show fee', d: 'Cobra una penalidad por clases no asistidas en planes ilimitados.', min: 'growth', mes: 49, incl: ['growth', 'ent'] },
    { id: 'lateshow', cat: 'ven', n: 'Late-show fee', d: 'Penalidad menor si el cliente cancela fuera de plazo.', min: 'growth', mes: 49, incl: ['growth', 'ent'] },
    { id: 'noshowbloqueo', cat: 'ven', n: 'No-show fee + bloqueo por acumulación', d: 'Cobra la multa completa al socio que ni avisó ni fue.', min: 'core', mes: 29, incl: ['growth', 'ent'] },
    { id: 'noshowsesiones', cat: 'ven', n: 'No-show sessions + lista de espera + límite de reservas', d: 'Libera el cupo para la lista de espera y descuenta la sesión, sin cobrar.', min: 'lite', mes: 20, incl: ['lite', 'core', 'growth', 'ent'] },
    { id: 'lateshowbloqueo', cat: 'ven', n: 'Late-show fee + bloqueo por acumulación', d: 'Multa reducida para el socio que avisó fuera de plazo.', min: 'growth', mes: 20, incl: ['growth', 'ent'] },
    { id: 'dominio', cat: 'mkt', n: 'Dominio personalizado (implementación)', d: 'Configura un dominio propio para la página de tu centro.', min: 'lite', unico: 150, nota: 'Se cobra la implementación; el dominio y su alojamiento los paga el centro.' },
    { id: 'apppers', cat: 'mkt', n: 'Aplicación personalizada', d: 'App de tu centro con tu marca.', min: 'growth', mes: 120, incl: ['ent'] },
    { id: 'email', cat: 'mkt', n: 'Email marketing (Comunicaciones)', d: 'Envía campañas de email automatizadas a tus clientes.', min: 'lite', mes: 12, incl: ['growth', 'ent'] },
    { id: 'cupones', cat: 'mkt', n: 'Cupones de descuento y regalos', d: 'Crea promociones y cupones para vender más y fidelizar.', min: 'core', mes: 24, incl: ['growth', 'ent'] },
    { id: 'invitados', cat: 'mkt', n: 'Agregar invitados', d: 'Tus clientes suman invitados a sus clases.', min: 'growth', mes: 15, incl: ['growth', 'ent'] },
    { id: 'gastos', cat: 'rep', n: 'Registro de gastos', d: 'Registra y controla los gastos del centro.', min: 'core', mes: 12 },
    { id: 'repavz', cat: 'rep', n: 'Reportes avanzados', d: 'Reportes detallados del rendimiento de tu centro.', min: 'core', mes: 12, incl: ['growth', 'ent'] },
    { id: 'bdcomp', cat: 'rep', n: 'Base de datos compartida', d: 'Comparte clientes, personal y planes entre sedes. Incluye la landing multisede.', min: 'core', mes: 50, incl: ['ent'], nota: 'Se paga por sede adicional.' },
    { id: 'migbasica', cat: 'ope', n: 'Migración básica', d: 'Pasamos tu base de clientes (nombre, apellidos y correo) desde tu sistema anterior.', min: 'core', unico: 140 },
    { id: 'migavz', cat: 'ope', n: 'Migración de datos avanzada', d: 'Pasamos tus clientes con su plan activo y configuraciones desde tu sistema anterior.', min: 'growth', unico: 240 }
  ];
  // Precio local [MXN, CLP, PEN]. El CRM y su implementación no tienen precio local.
  var LOC = {
    zoom: [500, 22500, 94], vimeo: [900, 45000, 188], biometrico: [3000, 135000, 563], torniquete: [3000, 135000, 563], salas: [240, 10800, 45],
    establecimiento: [640, 32400, 135], liberadas: [400, 18000, 75], wellhub: [400, 18000, 75], classpass: [400, 18000, 75], checkin: [580, 26100, 109],
    qr: [400, 18000, 75], agenda: [690, 35100, 146], limite: [400, 18000, 75], anticipadas: [450, 22500, 94], fe: [327, 17100, 71], inventario: [400, 18000, 75],
    ventaonline: [240, 10800, 45], meta: [240, 10800, 45], autonro: [240, 10800, 45], tiquetera: [240, 10800, 45], cargo: [400, 18000, 75], matricula: [450, 22500, 94],
    noshow: [880, 44100, 184], lateshow: [880, 44100, 184], noshowbloqueo: [580, 26100, 109], noshowsesiones: [400, 18000, 75], lateshowbloqueo: [400, 18000, 75],
    dominio: [3000, 135000, 563], apppers: [2400, 108000, 450], email: [240, 10800, 45], cupones: [480, 21600, 90], invitados: [300, 13500, 56],
    gastos: [240, 10800, 45], repavz: [240, 10800, 45], bdcomp: [900, 45000, 188], migbasica: [2800, 126000, 525], migavz: [4800, 216000, 900]
  };
  var LOC_FE_IMPL = [3000, 135000, 563];
  var IDX = { MXN: 0, CLP: 1, PEN: 2 };
  var SEDE_DESC = 0.35; // cada sede adicional: 35 % de descuento sobre el precio del plan
  var PAISES = { PE: 'Perú', CO: 'Colombia', MX: 'México', CL: 'Chile', EC: 'Ecuador', OT: 'Otro país' };
  var MONEDAS = { USD: { n: 'Dólares', p: 'USD ', d: 2, l: 'en-US' }, MXN: { n: 'Pesos mexicanos', p: 'MXN $', d: 2, l: 'en-US' }, PEN: { n: 'Soles', p: 'S/ ', d: 2, l: 'en-US' }, CLP: { n: 'Pesos chilenos', p: 'CLP $', d: 0, l: 'es-CL' } };
  // Impuestos solo con factura local. En USD por Stripe USA no hay factura local.
  var IMP = { USD: { r: 0, n: 'sin factura local' }, PEN: { r: 0.18, n: 'IGV 18 %' }, MXN: { r: 0.16, n: 'IVA 16 %' }, CLP: { r: 0.19, n: 'IVA 19 %' } };
  var MONEDA_PAIS = { PE: 'PEN', MX: 'MXN', CL: 'USD', CO: 'USD', EC: 'USD', OT: 'USD' };

  /* ===================== UTILIDADES ===================== */
  var CUR = 'USD';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function usd(v) { var f = MONEDAS[CUR]; return f.p + Number(v).toLocaleString(f.l, { minimumFractionDigits: f.d, maximumFractionDigits: f.d }); }
  function corto(v) { return usd(v).replace('.00', ''); }
  function fdate(d) { return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', ''); }
  function addMonths(d, m) { var x = new Date(d); x.setMonth(x.getMonth() + m); return x; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function enc(o) {
    var bytes = new TextEncoder().encode(JSON.stringify(o)), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function planById(id) { for (var i = 0; i < PLANS.length; i++) if (PLANS[i].id === id) return PLANS[i]; return null; }
  function planCorto(id) { return planById(id).n.replace('Fitco ', ''); }
  function catDe(a) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === a.cat) return CATS[i]; return CATS[0]; }
  // Precio del plan por periodo (total del periodo) en la moneda activa.
  function precioPlan(id) {
    var x = (PRECIOS[id] || {})[CUR];
    if (!x) return {};
    var o = { t: x.t * 3, a: x.a * 12 };
    if (id !== 'lite') o.m = x.t;
    return o;
  }
  function mesAddon(a) { if (a.mes == null) return undefined; if (CUR === 'USD') return a.mes; var l = LOC[a.id]; return l ? l[IDX[CUR]] : null; }
  function unicoAddon(a) { if (a.unico == null) return undefined; if (CUR === 'USD') return a.unico; var l = a.id === 'fe' ? LOC_FE_IMPL : LOC[a.id]; return l ? l[IDX[CUR]] : null; }
  // 'ok' se puede comprar, 'incl' ya viene en el plan, 'no' no disponible en el plan, 'nocur' sin precio en esta moneda
  function estadoAddon(a, plan) {
    if ((a.incl || []).indexOf(plan) >= 0) return 'incl';
    if (NIVEL[plan] < NIVEL[a.min]) return 'no';
    if (mesAddon(a) === null || unicoAddon(a) === null) return 'nocur';
    return 'ok';
  }

  var toastT;
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.querySelector('.fcot').appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }

  /* ===================== CÁLCULO (igual que la vista del cliente) ===================== */
  function calc(s) {
    CUR = s.cur || 'USD';
    var pl = planById(s.plan), m = PER[s.per].meses, pp = precioPlan(s.plan);
    var base = pp[s.per] || 0;
    var desc = r2(base * (s.desc || 0) / 100);
    var sedePrecio = r2(base * (1 - SEDE_DESC));
    var sedes = r2(sedePrecio * (s.sedes || 0));
    var rec = 0, unico = 0, lines = [];
    ADDONS.forEach(function (a) {
      if (!s.add[a.id]) return;
      var st = estadoAddon(a, s.plan);
      if (st === 'no' || st === 'nocur') return;
      if (st === 'incl') { lines.push({ n: a.n, v: 0, u: 'incluido en tu plan' }); return; }
      var am = mesAddon(a), au = unicoAddon(a);
      var r = r2(am ? am * m : 0); rec += r; unico += au || 0;
      var u = [am ? corto(am) + '/mes' + (m > 1 ? ' · ' + PER[s.per].n.toLowerCase() : '') : '', au ? (am ? '+ ' : '') + 'pago único' : ''].filter(Boolean).join(' ');
      lines.push({ n: a.n, v: r2(r + (au || 0)), u: u });
    });
    var sub = r2(base - desc + sedes + rec + unico);
    var tax = r2(sub * IMP[CUR].r);
    var hoy = r2(sub + tax);
    var descSigue = s.desc > 0 && (Number(s.dur) === 0 || Number(s.dur) > 1);
    var prox = r2((base - (descSigue ? desc : 0) + sedes + rec) * (1 + IMP[CUR].r));
    var onb = ONB[s.plan] || 0, inicio = addDays(new Date(), onb);
    return { pl: pl, base: base, desc: desc, sedes: sedes, lines: lines, tax: tax, hoy: hoy, prox: prox, onb: onb, inicio: inicio, proxFecha: addMonths(inicio, m) };
  }

  function summaryHTML(s, c, titulo) {
    var h = '<h3>' + titulo + '</h3>';
    h += '<div class="ln"><span>' + esc(c.pl.n) + ' · ' + PER[s.per].n + '</span><b>' + usd(c.base) + '</b></div>';
    if (c.desc) h += '<div class="ln disc"><span>Descuento promocional −' + s.desc + '%' + (Number(s.dur) === 0 ? '' : ' (' + (Number(s.dur) === 1 ? 'solo este cobro' : Number(s.dur) + ' cobros') + ')') + '</span><b>−' + usd(c.desc) + '</b></div>';
    if (s.sedes) h += '<div class="ln"><span>' + s.sedes + ' sede' + (s.sedes > 1 ? 's' : '') + ' adicional' + (s.sedes > 1 ? 'es' : '') + ' (−35%)</span><b>' + usd(c.sedes) + '</b></div>';
    c.lines.forEach(function (l) { h += '<div class="ln"><span>' + esc(l.n) + ' <span style="color:var(--mut);font-size:12px">' + l.u + '</span></span><b>' + usd(l.v) + '</b></div>'; });
    h += '<div class="hr"></div><div class="ln"><span>Impuestos <span style="color:var(--mut);font-size:12px">' + IMP[CUR].n + '</span></span><b>' + usd(c.tax) + '</b></div>';
    h += '<div class="tot"><span>Pagas hoy</span><b>' + usd(c.hoy) + '</b></div>';
    h += '<div class="next">Tienes <b>' + c.onb + ' días de onboarding</b>: tu ' + PER[s.per].u + ' empieza a contar el <b>' + fdate(c.inicio) + '</b>.<br>Tu próximo cobro: <b>' + usd(c.prox) + '</b> el <b>' + fdate(c.proxFecha) + '</b>. Se renueva solo cada ' + PER[s.per].u + ' hasta que canceles.</div>';
    return h;
  }

  /* ===================== VISTA EJECUTIVO ===================== */
  var EA = { add: {}, sedes: 0, cat: '', q: '' };
  var K_EJ = 'fcot_ejecutivo';

  function cerrarTips() {
    Array.prototype.forEach.call(document.querySelectorAll('.acell.tip'), function (x) { x.classList.remove('tip'); x.querySelector('.ainfo').setAttribute('aria-expanded', 'false'); });
  }

  // Menú del header del sitio (igual que en el home)
  function menuSitio() {
    var h = document.querySelector('.fsite .m-hdr'); if (!h) return;
    var b = h.querySelector('.m-burger');
    if (b) b.addEventListener('click', function () { var o = h.classList.toggle('m-open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú'); });
    Array.prototype.forEach.call(h.querySelectorAll('.dd .ddb'), function (d) {
      d.addEventListener('click', function () { if (window.innerWidth <= 1100) d.parentNode.classList.toggle('m-sub'); });
    });
    Array.prototype.forEach.call(h.querySelectorAll('.m-nav a'), function (a) { a.addEventListener('click', function () { h.classList.remove('m-open'); }); });
  }

  function init() {
    menuSitio();
    document.addEventListener('click', function (ev) { if (!ev.target.closest || !ev.target.closest('.atip')) cerrarTips(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') cerrarTips(); });
    $('ePlan').innerHTML = PLANS.map(function (p) { return '<option value="' + p.id + '">' + p.n + '</option>'; }).join('');
    $('ePlan').value = 'growth';
    $('ePais').innerHTML = Object.keys(PAISES).map(function (k) { return '<option value="' + k + '">' + PAISES[k] + '</option>'; }).join('');
    var v = addDays(new Date(), 7);
    $('eVig').value = v.getFullYear() + '-' + String(v.getMonth() + 1).padStart(2, '0') + '-' + String(v.getDate()).padStart(2, '0');
    try { var ej = JSON.parse(localStorage.getItem(K_EJ) || 'null'); if (ej) { $('eEj').value = ej.n || ''; $('eWa').value = ej.w || ''; } } catch (e) { /* sin almacenamiento */ }

    $('eAdd').innerHTML = '<div class="ebar"><input id="eBus" type="search" placeholder="Buscar complemento (ej. QR, facturación, no-show)" aria-label="Buscar complemento">' +
      '<div class="chips" id="eCats"><button type="button" class="chip2 on" data-c="">Todos</button>' + CATS.map(function (c) { return '<button type="button" class="chip2" data-c="' + c.id + '">' + c.ic + ' ' + c.n + '</button>'; }).join('') +
      '<button type="button" class="chip2" data-c="sel">✓ Elegidos <b id="eNsel">0</b></button></div></div>' +
      '<div id="eList"></div>' +
      '<div class="addon"><div class="ic">📍</div><div class="tx"><b>Sedes adicionales</b><span>35 % de descuento sobre el precio del plan, cada una</span></div>' +
      '<div class="qty"><button type="button" data-s="-1" aria-label="Quitar sede">−</button><span id="eq_sedes">0</span><button type="button" data-s="1" aria-label="Sumar sede">+</button></div></div>';

    $('eBus').addEventListener('input', function () { EA.q = $('eBus').value.trim().toLowerCase(); eLista(); });
    Array.prototype.forEach.call($('eCats').querySelectorAll('button'), function (b) {
      b.onclick = function () {
        EA.cat = b.getAttribute('data-c');
        Array.prototype.forEach.call($('eCats').querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
        eLista();
      };
    });
    Array.prototype.forEach.call($('eAdd').querySelectorAll('button[data-s]'), function (b) {
      b.onclick = function () { EA.sedes = Math.min(20, Math.max(0, EA.sedes + Number(b.getAttribute('data-s')))); $('eq_sedes').textContent = EA.sedes; eRender(); };
    });
    ['ePlan', 'ePer', 'eDesc', 'eDur', 'ePais', 'eCur', 'eEj', 'eWa', 'eNeg', 'eCon', 'eVig', 'eMsg', 'pPlan', 'pPer', 'pAdd'].forEach(function (id) {
      $(id).addEventListener('input', function () { var f = $(id).closest('.f'); if (f) f.classList.remove('bad'); eRender(); });
      $(id).addEventListener('change', eRender);
    });
    $('ePlan').addEventListener('change', function () { eLista(); ePerOpts(); });
    $('ePais').addEventListener('change', function () { $('eCur').value = MONEDA_PAIS[$('ePais').value] || 'USD'; eLista(); ePerOpts(); });
    $('eCur').addEventListener('change', function () { eLista(); ePerOpts(); });
    $('eCur').value = MONEDA_PAIS[$('ePais').value] || 'USD';
    eLista();
    ePerOpts();
    $('gen').onclick = eGen;
    $('cpLink').onclick = function () { copiar($('link').value, 'Link copiado'); };
    $('cpWa').onclick = function () { copiar(eMsgWa(), 'Mensaje copiado'); };
  }

  // Disponibles primero; los incluidos o no disponibles se ven pero no se pueden marcar.
  function eLista() {
    CUR = $('eCur').value;
    var plan = $('ePlan').value, ord = { ok: 0, incl: 1, no: 2, nocur: 2 };
    function norm(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    // si un elegido deja de estar disponible para el plan o la moneda, se quita
    Object.keys(EA.add).forEach(function (id) { var a = ADDONS.filter(function (x) { return x.id === id; })[0]; if (estadoAddon(a, plan) !== 'ok') delete EA.add[id]; });
    var items = ADDONS.filter(function (a) {
      return (!EA.cat || (EA.cat === 'sel' ? EA.add[a.id] : a.cat === EA.cat)) && (!EA.q || norm(a.n + ' ' + a.d + ' ' + catDe(a).n).indexOf(norm(EA.q)) >= 0);
    }).sort(function (x, y) { return ord[estadoAddon(x, plan)] - ord[estadoAddon(y, plan)]; });
    $('eList').innerHTML = items.length ? items.map(function (a) {
      var st = estadoAddon(a, plan), on = !!EA.add[a.id] && st === 'ok', am = mesAddon(a), au = unicoAddon(a);
      var tag = st === 'incl' ? '<span class="tg incl">Incluido en ' + planCorto(plan) + '</span>' : st === 'no' ? '<span class="tg no">Desde ' + planCorto(a.min) + '</span>' : st === 'nocur' ? '<span class="tg no">Solo en USD</span>' : '';
      var pr = st === 'incl' ? tag : st !== 'ok' ? tag : am && au ? '<b>' + corto(am) + '</b>/mes + <b>' + corto(au) + '</b> único' : au ? '<b>' + corto(au) + '</b> pago único' : '<b>' + corto(am) + '</b>/mes';
      return '<div class="acell' + (st !== 'ok' ? ' off' : '') + (on ? ' on' : '') + '">' +
        '<label class="acard"><span class="top"><span class="nm">' + esc(a.n) + '</span><input type="checkbox" data-a="' + a.id + '"' + (on ? ' checked' : '') + (st !== 'ok' ? ' disabled' : '') + '></span>' +
        '<span class="pr">' + pr + '</span></label>' +
        '<button type="button" class="ainfo" aria-label="Qué es ' + esc(a.n) + '" aria-expanded="false">i</button>' +
        '<div class="atip" role="tooltip"><b>' + esc(a.n) + '</b>' + esc(a.d) + (a.nota ? '<i>' + esc(a.nota) + '</i>' : '') + '<span style="display:block;margin-top:6px;opacity:.7;font-size:12px">' + catDe(a).ic + ' ' + esc(catDe(a).n) + '</span></div></div>';
    }).join('') : '<p class="inclnote">No hay complementos con ese filtro.</p>';
    Array.prototype.forEach.call($('eList').querySelectorAll('input[data-a]'), function (i) {
      i.onchange = function () { if (i.checked) EA.add[i.getAttribute('data-a')] = 1; else delete EA.add[i.getAttribute('data-a')]; eLista(); eRender(); };
    });
    Array.prototype.forEach.call($('eList').querySelectorAll('.ainfo'), function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var cell = b.parentNode, abrir = !cell.classList.contains('tip');
        cerrarTips();
        if (abrir) { cell.classList.add('tip'); b.setAttribute('aria-expanded', 'true'); }
      };
    });
    $('eNsel').textContent = Object.keys(EA.add).length;
  }

  function ePerOpts() {
    CUR = $('eCur').value;
    var pp = precioPlan($('ePlan').value), cur = $('ePer').value || 't';
    var opts = Object.keys(PER).filter(function (k) { return pp[k]; });
    $('ePer').innerHTML = opts.length ? opts.map(function (k) { return '<option value="' + k + '">' + PER[k].n + '</option>'; }).join('') : '<option value="t">Sin precio en ' + CUR + '</option>';
    $('ePer').value = pp[cur] ? cur : 't';
    eRender();
  }

  function eState() {
    var d = Math.min(50, Math.max(0, Number($('eDesc').value) || 0));
    return { plan: $('ePlan').value, per: $('ePer').value || 't', desc: d, dur: Number($('eDur').value), perm: 0, add: JSON.parse(JSON.stringify(EA.add)), sedes: EA.sedes, pais: $('ePais').value, cur: $('eCur').value,
      lock: { plan: !$('pPlan').checked, per: !$('pPer').checked, add: !$('pAdd').checked } };
  }

  function eRender() {
    var s = eState();
    $('eSum').innerHTML = summaryHTML(s, calc(s), 'Así lo verá tu cliente');
    $('out').style.display = 'none';
  }

  function faltantes() {
    var f = [];
    [['eEj', 'tu nombre'], ['eWa', 'tu WhatsApp'], ['eNeg', 'negocio del cliente'], ['eCon', 'nombre del contacto']].forEach(function (x) {
      var i = $(x[0]), v = i.value.trim(), ok = v.length > 0;
      if (ok && x[0] === 'eWa') ok = v.replace(/\D/g, '').length >= 9;
      i.closest('.f').classList.toggle('bad', !ok);
      if (!ok) f.push(x[1]);
    });
    CUR = $('eCur').value;
    if (!precioPlan($('ePlan').value)[$('ePer').value]) f.push('un plan con precio en ' + CUR + ' (Enterprise solo tiene precio en USD y MXN)');
    return f;
  }

  function eGen() {
    var f = faltantes();
    $('missing').style.display = f.length ? 'block' : 'none';
    $('missing').textContent = f.length ? 'Para generar el link falta: ' + f.join(', ') + '.' : '';
    if (f.length) { var bad = document.querySelector('.f.bad input'); if (bad) bad.focus(); return; }
    var s = eState();
    var q = { plan: s.plan, per: s.per, desc: s.desc, dur: s.dur, perm: s.perm, add: s.add, sedes: s.sedes, pais: s.pais, cur: s.cur, lock: s.lock,
      ej: $('eEj').value.trim(), wa: $('eWa').value.trim(), neg: $('eNeg').value.trim(), con: $('eCon').value.trim(), vig: $('eVig').value, msg: $('eMsg').value.trim(), v: 1 };
    try { localStorage.setItem(K_EJ, JSON.stringify({ n: q.ej, w: q.wa })); } catch (e) { /* sin almacenamiento */ }
    var link = PAY_URL + '?c=' + enc(q);
    $('link').value = link;
    $('openLink').href = link;
    $('out').style.display = 'block';
    copiar(link, 'Link generado y copiado');
    if (typeof window.gtag === 'function') window.gtag('event', 'propuesta_generada', { plan: s.plan, moneda: s.cur });
  }

  function eMsgWa() {
    var s = eState(), c = calc(s), con = $('eCon').value.trim(), ej = $('eEj').value.trim();
    return 'Hola' + (con ? ' ' + con : '') + ' 👋 Te comparto tu propuesta de Fitco: ' + c.pl.n + ' ' + PER[s.per].n.toLowerCase() + (c.desc ? ' con ' + s.desc + '% de descuento' : '') + '.\n\n' +
      'Aquí puedes revisarla, aceptar las condiciones y pagar con tarjeta en pocos minutos:\n' + $('link').value + '\n\nCualquier duda, me escribes por aquí.' + (ej ? '\n' + ej : '');
  }

  function copiar(t, msg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Copia el link manualmente'); }
      ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { toast(msg); }, fallback);
    else fallback();
  }

  init();
})();

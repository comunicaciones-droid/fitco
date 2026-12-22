/* Página de compra · fitcolatam.com/pagar
 * Vista "Página pública" del prototipo "Fitco · Landing de compra", con el estilo de fitcolatam.com.
 * Sin ?c=: el visitante arma su plan. Con ?c=: abre la propuesta que armó el ejecutivo en /cotizaciones
 * (mismo formato: {plan, per, desc, dur, perm, add, sedes, pais, cur, lock, ej, wa, neg, con, vig, msg, v}).
 * La pasarela de pago NO está integrada: la sección 5 deja el espacio (#fpg-pasarela) y window.FitcoPago
 * da los datos de la compra para conectarla. Catálogo y cálculo: copia del de cotizaciones/cot.js; si cambian
 * los precios, cámbialos en los dos archivos. */
(function () {
  'use strict';
  if (!document.getElementById('pagar')) return;

  var WA_COMERCIAL = '+52 562 333 3330';
  var URL_TYC = 'https://www.fitcolatam.com/terminos-condiciones/';
  var URL_PRIV = 'https://www.fitcolatam.com/politica-de-privacidad/';

  /* ===================== CATÁLOGO ===================== */
  var PER = { m: { n: 'Mensual', meses: 1, u: 'mes' }, t: { n: 'Trimestral', meses: 3, u: 'trimestre' }, a: { n: 'Anual', meses: 12, u: 'año' } };
  // Contenido de cada plan: "Opción 1 ajustada · Q1 2027". Un "+" al inicio marca lo nuevo.
  var PLANS = [
    { id: 'lite', n: 'Fitco Lite', d: 'Para operar tu estudio desde el día uno.',
      top: ['Agenda, clases y reservas', '+Lista de espera y no-show de sesiones', 'Web 2.0 y punto de venta', '+Wellhub, TotalPass y ClassPass'],
      all: ['Agenda de clases y reservas', '+Lista de espera', '+No-show de sesiones', 'Página web 2.0', 'Web app de reservas con tu logo', 'Punto de venta', '+Integración con Wellhub, TotalPass y ClassPass', 'Pagos únicos y recurrentes', 'Integración con pasarelas de pago', 'Clases de prueba', 'Disciplinas ilimitadas', 'Reservas recurrentes', 'Dashboard', 'Perfil de clientes', 'Registro de personal', 'Base de conocimientos y chat de soporte', 'Capacitaciones continuas'] },
    { id: 'core', n: 'Fitco Core', d: 'Tu app y el control de tu operación.',
      top: ['Todo lo de Lite', '+Fitco App para tus alumnos', '+Check-in para coaches', 'Inventario y reportes de gestión'],
      all: ['Todo lo de Lite', '+Fitco App para tus alumnos', '+Check-in para coaches', 'Roles y accesos del equipo', 'Inventario', 'Reportes básicos y de seguimiento', 'Clases multidisciplina', 'Mensajes automáticos', 'Configuración de salarios'] },
    { id: 'growth', n: 'Fitco Growth', d: 'Crecer, fidelizar y sumar servicios.',
      top: ['Todo lo de Core', 'No-show fee y +late-show fee', 'Push, email y códigos de descuento', '+Agenda wellness 1 a 1 e invitados'],
      all: ['Todo lo de Core', 'No-show fee', '+Late-show fee', 'Notificaciones push', 'Email marketing', 'Códigos de descuento', 'Categoría de clientes', 'Calificación de coach de 0 a 5', 'Logros de tus alumnos', '+Agenda wellness 1 a 1', 'Salas personalizadas', '+Invitados', 'Reportes avanzados', 'Numeración automática de comprobantes'] },
    { id: 'ent', n: 'Fitco Enterprise', d: 'Clubes wellness, cadenas y marcas.',
      top: ['Todo lo de Growth', 'Tu propia app y tu propia web', 'CRM con IA', 'Check-in QR, matrícula y base compartida'],
      all: ['Todo lo de Growth', 'Branded app (tu propia app)', 'Web semipersonalizada', 'CRM con IA (las plantillas de WhatsApp y la IA se pagan aparte)', 'Coins (fidelización)', 'Check-in con código QR', 'Matrícula obligatoria', 'Base de datos compartida entre sedes', 'Ejecutivo dedicado'] }
  ];
  var CONGELA = { lite: 0, core: 1, growth: 1, ent: 2 }; // congelamientos por año calendario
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
  var PAISES = {
    PE: { n: 'Perú', doc: 'RUC', re: /^(10|15|17|20)\d{9}$/, ej: '11 dígitos' },
    CO: { n: 'Colombia', doc: 'NIT', re: /^\d{8,10}(-?\d)?$/, ej: '9 o 10 dígitos' },
    MX: { n: 'México', doc: 'RFC', re: /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i, ej: '12 o 13 caracteres' },
    CL: { n: 'Chile', doc: 'RUT', re: /^\d{7,8}-?[\dkK]$/, ej: 'Ej. 76123456-7' },
    EC: { n: 'Ecuador', doc: 'RUC', re: /^\d{13}$/, ej: '13 dígitos' },
    OT: { n: 'Otro país', doc: 'Identificación tributaria', re: /^.{4,}$/, ej: '' }
  };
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

  /* ===================== VISTA CLIENTE ===================== */
  var S, Q = null; // S = estado de la compra, Q = propuesta del ejecutivo (null en la página pública)
  var PEDIDO_ID = '';

  function dec(s) {
    var bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function waLink(n) { return 'https://wa.me/' + String(n || '').replace(/\D/g, ''); }
  function nuevoTxt(t) { var n = /(^|\s)\+/.test(t); return esc(t.replace(/(^|\s)\+/g, '$1')) + (n ? ' <span class="nv">Nuevo</span>' : ''); }
  function each(sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }
  function validaPropuesta(q) {
    if (!q || typeof q !== 'object' || !planById(q.plan) || !PER[q.per]) return null;
    if (!MONEDAS[q.cur]) q.cur = MONEDA_PAIS[q.pais] || 'USD';
    if (!PAISES[q.pais]) q.pais = 'OT';
    q.desc = Math.min(50, Math.max(0, Number(q.desc) || 0));
    q.sedes = Math.min(20, Math.max(0, Number(q.sedes) || 0));
    var add = {}; Object.keys(q.add || {}).forEach(function (k) { if (ADDONS.some(function (a) { return a.id === k; }) && q.add[k]) add[k] = 1; }); q.add = add;
    q.lock = q.lock || {};
    return q;
  }

  function init() {
    var c = new URLSearchParams(location.search).get('c'), malo = false;
    if (c) { try { Q = validaPropuesta(dec(c)); } catch (e) { Q = null; } malo = !Q; }
    S = Q ? { plan: Q.plan, per: Q.per, desc: Q.desc, dur: Q.dur == null ? 1 : Q.dur, perm: Q.perm || 0, add: JSON.parse(JSON.stringify(Q.add)), sedes: Q.sedes, pais: Q.pais, cur: Q.cur, lock: Q.lock }
          : { plan: 'growth', per: 't', desc: 0, dur: 1, perm: 0, add: {}, sedes: 0, pais: 'PE', cur: 'PEN', lock: {} };
    PEDIDO_ID = 'F' + Date.now().toString(36).toUpperCase();

    if (Q) {
      $('hTitle').innerHTML = (Q.con ? 'Hola, ' + esc(Q.con) + '. ' : '') + 'Tu plan Fitco' + (Q.neg ? ' para ' + esc(Q.neg) : '') + ' <em>está listo</em>';
      $('hSub').textContent = 'Revisa tu plan, acepta las condiciones y paga con tarjeta. Al terminar te llega tu acceso al sistema.';
      $('hCta').textContent = 'Revisar mi plan';
      if (Q.vig) { var v = new Date(Q.vig + 'T23:59:59'); if (!isNaN(v) && v < new Date()) { $('expired').style.display = 'block'; S.vencida = true; } }
      $('helpTxt').innerHTML = Q.wa ? 'Escríbele a ' + esc(Q.ej || 'tu ejecutivo comercial') + ', que armó tu propuesta.<a class="wbtn" href="' + waLink(Q.wa) + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>'
                                    : 'Escríbele a tu ejecutivo comercial y te ayuda.';
      if (Q.neg) $('fNeg').value = Q.neg;
      if (Q.con) $('fNom').value = Q.con.trim().split(/\s+/).length >= 2 ? Q.con : '';
      $('lockPlan').hidden = !S.lock.plan;
      $('lockAdd').hidden = !S.lock.add;
      $('aTitle').innerHTML = 'Tus <em>complementos</em>';
    } else {
      if (malo) { $('hTitle').innerHTML = 'No pudimos abrir <em>esta propuesta</em>'; $('hSub').textContent = 'Revisa que el link esté completo o pídele uno nuevo a tu ejecutivo. Mientras tanto puedes armar tu plan aquí.'; }
      $('helpTxt').innerHTML = 'Escríbele a un ejecutivo comercial y te ayuda a elegir tu plan.<a class="wbtn" href="' + waLink(WA_COMERCIAL) + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>';
    }
    $('fPais').innerHTML = Object.keys(PAISES).map(function (k) { return '<option value="' + k + '">' + PAISES[k].n + '</option>'; }).join('');
    $('fPais').value = S.pais;
    $('fPais').onchange = function () {
      S.pais = $('fPais').value; docLabel();
      if (!S.lock.plan && !(Q && Q.cur)) S.cur = MONEDA_PAIS[S.pais] || 'USD';
      if ($('fDoc').value) validField($('fDoc'));
      renderAll();
    };
    docLabel();
    each('#form input', function (i) {
      i.addEventListener('input', function () { i.closest('.f').classList.remove('bad'); checkPay(); });
      i.addEventListener('blur', function () { validField(i); });
    });
    $('payBtn').onclick = pagar;
    $('modal').addEventListener('click', function (e) { if (e.target === $('modal') || e.target.closest('[data-close]')) closeModal(); });
    document.addEventListener('click', function (ev) { if (!ev.target.closest || !ev.target.closest('.atip')) cerrarTips(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { cerrarTips(); closeModal(); } });
    menuSitio();
    barra();
    renderAll();
  }

  function docLabel() { var p = PAISES[S.pais]; $('lDoc').textContent = p.doc + ' *'; $('fDoc').placeholder = p.ej; $('eDoc').textContent = 'Revisa tu ' + p.doc + (p.ej ? ' (' + p.ej + ')' : '') + '.'; }

  function renderAll() { CUR = S.cur; renderCur(); renderSeg(); renderPlans(); renderAddons(); renderTerms(); renderSum(); renderHero(); checkPay(); }

  function renderCur() {
    $('curSeg').innerHTML = Object.keys(MONEDAS).map(function (k) { return '<button type="button" data-c="' + k + '" class="' + (k === S.cur ? 'on' : '') + '" title="' + MONEDAS[k].n + '">' + k + '</button>'; }).join('');
    each('#curSeg button', function (b) { b.onclick = function () { S.cur = b.getAttribute('data-c'); renderAll(); }; });
  }

  function renderSeg() {
    var pp = precioPlan(S.plan), lockPer = S.lock.per;
    $('seg').innerHTML = Object.keys(PER).map(function (k) {
      var disabled = !pp[k] || (lockPer && k !== S.per);
      var ref = pp.m ? pp.m * 12 : (pp.t ? pp.t * 4 : 0);
      var save = (k === 'a' && pp.a && ref) ? '<span class="save">−' + Math.round((1 - pp.a / ref) * 100) + '%</span>' : '';
      return '<button type="button" data-p="' + k + '" class="' + (k === S.per ? 'on' : '') + '"' + (disabled ? ' disabled' : '') + ' aria-pressed="' + (k === S.per) + '">' + PER[k].n + save + '</button>';
    }).join('');
    each('#seg button', function (b) { b.onclick = function () { S.per = b.getAttribute('data-p'); renderAll(); }; });
  }

  var EMOJI = { lite: '🌱', core: '💪', growth: '🚀', ent: '🏆' };
  function renderPlans() {
    $('pTitle').innerHTML = Q ? 'Tu plan <em>' + esc(planById(S.plan).n) + '</em>' : 'Elige el plan para <em>tu estudio</em>';
    $('pFine').textContent = 'Precios en ' + MONEDAS[CUR].n.toLowerCase() + ', antes de impuestos' + (IMP[CUR].r ? ' (' + IMP[CUR].n + ')' : '') + '.';
    $('plans').innerHTML = PLANS.map(function (p) {
      var pp = precioPlan(p.id), pr = pp[S.per], locked = S.lock.plan && p.id !== S.plan, on = p.id === S.plan;
      var tag = Q ? (p.id === Q.plan ? '<span class="tg2">✦ Tu propuesta</span>' : '') : (p.id === 'growth' ? '<span class="tg2">✦ Más popular</span>' : '');
      var meses = PER[S.per].meses, porMes = pr / meses;
      var refMes = pp.m || (pp.t ? pp.t / 3 : porMes);
      var ahorro = pr && refMes > porMes + 0.004 ? Math.round((1 - porMes / refMes) * 100) : 0;
      var priceH = pr
        ? (ahorro ? '<s class="was">' + corto(refMes) + '</s>' : '') + '<div class="price">' + usd(porMes).replace(/\.00$/, '') + '</div><div class="cada">/mes</div>' +
          '<div class="eq">' + (S.per === 'm' ? 'Contrato mensual' : 'Pagas ' + corto(pr) + ' ' + (S.per === 'a' ? 'al año' : 'cada trimestre')) + '</div>'
        : !Object.keys(pp).length ? '<div class="na">Precio en ' + CUR + ' a consultar</div><div class="eq">Míralo en USD o escríbenos</div>'
        : '<div class="na">No disponible en ' + PER[S.per].n.toLowerCase() + '</div><div class="eq">Elige trimestral o anual</div>';
      var dis = !pr || locked;
      return '<div class="plan' + (on ? ' on' : '') + (dis ? ' dis' : '') + '" data-id="' + p.id + '" tabindex="' + (dis ? '-1' : '0') + '" role="radio" aria-checked="' + on + '"' + (dis ? ' aria-disabled="true"' : '') + '>' +
        tag + '<div class="ph"><h3>' + p.n.replace('Fitco ', '') + ' <span class="em">' + EMOJI[p.id] + '</span></h3><div class="desc">' + p.d + '</div></div>' +
        '<div class="pz">' + priceH + '</div>' +
        (dis ? '<span class="pick ghost">' + (locked ? 'No incluido en tu propuesta' : 'No disponible') + '</span>' : '<span class="pick">' + (on ? 'Plan elegido ✓' : 'Elegir ' + p.n.replace('Fitco ', '')) + '</span>') +
        '<div class="feat"><ul>' + p.top.map(function (t) { return '<li>' + nuevoTxt(t) + '</li>'; }).join('') + '</ul>' +
        '<button type="button" class="more" data-more="' + p.id + '">Ver todo lo que incluye →</button></div></div>';
    }).join('');
    each('#plans .plan', function (el) {
      function elegir() { if (el.classList.contains('dis')) return; S.plan = el.getAttribute('data-id'); renderAll(); }
      el.onclick = function (e) { var m = e.target.getAttribute('data-more'); if (m) { e.stopPropagation(); verPlan(m); return; } elegir(); };
      el.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); elegir(); } };
    });
  }

  function openModal(h) { $('modalBox').innerHTML = h; $('modal').classList.add('open'); }
  function closeModal() { $('modal').classList.remove('open'); }
  function verPlan(id) {
    var p = planById(id);
    openModal('<h3>' + p.n + '</h3><p class="mutp">' + p.d + '</p><p class="mutp sm">Congelamientos al año: <b>' + CONGELA[id] + '</b>' + (CONGELA[id] ? ' (hasta 30 días cada uno)' : '') + ' · Onboarding de <b>' + ONB[id] + ' días</b>: tu periodo empieza a contar al terminarlo.</p>' +
      '<ul>' + p.all.map(function (x) { return '<li>' + nuevoTxt(x) + '</li>'; }).join('') + '</ul><button type="button" class="btn btn-p" data-close>Entendido</button>');
  }

  // Tarjeta de complemento: nombre, casilla y precio dentro; la (i) afuera explica de qué trata.
  function tarjeta(a) {
    var m = PER[S.per].meses, st = estadoAddon(a, S.plan), on = !!S.add[a.id] && st === 'ok', am = mesAddon(a), au = unicoAddon(a);
    var pr = st === 'incl' ? '<span class="tg incl">Incluido en tu plan</span>' : st === 'no' ? '<span class="tg no">Desde ' + planCorto(a.min) + '</span>' : st === 'nocur' ? '<span class="tg no">Solo en USD</span>'
      : am && au ? '<b>' + corto(am) + '</b>/mes + <b>' + corto(au) + '</b> único'
      : au ? '<b>' + corto(au) + '</b> pago único'
      : '<b>' + corto(am) + '</b>/mes' + (m > 1 ? '<small>Total ' + corto(am * m) + ' por ' + PER[S.per].u + '</small>' : '');
    var dis = S.lock.add || st !== 'ok';
    return '<div class="acell' + (st !== 'ok' ? ' off' : '') + (on ? ' on' : '') + '">' +
      '<label class="acard"><span class="top"><span class="nm">' + esc(a.n) + '</span><input type="checkbox" data-a="' + a.id + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '></span>' +
      '<span class="pr">' + pr + '</span></label>' +
      '<button type="button" class="ainfo" aria-label="Qué es ' + esc(a.n) + '" aria-expanded="false">i</button>' +
      '<div class="atip" role="tooltip"><b>' + esc(a.n) + '</b>' + esc(a.d) + (a.nota ? '<i>' + esc(a.nota) + '</i>' : '') + '</div></div>';
  }

  var ABIERTAS = {}; // categorías de complementos abiertas (se mantienen al volver a pintar)
  function renderAddons() {
    var pl = planById(S.plan), pp = precioPlan(S.plan), lock = S.lock.add, h = '';
    var pedidos = Q ? Q.add : null, verSedes = !pedidos || Q.sedes > 0;
    if (pedidos) {
      var lista = ADDONS.filter(function (a) { return pedidos[a.id]; });
      h += '<div class="nota-add">Aquí solo ves los complementos que le pediste a ' + esc(Q.ej || 'tu ejecutivo') + '. ' + (lista.length || verSedes ? '' : 'Esta propuesta no incluye complementos. ') +
        'Si quieres sumar otro, escríbele' + (Q.wa ? ' por <a href="' + waLink(Q.wa) + '" target="_blank" rel="noopener">WhatsApp</a>' : '') + '.</div>';
      if (lista.length) h += '<div class="agrid">' + lista.map(tarjeta).join('') + '</div>';
    } else {
      var disp = ADDONS.filter(function (a) { return estadoAddon(a, S.plan) === 'ok'; });
      var cats = CATS.filter(function (c) { return disp.some(function (a) { return a.cat === c.id; }); });
      h += '<div class="acats">' + cats.map(function (c) {
        var its = disp.filter(function (a) { return a.cat === c.id; }), k = its.filter(function (a) { return S.add[a.id]; }).length;
        return '<details class="acat" data-c="' + c.id + '"' + (ABIERTAS[c.id] ? ' open' : '') + '><summary><span class="ci">' + c.ic + '</span><span class="cn"><b>' + c.n + '</b><small>' + its.length + ' complemento' + (its.length > 1 ? 's' : '') + (k ? ' · <em>' + k + ' elegido' + (k > 1 ? 's' : '') + '</em>' : '') + '</small></span><span class="chev" aria-hidden="true"></span></summary>' +
          '<div class="agrid">' + its.map(tarjeta).join('') + '</div></details>';
      }).join('') + '</div>';
      var incl = ADDONS.filter(function (a) { return estadoAddon(a, S.plan) === 'incl'; });
      if (incl.length) h += '<p class="inclnote"><b>Ya vienen en ' + pl.n + ':</b> ' + incl.map(function (a) { return a.n; }).join(', ') + '.</p>';
    }
    if (verSedes) {
      var sp = r2((pp[S.per] || 0) * (1 - SEDE_DESC));
      h += '<div class="sede"><div class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1DCD9F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></div>' +
        '<div class="tx"><b>Sedes adicionales</b><span>35 % de descuento sobre el precio de tu plan: ' + corto(sp) + ' por sede / ' + PER[S.per].u + '.</span></div>' +
        '<div class="qty"><button type="button" data-s="-1"' + (lock || S.sedes <= 0 ? ' disabled' : '') + ' aria-label="Quitar sede">−</button><span>' + S.sedes + '</span><button type="button" data-s="1"' + (lock || S.sedes >= 20 ? ' disabled' : '') + ' aria-label="Sumar sede">+</button></div></div>';
    }
    $('addons').innerHTML = h;
    each('#addons details.acat', function (d) { d.ontoggle = function () { ABIERTAS[d.getAttribute('data-c')] = d.open; }; });
    each('#addons input[data-a]', function (i) { i.onchange = function () { if (i.checked) S.add[i.getAttribute('data-a')] = 1; else delete S.add[i.getAttribute('data-a')]; renderAll(); }; });
    each('#addons button[data-s]', function (b) { b.onclick = function () { S.sedes = Math.min(20, Math.max(0, S.sedes + Number(b.getAttribute('data-s')))); renderAll(); }; });
    each('#addons .ainfo', function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var cell = b.parentNode, abrir = !cell.classList.contains('tip');
        cerrarTips();
        if (abrir) { cell.classList.add('tip'); b.setAttribute('aria-expanded', 'true'); }
      };
    });
  }

  // Tarjeta del costado del hero: con propuesta, el ejecutivo y el total; sin propuesta, los 3 pasos.
  function renderHero() {
    var c = calc(S);
    $('stOnb').textContent = c.onb + ' días';
    $('barPlan').textContent = c.pl.n + ' · ' + PER[S.per].n;
    $('barTot').textContent = usd(c.hoy);
    if (Q) {
      var ini = (Q.ej || 'F').trim().split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase();
      var vig = Q.vig ? new Date(Q.vig + 'T23:59:59') : null;
      $('hSide').innerHTML = '<div class="pcard"><span class="kick">Preparada por tu ejecutivo</span>' +
        '<div class="ejrow"><span class="av">' + esc(ini) + '</span><div><b>' + esc(Q.ej || 'Equipo comercial Fitco') + '</b><span>' + (vig && !isNaN(vig) ? 'Propuesta válida hasta el ' + fdate(vig) : 'Ejecutivo comercial Fitco') + '</span></div></div>' +
        (Q.msg ? '<div class="quote">“' + esc(Q.msg) + '”</div>' : '') +
        (Q.wa ? '<div class="acts"><a class="btn wa" href="' + waLink(Q.wa) + '" target="_blank" rel="noopener">Escribir por WhatsApp</a></div>' : '') + '</div>';
    } else {
      $('hSide').innerHTML = '';
    }
  }

  // Barra inferior con el total: se ve mientras la sección de compra no está en pantalla.
  function barra() {
    var bar = $('bar'), co = $('compra'), hero = $('top');
    if (!('IntersectionObserver' in window)) return;
    var vis = { co: false, hero: true };
    function upd() { bar.classList.toggle('show', !vis.co && !vis.hero && !$('done').offsetParent); }
    new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target === co ? 'co' : 'hero'] = e.isIntersecting; }); upd(); }, { threshold: 0.05 }).observe(co);
    new IntersectionObserver(function (es) { es.forEach(function (e) { vis.hero = e.isIntersecting; }); upd(); }, { threshold: 0.2 }).observe(hero);
  }

  function cerrarTips() { each('.acell.tip', function (x) { x.classList.remove('tip'); x.querySelector('.ainfo').setAttribute('aria-expanded', 'false'); }); }

  function permanencia() { return (S.per === 'm' && S.plan !== 'lite') ? 6 : 0; }

  function renderTerms() {
    var c = calc(S), perm = permanencia(), u = PER[S.per].u;
    $('termsBox').innerHTML = '<h4>Resumen de tu compra</h4><ul>' +
      '<li><b>Renovación automática:</b> tu plan se renueva solo cada ' + u + '. Próximo cobro: ' + usd(c.prox) + ' el ' + fdate(c.proxFecha) + '.</li>' +
      '<li><b>Cobro a tu tarjeta:</b> cobramos primero tu tarjeta predeterminada. Si falla, intentamos con tus otras tarjetas activas guardadas.</li>' +
      (c.desc ? '<li><b>Descuento:</b> −' + S.desc + '% sobre el plan ' + (Number(S.dur) === 0 ? 'mientras mantengas este plan' : Number(S.dur) === 1 ? 'solo en este primer cobro' : 'en tus primeros ' + S.dur + ' cobros') + '. Luego pagas el precio de lista vigente.</li>' : '') +
      (perm ? '<li><b>Permanencia mínima de ' + perm + ' meses</b> (hasta el ' + fdate(addMonths(new Date(), perm)) + '). Si cancelas antes, se cobra el periodo que falta (solo el plan, sin complementos).</li>' : '') +
      '<li><b>Sin reembolsos:</b> no hay reembolsos en ningún caso.</li>' +
      '<li><b>Cambios cuando quieras:</b> subes o bajas de plan, cambias el periodo y sumas complementos desde <b>Mi plan Fitco</b> en tu sistema.</li>' +
      '<li><b>Congelar:</b> ' + (CONGELA[S.plan] ? CONGELA[S.plan] + ' vez' + (CONGELA[S.plan] > 1 ? 'es' : '') + ' al año, hasta 30 días, avisando con al menos 24 horas' : 'tu plan no incluye congelamientos') + '.</li>' +
      '<li><b>Cancelar:</b> desde Mi plan Fitco → Cancelar suscripción. Al cancelar, tu equipo deja de acceder a la información.</li></ul>';
    // Si cambia el texto de una aceptación (por ejemplo el monto), se desmarca para que se vuelva a leer.
    var prev = {}; each('#checks input', function (i) { prev[i.id] = i.checked && i.getAttribute('data-t'); });
    var items = [
      { id: 'cTyc', req: 1, t: 'He leído y acepto los <a href="' + URL_TYC + '" target="_blank" rel="noopener">Términos y Condiciones del servicio Fitco</a>.' },
      { id: 'cPriv', req: 1, t: 'Acepto la <a href="' + URL_PRIV + '" target="_blank" rel="noopener">Política de Privacidad</a> y autorizo a Fitco a tratar mis datos para crear y administrar mi cuenta.' },
      { id: 'cCobro', req: 1, t: 'Autorizo a Fitco a cobrar automáticamente a mi tarjeta ' + usd(c.prox) + ' cada ' + u + ' (o el monto vigente de mi plan) hasta que cancele.' },
      { id: 'cReemb', req: 1, t: 'Entiendo que no hay reembolsos' + (perm ? ' y que el contrato mensual tiene una permanencia mínima de ' + perm + ' meses' : '') + '. Para cancelar aviso con 30 días de anticipación; si aviso después, se cobra un mes adicional.' },
      { id: 'cMkt', req: 0, t: 'Quiero recibir novedades, consejos y promociones de Fitco.' }
    ];
    function key(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); }
    $('checks').innerHTML = items.map(function (i) {
      return '<label class="chk"><input type="checkbox" id="' + i.id + '" data-t="' + key(i.t) + '"' + (i.req ? ' data-req="1"' : '') + (prev[i.id] === key(i.t) ? ' checked' : '') + '><span>' + i.t + ' ' + (i.req ? '<span class="req">*</span>' : '<span class="opt">(opcional)</span>') + '</span></label>';
    }).join('');
    each('#checks input', function (i) { i.onchange = checkPay; });
  }

  var DET_ABIERTO = false; // el detalle del resumen se mantiene abierto o cerrado al volver a pintar
  var IC = {
    lock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    swap: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3.5 7.5 7 4l3.5 3.5M17 20V4M13.5 16.5 17 20l3.5-3.5"/></svg>'
  };
  // Resumen compacto: plan y total a la vista; el desglose y las fechas en un desplegable.
  function renderSum() {
    var c = calc(S), h = summaryHTML(S, c, 'Tu compra');
    var iTot = h.indexOf('<div class="tot">'), iNext = h.indexOf('<div class="next">');
    var lineas = h.slice(h.indexOf('</h3>') + 5, iTot), tot = h.slice(iTot, iNext), next = h.slice(iNext);
    $('sum').innerHTML = '<div class="sum-h"><h3>Tu compra</h3><span>' + esc(c.pl.n) + ' · ' + PER[S.per].n + '</span></div>' + tot +
      '<details class="sum-det"' + (DET_ABIERTO ? ' open' : '') + '><summary>Ver detalle y fechas de cobro</summary>' + lineas + next + '</details>' +
      '<div class="trust"><span>' + IC.lock + 'Pago seguro</span><span>' + IC.mail + 'Comprobante al correo</span><span>' + IC.swap + 'Cambias de plan cuando quieras</span></div>';
    $('sum').querySelector('.sum-det').ontoggle = function () { DET_ABIERTO = this.open; };
    $('payBtn').textContent = 'Pagar ' + usd(c.hoy);
  }

  function validField(i) {
    var v = i.value.trim(), f = i.closest('.f'), ok = v.length > 0;
    if (ok && i.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (ok && i.id === 'fTel') ok = v.replace(/\D/g, '').length >= 9;
    if (ok && i.id === 'fDoc') ok = PAISES[S.pais].re.test(v.replace(/\s/g, ''));
    if (ok && i.id === 'fNom') ok = v.split(/\s+/).length >= 2;
    f.classList.toggle('bad', !ok && v.length > 0);
    return ok;
  }

  var CAMPOS = { fNeg: 'nombre del negocio', fNom: 'tu nombre y apellido', fMail: 'tu correo', fTel: 'tu WhatsApp', fDoc: '', fRaz: 'razón social', fDir: 'dirección fiscal', fMailF: 'correo para facturas' };
  function faltantes() {
    var f = [];
    Object.keys(CAMPOS).forEach(function (id) {
      var i = $(id), v = i.value.trim(), ok = v.length > 0;
      if (ok) { var was = i.closest('.f').classList.contains('bad'); ok = validField(i); if (!was && !ok && document.activeElement === i) i.closest('.f').classList.remove('bad'); }
      if (!ok) f.push(CAMPOS[id] || PAISES[S.pais].doc);
    });
    var reqs = document.querySelectorAll('#checks input[data-req]:not(:checked)').length;
    if (reqs) f.push(reqs === 1 ? '1 aceptación' : reqs + ' aceptaciones');
    var pp = precioPlan(S.plan);
    if (!Object.keys(pp).length) f.push('ver el precio en USD (tu plan no tiene precio en ' + CUR + ')'); else if (!pp[S.per]) f.push('un periodo disponible para tu plan');
    if (S.vencida) f.push('una propuesta vigente');
    return f;
  }

  function checkPay() {
    var f = faltantes();
    $('payBtn').disabled = f.length > 0;
    $('missing').style.display = f.length ? 'block' : 'none';
    $('missing').textContent = f.length ? 'Para pagar falta: ' + f.join(', ') + '.' : '';
  }

  /* ===================== PAGO (lo conecta el equipo de Fitco) ===================== */
  // Datos de la compra para la pasarela: window.FitcoPago.pedido()
  function pedido() {
    var c = calc(S);
    return {
      id: PEDIDO_ID, moneda: S.cur, plan: S.plan, plan_nombre: c.pl.n, periodo: S.per, periodo_nombre: PER[S.per].n,
      descuento_pct: S.desc, descuento_cobros: Number(S.dur), sedes_adicionales: S.sedes,
      complementos: ADDONS.filter(function (a) { return S.add[a.id] && estadoAddon(a, S.plan) === 'ok'; }).map(function (a) { return { id: a.id, nombre: a.n, mes: mesAddon(a) || 0, unico: unicoAddon(a) || 0 }; }),
      montos: { plan: c.base, descuento: c.desc, sedes: c.sedes, impuestos: c.tax, impuesto_nombre: IMP[S.cur].n, total_hoy: c.hoy, proximo_cobro: c.prox, proximo_cobro_fecha: c.proxFecha.toISOString().slice(0, 10), inicio_periodo: c.inicio.toISOString().slice(0, 10) },
      permanencia_meses: permanencia(),
      cliente: { negocio: $('fNeg').value.trim(), nombre: $('fNom').value.trim(), correo: $('fMail').value.trim(), whatsapp: $('fTel').value.trim(),
        pais: S.pais, documento_tipo: PAISES[S.pais].doc, documento: $('fDoc').value.trim(), razon_social: $('fRaz').value.trim(), direccion_fiscal: $('fDir').value.trim(), correo_facturas: $('fMailF').value.trim() },
      aceptaciones: { terminos: $('cTyc').checked, privacidad: $('cPriv').checked, cobro_automatico: $('cCobro').checked, sin_reembolso: $('cReemb').checked, marketing: $('cMkt').checked, fecha: new Date().toISOString() },
      propuesta: Q ? { ejecutivo: Q.ej || '', whatsapp_ejecutivo: Q.wa || '', valida_hasta: Q.vig || '' } : null
    };
  }

  function pagar() {
    if (faltantes().length) { checkPay(); return; }
    var p = pedido();
    document.dispatchEvent(new CustomEvent('fitco:pagar', { detail: p }));
    if (window.FitcoPago && typeof window.FitcoPago.onPagar === 'function') { window.FitcoPago.onPagar(p); return; }
    // Sin pasarela conectada todavía
    $('missing').style.display = 'block';
    $('missing').innerHTML = 'El pago con tarjeta todavía no está activo. Escríbenos por <a href="' + waLink(Q && Q.wa ? Q.wa : WA_COMERCIAL) + '" target="_blank" rel="noopener">WhatsApp</a> y te ayudamos a completar tu compra.';
  }

  // Muestra la confirmación cuando la pasarela aprueba el pago: window.FitcoPago.confirmar()
  function confirmar() {
    var c = calc(S);
    each('#pagar > .shell, #pagar > section:not(#done)', function (s) { s.hidden = true; }); $('bar').classList.remove('show'); $('done').hidden = false;
    $('doneSub').textContent = 'Pagaste ' + usd(c.hoy) + ' por ' + c.pl.n + ' (' + PER[S.per].n.toLowerCase() + '). Te enviamos tu acceso a ' + $('fMail').value.trim() + '.';
    $('doneSum').innerHTML = 'Tu onboarding dura <b>' + c.onb + ' días</b>. Tu ' + PER[S.per].u + ' empieza a contar el <b>' + fdate(c.inicio) + '</b> y tu próximo cobro es de <b>' + usd(c.prox) + '</b> el <b>' + fdate(c.proxFecha) + '</b>.';
    window.scrollTo(0, 0);
    if (window.gtag) window.gtag('event', 'purchase', { currency: S.cur, value: c.hoy, transaction_id: PEDIDO_ID, items: [{ item_id: S.plan, item_name: c.pl.n }] });
  }

  window.FitcoPago = window.FitcoPago || {};
  window.FitcoPago.pedido = pedido;
  window.FitcoPago.confirmar = confirmar;

  // Menú del header del sitio (igual que en el home)
  function menuSitio() {
    var h = document.querySelector('.fsite .m-hdr'); if (!h) return;
    var b = h.querySelector('.m-burger');
    if (b) b.addEventListener('click', function () { var o = h.classList.toggle('m-open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú'); });
    each('.dd .ddb', function (d) { d.addEventListener('click', function () { if (window.innerWidth <= 1100) d.parentNode.classList.toggle('m-sub'); }); }, h);
    each('.m-nav a', function (a) { a.addEventListener('click', function () { h.classList.remove('m-open'); }); }, h);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

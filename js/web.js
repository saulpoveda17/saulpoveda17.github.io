(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add("js");
  var WA = "34640621294", KEY = "sp-cuenta";
  // Primer lunes que se ofrece en el calendario (año, mes 0-11, día)
  var PRIMER_INICIO = new Date(2027, 0, 1);

  var mb = $(".menu"), nav = $(".nav");
  if (mb) {
    mb.addEventListener("click", function () { var on = nav.classList.toggle("on"); mb.setAttribute("aria-expanded", on); });
    nav.addEventListener("click", function () { nav.classList.remove("on"); mb.setAttribute("aria-expanded", "false"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("on")) { nav.classList.remove("on"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
  }
  function eur(n) { var d = Math.abs(n) < 10 && Math.round(n * 100) % 100 !== 0 ? 2 : 0; return n.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }) + "\u00a0€"; }
  function num(n) { return n.toLocaleString("es-ES", { maximumFractionDigits: n < 10 ? 1 : 0 }); }

  /* ---------- La cuenta clara ---------- */
  var calc = $("#calc");
  if (calc) {
    var P = { tienda: [60, 45, 2, 2, 0.5, 600], formacion: [300, 80, 1, 4, 8, 900], servicios: [900, 60, 1, 15, 20, 600] };
    var ids = ["ticket", "margen", "compras", "cierre", "coste", "gasto"], last = "", tocado = false;
    var v = function (k) { var i = $("#c-" + k); var n = parseFloat(String(i.value).replace(",", ".")); return isFinite(n) ? Math.min(Math.max(n, +i.min), +i.max) : null; };
    var run = function () {
      var x = {}, ok = true;
      ids.forEach(function (k) { x[k] = v(k); if (x[k] === null) ok = false; });
      if (!ok) return;
      var deja = x.ticket * x.margen / 100 * x.compras, cuesta = x.coste / (x.cierre / 100), queda = deja - cuesta, n = x.gasto / cuesta;
      var r = cuesta >= deja ? "no" : cuesta > deja / 3 ? "justo" : "si";
      var topeCoste = deja / 3 * x.cierre / 100, minCierre = x.coste / (deja / 3) * 100;
      $("#r-ticket").textContent = eur(x.ticket);
      $("#r-deja").textContent = eur(deja);
      $("#r-cuesta").textContent = "−" + eur(cuesta);
      $("#r-queda").textContent = (queda < 0 ? "−" : "+") + eur(Math.abs(queda));
      var st = $("#r-sello"), T = { no: "Primero, afina la oferta", justo: "Buen punto de partida", si: "Listo para crecer" };
      st.textContent = T[r]; st.className = "stamp " + r;
      if (last && last !== r) { void st.offsetWidth; st.classList.add("hit"); }
      last = r;
      var a, b;
      if (r === "no") a = "Hoy un cliente te deja " + eur(deja) + " y conseguirlo cuesta " + eur(cuesta) + ". El mayor avance está en el precio, el margen o el cierre, y ahí empieza la estrategia.";
      else if (r === "justo") a = "Ganas " + eur(queda) + " por cliente y tienes recorrido para ganar bastante más.";
      else a = "Te quedan " + eur(queda) + " por cliente. La publicidad tiene recorrido y puedes crecer con ella.";
      if (r === "si") b = "Con " + eur(x.gasto) + " al mes serían unos " + num(n) + " clientes y " + eur(n * queda) + " de margen después de anuncios.";
      else b = "Tu objetivo: " + (topeCoste >= 0.01 ? "bajar cada contacto a " + eur(topeCoste) : "subir lo que te deja cada cliente") + (minCierre <= 100 ? ", o que compren " + num(Math.ceil(minCierre * 10) / 10) + " de cada 100." : ".") + " Lo trabajamos con la oferta y el seguimiento.";
      $("#r-a").textContent = a; $("#r-b").textContent = b;
      if (tocado) try { sessionStorage.setItem(KEY, JSON.stringify({ t: T[r], s: "Compra media " + eur(x.ticket) + ", me deja " + eur(deja) + " por cliente, conseguirlo cuesta " + eur(cuesta) + ", quedan " + eur(queda) })); } catch (e) {}
      cuenta();
    };
    ids.forEach(function (k) {
      var i = $("#c-" + k), g = $("#g-" + k);
      i.addEventListener("input", function () { tocado = true; g.value = i.value; run(); });
      i.addEventListener("change", function () { var n = v(k); i.value = n === null ? g.value : n; g.value = i.value; run(); });
      g.addEventListener("input", function () { tocado = true; i.value = g.value; run(); });
    });
    $$(".pres button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".pres button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
        P[b.dataset.p].forEach(function (n, i) { $("#c-" + ids[i]).value = n; $("#g-" + ids[i]).value = n; });
        run();
      });
    });
    run();
  }

  /* ---------- Tres semanas con fechas ---------- */
  var sel = $("#inicio");
  if (sel) {
    var f = function (d, o) { return d.toLocaleDateString("es-ES", o); }, mas = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
    var lunes = mas(new Date(), 10); lunes.setHours(12, 0, 0, 0);
    var p = new Date(PRIMER_INICIO); p.setHours(12, 0, 0, 0);
    if (lunes < p) lunes = p;
    while (lunes.getDay() !== 1) lunes = mas(lunes, 1);
    sel.innerHTML = "";
    for (var i = 0; i < 8; i++) { var d = mas(lunes, 7 * i), o = document.createElement("option"); o.value = d.getTime(); o.textContent = "lunes " + f(d, { day: "numeric", month: "long" }); sel.appendChild(o); }
    var pinta = function () {
      var s = new Date(+sel.value);
      $$(".wk .d").forEach(function (e, i) { var a = mas(s, 7 * i); e.textContent = "Del " + f(a, { day: "numeric", month: "short" }).replace(".", "") + " al " + f(mas(a, 4), { day: "numeric", month: "short" }).replace(".", ""); });
      $("#fin").textContent = "el viernes " + f(mas(s, 18), { day: "numeric", month: "long" });
    };
    sel.addEventListener("change", pinta); pinta(); $(".pick").hidden = false;
  }
  var wk = $(".wk");
  if (wk) { if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { wk.classList.add("in"); io.disconnect(); } }, { threshold: 0.2 }); io.observe(wk); } else wk.classList.add("in"); }

  /* ---------- Reserva ---------- */
  function guardada() { try { return JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function cuenta() { var c = guardada(), li = $("#con-cuenta"), h = $("#h-cuenta"); if (!li) return; li.hidden = !c; h.value = c ? c.t + ". " + c.s : ""; }
  var form = $("#book");
  if (form) {
    var FIJOS = ["1-1", "6-1", "1-5", "15-8", "12-10", "1-11", "6-12", "8-12", "25-12"], dias = $("#dias"), dd = new Date(), n = 0;
    dd.setHours(12, 0, 0, 0); dias.innerHTML = "";
    while (n < 10) {
      dd.setDate(dd.getDate() + 1);
      if (dd.getDay() % 6 === 0 || FIJOS.indexOf(dd.getDate() + "-" + (dd.getMonth() + 1)) > -1) continue;
      var l = document.createElement("label"), largo = dd.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
      l.innerHTML = '<input type="radio" name="dia"><span><i style="font-style:normal"></i><b></b></span>';
      $("input", l).value = largo; $("input", l).setAttribute("aria-label", largo);
      $("i", l).textContent = dd.toLocaleDateString("es-ES", { weekday: "short" }).replace(".", ""); $("b", l).textContent = dd.getDate();
      dias.appendChild(l); n++;
    }
    cuenta();
    var msg = $("#msg"), err = function (t, e) { msg.textContent = t; msg.className = "msg err"; if (e) e.focus(); };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var via = (e.submitter && e.submitter.dataset.via) || "wa", fd = new FormData(form), g = function (k) { return (fd.get(k) || "").toString().trim(); };
      if (!g("dia") || !g("hora")) return err("Elige un día y una hora.", $("input[name=" + (g("dia") ? "hora" : "dia") + "]", form));
      if (!g("nombre")) return err("Dime tu nombre para saber con quién hablo.", form.nombre);
      if (!form.privacidad.checked) return err("Marca la casilla de privacidad para enviar la reserva.", form.privacidad);
      msg.className = "msg";
      if (via === "wa") {
        var t = "Hola Saúl, soy " + g("nombre") + (g("negocio") ? " (" + g("negocio") + ")" : "") + ". Quiero reservar la llamada de 40 minutos.\n\nDía: " + g("dia") + "\nHora: " + g("hora") + (g("cuenta") ? "\n\nMi cálculo: " + g("cuenta") : "");
        window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(t), "_blank", "noopener");
        msg.textContent = "Se ha abierto WhatsApp con tu reserva escrita. Solo te queda enviarla."; return;
      }
      if (!g("contacto")) return err("Déjame un email o un teléfono para responderte.", form.contacto);
      msg.textContent = "Enviando…";
      fetch(form.action, { method: "POST", body: fd, headers: { Accept: "application/json" } }).then(function (r) {
        if (!r.ok) throw 0; msg.textContent = "Recibida. Te escribo en menos de 24 horas para confirmarla."; form.reset(); cuenta();
      }).catch(function () { err("No se ha podido enviar. Prueba por WhatsApp o escríbeme a saulpoveda.marketing@gmail.com."); });
    });
  }
})();

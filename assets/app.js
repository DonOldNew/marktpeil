/* Menü + Formularversand. Kein Tracking, keine externen Aufrufe. */
(function () {
  "use strict";
  var head = document.getElementById("head");
  var btn = head && head.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = head.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var form = document.getElementById("leadform");
  if (!form) return;
  var msg = document.getElementById("formmsg");
  var kind = (form.querySelector('[name="formular"]') || {}).value || "";
  var es = kind.indexOf("-es") > -1;
  var T = es
    ? { wait: "Enviando…", bad: "Revisá los campos marcados.", err: "No se pudo enviar. Escribinos por correo.", send: "Enviar postulación", thanks: "../gracias/" }
    : { wait: "Wird gesendet…", bad: "Bitte die markierten Felder prüfen.", err: "Senden fehlgeschlagen. Schreiben Sie uns per E-Mail.", send: "Anfrage senden", thanks: "../danke/" };

  function show(cls, text) {
    if (!msg) return;
    msg.className = "formmsg " + cls;
    msg.textContent = text;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var submit = form.querySelector('button[type="submit"]');
    if (!form.checkValidity()) {
      show("err", T.bad);
      var first = form.querySelector(":invalid");
      if (first) first.focus();
      return;
    }
    var data = new FormData(form);
    // Honigtopf: von Menschen nie ausgefüllt
    if ((data.get("ort_zusatz") || data.get("ciudad_extra") || "") !== "") {
      window.location.href = T.thanks;
      return;
    }
    if (submit) { submit.disabled = true; submit.textContent = T.wait; }
    var payload = {};
    data.forEach(function (v, k) { payload[k] = typeof v === "string" ? v : ""; });
    fetch(form.getAttribute("action"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      window.location.href = T.thanks;
    }).catch(function () {
      if (submit) { submit.disabled = false; submit.textContent = T.send; }
      show("err", T.err);
    });
  });
})();

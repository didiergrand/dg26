/* Formulaires des pages au design sombre (diagnostic, rendez-vous) : envoi par diagnostic.php.
   DISPO_DEPART : première date de disponibilité. Elle avance de 2 semaines, 7 jours avant d'être atteinte. */
(function () {
  const DISPO_DEPART = "2026-11-11", INTERVALLE = 14, DELAI = 7;
  const [y, m, d] = DISPO_DEPART.split("-").map(Number), dispo = new Date(y, m - 1, d);
  const limite = new Date(); limite.setHours(0, 0, 0, 0); limite.setDate(limite.getDate() + DELAI);
  while (dispo <= limite) dispo.setDate(dispo.getDate() + INTERVALLE);
  document.querySelectorAll(".js-dispo").forEach(el => el.textContent = dispo.toLocaleDateString("fr-CH", { weekday: "long", day: "numeric", month: "long" }));
})();

(function () {
  const form = document.querySelector(".js-express, .js-mini"), box = form.parentElement;
  const msg = form.querySelector(".msg"), btn = form.querySelector("button[type=submit]"), txt = btn.querySelector(".js-label"), label = txt.textContent;
  const q = new URLSearchParams(location.search);
  const debut = Date.now(); // sert à écarter les robots qui envoient en moins de 3 secondes
  if (q.get("utm_campaign")) form.querySelector(".js-origine").value = "pub " + q.get("utm_campaign");

  const done = () => {
    form.hidden = true;
    const ok = box.querySelector(".diag-ok"); ok.hidden = false;
    ok.querySelector("h2").focus({ preventScroll: true });
    box.scrollIntoView({ block: "center" });
  };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    msg.textContent = "";
    form.querySelectorAll("[aria-invalid]").forEach(i => i.removeAttribute("aria-invalid"));
    const empty = [...form.querySelectorAll("[required]")].find(i => !i.value.trim());
    if (empty) { msg.textContent = "Merci de remplir ce champ : " + empty.parentElement.firstChild.textContent.trim().toLowerCase() + "."; empty.setAttribute("aria-invalid", "true"); empty.focus(); return; }
    if (form.email && !form.email.checkValidity()) { msg.textContent = "Merci d’indiquer un e-mail valable : c’est là que je vous envoie l’analyse."; form.email.setAttribute("aria-invalid", "true"); form.email.focus(); return; }
    btn.disabled = true; txt.textContent = "Envoi…";
    try {
      // Formulaire rempli très vite (remplissage automatique) : on attend, sinon le serveur le prend pour un robot
      const reste = 3200 - (Date.now() - debut);
      if (reste > 0) await new Promise(ok => setTimeout(ok, reste));
      const body = new FormData(form);
      body.append("duree", Date.now() - debut);
      const r = await fetch(form.getAttribute("action"), { method: "POST", body, headers: { Accept: "application/json" } });
      const data = await r.json();
      if (!data.ok) throw { serveur: data.message };
      done();
      if (window.fbq) fbq("track", "Lead", { content_name: form.dataset.lead });
      if (window.gtag) gtag("event", "generate_lead", { event_category: form.dataset.lead });
    } catch (err) {
      if (err && err.serveur) msg.textContent = err.serveur;
      else msg.innerHTML = "L’envoi n’a pas fonctionné. Vous pouvez aussi m’écrire à <a href=\"mailto:dg@digitalgarage.ch\">dg@digitalgarage.ch</a> ou appeler le <a href=\"tel:+41786535890\">078 653 58 90</a>.";
      btn.disabled = false; txt.textContent = label;
    }
  });
})();

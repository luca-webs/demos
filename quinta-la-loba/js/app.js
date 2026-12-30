/* Quinta La Loba · consulta, menús y nombre en espejos */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const val = (id) => $("#" + id).value.trim();
  const hoy = new Date(); $("#f-fecha").min = new Date(hoy - hoy.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  let mensaje = "";
  function armar() {
    const [a, m, dd] = val("f-fecha").split("-").map(Number), turno = $("input[name=turno]:checked")?.value, inv = parseInt(val("f-invitados"), 10), quien = val("n-input");
    let t = `¡Hola La Loba!${val("f-nombre") ? ` Soy ${val("f-nombre")}.` : ""} Quiero consultar por ${{ "Fiesta de 15": "una fiesta de 15", "Bautismo o comunión": "un bautismo o comunión", "Otro evento": "un evento" }[val("f-evento")] || (val("f-evento") ? `un ${val("f-evento").toLowerCase()}` : "un evento")}`;
    if (a) t += ` el ${new Date(a, m - 1, dd).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "")}`;
    if (inv > 0) t += `, para ${inv} invitados`;
    if (turno) t += `, turno ${turno}`;
    t += ".";
    if (val("f-menu")) t += ` Menú: ${val("f-menu")}.`;
    if (quien) t += ` Nombre para la mesa principal: ${quien}.`;
    if ($("#f-reunion").checked) t += " Me gustaría agendar una reunión informativa.";
    mensaje = t; $("#vista").textContent = t; $("#wa").href = "https://wa.me/5491133316726?text=" + encodeURIComponent(t);
  }
  function menu(v) {
    $$("[data-menu]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.menu === v))); $("#f-menu").value = v;
    $("#menu-txt").textContent = v ? `Anotado: ${v}. El detalle te lo pasan por WhatsApp.` : "Elegí uno y queda anotado en tu consulta. El detalle de cada menú te lo pasan por WhatsApp.";
    armar();
  }
  $$("[data-menu]").forEach((b) => b.addEventListener("click", () => menu(b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.menu)));
  $("#f-menu").addEventListener("change", (e) => menu(e.target.value));
  let espera; $("#n-input").addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(() => window.espejos.nombre(val("n-input") || "Sofi & Juan"), 130); armar(); });
  $("#form").addEventListener("input", armar); $("#form").addEventListener("submit", (e) => e.preventDefault());
  $("#copiar").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(mensaje); b.textContent = "Copiado"; } catch { b.textContent = "No se pudo copiar"; } setTimeout(() => { b.textContent = "Copiar"; }, 2000); });
  armar();
  // con el formulario en pantalla, el botón de arriba sobra
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => document.documentElement.classList.toggle("en-form", e.isIntersecting), { rootMargin: "0px 0px -45% 0px" }).observe($("#form"));
})();

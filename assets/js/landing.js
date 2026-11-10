/* Portafolio de Cristian Castelblanco | comportamiento de la Landing Page */
(function () {
  "use strict";

  var root = document.documentElement;
  var header = document.querySelector("[data-header]");

  /* ---------- Tema claro / oscuro ---------- */
  var themeBtn = document.querySelector("[data-theme-toggle]");

  function currentTheme() {
    return (
      root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    );
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = currentTheme() === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("cc-theme", next); } catch (e) {}
      syncThemeButton();
    });
    syncThemeButton();
  }

  /* ---------- Menus desplegables ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-menu]"));

  function setOpen(item, open) {
    var trigger = item.querySelector("[data-menu-trigger]");
    item.classList.toggle("is-open", open);
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
  }

  function closeAll(except) {
    items.forEach(function (item) {
      if (item !== except) setOpen(item, false);
    });
  }

  items.forEach(function (item) {
    var trigger = item.querySelector("[data-menu-trigger]");
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      var willOpen = !item.classList.contains("is-open");
      closeAll(item);
      setOpen(item, willOpen);
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-menu]")) closeAll();
    // cualquier enlace dentro de un menu lo cierra (y cierra el cajon movil)
    if (e.target.closest(".menu a, .nav__link")) {
      closeAll();
      setNavOpen(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openItem = items.filter(function (i) { return i.classList.contains("is-open"); })[0];
    closeAll();
    if (openItem) {
      var t = openItem.querySelector("[data-menu-trigger]");
      if (t) t.focus();
    }
    setNavOpen(false);
  });

  // Si el foco sale de un menu abierto con el teclado, se cierra
  items.forEach(function (item) {
    item.addEventListener("focusout", function (e) {
      if (!item.contains(e.relatedTarget)) setOpen(item, false);
    });
  });

  /* ---------- Cajon de navegacion en movil ---------- */
  var navToggle = document.querySelector("[data-nav-toggle]");

  function setNavOpen(open) {
    if (!header || !navToggle) return;
    header.classList.toggle("is-nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNavOpen(!header.classList.contains("is-nav-open"));
    });
  }

  /* ---------- Borde de la cabecera al hacer scroll (sin listener de scroll) ---------- */
  if (header && "IntersectionObserver" in window) {
    var sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;";
    document.body.insertBefore(sentinel, document.body.firstChild);
    new IntersectionObserver(function (entries) {
      header.classList.toggle("is-stuck", !entries[0].isIntersecting);
    }).observe(sentinel);
  }

  /* ---------- Revelado de secciones al entrar en pantalla ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reveals.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
      );
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Copiar correo ---------- */
  var live = document.querySelector("[data-live]");

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var label = btn.querySelector("[data-copy-label]");
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function (ok) {
        if (label) label.textContent = ok ? "Copiado" : "Copia manual";
        btn.classList.toggle("is-done", ok);
        if (live) live.textContent = ok ? "Correo copiado al portapapeles" : "No se pudo copiar el correo";
        setTimeout(function () {
          if (label) label.textContent = "Copiar";
          btn.classList.remove("is-done");
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });
})();

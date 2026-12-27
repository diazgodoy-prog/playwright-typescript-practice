// Menú en celular: botón ☰ que muestra u oculta la navegación (hasta 900 px de ancho).
(() => {
  const header = document.querySelector("header");
  const nav = header && header.querySelector("nav");
  if (!nav) return;
  if (!nav.id) nav.id = "menu-principal";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "nav-toggle";
  toggle.dataset.test = "nav-toggle";
  toggle.setAttribute("aria-controls", nav.id);
  toggle.innerHTML = '<span class="nav-toggle__bars" aria-hidden="true"></span><span class="nav-toggle__text">Menú</span>';
  nav.before(toggle);
  document.documentElement.classList.add("has-nav-toggle");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  setOpen(false);
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

const dropdowns = [...document.querySelectorAll("nav details.measurements-menu")];

for (const dropdown of dropdowns) {
  const summary = dropdown.querySelector("summary");
  summary.addEventListener("click", (event) => {
    event.preventDefault();
    const shouldOpen = !dropdown.open;
    for (const menu of dropdowns) {
      menu.open = menu === dropdown && shouldOpen;
    }
  });

  dropdown.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dropdown.open) {
      event.preventDefault();
      dropdown.open = false;
      summary.focus();
    }
  });
}

// Center the logo in the space between the header edge and the first menu item.
const siteHeader = document.querySelector("header");
const headerLogo = siteHeader.querySelector(".brand");
const headerMenu = siteHeader.querySelector("nav");

function positionHeaderLogo() {
  const offset = Number.parseFloat(headerLogo.style.getPropertyValue("--logo-offset")) || 0;
  const logo = headerLogo.getBoundingClientRect();
  const menu = headerMenu.getBoundingClientRect();
  const header = siteHeader.getBoundingClientRect();
  const firstLink = headerMenu.querySelector("a").getBoundingClientRect();
  const centered = menu.top < logo.bottom && menu.bottom > logo.top;
  const target = (header.left + firstLink.left) / 2;
  const currentCenter = logo.left + logo.width / 2 - offset;
  headerLogo.style.setProperty("--logo-offset", centered ? (target - currentCenter) + "px" : "0px");
}

const headerResize = new ResizeObserver(positionHeaderLogo);
for (const part of [siteHeader, headerLogo, headerMenu]) headerResize.observe(part);
positionHeaderLogo();


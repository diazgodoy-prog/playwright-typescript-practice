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


const rentalSearch = document.getElementById("rental-search");
const rentalStatus = document.getElementById("rental-status");
const groups = [...document.querySelectorAll("[data-rental-group]")].map((group) => ({
  group,
  items: [...group.querySelectorAll("[data-rental-item]")].map((card) => ({
    card,
    text: normalize(card.textContent + " " + card.dataset.keywords)
  }))
}));

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();
}

function filterCatalog() {
  const query = normalize(rentalSearch.value);
  const terms = query ? query.split(/\s+/) : [];
  let total = 0;
  for (const { group, items } of groups) {
    let count = 0;
    for (const { card, text } of items) {
      const matches = terms.every((term) => text.includes(term));
      card.hidden = !matches;
      if (matches) count += 1;
    }
    group.hidden = count === 0;
    total += count;
  }
  rentalStatus.textContent = total === 0 ? "No encontramos equipos o accesorios con esa búsqueda." :
    total === 1 ? "1 resultado" : total + " resultados";
}
rentalSearch.addEventListener("input", filterCatalog);
filterCatalog();

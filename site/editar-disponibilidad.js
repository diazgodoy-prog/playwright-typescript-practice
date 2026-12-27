const form = document.querySelector("#editor-fechas");
const list = document.querySelector("#fechas-editables");
const status = document.querySelector("#estado-fechas");
const dates = new Set(window.fechasDisponibles || []);

function render() {
  list.replaceChildren();
  for (const date of [...dates].sort()) {
    const item = document.createElement("li");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Quitar";
    remove.setAttribute("aria-label", "Quitar " + date);
    remove.addEventListener("click", () => {
      dates.delete(date);
      render();
      status.textContent = "Fecha retirada. Descarga el archivo para aplicar el cambio al sitio.";
    });
    item.append(date.split("-").reverse().join("/") + " ", remove);
    list.append(item);
  }
  if (!dates.size) status.textContent = "Todavía no hay fechas habilitadas.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  dates.add(form.elements.fecha.value);
  render();
  status.textContent = "Fecha agregada. Descarga el archivo para aplicar el cambio al sitio.";
  form.reset();
});

document.querySelector("#descargar-fechas").addEventListener("click", () => {
  const source = "window.fechasDisponibles = " + JSON.stringify([...dates].sort(), null, 2) + ";\n";
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "disponibilidad.js";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

render();

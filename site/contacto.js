const dateField = document.querySelector("#fecha-servicio");
const dateHelp = document.querySelector("#fecha-ayuda");
const dateList = document.querySelector("#fechas-disponibles");
const today = new Intl.DateTimeFormat("fr-CA", {
  timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit"
}).formatToParts(new Date());
const dateParts = Object.fromEntries(today.map(({ type, value }) => [type, value]));
const todayISO = [dateParts.year, dateParts.month, dateParts.day].join("-");
const availableDates = [...new Set(window.fechasDisponibles || [])]
  .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= todayISO)
  .sort();

dateField.min = todayISO;
if (availableDates.length) {
  dateHelp.textContent = "Elige una de las fechas habilitadas. La confirmaremos al coordinar el servicio.";
  dateList.hidden = false;
  for (const date of availableDates) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = date.split("-").reverse().join("/");
    button.addEventListener("click", () => {
      dateField.value = date;
      dateField.setCustomValidity("");
    });
    item.append(button);
    dateList.append(item);
  }

  dateField.addEventListener("input", () => {
    const allowed = !dateField.value || availableDates.includes(dateField.value);
    dateField.setCustomValidity(allowed ? "" : "Selecciona una fecha habilitada de la lista.");
  });
}


const contactForm = document.getElementById("contact-form");
const requestedSubject = new URLSearchParams(window.location.search).get("asunto");
const subjectField = contactForm.elements.asunto;
if ([...subjectField.options].some((option) => option.value === requestedSubject)) {
  subjectField.value = requestedSubject;
}

const requestedEquipment = new URLSearchParams(window.location.search).get("equipo");
if (requestedSubject === "Arriendo de equipos" && requestedEquipment) {
  contactForm.elements.mensaje.value = "Equipo o accesorio: " + requestedEquipment.slice(0, 120) + "\n";
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(contactForm);
  const subject = values.get("asunto");
  const body = [
    "Nombre: " + values.get("nombre"),
    "Correo: " + values.get("email"),
    "Teléfono: " + (values.get("telefono").trim() || "Sin indicar"),
    "Ciudad o comuna: " + values.get("ubicacion"),
    "Fecha preferida: " + ((values.get("fecha") || "").split("-").reverse().join("/") || "Sin preferencia"),
    "",
    values.get("mensaje")
  ].join("\r\n");
  window.location.href = "mailto:contacto@astudilloingenieria.cl?subject=" +
    encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
});





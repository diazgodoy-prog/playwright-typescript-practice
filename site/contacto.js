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

const WHATSAPP_NUMBER = "56987429762";
const CONTACT_EMAIL = "contacto@astudilloingenieria.cl";
const resultBox = document.getElementById("contact-result");
const resultText = document.getElementById("contact-result-text");
const copyButton = document.getElementById("copy-message");
let lastMessage = "";

function buildMessage(values) {
  return [
    "Hola, quiero cotizar: " + values.get("asunto"),
    "",
    "Nombre: " + values.get("nombre"),
    "Correo: " + values.get("email"),
    "Teléfono: " + (values.get("telefono").trim() || "Sin indicar"),
    "Ciudad o comuna: " + values.get("ubicacion"),
    "Fecha preferida: " + ((values.get("fecha") || "").split("-").reverse().join("/") || "Sin preferencia"),
    "",
    values.get("mensaje")
  ].join("\n");
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(contactForm);
  const channel = event.submitter && event.submitter.value === "correo" ? "correo" : "whatsapp";
  lastMessage = buildMessage(values);

  if (channel === "whatsapp") {
    const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lastMessage);
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null;
    else window.location.href = url;
    resultText.textContent = "Abrimos WhatsApp con tu mensaje listo. Solo presiona enviar. Si no se abrió, copia el mensaje y envíalo al +56 9 8742 9762.";
  } else {
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" +
      encodeURIComponent(values.get("asunto")) + "&body=" + encodeURIComponent(lastMessage.replace(/\n/g, "\r\n"));
    resultText.textContent = "Abrimos tu aplicación de correo con el mensaje listo. Si no se abrió, copia el mensaje y envíalo a " + CONTACT_EMAIL + ".";
  }
  resultBox.hidden = false;
  copyButton.textContent = "Copiar mensaje";
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(lastMessage);
    copyButton.textContent = "Mensaje copiado ✓";
  } catch {
    const area = document.createElement("textarea");
    area.value = lastMessage;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    copyButton.textContent = "Mensaje copiado ✓";
  }
});

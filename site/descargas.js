const deliveries = [
  { codigo: "AI-VLF-001", factura: "1001", servicio: "Ensayos VLF", page: "entrega-vlf.html" },
  { codigo: "AI-PLANO-002", boleta: "2002", servicio: "Proyecto de planos eléctricos", page: "entrega-planos.html" }
];
const form = document.getElementById("search-delivery");
const status = document.getElementById("delivery-status");
const result = document.getElementById("delivery-result");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  result.replaceChildren();
  const type = form.elements.tipo.value;
  const value = form.elements.identificador.value.trim().toUpperCase();
  const delivery = deliveries.find((item) => item[type] === value);
  if (!delivery) {
    status.textContent = "No se encontró una entrega de prueba con ese identificador.";
    return;
  }

  status.textContent = "Entrega de prueba encontrada · " + delivery.servicio;
  const link = document.createElement("a");
  link.className = "button";
  link.href = delivery.page;
  link.textContent = "Abrir documentos";
  result.append(link);
});

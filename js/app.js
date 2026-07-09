const meses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const mes = document.getElementById("mes");
const anio = document.getElementById("anio");
const bankroll = document.getElementById("bankroll");
const calendario = document.getElementById("calendario");
const tituloMes = document.getElementById("tituloMes");

const modal = document.getElementById("modal");
const cerrarModal = document.getElementById("cerrarModal");
const tituloDia = document.getElementById("tituloDia");
const btnMostrarForm = document.getElementById("btnMostrarForm");
const formulario = document.getElementById("formulario");
const listaApuestas = document.getElementById("listaApuestas");

const evento = document.getElementById("evento");
const casa = document.getElementById("casa");
const apostado = document.getElementById("apostado");
const cuota = document.getElementById("cuota");
const estado = document.getElementById("estado");
const cobrado = document.getElementById("cobrado");
const observacion = document.getElementById("observacion");
const editando = document.getElementById("editando");

let datos = {};
let diaActual = null;

meses.forEach((m, i) => {
  const option = document.createElement("option");
  option.value = i;
  option.textContent = m;
  mes.appendChild(option);
});

const hoy = new Date();
mes.value = hoy.getMonth();
anio.value = hoy.getFullYear();

function clave() {
  return `betmanager_${anio.value}_${mes.value}`;
}

function cargar() {
  const guardado = localStorage.getItem(clave());
  datos = guardado ? JSON.parse(guardado) : { bankroll: "", dias: {} };
  bankroll.value = datos.bankroll || "";
  pintarCalendario();
  calcularMes();
}

function guardar() {
  datos.bankroll = bankroll.value;
  localStorage.setItem(clave(), JSON.stringify(datos));
}

function diasDelMes() {
  return new Date(Number(anio.value), Number(mes.value) + 1, 0).getDate();
}

function primerDiaSemana() {
  let dia = new Date(Number(anio.value), Number(mes.value), 1).getDay();
  return dia === 0 ? 6 : dia - 1;
}

function pintarCalendario() {
  calendario.innerHTML = "";
  tituloMes.textContent = `${meses[mes.value]} ${anio.value}`;

  for (let i = 0; i < primerDiaSemana(); i++) {
    const vacio = document.createElement("div");
    vacio.className = "vacio";
    calendario.appendChild(vacio);
  }

  for (let d = 1; d <= diasDelMes(); d++) {
    const apuestas = datos.dias[d] || [];
    const ganancia = apuestas.reduce((acc, ap) => acc + calcularGanancia(ap), 0);

    const div = document.createElement("div");
    div.className = "dia";
    div.innerHTML = `
      <div class="numero">${d}</div>
      <div class="detalle-dia">
        ${apuestas.length === 0 
          ? `<span class="neutro">Sin datos</span>` 
          : `
            <span class="${ganancia >= 0 ? "positivo" : "negativo"}">
              S/ ${ganancia.toFixed(2)}
            </span>
            <span>🎯 ${apuestas.length} apuesta(s)</span>
          `}
      </div>
    `;

    div.addEventListener("click", () => abrirDia(d));
    calendario.appendChild(div);
  }
}

function abrirDia(dia) {
  diaActual = dia;
  modal.classList.add("activo");
  formulario.classList.add("oculto");
  limpiarFormulario();
  pintarDia();
}

function pintarDia() {
  const apuestas = datos.dias[diaActual] || [];
  const ganancia = apuestas.reduce((acc, ap) => acc + calcularGanancia(ap), 0);

  tituloDia.textContent = `${diaActual} de ${meses[mes.value]} de ${anio.value}`;
  document.getElementById("gananciaDia").textContent = `S/ ${ganancia.toFixed(2)}`;
  document.getElementById("cantidadDia").textContent = apuestas.length;

  listaApuestas.innerHTML = "";

  if (apuestas.length === 0) {
    listaApuestas.innerHTML = `<p class="neutro">No hay apuestas registradas en este día.</p>`;
    return;
  }

  apuestas.forEach(ap => {
    const gan = calcularGanancia(ap);

    const card = document.createElement("div");
    card.className = "apuesta";
    card.innerHTML = `
      <h3>${ap.evento}</h3>
      <p>🏠 Casa: ${ap.casa || "Sin indicar"}</p>
      <p>💵 Apostado: S/ ${Number(ap.apostado || 0).toFixed(2)}</p>
      <p>📈 Cuota: ${ap.cuota || "-"}</p>
      <p>📌 Estado: ${ap.estado}</p>
      <p>💰 Cobrado: S/ ${Number(ap.cobrado || 0).toFixed(2)}</p>
      <p class="${gan >= 0 ? "positivo" : "negativo"}">Resultado: S/ ${gan.toFixed(2)}</p>
      ${ap.observacion ? `<p>📝 ${ap.observacion}</p>` : ""}
      <div class="acciones">
        <button class="editar" onclick="editarApuesta('${ap.id}')">Editar</button>
        <button class="eliminar" onclick="eliminarApuesta('${ap.id}')">Eliminar</button>
      </div>
    `;
    listaApuestas.appendChild(card);
  });
}

function calcularGanancia(ap) {
  const monto = Number(ap.apostado) || 0;
  const cobro = Number(ap.cobrado) || 0;

  if (ap.estado === "Pendiente") return 0;
  if (ap.estado === "Perdida") return -monto;
  return cobro - monto;
}

function calcularMes() {
  let totalApostado = 0;
  let totalCobrado = 0;
  let ganancia = 0;
  let cantidad = 0;

  Object.values(datos.dias || {}).forEach(lista => {
    lista.forEach(ap => {
      if (ap.estado !== "Pendiente") {
        totalApostado += Number(ap.apostado) || 0;
        totalCobrado += Number(ap.cobrado) || 0;
        ganancia += calcularGanancia(ap);
      }
      cantidad++;
    });
  });

  const bank = Number(bankroll.value) || 0;
  const balance = bank + ganancia;
  const roi = totalApostado > 0 ? (ganancia / totalApostado) * 100 : 0;

  document.getElementById("balance").textContent = `S/ ${balance.toFixed(2)}`;
  document.getElementById("gananciaMes").textContent = `S/ ${ganancia.toFixed(2)}`;
  document.getElementById("totalApostado").textContent = `S/ ${totalApostado.toFixed(2)}`;
  document.getElementById("roi").textContent = `${roi.toFixed(2)}%`;
}

function limpiarFormulario() {
  editando.value = "";
  evento.value = "";
  casa.value = "";
  apostado.value = "";
  cuota.value = "";
  estado.value = "Pendiente";
  cobrado.value = "";
  observacion.value = "";
}

function calcularCobradoAutomatico() {
  const monto = Number(apostado.value) || 0;
  const c = Number(cuota.value) || 0;

  if (estado.value === "Ganada") cobrado.value = (monto * c).toFixed(2);
  if (estado.value === "Perdida") cobrado.value = "0.00";
  if (estado.value === "Pendiente") cobrado.value = "";
}

formulario.addEventListener("submit", e => {
  e.preventDefault();

  if (!evento.value || !apostado.value) {
    alert("Completa al menos el evento y el monto apostado.");
    return;
  }

  if (!datos.dias[diaActual]) datos.dias[diaActual] = [];

  const nuevaApuesta = {
    id: editando.value || Date.now().toString(),
    evento: evento.value,
    casa: casa.value,
    apostado: apostado.value,
    cuota: cuota.value,
    estado: estado.value,
    cobrado: cobrado.value,
    observacion: observacion.value
  };

  if (editando.value) {
    const index = datos.dias[diaActual].findIndex(ap => ap.id === editando.value);
    datos.dias[diaActual][index] = nuevaApuesta;
  } else {
    datos.dias[diaActual].push(nuevaApuesta);
  }

  guardar();
  limpiarFormulario();
  formulario.classList.add("oculto");
  pintarDia();
  pintarCalendario();
  calcularMes();
});

function editarApuesta(id) {
  const ap = datos.dias[diaActual].find(a => a.id === id);

  editando.value = ap.id;
  evento.value = ap.evento;
  casa.value = ap.casa;
  apostado.value = ap.apostado;
  cuota.value = ap.cuota;
  estado.value = ap.estado;
  cobrado.value = ap.cobrado;
  observacion.value = ap.observacion;

  formulario.classList.remove("oculto");
}

function eliminarApuesta(id) {
  if (!confirm("¿Eliminar esta apuesta?")) return;

  datos.dias[diaActual] = datos.dias[diaActual].filter(ap => ap.id !== id);

  guardar();
  pintarDia();
  pintarCalendario();
  calcularMes();
}

btnMostrarForm.addEventListener("click", () => {
  limpiarFormulario();
  formulario.classList.toggle("oculto");
});

cerrarModal.addEventListener("click", () => {
  modal.classList.remove("activo");
});

mes.addEventListener("change", cargar);
anio.addEventListener("change", cargar);

bankroll.addEventListener("input", () => {
  guardar();
  calcularMes();
});

apostado.addEventListener("input", calcularCobradoAutomatico);
cuota.addEventListener("input", calcularCobradoAutomatico);
estado.addEventListener("change", calcularCobradoAutomatico);

cargar();
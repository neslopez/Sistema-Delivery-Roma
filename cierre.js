document.addEventListener('DOMContentLoaded', iniciarCierre);

let ventasDelDia = [];

/* ===================== INICIO ===================== */

function iniciarCierre(){
  cargarProductos();
  mostrarFechaActual();

  document.getElementById('btnAgregarVenta').addEventListener('click', agregarVenta);
  document.getElementById('btnCerrarCaja').addEventListener('click', cerrarCaja);
}

/* ===================== FECHA ===================== */

function mostrarFechaActual(){
  const hoy = new Date();
  const fecha = hoy.toLocaleDateString('es-AR');
  document.getElementById('fechaCierre').innerText = 'Fecha: ' + fecha;
}

/* ===================== PRODUCTOS ===================== */

function cargarProductos(){
  const select = document.getElementById('productoSelect');
  select.innerHTML = '';

  const recetas = JSON.parse(localStorage.getItem('recetas') || '[]');

  recetas.forEach(r => {
    const option = document.createElement('option');
    option.value = r.id;
    option.textContent = r.nombre;
    select.appendChild(option);
  });
}

/* ===================== VENTAS ===================== */

function agregarVenta(){
  const productoId = document.getElementById('productoSelect').value;
  const cantidad = parseInt(document.getElementById('cantidadVenta').value) || 1;

  const recetas = JSON.parse(localStorage.getItem('recetas') || '[]');
  const receta = recetas.find(r => r.id == productoId);
  if(!receta) return;

  ventasDelDia.push({
    id: Date.now(),
    nombre: receta.nombre,
    cantidad,
    precioVenta: receta.venta,
    costo: receta.total,
    ganancia: receta.gananciaReal
  });

  renderVentas();
  calcularTotales();
}

function renderVentas(){
  const ul = document.getElementById('listaVentas');
  ul.innerHTML = '';

  ventasDelDia.forEach(v => {
    const li = document.createElement('li');
    li.className = 'item';

    li.innerHTML = `
      <div>
        <div class="producto">${v.cantidad} x ${v.nombre}</div>
        <div class="valores">
          Venta: $${(v.precioVenta * v.cantidad).toFixed(2)}<br>
          Costo: $${(v.costo * v.cantidad).toFixed(2)}<br>
          Ganancia: $${(v.ganancia * v.cantidad).toFixed(2)}
        </div>
      </div>
      <button onclick="eliminarVenta(${v.id})">X</button>
    `;
    ul.appendChild(li);
  });
}

function eliminarVenta(id){
  ventasDelDia = ventasDelDia.filter(v => v.id !== id);
  renderVentas();
  calcularTotales();
}

/* ===================== TOTALES ===================== */

function calcularTotales(){
  let totalVentas = 0;
  let totalCostos = 0;
  let totalGanancia = 0;

  ventasDelDia.forEach(v => {
    totalVentas += v.precioVenta * v.cantidad;
    totalCostos += v.costo * v.cantidad;
    totalGanancia += v.ganancia * v.cantidad;
  });

  document.getElementById('totalVentas').innerText = totalVentas.toFixed(2);
  document.getElementById('totalCostos').innerText = totalCostos.toFixed(2);
  document.getElementById('totalGanancia').innerText = totalGanancia.toFixed(2);
}

/* ===================== PDF + CIERRE ===================== */

function cerrarCaja(){
  if(ventasDelDia.length === 0){
    alert('No hay ventas cargadas');
    return;
  }

  const cierre = {
    fecha: new Date().toLocaleDateString('es-AR'),
    ventas: ventasDelDia,
    totalVentas: document.getElementById('totalVentas').innerText,
    totalCostos: document.getElementById('totalCostos').innerText,
    totalGanancia: document.getElementById('totalGanancia').innerText
  };

  generarPDF(cierre);

  alert('Caja cerrada y PDF generado');

  ventasDelDia = [];
  renderVentas();
  calcularTotales();
}

/* ===================== PDF ===================== */

function generarPDF(cierre){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let y = 10;

  doc.setFontSize(16);
  doc.text('DELIVERY ROMA', 10, y); y+=10;
  doc.setFontSize(12);
  doc.text('Cierre de caja', 10, y); y+=8;
  doc.text('Fecha: ' + cierre.fecha, 10, y); y+=10;

  doc.line(10, y, 200, y); y+=6;

  cierre.ventas.forEach(v=>{
    doc.text(`${v.cantidad} x ${v.nombre}`,10,y); y+=6;
    doc.text(`Venta: $${(v.precioVenta*v.cantidad).toFixed(2)}`,14,y); y+=5;
    doc.text(`Costo: $${(v.costo*v.cantidad).toFixed(2)}`,14,y); y+=5;
    doc.text(`Ganancia: $${(v.ganancia*v.cantidad).toFixed(2)}`,14,y); y+=8;
  });

  doc.line(10, y, 200, y); y+=8;

  doc.text(`TOTAL VENTAS: $${cierre.totalVentas}`,10,y); y+=6;
  doc.text(`TOTAL COSTOS: $${cierre.totalCostos}`,10,y); y+=6;
  doc.text(`GANANCIA TOTAL: $${cierre.totalGanancia}`,10,y);

  doc.save(`cierre_${cierre.fecha.replaceAll('/','-')}.pdf`);
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
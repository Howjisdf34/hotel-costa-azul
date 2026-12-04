// =====================================================
//  HOTEL COSTA AZUL - Segunda etapa
//  Lógica de la página: catálogo, favoritos, reservaciones,
//  historial, estadísticas y modo oscuro.
// =====================================================

// 0. DATOS DE LAS HABITACIONES (nuestro pequeño "catálogo")
const habitaciones = [
    {
        id: "sencilla",
        nombre: "Habitación Sencilla",
        descripcion: "Ideal para 1 o 2 personas. Cuenta con cama matrimonial, baño privado y televisión.",
        capacidad: 2,
        precioBaja: 950,
        precioAlta: 1250,
        cupo: 4,
        imagen: "img/sencilla.jpg"
    },
    {
        id: "doble",
        nombre: "Habitación Doble",
        descripcion: "Equipada con dos camas matrimoniales, balcón pequeño y frigobar para mayor comodidad.",
        capacidad: 4,
        precioBaja: 1400,
        precioAlta: 1800,
        cupo: 4,
        imagen: "img/doble.jpg"
    },
    {
        id: "familiar",
        nombre: "Suite Familiar",
        descripcion: "Espacio amplio para hasta 5 personas con sala de estar y vista directa al jardín.",
        capacidad: 5,
        precioBaja: 2100,
        precioAlta: 2650,
        cupo: 2,
        imagen: "img/familiar.jpg"
    },
    {
        id: "ejecutiva",
        nombre: "Habitación Ejecutiva",
        descripcion: "Cama king size, escritorio de trabajo y vista a la ciudad. Pensada para viajes de negocios.",
        capacidad: 2,
        precioBaja: 1250,
        precioAlta: 1600,
        cupo: 3,
        imagen: "img/ejecutiva.jpg"
    },
    {
        id: "junior",
        nombre: "Junior Suite",
        descripcion: "Cama king size, sofá cama y decoración moderna con cuadros de artistas locales.",
        capacidad: 3,
        precioBaja: 1750,
        precioAlta: 2200,
        cupo: 2,
        imagen: "img/junior.jpg"
    },
    {
        id: "panoramica",
        nombre: "Suite Panorámica",
        descripcion: "Suite grande con ventanales de piso a techo, regadera de cristal y vista panorámica.",
        capacidad: 2,
        precioBaja: 2600,
        precioAlta: 3300,
        cupo: 1,
        imagen: "img/vistamar.jpg"
    }
];

// Nombres de las claves que usamos en localStorage
const CLAVE_FAVORITOS = "costaazul_favoritos";
const CLAVE_RESERVAS = "costaazul_reservaciones";
const CLAVE_TEMA = "costaazul_tema";

let noches = 1;
let soloFavoritos = false;


// ----- Funciones de ayuda -----

// Lee un arreglo guardado en localStorage (si no hay nada regresa [])
function leerGuardado(clave) {
    try {
        const texto = localStorage.getItem(clave);
        return texto ? JSON.parse(texto) : [];
    } catch (error) {
        return [];
    }
}

function guardar(clave, datos) {
    try {
        localStorage.setItem(clave, JSON.stringify(datos));
    } catch (error) {
        notificar("No se pudo guardar la información en este navegador.");
    }
}

// Da formato de dinero: 1250 -> $1,250 MXN
function dinero(cantidad) {
    return "$" + cantidad.toLocaleString("es-MX") + " MXN";
}

// Convierte "2026-12-20" en una fecha sin problemas de zona horaria
function textoAFecha(texto) {
    const partes = texto.split("-");
    return new Date(partes[0], partes[1] - 1, partes[2]);
}

// Convierte una fecha a "20/12/2026"
function fechaBonita(fecha) {
    return fecha.toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// Fecha de hoy en formato "AAAA-MM-DD" (para el input date)
function hoyTexto() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
    return hoy.getFullYear() + "-" + mes + "-" + dia;
}

function buscarHabitacion(id) {
    return habitaciones.find(function(h) { return h.id === id; });
}

// Mensaje pequeño que aparece abajo a la derecha por 3 segundos
let temporizador;
function notificar(texto) {
    const caja = document.getElementById("notificacion");
    caja.innerText = texto;
    caja.classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(function() {
        caja.classList.remove("visible");
    }, 3000);
}


// =====================================================
// 1. CATÁLOGO: BUSCADOR Y FILTROS EN TIEMPO REAL
// =====================================================
function dibujarTarjetas() {
    const contenedor = document.getElementById("contenedor-tarjetas");
    const favoritos = leerGuardado(CLAVE_FAVORITOS);
    contenedor.innerHTML = "";

    habitaciones.forEach(function(hab) {
        const marcado = favoritos.includes(hab.id);
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta";
        tarjeta.dataset.id = hab.id;
        tarjeta.innerHTML =
            '<div class="tarjeta-foto">' +
                '<img src="' + hab.imagen + '" alt="' + hab.nombre + '">' +
                '<button type="button" class="boton-favorito ' + (marcado ? "marcado" : "") + '" title="Agregar a favoritos" onclick="alternarFavorito(\'' + hab.id + '\')">♥</button>' +
            '</div>' +
            '<div class="tarjeta-contenido">' +
                '<h3>' + hab.nombre + '</h3>' +
                '<p>' + hab.descripcion + '</p>' +
                '<div class="datos-tarjeta">' +
                    '<span>👤 Hasta ' + hab.capacidad + ' personas</span>' +
                    '<span class="precio">Desde ' + dinero(hab.precioBaja) + '</span>' +
                '</div>' +
                '<button type="button" class="boton" onclick="apartar(\'' + hab.id + '\')">Apartar</button>' +
            '</div>';
        contenedor.appendChild(tarjeta);
    });

    filtrarHabitaciones();
}

function filtrarHabitaciones() {
    const texto = document.getElementById("buscador").value.trim().toLowerCase();
    const capacidad = parseInt(document.getElementById("filtro-capacidad").value);
    const precioMax = parseInt(document.getElementById("filtro-precio").value);
    const favoritos = leerGuardado(CLAVE_FAVORITOS);
    let visibles = 0;

    habitaciones.forEach(function(hab) {
        const tarjeta = document.querySelector('.tarjeta[data-id="' + hab.id + '"]');
        const textoTarjeta = (hab.nombre + " " + hab.descripcion).toLowerCase();

        let mostrar = true;
        if (texto !== "" && !textoTarjeta.includes(texto)) mostrar = false;
        if (capacidad === 2 && hab.capacidad > 2) mostrar = false;
        if (capacidad > 2 && hab.capacidad < capacidad) mostrar = false;
        if (precioMax > 0 && hab.precioBaja > precioMax) mostrar = false;
        if (soloFavoritos && !favoritos.includes(hab.id)) mostrar = false;

        tarjeta.style.display = mostrar ? "flex" : "none";
        if (mostrar) visibles++;
    });

    // Aviso cuando no hay coincidencias
    document.getElementById("sin-resultados").style.display = visibles === 0 ? "block" : "none";
}


// =====================================================
// 2. FAVORITOS QUE SE GUARDAN
// =====================================================
function alternarFavorito(id) {
    let favoritos = leerGuardado(CLAVE_FAVORITOS);
    const hab = buscarHabitacion(id);

    if (favoritos.includes(id)) {
        favoritos = favoritos.filter(function(f) { return f !== id; });
        notificar(hab.nombre + " se quitó de favoritos");
    } else {
        favoritos.push(id);
        notificar(hab.nombre + " se agregó a favoritos ♥");
    }

    guardar(CLAVE_FAVORITOS, favoritos);

    // Cambiar el color del corazón sin volver a dibujar todo
    const boton = document.querySelector('.tarjeta[data-id="' + id + '"] .boton-favorito');
    boton.classList.toggle("marcado");

    actualizarContadorFavoritos();
    filtrarHabitaciones();
}

function actualizarContadorFavoritos() {
    const total = leerGuardado(CLAVE_FAVORITOS).length;
    document.getElementById("btn-favoritos").innerText = "♥ Favoritos (" + total + ")";
}

function verSoloFavoritos() {
    soloFavoritos = !soloFavoritos;
    document.getElementById("btn-favoritos").classList.toggle("activo", soloFavoritos);
    filtrarHabitaciones();
}


// =====================================================
// 3. RESERVACIÓN CON CÁLCULO POR TEMPORADA
// =====================================================

// Temporada alta: del 15 de diciembre al 6 de enero, julio y agosto
function esTemporadaAlta(fecha) {
    const mes = fecha.getMonth() + 1;
    const dia = fecha.getDate();
    if (mes === 7 || mes === 8) return true;
    if (mes === 12 && dia >= 15) return true;
    if (mes === 1 && dia <= 6) return true;
    return false;
}

// Calcula el total sumando noche por noche (una estancia puede tocar las dos temporadas)
function calcularEstancia(idHabitacion, textoEntrada, numNoches) {
    const hab = buscarHabitacion(idHabitacion);
    let total = 0;
    let nochesAltas = 0;

    if (textoEntrada === "") {
        return { total: hab.precioBaja * numNoches, nochesAltas: 0, salida: null };
    }

    const dia = textoAFecha(textoEntrada);
    for (let i = 0; i < numNoches; i++) {
        if (esTemporadaAlta(dia)) {
            total += hab.precioAlta;
            nochesAltas++;
        } else {
            total += hab.precioBaja;
        }
        dia.setDate(dia.getDate() + 1);
    }
    // Al terminar el ciclo, "dia" ya es la fecha de salida
    return { total: total, nochesAltas: nochesAltas, salida: dia };
}

function cambiarNoches(cambio) {
    noches = noches + cambio;

    // Evitar que sea menor a 1 noche o mayor a 15
    if (noches < 1) noches = 1;
    if (noches > 15) {
        noches = 15;
        notificar("Para estancias de más de 15 noches llámanos por teléfono.");
    }

    document.getElementById("num-noches").innerText = noches;
    actualizarTotal();
}

function actualizarTotal() {
    const tipo = document.getElementById("tipo").value;
    const entrada = document.getElementById("entrada").value;
    const hab = buscarHabitacion(tipo);
    const calculo = calcularEstancia(tipo, entrada, noches);

    document.getElementById("precio-total").innerText = dinero(calculo.total);
    document.getElementById("res-habitacion").innerText = hab.nombre;
    document.getElementById("res-noches").innerText = noches;

    if (entrada === "") {
        document.getElementById("res-entrada").innerText = "Sin fecha";
        document.getElementById("res-salida").innerText = "Sin fecha";
        document.getElementById("res-temporada").innerText = "Elige una fecha";
    } else {
        document.getElementById("res-entrada").innerText = fechaBonita(textoAFecha(entrada));
        document.getElementById("res-salida").innerText = fechaBonita(calculo.salida);

        let temporada = "Baja";
        if (calculo.nochesAltas === noches) temporada = "Alta";
        else if (calculo.nochesAltas > 0) temporada = "Mixta (" + calculo.nochesAltas + " noche(s) en alta)";
        document.getElementById("res-temporada").innerText = temporada;
    }
}

// Botón "Apartar" de cada tarjeta: elige esa habitación y baja al formulario
function apartar(id) {
    document.getElementById("tipo").value = id;
    actualizarTotal();
    document.getElementById("reservacion").scrollIntoView({ behavior: "smooth" });
    notificar("Elegiste " + buscarHabitacion(id).nombre + ". Completa tus datos.");
}


// =====================================================
// 4. VALIDACIÓN DEL FORMULARIO Y DISPONIBILIDAD
// =====================================================
function mostrarError(idCampo, texto) {
    document.getElementById("error-" + idCampo).innerText = texto;
    document.getElementById(idCampo).classList.add("campo-error");
}

function limpiarErrores() {
    document.querySelectorAll(".error-campo").forEach(function(e) { e.innerText = ""; });
    document.querySelectorAll(".campo-error").forEach(function(c) { c.classList.remove("campo-error"); });
}

// Revisa cuántas habitaciones de ese tipo ya están ocupadas en esas fechas
function hayDisponibilidad(tipo, textoEntrada, numNoches) {
    const hab = buscarHabitacion(tipo);
    const inicio = textoAFecha(textoEntrada);
    const fin = calcularEstancia(tipo, textoEntrada, numNoches).salida;
    const reservas = leerGuardado(CLAVE_RESERVAS);

    let ocupadas = 0;
    reservas.forEach(function(r) {
        if (r.tipo !== tipo) return;
        const rInicio = textoAFecha(r.entrada);
        const rFin = textoAFecha(r.salida);
        // Se cruzan si una empieza antes de que termine la otra
        if (inicio < rFin && rInicio < fin) ocupadas++;
    });

    return ocupadas < hab.cupo;
}

const formulario = document.getElementById("form-reserva");

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault(); // Evita que se recargue la página

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const entrada = document.getElementById("entrada").value;
    const tipo = document.getElementById("tipo").value;
    const huespedes = parseInt(document.getElementById("huespedes").value);
    const comentarios = document.getElementById("comentarios").value.trim();
    const cajaMensaje = document.getElementById("mensaje-form");
    const hab = buscarHabitacion(tipo);

    limpiarErrores();
    cajaMensaje.className = "mensaje-validacion";
    let hayErrores = false;

    // Validaciones campo por campo (se muestran todas juntas)
    if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]{3,}$/.test(nombre)) {
        mostrarError("nombre", "Escribe tu nombre completo, solo letras (mínimo 3).");
        hayErrores = true;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
        mostrarError("correo", "Ingresa un correo válido, por ejemplo nombre@gmail.com");
        hayErrores = true;
    }

    if (!/^[0-9]{10}$/.test(telefono)) {
        mostrarError("telefono", "El teléfono debe tener exactamente 10 números.");
        hayErrores = true;
    }

    if (entrada === "") {
        mostrarError("entrada", "Selecciona la fecha de llegada.");
        hayErrores = true;
    } else if (entrada < hoyTexto()) {
        mostrarError("entrada", "La fecha de llegada no puede ser anterior a hoy.");
        hayErrores = true;
    }

    if (huespedes > hab.capacidad) {
        mostrarError("huespedes", "La " + hab.nombre + " es para máximo " + hab.capacidad + " personas.");
        hayErrores = true;
    }

    if (hayErrores) {
        cajaMensaje.innerText = "Revisa los campos marcados en rojo.";
        cajaMensaje.classList.add("mensaje-error");
        return;
    }

    if (!hayDisponibilidad(tipo, entrada, noches)) {
        cajaMensaje.innerText = "Lo sentimos, ya no hay " + hab.nombre + " disponible en esas fechas. Prueba otro tipo de habitación u otra fecha.";
        cajaMensaje.classList.add("mensaje-error");
        return;
    }

    // Si todo está correcto se guarda la reservación
    const calculo = calcularEstancia(tipo, entrada, noches);
    const reservas = leerGuardado(CLAVE_RESERVAS);

    let siguienteFolio = 1001;
    reservas.forEach(function(r) {
        const numero = parseInt(r.folio.replace("CA-", ""));
        if (numero >= siguienteFolio) siguienteFolio = numero + 1;
    });

    const nueva = {
        folio: "CA-" + siguienteFolio,
        registro: fechaBonita(new Date()),
        nombre: nombre,
        correo: correo,
        telefono: telefono,
        tipo: tipo,
        habitacion: hab.nombre,
        entrada: entrada,
        salida: calculo.salida.getFullYear() + "-" + String(calculo.salida.getMonth() + 1).padStart(2, "0") + "-" + String(calculo.salida.getDate()).padStart(2, "0"),
        noches: noches,
        huespedes: huespedes,
        total: calculo.total,
        comentarios: comentarios
    };

    reservas.push(nueva);
    guardar(CLAVE_RESERVAS, reservas);

    cajaMensaje.innerText = "¡Solicitud enviada, " + nombre + "! Tu folio es " + nueva.folio + ". Reservaste " + noches + " noche(s) en " + hab.nombre + " por " + dinero(calculo.total) + ". Te confirmaremos al correo " + correo + ".";
    cajaMensaje.classList.add("mensaje-exito");
    notificar("Reservación " + nueva.folio + " guardada");

    // Reiniciar formulario y contador
    formulario.reset();
    noches = 1;
    document.getElementById("num-noches").innerText = noches;
    document.getElementById("huespedes").value = "2";
    actualizarTotal();
    mostrarHistorial();
    actualizarEstadisticas();
});

// Quitar el error de un campo en cuanto el usuario lo corrige
["nombre", "correo", "telefono", "entrada", "huespedes"].forEach(function(id) {
    document.getElementById(id).addEventListener("input", function() {
        document.getElementById("error-" + id).innerText = "";
        this.classList.remove("campo-error");
    });
});


// =====================================================
// 5. HISTORIAL DE RESERVACIONES (y cancelación)
// =====================================================
function mostrarHistorial() {
    const cuerpo = document.getElementById("tabla-historial");
    const filtro = document.getElementById("buscar-reserva").value.trim().toLowerCase();
    const reservas = leerGuardado(CLAVE_RESERVAS);
    cuerpo.innerHTML = "";

    const encontradas = reservas.filter(function(r) {
        return (r.nombre + " " + r.folio).toLowerCase().includes(filtro);
    });

    encontradas.forEach(function(r) {
        const fila = document.createElement("tr");
        fila.innerHTML =
            "<td>" + r.folio + "</td>" +
            "<td>" + r.nombre + "<br><small>" + r.correo + "</small></td>" +
            "<td>" + r.habitacion + "</td>" +
            "<td>" + fechaBonita(textoAFecha(r.entrada)) + "</td>" +
            "<td>" + r.noches + "</td>" +
            "<td>" + r.huespedes + "</td>" +
            "<td>" + dinero(r.total) + "</td>" +
            '<td class="no-imprimir"><button type="button" class="boton-peligro boton-chico" onclick="cancelarReserva(\'' + r.folio + '\')">Cancelar</button></td>';
        cuerpo.appendChild(fila);
    });

    const aviso = document.getElementById("historial-vacio");
    if (reservas.length === 0) {
        aviso.innerText = "Todavía no hay reservaciones registradas.";
        aviso.style.display = "block";
    } else if (encontradas.length === 0) {
        aviso.innerText = "Ninguna reservación coincide con la búsqueda.";
        aviso.style.display = "block";
    } else {
        aviso.style.display = "none";
    }
}

function cancelarReserva(folio) {
    if (!confirm("¿Seguro que deseas cancelar la reservación " + folio + "? Esta acción no se puede deshacer.")) {
        return;
    }
    const reservas = leerGuardado(CLAVE_RESERVAS).filter(function(r) { return r.folio !== folio; });
    guardar(CLAVE_RESERVAS, reservas);
    mostrarHistorial();
    actualizarEstadisticas();
    notificar("La reservación " + folio + " fue cancelada");
}

function vaciarHistorial() {
    if (leerGuardado(CLAVE_RESERVAS).length === 0) {
        notificar("El historial ya está vacío");
        return;
    }
    if (!confirm("¿Borrar TODAS las reservaciones guardadas?")) {
        return;
    }
    guardar(CLAVE_RESERVAS, []);
    mostrarHistorial();
    actualizarEstadisticas();
    notificar("Se vació el historial");
}


// =====================================================
// 6. PANEL DE ADMINISTRACIÓN Y REPORTE PARA IMPRIMIR
// =====================================================
function actualizarEstadisticas() {
    const reservas = leerGuardado(CLAVE_RESERVAS);
    let totalNoches = 0;
    let totalHuespedes = 0;
    let ingresos = 0;
    const conteo = {};

    habitaciones.forEach(function(h) { conteo[h.id] = 0; });

    reservas.forEach(function(r) {
        totalNoches += r.noches;
        totalHuespedes += r.huespedes;
        ingresos += r.total;
        conteo[r.tipo]++;
    });

    document.getElementById("est-reservas").innerText = reservas.length;
    document.getElementById("est-noches").innerText = totalNoches;
    document.getElementById("est-huespedes").innerText = totalHuespedes;
    document.getElementById("est-ingresos").innerText = "$" + ingresos.toLocaleString("es-MX");

    // Habitación más pedida
    let mayor = 0;
    let popular = "-";
    habitaciones.forEach(function(h) {
        if (conteo[h.id] > mayor) {
            mayor = conteo[h.id];
            popular = h.nombre;
        }
    });
    document.getElementById("est-popular").innerText = popular;

    // Gráfica de barras sencilla hecha con divs
    const grafica = document.getElementById("grafica");
    grafica.innerHTML = "";
    habitaciones.forEach(function(h) {
        const porcentaje = mayor === 0 ? 0 : (conteo[h.id] / mayor) * 100;
        const fila = document.createElement("div");
        fila.className = "fila-grafica";
        fila.innerHTML =
            '<span class="nombre-barra">' + h.nombre + '</span>' +
            '<div class="fondo-barra"><div class="barra" style="width:' + porcentaje + '%"></div></div>' +
            '<span class="numero-barra">' + conteo[h.id] + '</span>';
        grafica.appendChild(fila);
    });
}

function imprimirReporte() {
    document.getElementById("fecha-reporte").innerText = fechaBonita(new Date());
    window.print();
}


// =====================================================
// 7. CAMBIO DE COLOR (MODO CLARO / OSCURO) QUE SE RECUERDA
// =====================================================
function aplicarTema(oscuro) {
    document.body.classList.toggle("modo-oscuro", oscuro);
    document.getElementById("btn-tema").innerText = oscuro ? "Modo Claro" : "Modo Oscuro";
}

function cambiarTema() {
    const oscuro = !document.body.classList.contains("modo-oscuro");
    aplicarTema(oscuro);
    try {
        localStorage.setItem(CLAVE_TEMA, oscuro ? "oscuro" : "claro");
    } catch (error) { }
}

// Menú para celular
function abrirMenu() {
    document.getElementById("menu").classList.toggle("abierto");
}

document.querySelectorAll("#menu a").forEach(function(enlace) {
    enlace.addEventListener("click", function() {
        document.getElementById("menu").classList.remove("abierto");
    });
});


// =====================================================
// AL CARGAR LA PÁGINA
// =====================================================
function iniciar() {
    // Llenar la tabla de tarifas y la lista del formulario con el catálogo
    const tabla = document.getElementById("tabla-tarifas");
    const lista = document.getElementById("tipo");

    habitaciones.forEach(function(h) {
        tabla.innerHTML +=
            "<tr><td>" + h.nombre + "</td><td>" + h.capacidad + " personas</td><td>" +
            dinero(h.precioBaja) + "</td><td>" + dinero(h.precioAlta) + "</td></tr>";

        lista.innerHTML += '<option value="' + h.id + '">' + h.nombre + " (desde $" + h.precioBaja.toLocaleString("es-MX") + " / noche)</option>";
    });

    // No dejar elegir fechas pasadas
    document.getElementById("entrada").min = hoyTexto();

    let temaGuardado = "claro";
    try { temaGuardado = localStorage.getItem(CLAVE_TEMA); } catch (error) { }
    aplicarTema(temaGuardado === "oscuro");

    dibujarTarjetas();
    actualizarContadorFavoritos();
    actualizarTotal();
    mostrarHistorial();
    actualizarEstadisticas();
}

iniciar();

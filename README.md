# 🏨 Hotel Costa Azul — Sitio web de reservaciones

Aplicación web de un hotel familiar frente al mar. Permite conocer el hotel, buscar y filtrar habitaciones, guardar favoritas, calcular el costo de la estancia según la temporada, registrar reservaciones y consultarlas en un panel de administración.

Proyecto integrador individual de las materias **Aplicación Web** y **Análisis y Diseño de Software**.
Universidad Politécnica de Lázaro Cárdenas, Michoacán.
**Autor:** Jose Angel Hernandez Amaya — 4.º cuatrimestre.

## 🔗 Aplicación publicada

👉 https://hotel-costa-azul.vercel.app  *(cambiar por la URL que dé Vercel)*

## 🛠️ Tecnologías utilizadas

- **HTML5**: estructura con etiquetas semánticas (`header`, `nav`, `section`, `article`, `aside`, `form`, `table`, `footer`).
- **CSS3**: Flexbox, media queries para tableta y celular, modo oscuro y hoja de impresión con `@media print`.
- **JavaScript (ES6)**: manejo del DOM, filtros en tiempo real, cálculos, validaciones con expresiones regulares.
- **Web Storage API (localStorage)**: guarda favoritos, reservaciones y el tema elegido en formato JSON.
- **Git y GitHub**: control de versiones.
- **Vercel**: publicación del sitio con despliegue continuo.

## ✨ Funcionalidades nuevas (segunda etapa)

1. **Buscador y filtros en tiempo real**: por texto, capacidad y precio; avisa si no hay resultados.
2. **Favoritos guardados (♥)**: se conservan al recargar; contador y vista de "solo favoritos".
3. **Cotizador por temporada**: calcula noche por noche con tarifa baja o alta, muestra fecha de salida y total. El botón "Apartar" elige la habitación y baja al formulario.
4. **Validaciones y control de disponibilidad**: errores en rojo debajo de cada campo y revisión de cupo por tipo de habitación en las fechas elegidas.
5. **Historial de reservaciones**: se guardan con folio (CA-1001, CA-1002…) y se pueden buscar por nombre o folio.
6. **Cancelación de reservaciones**: botón "Cancelar" con confirmación y botón "Vaciar historial".
7. **Panel de administración**: estadísticas, gráfica de barras por tipo de habitación y reporte para imprimir.

Extras: menú tipo hamburguesa en celular, notificaciones pequeñas y modo oscuro que se recuerda.

## 📁 Estructura del proyecto

```
hotel-costa-azul/
├── index.html        → estructura de la página
├── css/
│   └── estilo.css    → estilos, responsive, modo oscuro e impresión
├── js/
│   └── script.js     → toda la lógica de la aplicación
├── img/              → fotos de las habitaciones
└── README.md
```

## ▶️ Instalación y uso

No necesita instalar nada, es un sitio estático.

```bash
git clone https://github.com/TU-USUARIO/hotel-costa-azul.git
cd hotel-costa-azul
```

Después abre `index.html` en el navegador (o usa la extensión *Live Server* de Visual Studio Code).

## 💾 Datos que se guardan (localStorage)

| Clave | Contenido |
|---|---|
| `costaazul_favoritos` | Arreglo con los id de las habitaciones favoritas, ej. `["sencilla","junior"]` |
| `costaazul_reservaciones` | Arreglo de objetos con folio, huésped, habitación, fechas, noches, huéspedes y total |
| `costaazul_tema` | `"claro"` u `"oscuro"` |

## 📷 Créditos

Fotografías de [Unsplash](https://unsplash.com) (licencia libre de Unsplash).

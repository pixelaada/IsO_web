// ─────────────────────────────────────────────────────────────
// Fondo de "Conocé a Teresa"
//
// Arma un mosaico que cubre toda la pantalla con las fotos de
// imagenes/Teresa/ (tere1.jpg, tere2.jpg…). Cada celda es un rectángulo
// vertical 9:16, la foto se recorta para llenarla y cambia por otra al azar
// en un tiempo distinto para cada celda (entre 0,5 y 5 segundos).
//
// Las fotos se descubren solas: se prueban tere1, tere2, tere3… y se corta en
// la primera que falta. Para sumar una foto nueva alcanza con copiar
// tere6.jpg (o el número que siga) en la carpeta.
// ─────────────────────────────────────────────────────────────

const mosaico = document.querySelector('#mosaico');
const detras = document.querySelector('#detras');
const FACEBOOK_TERESA = 'https://www.facebook.com/Teresitabrillito65';

const CARPETA = 'imagenes/Teresa/';
const MAX_FOTOS = 200;   // techo de la búsqueda automática
const TANDA = 6;         // cuántas se prueban a la vez

const ANCHO_CELDA = 130; // ancho ideal de cada celda, en píxeles
const COLUMNAS_MIN = 5;
const COLUMNAS_MAX = 26;
const MAX_CELDAS = 200;  // techo para no saturar páginas muy largas

const ESPERA_MIN = 500;  // ms entre cambio y cambio de una misma celda
const ESPERA_MAX = 5000;

let fotos = [];
let celdas = [];
let activo = true;
let congelado = false;   // el usuario terminó la lectura: las fotos no cambian
let arrastrable = false; // las fotos ya se pueden mover
let columnasMosaico = 0;
let altoCeldaMosaico = 0;

function azar(max) {
  return Math.floor(Math.random() * max);
}

// ¿Existe esta foto? Se resuelve cuando el navegador pudo cargarla o falló.
function existe(src) {
  return new Promise((resolve) => {
    const imagen = new Image();
    imagen.onload = () => resolve(true);
    imagen.onerror = () => resolve(false);
    imagen.src = src;
  });
}

// Prueba las fotos de a tandas y devuelve las que existen sin huecos.
async function descubrirFotos() {
  const encontradas = [];

  for (let base = 1; base <= MAX_FOTOS; base += TANDA) {
    const indices = [];

    for (let i = base; i < base + TANDA && i <= MAX_FOTOS; i += 1) {
      indices.push(i);
    }

    const resultados = await Promise.all(
      indices.map((i) => existe(`${CARPETA}tere${i}.jpg`)),
    );

    let corto = false;

    resultados.forEach((ok, posicion) => {
      if (corto) {
        return;
      }

      if (!ok) {
        corto = true;
        return;
      }

      encontradas.push(`${CARPETA}tere${indices[posicion]}.jpg`);
    });

    if (corto) {
      break;
    }
  }

  return encontradas;
}

// Foto al azar, evitando repetir la que ya tenía esa celda.
function fotoAlAzar(evitar) {
  if (fotos.length === 0) {
    return '';
  }

  if (fotos.length === 1) {
    return fotos[0];
  }

  let foto = fotos[azar(fotos.length)];

  while (foto === evitar) {
    foto = fotos[azar(fotos.length)];
  }

  return foto;
}

function limpiar() {
  for (const celda of celdas) {
    clearTimeout(celda.timer);
  }

  celdas = [];
  mosaico.replaceChildren();
}

// Crea una celda con sus dos capas de foto y sus eventos de arrastre.
function crearCelda(foto) {
  const celda = document.createElement('div');
  celda.className = 'mosaico__celda';

  const abajo = document.createElement('div');
  abajo.className = 'mosaico__foto';

  const arriba = document.createElement('div');
  arriba.className = 'mosaico__foto';
  arriba.style.opacity = '0';

  const inicial = foto || fotoAlAzar();
  abajo.style.backgroundImage = `url("${inicial}")`;

  celda.append(abajo, arriba);

  // El arrastre se activa recién al final de la lectura, pero los eventos
  // quedan enganchados desde ahora.
  celda.addEventListener('pointerdown', iniciarArrastre);
  celda.addEventListener('pointermove', moverArrastre);
  celda.addEventListener('pointerup', terminarArrastre);
  celda.addEventListener('pointercancel', terminarArrastre);

  return {
    el: celda,
    capas: [abajo, arriba],
    activa: 0,
    foto: inicial,
    timer: 0,
  };
}

// Cada celda tiene dos capas: la de abajo muestra la foto actual y la de
// arriba entra con un fundido cuando toca cambiar.
function crearMosaico() {
  if (!mosaico || fotos.length === 0) {
    return;
  }

  limpiar();

  // El mosaico mide lo mismo que la página: al hacer scroll se mueve con el
  // texto en lugar de quedar fijo detrás.
  const ancho = mosaico.clientWidth;
  const alto = mosaico.clientHeight;

  if (!ancho || !alto) {
    return;
  }

  // Columnas según el ancho de pantalla, con un mínimo y un máximo para que
  // no queden celdas diminutas ni gigantes.
  let columnas = Math.max(
    COLUMNAS_MIN,
    Math.min(COLUMNAS_MAX, Math.round(ancho / ANCHO_CELDA)),
  );

  let anchoCelda = ancho / columnas;
  let altoCelda = (anchoCelda * 16) / 9;
  let filas = Math.max(1, Math.ceil(alto / altoCelda));

  // En pantallas muy grandes, si la grilla se pasa del techo de celdas, se
  // quitan columnas (y las celdas crecen un poco) hasta entrar.
  while (columnas > COLUMNAS_MIN && columnas * filas > MAX_CELDAS) {
    columnas -= 1;
    anchoCelda = ancho / columnas;
    altoCelda = (anchoCelda * 16) / 9;
    filas = Math.max(1, Math.ceil(alto / altoCelda));
  }

  columnasMosaico = columnas;
  altoCeldaMosaico = altoCelda;

  const total = columnas * filas;

  mosaico.style.gridTemplateColumns = `repeat(${columnas}, 1fr)`;
  mosaico.style.gridAutoRows = `${altoCelda}px`;

  const fragmento = document.createDocumentFragment();

  for (let i = 0; i < total; i += 1) {
    const datos = crearCelda();
    fragmento.append(datos.el);
    celdas.push(datos);
  }

  mosaico.append(fragmento);

  // Recién con las celdas en el documento se programan los cambios. Si la
  // lectura ya terminó, el mosaico nace congelado.
  if (!congelado) {
    for (const celda of celdas) {
      programar(celda);
    }
  }

  mosaico.classList.add('mosaico--visible');

  if (arrastrable) {
    activarArrastre();
  }
}

// Cuando la página crece para mostrar la capa de atrás, se agregan celdas
// abajo para que el mosaico siga cubriendo todo el alto. Las celdas que ya
// existen conservan su foto y su posición.
function extenderMosaico() {
  if (
    !mosaico ||
    !columnasMosaico ||
    !altoCeldaMosaico ||
    fotos.length === 0
  ) {
    return;
  }

  const filas = Math.max(1, Math.ceil(mosaico.clientHeight / altoCeldaMosaico));
  const total = columnasMosaico * filas;
  const faltan = total - celdas.length;

  if (faltan <= 0) {
    return;
  }

  const fragmento = document.createDocumentFragment();

  for (let i = 0; i < faltan; i += 1) {
    const datos = crearCelda();
    fragmento.append(datos.el);
    celdas.push(datos);
  }

  mosaico.append(fragmento);
}

function programar(celda) {
  if (!activo || congelado) {
    return;
  }

  const espera = ESPERA_MIN + Math.random() * (ESPERA_MAX - ESPERA_MIN);

  celda.timer = setTimeout(() => {
    cambiar(celda);
    programar(celda);
  }, espera);
}

function cambiar(celda) {
  const siguiente = 1 - celda.activa;
  const capa = celda.capas[siguiente];
  const nueva = fotoAlAzar(celda.foto);

  celda.foto = nueva;
  capa.style.backgroundImage = `url("${nueva}")`;
  capa.style.opacity = '1';
  celda.capas[celda.activa].style.opacity = '0';
  celda.activa = siguiente;
}

// Si la pestaña queda en segundo plano, se paran los cambios; al volver,
// arrancan de nuevo con esperas nuevas (si no, se dispararían todos juntos).
document.addEventListener('visibilitychange', () => {
  if (congelado) {
    return;
  }

  if (document.hidden) {
    activo = false;

    for (const celda of celdas) {
      clearTimeout(celda.timer);
      celda.timer = 0;
    }

    return;
  }

  if (!activo) {
    activo = true;

    for (const celda of celdas) {
      programar(celda);
    }
  }
});

// Al cambiar el tamaño de la ventana se rehace la grilla con las medidas nuevas.
let cambioTamano = 0;

window.addEventListener('resize', () => {
  if (congelado) {
    return;
  }

  clearTimeout(cambioTamano);
  cambioTamano = setTimeout(() => {
    crearMosaico();
    medirPalabras();
    programarFoco();
  }, 250);
});

async function iniciar() {
  fotos = await descubrirFotos();

  if (fotos.length === 0) {
    console.warn('[mosaico] no se encontraron fotos en', CARPETA);
    return;
  }

  crearMosaico();
}

// ─────────────────────────────────────────────────────────────
// Imágenes de Leonor
//
// Las palabras de la lista abren, en una pestaña nueva, una imagen al azar de
// imagenes/leonor/. Las fotos se llaman 1.jpg, 2.jpg, 3.jpg… y se descubren
// solas. Para sumar una, copiarla con el número que sigue y recargar la
// página. Se toleran huecos: si falta un número se siguen probando los
// siguientes hasta acumular una tanda larga de faltantes.
// ─────────────────────────────────────────────────────────────

const CARPETA_LEONOR = 'imagenes/leonor/';
const MAX_LEONOR = 300;
const TANDA_LEONOR = 6;
const FALTANTES_SEGUIDOS = 12; // se corta la búsqueda tras esta racha de faltas

const PALABRAS_LEONOR = new Set([
  'policía',
  'identificarnos',
  'huellas',
  'potencias',
  'muchas',
  'sedentariedad',
  'cuerpo',
  'insignificante',
  'inesencial',
  'multiplicidad',
  'travestirnos',
  'encuentros',
  'deseo',
  'genialidad',
  'heroicidad',
]);

let fotosLeonor = [];
let ultimaLeonor = '';

async function descubrirLeonor() {
  const encontradas = [];
  let faltantes = 0;

  for (
    let base = 1;
    base <= MAX_LEONOR && faltantes < FALTANTES_SEGUIDOS;
    base += TANDA_LEONOR
  ) {
    const indices = [];

    for (let i = base; i < base + TANDA_LEONOR && i <= MAX_LEONOR; i += 1) {
      indices.push(i);
    }

    const resultados = await Promise.all(
      indices.map((i) => existe(`${CARPETA_LEONOR}${i}.jpg`)),
    );

    for (let posicion = 0; posicion < indices.length; posicion += 1) {
      if (resultados[posicion]) {
        encontradas.push(`${CARPETA_LEONOR}${indices[posicion]}.jpg`);
        faltantes = 0;
      } else {
        faltantes += 1;

        if (faltantes >= FALTANTES_SEGUIDOS) {
          break;
        }
      }
    }
  }

  return encontradas;
}

// Quita comas, puntos, comillas y rayas de los extremos para comparar la
// palabra pelada contra la lista.
function normalizarPalabra(palabra) {
  return palabra
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .replace(/[^\p{L}\p{N}]+$/u, '')
    .toLowerCase();
}

function abrirLeonor() {
  if (fotosLeonor.length === 0) {
    return;
  }

  let opciones = fotosLeonor;

  if (fotosLeonor.length > 1 && ultimaLeonor) {
    opciones = fotosLeonor.filter((foto) => foto !== ultimaLeonor);
  }

  const foto = opciones[Math.floor(Math.random() * opciones.length)];
  ultimaLeonor = foto;

  // Un enlace real dentro del clic evita que el navegador lo tome como popup.
  const enlace = document.createElement('a');
  enlace.href = foto;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  enlace.style.display = 'none';
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
}

async function iniciarLeonor() {
  fotosLeonor = await descubrirLeonor();

  if (fotosLeonor.length === 0) {
    console.warn('[leonor] no se encontraron imágenes en', CARPETA_LEONOR);
  }
}

// ─────────────────────────────────────────────────────────────
// Texto superpuesto
//
// Envuelve cada palabra en un <span> con fondo negro y letra blanca. Todas
// arrancan invisibles: al pasar el mouse se enciende la que está debajo y las
// de alrededor se encienden menos, según la distancia al puntero.
// ─────────────────────────────────────────────────────────────

const palabras = [];
const RADIO_EM = 7;          // radio del foco, en em
const OPACIDAD_CERCA = 0.55; // opacidad máxima de las palabras vecinas
const FUERZA_MINIMA = 0.01;

let radioFoco = 120;
let puntero = { x: 0, y: 0, dentro: false };
let cercanas = new Set();
let frameFoco = 0;
let finalizado = false;

function prepararTexto() {
  const parrafos = Array.from(document.querySelectorAll('.texto p'));

  parrafos.forEach((parrafo, indiceParrafo) => {
    const trozos = parrafo.textContent.trim().split(/\s+/);
    const fragmento = document.createDocumentFragment();
    const esUltimo = indiceParrafo === parrafos.length - 1;

    // La última oración (empieza en "Producimos") se agrupa en un solo
    // enlace rojo que, al hacer clic, apaga el texto y congela el mosaico.
    let inicioFinal = -1;

    if (esUltimo) {
      for (let i = trozos.length - 1; i >= 0; i -= 1) {
        if (normalizarPalabra(trozos[i]) === 'producimos') {
          inicioFinal = i;
          break;
        }
      }
    }

    let oracionFinal = null;

    trozos.forEach((palabra, indice) => {
      const esFinal = inicioFinal >= 0 && indice >= inicioFinal;

      if (esFinal && !oracionFinal) {
        oracionFinal = document.createElement('span');
        oracionFinal.className = 'oracion-final';
        oracionFinal.tabIndex = 0;
        oracionFinal.setAttribute('role', 'button');
        oracionFinal.setAttribute('aria-label', 'Terminar la lectura');
        oracionFinal.addEventListener('click', finalizar);
        oracionFinal.addEventListener('keydown', (evento) => {
          if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            finalizar();
          }
        });
      }

      const contenedor = esFinal ? oracionFinal : fragmento;

      if (indice > 0) {
        contenedor.append(' ');
      }

      const span = document.createElement('span');
      span.className = 'palabra';
      span.textContent = palabra;

      if (esFinal) {
        span.classList.add('palabra--final');
        span.addEventListener('click', finalizar);
      } else if (PALABRAS_LEONOR.has(normalizarPalabra(palabra))) {
        span.classList.add('palabra--enlace');
        span.tabIndex = 0;
        span.setAttribute('role', 'link');
        span.addEventListener('click', abrirLeonor);
        span.addEventListener('keydown', (evento) => {
          if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            abrirLeonor();
          }
        });
      }

      contenedor.append(span);
    });

    if (oracionFinal) {
      fragmento.append(oracionFinal);
    }

    parrafo.replaceChildren(fragmento);
  });
}

// Guarda el centro de cada palabra en coordenadas del documento (no de la
// pantalla), así sirve igual aunque la página esté scrolleada.
function medirPalabras() {
  palabras.length = 0;

  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  for (const el of document.querySelectorAll('.palabra')) {
    const caja = el.getBoundingClientRect();

    palabras.push({
      el,
      x: caja.left + caja.width / 2 + scrollX,
      y: caja.top + caja.height / 2 + scrollY,
    });
  }

  const interior = document.querySelector('.texto__interior');

  if (interior) {
    radioFoco = parseFloat(getComputedStyle(interior).fontSize) * RADIO_EM;
  }
}

function limpiarFoco() {
  for (const palabra of cercanas) {
    palabra.el.style.opacity = '';
  }

  cercanas = new Set();
}

function aplicarFoco() {
  if (finalizado || !puntero.dentro || palabras.length === 0) {
    limpiarFoco();
    return;
  }

  const x = puntero.x + window.scrollX;
  const y = puntero.y + window.scrollY;
  const bajoElPuntero = document.elementFromPoint(puntero.x, puntero.y);
  const palabraFoco =
    bajoElPuntero instanceof Element
      ? bajoElPuntero.closest('.palabra')
      : null;
  const oracionFoco =
    bajoElPuntero instanceof Element
      ? bajoElPuntero.closest('.oracion-final')
      : null;

  const nuevas = new Set();

  for (const palabra of palabras) {
    // La oración final se enciende entera cuando el puntero la toca.
    if (oracionFoco && palabra.el.closest('.oracion-final') === oracionFoco) {
      palabra.el.style.opacity = '1';
      nuevas.add(palabra);
      continue;
    }

    if (palabra.el === palabraFoco) {
      palabra.el.style.opacity = '1';
      nuevas.add(palabra);
      continue;
    }

    const dx = palabra.x - x;
    const dy = palabra.y - y;
    const distancia = Math.sqrt(dx * dx + dy * dy);

    if (distancia >= radioFoco) {
      continue;
    }

    const fuerza = OPACIDAD_CERCA * (1 - distancia / radioFoco);

    if (fuerza < FUERZA_MINIMA) {
      continue;
    }

    palabra.el.style.opacity = fuerza.toFixed(3);
    nuevas.add(palabra);
  }

  for (const palabra of cercanas) {
    if (!nuevas.has(palabra)) {
      palabra.el.style.opacity = '';
    }
  }

  cercanas = nuevas;
}

// Un solo cálculo por frame, aunque el mouse o el scroll disparen muchos
// eventos seguidos.
function programarFoco() {
  if (frameFoco) {
    return;
  }

  frameFoco = requestAnimationFrame(() => {
    frameFoco = 0;
    aplicarFoco();
  });
}

// ─────────────────────────────────────────────────────────────
// Final de la lectura: apagar el texto, congelar el mosaico y
// dejar las fotos arrastrables.
// ─────────────────────────────────────────────────────────────

function congelarMosaico() {
  congelado = true;
  activo = false;

  for (const celda of celdas) {
    clearTimeout(celda.timer);
    celda.timer = 0;
  }
}

function activarArrastre() {
  arrastrable = true;
  mosaico.classList.add('mosaico--arrastrable');
}

// Texto original, guardado antes de envolverlo palabra por palabra, para
// reproducirlo debajo de la imagen.
const TEXTO_ORIGINAL = Array.from(document.querySelectorAll('.texto p')).map(
  (parrafo) => parrafo.textContent.trim(),
);

// Frase del texto reproducido que lleva a la página "película".
const FRASE_PELICULA =
  'vivir en la movilidad deseante más allá de la heterosexualidad, más allá de la heteronormalidad, sus territorios, sus repertorios.';

// Palabras del texto reproducido que se van a mezclar de a poco. Las de la
// frase de "película" quedan afuera para no romper el enlace.
const palabrasDetras = [];
const MEZCLA_PRIMERA = 8000; // ms desde que aparece la capa de atrás
const MEZCLA_MIN = 6000;     // ms entre un cambio y el siguiente
const MEZCLA_MAX = 12000;

let mezclaTimer = 0;
let mezclaIniciada = false;

// Busca una frase dentro de una lista de palabras, comparando sin comas ni
// puntos en los extremos. Devuelve el rango de índices o null.
function buscarFrase(palabras, frase) {
  const objetivo = frase.split(/\s+/);
  const normalizadas = palabras.map(normalizarPalabra);
  const buscadas = objetivo.map(normalizarPalabra);

  for (let inicio = 0; inicio <= palabras.length - buscadas.length; inicio += 1) {
    let coincide = true;

    for (let j = 0; j < buscadas.length; j += 1) {
      if (normalizadas[inicio + j] !== buscadas[j]) {
        coincide = false;
        break;
      }
    }

    if (coincide) {
      return { inicio, fin: inicio + buscadas.length - 1 };
    }
  }

  return null;
}

// Arma un párrafo con cada palabra en un <span> y, si corresponde, envuelve la
// frase de "película" en un enlace.
function construirParrafoDetras(contenido) {
  const parrafo = document.createElement('p');
  const palabrasParrafo = contenido.split(/\s+/);
  const rango = buscarFrase(palabrasParrafo, FRASE_PELICULA);
  let enlace = null;

  palabrasParrafo.forEach((palabra, indice) => {
    const dentro = rango && indice >= rango.inicio && indice <= rango.fin;

    if (indice > 0) {
      const espacio = document.createTextNode(' ');

      if (dentro && enlace) {
        enlace.append(espacio);
      } else {
        parrafo.append(espacio);
      }
    }

    if (dentro && !enlace) {
      enlace = document.createElement('a');
      enlace.className = 'detras__enlace';
      enlace.href = 'pelicula.html';
      enlace.setAttribute('aria-label', 'Ir a la película');
      parrafo.append(enlace);
    }

    const span = document.createElement('span');
    span.className = 'detras__palabra';
    span.textContent = palabra;

    if (dentro) {
      enlace.append(span);
    } else {
      parrafo.append(span);
      palabrasDetras.push(span);
    }
  });

  return parrafo;
}

function construirDetras() {
  if (!detras || detras.dataset.listo === '1') {
    return;
  }

  const enlace = document.createElement('a');
  enlace.className = 'detras__imagen';
  enlace.href = FACEBOOK_TERESA;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  enlace.setAttribute('aria-label', 'Teresa en Facebook');

  const imagen = document.createElement('img');
  imagen.alt = 'Teresa';
  imagen.width = 1080;
  imagen.height = 1529;
  imagen.decoding = 'async';
  imagen.addEventListener('load', () => {
    if (detras.classList.contains('detras--visible')) {
      extenderMosaico();
    }
  });
  imagen.src = 'imagenes/Teresa/fctere.png';

  enlace.append(imagen);

  const texto = document.createElement('div');
  texto.className = 'detras__texto';

  for (const contenido of TEXTO_ORIGINAL) {
    texto.append(construirParrafoDetras(contenido));
  }

  detras.append(enlace, texto);
  detras.dataset.listo = '1';
}

// ─────────────────────────────────────────────────────────────
// Mezcla lenta del texto reproducido
//
// Una vez que el texto queda al descubierto, cada tanto dos palabras
// intercambian su lugar. El ritmo es lento y el cambio se marca con un
// parpadeo suave. La frase de "película" no se toca.
// ─────────────────────────────────────────────────────────────

function mezclarPalabras() {
  if (palabrasDetras.length < 2) {
    return;
  }

  let i = azar(palabrasDetras.length);
  let j = azar(palabrasDetras.length);
  let intentos = 0;

  while (
    (j === i ||
      palabrasDetras[j].textContent === palabrasDetras[i].textContent) &&
    intentos < 12
  ) {
    j = azar(palabrasDetras.length);
    intentos += 1;
  }

  if (j === i) {
    return;
  }

  const a = palabrasDetras[i];
  const b = palabrasDetras[j];
  const textoA = a.textContent;

  a.textContent = b.textContent;
  b.textContent = textoA;

  a.classList.add('detras__palabra--cambiando');
  b.classList.add('detras__palabra--cambiando');

  setTimeout(() => {
    a.classList.remove('detras__palabra--cambiando');
    b.classList.remove('detras__palabra--cambiando');
  }, 450);
}

function programarMezcla(espera) {
  clearTimeout(mezclaTimer);

  mezclaTimer = setTimeout(() => {
    mezclarPalabras();
    programarMezcla(MEZCLA_MIN + Math.random() * (MEZCLA_MAX - MEZCLA_MIN));
  }, espera);
}

function iniciarMezcla() {
  if (mezclaIniciada) {
    return;
  }

  mezclaIniciada = true;
  programarMezcla(MEZCLA_PRIMERA);
}

function finalizar() {
  if (finalizado) {
    return;
  }

  finalizado = true;
  congelarMosaico();

  const texto = document.querySelector('#texto');

  if (!texto) {
    activarArrastre();
    return;
  }

  let apagado = false;

  const terminar = () => {
    if (apagado) {
      return;
    }

    apagado = true;

    construirDetras();

    if (detras) {
      detras.classList.add('detras--visible');
    }

    iniciarMezcla();
    texto.classList.add('texto--apagado', 'texto--oculto');

    const teresa = document.querySelector('.teresa');

    if (teresa) {
      teresa.classList.add('teresa--apagada');
    }

    requestAnimationFrame(() => {
      extenderMosaico();
      activarArrastre();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  texto.classList.add('texto--apagando');
  texto.addEventListener('animationend', terminar, { once: true });
  // Por si el navegador no dispara animationend.
  setTimeout(terminar, 1200);
}

let arrastre = null;
let zArrastre = 10;

function iniciarArrastre(evento) {
  if (!arrastrable || arrastre) {
    return;
  }

  if (evento.button !== undefined && evento.button !== 0) {
    return;
  }

  const celda = evento.currentTarget;
  evento.preventDefault();

  arrastre = {
    celda,
    pointerId: evento.pointerId,
    x0: parseFloat(celda.dataset.arrastreX || '0'),
    y0: parseFloat(celda.dataset.arrastreY || '0'),
    px: evento.clientX,
    py: evento.clientY,
  };

  celda.classList.add('mosaico__celda--arrastrando');
  celda.style.zIndex = String(++zArrastre);

  try {
    celda.setPointerCapture(evento.pointerId);
  } catch (error) {
    // Sin captura, el arrastre sigue funcionando dentro de la celda.
  }
}

function moverArrastre(evento) {
  if (!arrastre || evento.pointerId !== arrastre.pointerId) {
    return;
  }

  const x = arrastre.x0 + (evento.clientX - arrastre.px);
  const y = arrastre.y0 + (evento.clientY - arrastre.py);

  arrastre.celda.style.transform = `translate(${x}px, ${y}px)`;
  arrastre.celda.dataset.arrastreX = String(x);
  arrastre.celda.dataset.arrastreY = String(y);
}

function terminarArrastre(evento) {
  if (!arrastre || evento.pointerId !== arrastre.pointerId) {
    return;
  }

  arrastre.celda.classList.remove('mosaico__celda--arrastrando');

  try {
    arrastre.celda.releasePointerCapture(evento.pointerId);
  } catch (error) {
    // Nada que liberar.
  }

  arrastre = null;
}

prepararTexto();
medirPalabras();

window.addEventListener(
  'pointermove',
  (evento) => {
    puntero.x = evento.clientX;
    puntero.y = evento.clientY;
    puntero.dentro = true;
    programarFoco();
  },
  { passive: true },
);

// Al scrollear, las palabras se mueven debajo del puntero: hay que recalcular
// el foco con la posición nueva de la página.
window.addEventListener(
  'scroll',
  () => {
    if (puntero.dentro) {
      programarFoco();
    }
  },
  { passive: true },
);

document.documentElement.addEventListener('pointerleave', () => {
  puntero.dentro = false;
  limpiarFoco();
});

window.addEventListener('blur', () => {
  puntero.dentro = false;
  limpiarFoco();
});

window.addEventListener('load', () => {
  medirPalabras();
  programarFoco();
});

// En celular aviso-pc.js tapa la página: no descargamos las fotos ni armamos
// el mosaico.
if (window.esDispositivoMovil !== true) {
  iniciar();
  iniciarLeonor();
}

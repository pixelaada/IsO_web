// ─────────────────────────────────────────────────────────────
// Página "Identidad"
//
// Arma un mosaico que cubre toda la pantalla con las fotos de
// imagenes/Senioras/ (1.jpg, 2.jpg…). Cada celda es un cuadrado y gira sin
// parar en 3D sobre su eje X o Y, a su propia velocidad y en su propia fase.
// Del otro lado se ve la misma foto espejada. Cuando una foto queda de canto,
// su celda deja un hueco por el que se ve el texto fijo que está detrás.
//
// Las fotos se descubren solas: se prueban 1, 2, 3… y se corta tras una racha
// de números faltantes. Para sumar una foto nueva alcanza con copiarla en la
// carpeta con el número que sigue.
//
// La rueda del mouse escala todo el mosaico desde el centro, tal cual está:
// las celdas no se reacomodan. Al alejar, las fotos se achican y van entrando
// las que ya estaban afuera del borde, así hay cada vez más y el mosaico sigue
// cubriendo la pantalla. Agarrar una foto con el mouse frena su giro y la hace
// girar sobre su eje; al soltarla, la inercia la frena hasta retomar el giro
// automático.
// ─────────────────────────────────────────────────────────────

const mosaico = document.querySelector('#identidad');
const textoFondo = document.querySelector('#texto-identidad');

const CARPETA = 'imagenes/Senioras/';
const MAX_FOTOS = 400;           // techo de la búsqueda automática
const TANDA = 10;                // cuántas se prueban a la vez
const FALTANTES_SEGUIDOS = 3;    // se corta tras esta racha de faltas

const LADO_CELDA = 210;          // lado de cada celda en el zoom 1, en píxeles
const MAX_CELDAS = 220;          // techo de celdas (incluye las de afuera)

const DURACION_MIN = 16;         // segundos que tarda una vuelta completa
const DURACION_MAX = 54;

const ESCALA_MIN = 0.2;          // piso absoluto del zoom
const ESCALA_MAX = 6;            // y techo
const SUAVIZADO = 0.14;          // qué tan rápido alcanza el zoom objetivo

const SENSIBILIDAD = 0.5;        // grados que gira por píxel de arrastre
const MAX_INERCIA = 900;         // grados por segundo al soltar una foto
const RETOME = 0.7;              // segundos hasta retomar el giro automático
const VELOCIDAD_MAX = 2400;      // tope por las dudas

let fotos = [];
let celdas = new Map();          // "columna,fila" → registro de la celda
let pool = [];                   // celdas guardadas para cuando haga falta
let rango = null;                // último rango de la grilla que se armó
let zoomMinimo = ESCALA_MIN;
let escala = 1;
let escalaObjetivo = 1;
let ultimoTiempo = 0;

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

// Prueba las fotos de a tandas y devuelve las que existen, en orden. Tolera
// huecos: sólo corta cuando faltan muchas seguidas.
async function descubrirFotos() {
  const encontradas = [];
  let faltantes = 0;

  for (
    let base = 1;
    base <= MAX_FOTOS && faltantes < FALTANTES_SEGUIDOS;
    base += TANDA
  ) {
    const indices = [];

    for (let i = base; i < base + TANDA && i <= MAX_FOTOS; i += 1) {
      indices.push(i);
    }

    const resultados = await Promise.all(
      indices.map((i) => existe(`${CARPETA}${i}.jpg`)),
    );

    for (let posicion = 0; posicion < indices.length; posicion += 1) {
      if (resultados[posicion]) {
        encontradas.push(`${CARPETA}${indices[posicion]}.jpg`);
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

// Celdas que hacen falta para cubrir la pantalla en este zoom. Van de una en
// una alrededor del centro, más un anillo extra afuera: así, al alejar, las
// que entran ya estaban puestas y no aparecen de golpe.
function rangoLienzo(zoom) {
  const mitadAncho = window.innerWidth / (2 * zoom);
  const mitadAlto = window.innerHeight / (2 * zoom);

  return {
    colMin: Math.floor(-mitadAncho / LADO_CELDA + 0.5) - 1,
    colMax: Math.ceil(mitadAncho / LADO_CELDA - 0.5) + 1,
    filaMin: Math.floor(-mitadAlto / LADO_CELDA + 0.5) - 1,
    filaMax: Math.ceil(mitadAlto / LADO_CELDA - 0.5) + 1,
  };
}

function contarCeldas(zoom) {
  const r = rangoLienzo(zoom);
  return (r.colMax - r.colMin + 1) * (r.filaMax - r.filaMin + 1);
}

// El zoom más chico posible sin pasar el techo de celdas.
function calcularZoomMinimo() {
  let zoom = ESCALA_MIN;

  while (contarCeldas(zoom) > MAX_CELDAS && zoom < ESCALA_MAX) {
    zoom *= 1.04;
  }

  return Math.min(zoom, ESCALA_MAX);
}

// Aplica el ángulo actual de una celda sobre su eje (X o Y).
function aplicarGiro(registro) {
  const grados = `${registro.angulo.toFixed(2)}deg`;

  registro.el.style.transform =
    registro.eje === 'x' ? `rotateX(${grados})` : `rotateY(${grados})`;
}

function empezarArrastre(evento) {
  if (evento.button !== 0) {
    return;
  }

  const registro = evento.currentTarget.__registro;

  if (!registro || registro.arrastrando) {
    return;
  }

  evento.preventDefault();

  registro.arrastrando = true;
  registro.pointerId = evento.pointerId;
  registro.velocidad = 0;
  registro.velArrastre = 0;
  registro.px = evento.clientX;
  registro.py = evento.clientY;
  registro.ultimoMovimiento = performance.now();

  try {
    evento.currentTarget.setPointerCapture(evento.pointerId);
  } catch (error) {
    // Sin captura, el arrastre sigue funcionando dentro de la celda.
  }
}

function moverArrastre(evento) {
  const registro = evento.currentTarget.__registro;

  if (
    !registro ||
    !registro.arrastrando ||
    evento.pointerId !== registro.pointerId
  ) {
    return;
  }

  const dx = evento.clientX - registro.px;
  const dy = evento.clientY - registro.py;
  // Cada celda gira sólo sobre el eje que le tocó: las de eje Y responden al
  // movimiento horizontal y las de eje X al vertical.
  const delta = registro.eje === 'y' ? dx : dy;

  registro.px = evento.clientX;
  registro.py = evento.clientY;

  if (!delta) {
    return;
  }

  registro.angulo += delta * SENSIBILIDAD;

  // Velocidad suavizada del gesto, para la inercia al soltar.
  const ahora = performance.now();
  const transcurrido = Math.max(8, ahora - registro.ultimoMovimiento);
  const instantanea = (delta * SENSIBILIDAD) / (transcurrido / 1000);

  registro.velArrastre = registro.velArrastre * 0.6 + instantanea * 0.4;
  registro.ultimoMovimiento = ahora;

  aplicarGiro(registro);
}

function terminarArrastre(evento) {
  const registro = evento.currentTarget.__registro;

  if (
    !registro ||
    !registro.arrastrando ||
    evento.pointerId !== registro.pointerId
  ) {
    return;
  }

  registro.arrastrando = false;
  registro.pointerId = null;

  // Si venía quieta hace rato, no hay impulso que aplicar.
  const quieta = performance.now() - registro.ultimoMovimiento > 90;
  const inercia = quieta ? 0 : registro.velArrastre;

  registro.velocidad = Math.max(
    -MAX_INERCIA,
    Math.min(MAX_INERCIA, inercia),
  );

  try {
    evento.currentTarget.releasePointerCapture(evento.pointerId);
  } catch (error) {
    // Nada que liberar.
  }
}

// Una celda: el cuadrado que gira con sus dos caras, la de adelante y la de
// atrás. Las dos tienen la misma foto.
function crearCelda(evitar) {
  const celda = document.createElement('div');
  celda.className = 'identidad__celda';

  let foto = fotos[azar(fotos.length)];

  for (let intento = 0; intento < 6 && foto === evitar; intento += 1) {
    foto = fotos[azar(fotos.length)];
  }

  const eje = Math.random() < 0.5 ? 'x' : 'y';
  const giro = document.createElement('div');
  giro.className = `identidad__giro identidad__giro--${eje}`;

  const frente = document.createElement('div');
  frente.className = 'identidad__cara';
  frente.style.backgroundImage = `url("${foto}")`;

  const atras = document.createElement('div');
  atras.className = `identidad__cara identidad__cara--atras-${eje}`;
  atras.style.backgroundImage = `url("${foto}")`;

  giro.append(frente, atras);
  celda.append(giro);

  const duracion =
    DURACION_MIN + Math.random() * (DURACION_MAX - DURACION_MIN);
  const sentido = Math.random() < 0.5 ? -1 : 1;
  const velocidad = sentido * (360 / duracion);

  const registro = {
    celda,
    el: giro,
    foto,
    eje,
    angulo: Math.random() * 360,
    velocidad,
    velAuto: velocidad,
    arrastrando: false,
    pointerId: null,
    px: 0,
    py: 0,
    ultimoMovimiento: 0,
    velArrastre: 0,
  };

  celda.__registro = registro;

  aplicarGiro(registro);

  celda.addEventListener('pointerdown', empezarArrastre);
  celda.addEventListener('pointermove', moverArrastre);
  celda.addEventListener('pointerup', terminarArrastre);
  celda.addEventListener('pointercancel', terminarArrastre);

  return registro;
}

// Ubica la celda en el lienzo: la columna 0 y la fila 0 quedan justo en el
// centro de la pantalla, y de ahí se cuenta hacia afuera.
function colocarCelda(registro, columna, fila) {
  registro.celda.style.left = `calc(50% + ${
    columna * LADO_CELDA - LADO_CELDA / 2
  }px)`;
  registro.celda.style.top = `calc(50% + ${
    fila * LADO_CELDA - LADO_CELDA / 2
  }px)`;
}

// Suma o quita celdas hasta cubrir el rango que pide el zoom actual. Las que
// salen quedan guardadas en el pool y se reutilizan después con su misma foto
// y su mismo ángulo.
function ajustarLienzo() {
  const nuevo = rangoLienzo(escala);

  if (
    rango &&
    nuevo.colMin === rango.colMin &&
    nuevo.colMax === rango.colMax &&
    nuevo.filaMin === rango.filaMin &&
    nuevo.filaMax === rango.filaMax
  ) {
    return;
  }

  rango = nuevo;

  for (const [clave, registro] of celdas) {
    const [columna, fila] = clave.split(',').map(Number);

    if (
      columna < nuevo.colMin ||
      columna > nuevo.colMax ||
      fila < nuevo.filaMin ||
      fila > nuevo.filaMax
    ) {
      celdas.delete(clave);
      registro.arrastrando = false;
      registro.pointerId = null;
      registro.celda.remove();
      pool.push(registro);
    }
  }

  for (let fila = nuevo.filaMin; fila <= nuevo.filaMax; fila += 1) {
    for (let columna = nuevo.colMin; columna <= nuevo.colMax; columna += 1) {
      const clave = `${columna},${fila}`;

      if (celdas.has(clave)) {
        continue;
      }

      const vecina =
        celdas.get(`${columna - 1},${fila}`) ||
        celdas.get(`${columna},${fila - 1}`);
      const registro =
        pool.pop() || crearCelda(vecina ? vecina.foto : null);

      colocarCelda(registro, columna, fila);
      mosaico.append(registro.celda);
      celdas.set(clave, registro);
    }
  }
}

// Cada frame avanza el giro de todas las celdas y el zoom. Cuando una celda
// viene de un arrastre, su velocidad se mezcla de a poco con la automática:
// así la inercia la frena y después retoma el giro de siempre.
function animar(tiempo) {
  const delta = ultimoTiempo
    ? Math.min(0.05, (tiempo - ultimoTiempo) / 1000)
    : 0;

  ultimoTiempo = tiempo;

  if (delta > 0) {
    for (const registro of celdas.values()) {
      if (registro.arrastrando) {
        continue;
      }

      const mezcla = 1 - Math.exp(-delta / RETOME);
      registro.velocidad += (registro.velAuto - registro.velocidad) * mezcla;
      registro.velocidad = Math.max(
        -VELOCIDAD_MAX,
        Math.min(VELOCIDAD_MAX, registro.velocidad),
      );

      registro.angulo = (registro.angulo + registro.velocidad * delta) % 360;
      aplicarGiro(registro);
    }

    const diferencia = escalaObjetivo - escala;

    if (diferencia !== 0) {
      if (Math.abs(diferencia) <= 0.0005) {
        escala = escalaObjetivo;
      } else {
        escala += diferencia * SUAVIZADO;
      }

      mosaico.style.transform = `scale(${escala.toFixed(4)})`;
      ajustarLienzo();
    }
  }

  requestAnimationFrame(animar);
}

window.addEventListener(
  'wheel',
  (evento) => {
    evento.preventDefault();

    // Rueda hacia arriba agranda las fotos; hacia abajo las achica y suma más.
    const factor = Math.exp(-evento.deltaY * 0.0018);
    escalaObjetivo = Math.min(
      ESCALA_MAX,
      Math.max(zoomMinimo, escalaObjetivo * factor),
    );
  },
  { passive: false },
);

// Al cambiar el tamaño de la ventana cambia el zoom mínimo posible y el rango.
let cambioTamano = 0;

window.addEventListener('resize', () => {
  clearTimeout(cambioTamano);
  cambioTamano = setTimeout(() => {
    zoomMinimo = calcularZoomMinimo();
    escalaObjetivo = Math.max(zoomMinimo, escalaObjetivo);
    escala = Math.max(zoomMinimo, escala);

    mosaico.style.transform = `scale(${escala.toFixed(4)})`;
    rango = null;
    ajustarLienzo();
  }, 250);
});

async function iniciar() {
  fotos = await descubrirFotos();

  if (fotos.length === 0) {
    console.warn('[identidad] no se encontraron fotos en', CARPETA);
    return;
  }

  mosaico.style.setProperty('--lado', `${LADO_CELDA}px`);

  zoomMinimo = calcularZoomMinimo();
  escala = Math.max(1, zoomMinimo);
  escalaObjetivo = escala;

  rango = null;
  ajustarLienzo();
  mosaico.classList.add('identidad--visible');

  if (textoFondo) {
    textoFondo.classList.add('identidad__texto--visible');
  }

  requestAnimationFrame(animar);
}

// En celular aviso-pc.js tapa la página: no descargamos las fotos ni armamos
// el mosaico.
if (window.esDispositivoMovil !== true) {
  iniciar();
}

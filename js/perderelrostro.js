// ─────────────────────────────────────────────────────────────
// Perder el rostro
// Muestra al azar los rostros de imagenes/rostrosLow, enteros y centrados.
// De vez en cuando uno aparece más chico y quedan las franjas negras.
// ─────────────────────────────────────────────────────────────

const CARPETA = 'imagenes/rostrosLow/';
const TOTAL = 100;      // los archivos van de 1.jpg a 100.jpg (sin ceros)
const CAMBIO_MS = 1500; // cada cuánto cambia el rostro

// Achique: cada tanto empieza una racha de imágenes más chicas. La pausa entre
// rachas y la duración de cada racha son al azar, así no se vuelve predecible.
const ESCALA_MIN = 0.5;  // la mitad del tamaño
const ESCALA_MAX = 0.75; // tres cuartos
const ESPERA_MIN = 3;    // cambios enteros entre rachas, como mínimo
const ESPERA_MAX = 8;    // y como máximo
const DURACION_MIN = 1;  // cuántos cambios dura la racha chica, como mínimo
const DURACION_MAX = 3;  // y como máximo

const rostro = document.querySelector('#rostro');

// Lista de las 100 rutas: 1.jpg, 2.jpg … 100.jpg.
const imagenes = Array.from({ length: TOTAL }, (_, index) => `${CARPETA}${index + 1}.jpg`);

// Son tan livianas que conviene tenerlas todas listas: así el cambio es
// instantáneo y no se ve un parpadeo negro entre una y otra. Se guardan en un
// array para que el navegador no las descarte.
const precargadas = [];

function precargar() {
  for (const src of imagenes) {
    const imagen = new Image();
    imagen.src = src;
    precargadas.push(imagen);
  }
}

// Azar puro: cada cambio elige una de las 100, sin orden ni exclusiones.
function alAzar() {
  return imagenes[Math.floor(Math.random() * imagenes.length)];
}

function entre(min, max) {
  return min + Math.random() * (max - min);
}

// Entero al azar entre min y max, los dos incluidos.
function azarEntero(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// Cuántos cambios va a durar la racha chica: 1, 2 o 3.
function cambiosDeRacha() {
  return azarEntero(DURACION_MIN, DURACION_MAX);
}

// restantes: cambios que le quedan a la racha chica en curso.
// espera: cambios enteros que faltan para la próxima racha.
const racha = {
  restantes: 0,
  espera: azarEntero(ESPERA_MIN, ESPERA_MAX),
};

function fijarEscala(escala) {
  rostro.style.setProperty('--escala', escala.toFixed(3));
}

// Cada 1,5 s: rostro nuevo y, de vez en cuando, más chico.
function siguiente() {
  rostro.src = alAzar();

  // Racha chica en curso: sigue con el mismo tamaño hasta que se termina.
  if (racha.restantes > 0) {
    racha.restantes -= 1;

    if (racha.restantes === 0) {
      racha.espera = azarEntero(ESPERA_MIN, ESPERA_MAX);
    }
    return;
  }

  // Pausa entre rachas: el rostro ocupa todo el alto disponible.
  if (racha.espera > 0) {
    racha.espera -= 1;
    fijarEscala(1);
    return;
  }

  // Empieza una racha nueva, con un tamaño al azar para toda la racha.
  fijarEscala(entre(ESCALA_MIN, ESCALA_MAX));
  racha.restantes = cambiosDeRacha() - 1;

  if (racha.restantes === 0) {
    racha.espera = azarEntero(ESPERA_MIN, ESPERA_MAX);
  }
}

// ─────────────────────────────────────────────────────────────
// Texto que aparece debajo de la imagen
//
// Al hacer clic en "ya no le queda más que la piel" se muestra la sección
// oculta. La página crece y queda disponible el scroll, pero no baja sola.
// ─────────────────────────────────────────────────────────────

const revelado = document.querySelector('#revelado');
const botonesRevelar = document.querySelectorAll('.banda-revelar');
let reveladoVisible = false;

function revelarTexto() {
  if (!revelado) {
    return;
  }

  if (!reveladoVisible) {
    reveladoVisible = true;
    revelado.hidden = false;

    // Dos frames para que la transición de entrada se vea.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        revelado.classList.add('revelado--visible');
      });
    });
  }
}

for (const boton of botonesRevelar) {
  boton.addEventListener('click', revelarTexto);
}

// En celular aviso-pc.js tapa la página: no precargamos los 100 rostros.
if (window.esDispositivoMovil !== true) {
  precargar();
  rostro.src = alAzar();
  setInterval(siguiente, CAMBIO_MS);
}

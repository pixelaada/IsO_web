// ─────────────────────────────────────────────────────────────
// Versión móvil: cámara frontal en vivo
//
// La cámara se dibuja en un canvas chiquito y después se estira al tamaño del
// recuadro con los píxeles cuadrados (igual que el efecto de inicio.html).
// Al tocar y arrastrar, ese canvas interno se achica cada vez más: la imagen
// pierde resolución y no vuelve hasta recargar.
// ─────────────────────────────────────────────────────────────

const video = document.querySelector('#camara-video');
const lienzo = document.querySelector('#camara-lienzo');
const camara = document.querySelector('#camara');
const aviso = document.querySelector('#camara-aviso');
const botonReintentar = document.querySelector('#camara-reintentar');

const contexto = lienzo.getContext('2d', { alpha: false });

// Canvas interno de baja resolución: es el que se achica al arrastrar.
const chico = document.createElement('canvas');
const contextoChico = chico.getContext('2d', { alpha: false });

const ESCALA_INICIAL = 0.75;   // arranca apenas rota, pero se entiende
const ESCALA_MINIMA = 0.03;    // el extremo: bloques enormes
const PERDIDA_POR_PX = 1 / 1200;   // cuánto suma cada píxel arrastrado
const PERDIDA_POR_SEGUNDO = 0.08;  // cuánto suma por segundo con el dedo apoyado

let perdida = 0; // 0 = la más nítida, 1 = la más rota
let presionando = false;
let puntero = null;
let puntoAnterior = null;
let ultimoCuadro = 0;

function sumarPerdida(cantidad) {
  perdida = Math.min(1, perdida + cantidad);
}

// Interpolación geométrica: los primeros movimientos rompen poco y los
// últimos mucho, así el desgaste se siente parejo.
function escalaActual() {
  const desde = Math.log(ESCALA_INICIAL);
  const hasta = Math.log(ESCALA_MINIMA);
  return Math.exp(desde + (hasta - desde) * perdida);
}

// El canvas se mide en píxeles reales de pantalla (con techo, por rendimiento).
function medir() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const ancho = Math.max(1, Math.round(camara.clientWidth * dpr));
  const alto = Math.max(1, Math.round(camara.clientHeight * dpr));

  if (lienzo.width !== ancho || lienzo.height !== alto) {
    lienzo.width = ancho;
    lienzo.height = alto;
  }
}

// Recorta el cuadro de la cámara para que llene el recuadro sin deformarse
// (lo mismo que hace object-fit: cover).
function recorte(ancho, alto) {
  const proporcion = ancho / alto;
  let sx = 0;
  let sy = 0;
  let sw = video.videoWidth;
  let sh = video.videoHeight;

  if (sw / sh > proporcion) {
    const nuevoAncho = sh * proporcion;
    sx = (sw - nuevoAncho) / 2;
    sw = nuevoAncho;
  } else {
    const nuevoAlto = sw / proporcion;
    sy = (sh - nuevoAlto) / 2;
    sh = nuevoAlto;
  }

  return { sx, sy, sw, sh };
}

function dibujar(ahora) {
  if (video.readyState >= 2) {
    medir();

    const ancho = lienzo.width;
    const alto = lienzo.height;

    if (ancho > 1 && alto > 1) {
      // Con el dedo apoyado, la imagen sigue perdiendo resolución sola.
      if (presionando && ultimoCuadro) {
        sumarPerdida((PERDIDA_POR_SEGUNDO * (ahora - ultimoCuadro)) / 1000);
      }

      const { sx, sy, sw, sh } = recorte(ancho, alto);
      const escala = escalaActual();
      const cw = Math.max(4, Math.round(ancho * escala));
      const ch = Math.max(4, Math.round(alto * escala));

      if (chico.width !== cw || chico.height !== ch) {
        chico.width = cw;
        chico.height = ch;
      }

      // Espejado: la cámara frontal se ve como un espejo.
      contextoChico.setTransform(-1, 0, 0, 1, cw, 0);
      contextoChico.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch);
      contextoChico.setTransform(1, 0, 0, 1, 0, 0);

      contexto.imageSmoothingEnabled = false;
      contexto.drawImage(chico, 0, 0, ancho, alto);
    }
  }

  ultimoCuadro = ahora;
  requestAnimationFrame(dibujar);
}

// ── Arrastre: cada píxel recorrido desgasta la imagen ──────────────

camara.addEventListener('pointerdown', (evento) => {
  presionando = true;
  puntero = evento.pointerId;
  puntoAnterior = { x: evento.clientX, y: evento.clientY };

  try {
    camara.setPointerCapture(evento.pointerId);
  } catch (error) {
    // Si el navegador no deja capturar, igual funciona el arrastre normal.
  }
});

camara.addEventListener('pointermove', (evento) => {
  if (!puntoAnterior || evento.pointerId !== puntero) {
    return;
  }

  const dx = evento.clientX - puntoAnterior.x;
  const dy = evento.clientY - puntoAnterior.y;
  sumarPerdida(Math.hypot(dx, dy) * PERDIDA_POR_PX);
  puntoAnterior = { x: evento.clientX, y: evento.clientY };
});

function soltar(evento) {
  if (evento.pointerId !== puntero) {
    return;
  }

  presionando = false;
  puntero = null;
  puntoAnterior = null;
}

camara.addEventListener('pointerup', soltar);
camara.addEventListener('pointercancel', soltar);
camara.addEventListener('lostpointercapture', soltar);

// ── Cámara ────────────────────────────────────────────────────────

function mostrarEstado(texto) {
  camara.classList.remove('camara--lista');
  aviso.textContent = texto;
  botonReintentar.hidden = true;
}

function mostrarError(texto) {
  camara.classList.remove('camara--lista');
  aviso.textContent = texto;
  botonReintentar.hidden = false;
}

function mensajeDeError(error) {
  const nombre = error && error.name;

  if (nombre === 'NotAllowedError' || nombre === 'SecurityError') {
    return 'No hay permiso para usar la cámara. Habilitala en los ajustes del navegador y probá de nuevo.';
  }
  if (nombre === 'NotFoundError' || nombre === 'OverconstrainedError') {
    return 'No encontramos una cámara en este dispositivo.';
  }
  if (nombre === 'NotReadableError' || nombre === 'AbortError') {
    return 'La cámara está siendo usada por otra aplicación.';
  }

  return 'No se pudo prender la cámara.';
}

let arrancando = false;
let flujoActual = null;

function apagarCamara() {
  if (flujoActual) {
    flujoActual.getTracks().forEach((pista) => pista.stop());
    flujoActual = null;
  }
  video.srcObject = null;
}

async function prenderCamara() {
  if (arrancando) {
    return;
  }

  arrancando = true;
  mostrarEstado('Prendiendo la cámara…');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    mostrarError('Este navegador no permite usar la cámara.');
    arrancando = false;
    return;
  }

  // Sin HTTPS (o localhost) el navegador directamente niega la cámara.
  if (!window.isSecureContext) {
    mostrarError('La cámara solo funciona desde el sitio publicado con HTTPS.');
    arrancando = false;
    return;
  }

  apagarCamara();

  try {
    flujoActual = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'user' }, // cámara frontal
        width: { ideal: 1280 },
        height: { ideal: 1280 },
      },
    });

    video.srcObject = flujoActual;
    await video.play();

    camara.classList.add('camara--lista');
    botonReintentar.hidden = true;
    medir();
  } catch (error) {
    apagarCamara();
    mostrarError(mensajeDeError(error));
  } finally {
    arrancando = false;
  }
}

botonReintentar.addEventListener('click', prenderCamara);

// ── Arranque ──────────────────────────────────────────────────────

if ('ResizeObserver' in window) {
  new ResizeObserver(medir).observe(camara);
}
window.addEventListener('resize', medir);

medir();
requestAnimationFrame(dibujar);
prenderCamara();

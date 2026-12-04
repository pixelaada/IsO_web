// ─────────────────────────────────────────────────────────────
// Aviso para celulares y tablets
//
// Las tres webs de escritorio (index, inicio y perderelrostro) incluyen este
// archivo en el <head>. Si el dispositivo es táctil y la pantalla es chica,
// se arma una ventana por encima de la web con un botón que lleva a movil.html
// (la versión con cámara).
//
// Además deja la marca window.esDispositivoMovil para que el resto de los
// scripts de cada página sepan que no tienen que cargar nada pesado.
// ─────────────────────────────────────────────────────────────

(function () {
  'use strict';

  // Lado corto de la pantalla, en píxeles CSS. Hasta acá consideramos "chico":
  // entran los celulares y las tablets, y quedan afuera las notebooks (aunque
  // tengan pantalla táctil), que siempre superan este número.
  const LADO_CORTO_MAX = 1024;

  function esDispositivoMovil() {
    const tactil = navigator.maxTouchPoints > 0
      && window.matchMedia('(pointer: coarse)').matches;
    const pantallaChica = Math.min(window.innerWidth, window.innerHeight) <= LADO_CORTO_MAX;
    return tactil && pantallaChica;
  }

  // Se calcula una sola vez, al cargar: si después alguien achica la ventana
  // en la compu, el aviso no aparece de golpe.
  window.esDispositivoMovil = esDispositivoMovil();

  if (!window.esDispositivoMovil) {
    return;
  }

  function montar() {
    const capa = document.createElement('div');
    capa.className = 'aviso-pc';

    // El texto va en HTML fijo (no se interpola nada del usuario).
    capa.innerHTML = [
      '<div class="aviso-pc__ventana" role="dialog" aria-modal="true"',
      ' aria-labelledby="aviso-pc-titulo" aria-describedby="aviso-pc-texto">',
      '  <div class="aviso-pc__barra">',
      '    <span id="aviso-pc-titulo">IsO</span>',
      '  </div>',
      '  <div class="aviso-pc__cuerpo">',
      '    <p class="aviso-pc__texto" id="aviso-pc-texto">Esta web está hecha para ordenadores.</p>',
      '    <button class="aviso-pc__ok" type="button">OK</button>',
      '  </div>',
      '</div>',
    ].join('');

    const boton = capa.querySelector('.aviso-pc__ok');
    boton.addEventListener('click', function () {
      // Misma carpeta que las webs de escritorio.
      window.location.href = 'movil.html';
    });

    document.body.append(capa);
    document.documentElement.classList.add('aviso-pc-activo');

    // Que el botón quede listo para tocar (y para lectores de pantalla).
    requestAnimationFrame(function () {
      boton.focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', montar, { once: true });
  } else {
    montar();
  }
})();

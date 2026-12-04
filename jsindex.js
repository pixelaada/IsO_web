const video = document.getElementById('bg-video');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const asciiOutput = document.getElementById('ascii-output');

const chars = " .:-=+*#%@";
const scale = 0.75;

function resizeCanvas() {
    // Si el video todavía no dijo su tamaño, no hay nada que redimensionar.
    if (!video.videoWidth) return;
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale * 0.5));
    asciiOutput.style.fontSize = `${Math.max(6, 8 * scale)}px`;
    medido = true;
}

let dibujando = false; // para no arrancar dos bucles de dibujo a la vez
let medido = false;    // si el canvas ya tiene el tamaño del video

function renderFrame() {
    // El bucle no se corta nunca: si el video todavía no arrancó, se saltea el
    // dibujo y vuelve a probar en el próximo fotograma. (Antes se cortaba y por
    // eso a veces el fondo quedaba vacío para siempre.)
    // Si el video está pausado pero no hay nada dibujado, igual se muestra el
    // primer cuadro, así el fondo no queda en negro.
    if (video.readyState >= 2 && (!video.paused || !asciiOutput.textContent)) {
        if (!medido) resizeCanvas();

        try {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
            let ascii = '';
            for (let y = 0; y < canvas.height; y++) {
                for (let x = 0; x < canvas.width; x++) {
                    const i = (y * canvas.width + x) * 4;
                    const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    const charIndex = Math.floor((gray / 255) * (chars.length - 1));
                    ascii += chars[charIndex];
                }
                ascii += '\n';
            }
            asciiOutput.textContent = ascii;
        } catch (error) {
            // El navegador bloquea leer los píxeles del video si la página se
            // abrió con doble clic (file://). Se avisa y se corta el bucle.
            dibujando = false;
            asciiOutput.textContent = 'Abrí esta página desde un servidor local (http://), no con doble clic.';
            return;
        }
    }

    requestAnimationFrame(renderFrame);
}

function empezarDibujo() {
    if (dibujando) return;
    dibujando = true;
    requestAnimationFrame(renderFrame);
}

// En celular la web no se usa: aviso-pc.js la tapa con una ventana. No
// cargamos el video (preload="none") ni arrancamos el bucle de dibujo.
const enMovil = window.esDispositivoMovil === true;

// Se intenta arrancar ya mismo, y también cuando el video avisa que puede verse.
video.addEventListener('loadedmetadata', resizeCanvas);
video.addEventListener('loadeddata', empezarDibujo);
video.addEventListener('play', empezarDibujo);

video.addEventListener('resize', resizeCanvas);
window.addEventListener('resize', resizeCanvas);

if (!enMovil) {
    empezarDibujo();

    video.play().catch(() => {
        document.body.addEventListener('click', () => video.play(), { once: true });
    });
}

// ===== TEXTO EN BAJA RESOLUCIÓN, PALABRA A PALABRA =====
// Cada palabra se dibuja dentro de un canvas chiquito y después se estira con
// píxeles grandes (image-rendering: pixelated). Al pasar el mouse, la resolución
// sube en escalones grandes mientras el mouse se queda quieto; al salir, vuelve
// al mínimo.

const MIN_PIXELS = 5;      // alto del canvas al empezar: más chico = más roto
const RESOLVE_MS = 1800;   // cuánto tarda en llegar a resolución completa
const STEPS = 6;           // cuántos escalones tiene la resolución

const words = [];

// Cuánto hay que achicar el canvas para que el texto mida MIN_PIXELS de alto.
function minScaleFor(fontSize) {
    return Math.min(1, MIN_PIXELS / fontSize);
}

// Dibuja la palabra en su canvas, con la resolución que tenga en ese momento.
function drawWord(word) {
    const box = word.span.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;

    const style = getComputedStyle(word.span);
    const width = Math.max(1, Math.round(box.width * word.scale));
    const height = Math.max(1, Math.round(box.height * word.scale));

    // Cambiar el tamaño del canvas lo borra; después se vuelve a dibujar.
    word.canvas.width = width;
    word.canvas.height = height;

    const context = word.canvas.getContext('2d');
    context.clearRect(0, 0, width, height);
    context.fillStyle = word.color;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.font = `${style.fontStyle} ${style.fontWeight} ${parseFloat(style.fontSize) * word.scale}px ${style.fontFamily}`;
    context.fillText(word.text, 0, height / 2);
}

function animateWord(word, time) {
    if (!word.hovering) return;
    if (!word.start) word.start = time;

    const progress = Math.min(1, (time - word.start) / RESOLVE_MS);
    // Resolución en escalones: 0 = mínimo, STEPS - 1 = nítido.
    // Solo se redibuja cuando cambia el escalón, por eso se ve el salto.
    const step = Math.min(STEPS - 1, Math.floor(progress * STEPS));

    if (step !== word.step) {
        word.step = step;
        const amount = step / (STEPS - 1);
        word.scale = word.minScale * Math.pow(1 / word.minScale, amount);
        drawWord(word);
    }

    if (progress < 1) {
        word.frame = requestAnimationFrame((next) => animateWord(word, next));
    }
}

function enterWord(word) {
    cancelAnimationFrame(word.frame);
    word.hovering = true;
    word.start = 0;
    word.step = 0;
    word.scale = word.minScale;
    drawWord(word); // siempre arranca desde el mínimo
    word.frame = requestAnimationFrame((time) => animateWord(word, time));
}

function leaveWord(word) {
    word.hovering = false;
    cancelAnimationFrame(word.frame);
    word.step = 0;
    word.scale = word.minScale;
    drawWord(word); // vuelve al mínimo apenas se va el mouse
}

function prepareWords() {
    const tags = ['h1', 'h4', 'a'];

    for (const tag of tags) {
        document.querySelectorAll(tag).forEach((element) => {
            const content = element.textContent.trim();
            if (!content) return;

            const color = getComputedStyle(element).color;
            const parts = content.split(/\s+/);
            element.textContent = '';

            parts.forEach((part, index) => {
                const span = document.createElement('span');
                span.className = 'palabra';
                span.textContent = part;
                element.append(span);

                // El espacio entre palabras queda como texto normal.
                if (index < parts.length - 1) element.append(' ');

                const canvas = document.createElement('canvas');
                canvas.setAttribute('aria-hidden', 'true');
                span.append(canvas);

                const word = {
                    span,
                    canvas,
                    text: part,
                    color,
                    minScale: minScaleFor(parseFloat(getComputedStyle(span).fontSize)),
                    scale: 0,
                    step: 0,
                    hovering: false,
                    start: 0,
                    frame: 0,
                };
                word.scale = word.minScale;
                words.push(word);

                span.addEventListener('pointerenter', () => enterWord(word));
                span.addEventListener('pointerleave', () => leaveWord(word));
            });
        });
    }

    for (const word of words) drawWord(word);

    // Si cambia el tamaño de la ventana, se vuelven a medir los canvas.
    let timer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            for (const word of words) drawWord(word);
        }, 150);
    });
}

prepareWords();

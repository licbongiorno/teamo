// ============================================================
// intro-teamo.js — animación de entrada al abrir index.html:
// se dibuja un corazón, late, aparece "Te amo" letra por letra
// y "Carito & Nico". Dura ~4 s y se puede saltear tocando.
// Sale una vez por pestaña (sessionStorage), así recargar no la
// repite a cada rato. Se incluye apenas abre el <body>, antes del
// portón, para tapar todo desde el primer cuadro.
// ============================================================
(function () {
    var LLAVE = 'introTeamoVista';
    try { if (sessionStorage.getItem(LLAVE)) return; } catch (e) {}

    var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var DURACION = reducido ? 1600 : 4200;

    var intro = document.createElement('div');
    intro.className = 'intro-teamo';
    intro.setAttribute('role', 'img');
    intro.setAttribute('aria-label', 'Te amo — Carito y Nico');

    var frase = 'Te amo';
    var letras = '';
    for (var i = 0; i < frase.length; i++) {
        var c = frase[i];
        letras += c === ' '
            ? '<span class="intro-espacio"></span>'
            : '<span class="intro-letra" style="animation-delay:' + (1.3 + i * 0.12).toFixed(2) + 's">' + c + '</span>';
    }

    intro.innerHTML =
        '<svg class="intro-corazon" viewBox="0 0 100 90" aria-hidden="true">' +
            '<path d="M50 82 C20 60 6 44 6 27 C6 14 16 5 28 5 C38 5 46 11 50 20 C54 11 62 5 72 5 C84 5 94 14 94 27 C94 44 80 60 50 82 Z"/>' +
        '</svg>' +
        '<div class="intro-texto" aria-hidden="true">' + letras + '</div>' +
        '<div class="intro-sub" aria-hidden="true">Carito &amp; Nico</div>' +
        '<div class="intro-saltar" aria-hidden="true">tocá para entrar</div>';

    if (!reducido) {
        // Estrellitas de fondo
        for (var s = 0; s < 28; s++) {
            var est = document.createElement('span');
            est.className = 'intro-estrella';
            est.style.left = (Math.random() * 100) + '%';
            est.style.top = (Math.random() * 100) + '%';
            est.style.animationDelay = (Math.random() * 2.4).toFixed(2) + 's';
            intro.appendChild(est);
        }
        // Explosión de corazoncitos cuando el corazón termina de rellenarse
        var emojis = ['💗', '💖', '💕', '✨', '💞'];
        for (var k = 0; k < 14; k++) {
            var ch = document.createElement('span');
            ch.className = 'intro-chispa';
            ch.textContent = emojis[k % emojis.length];
            var ang = (k / 14) * Math.PI * 2 + Math.random() * 0.4;
            var dist = 110 + Math.random() * 90;
            ch.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
            ch.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 40) + 'px');
            ch.style.setProperty('--rot', Math.round(Math.random() * 120 - 60) + 'deg');
            ch.style.animationDelay = (1.5 + Math.random() * 0.25).toFixed(2) + 's';
            intro.appendChild(ch);
        }
    }

    var overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.insertBefore(intro, document.body.firstChild);

    var cerrada = false;
    function cerrar() {
        if (cerrada) return;
        cerrada = true;
        try { sessionStorage.setItem(LLAVE, '1'); } catch (e) {}
        intro.classList.add('intro-saliendo');
        setTimeout(function () {
            intro.remove();
            // El portón (auth-gate.js) puede haber dejado overflow:hidden a propósito:
            // sólo restauramos si nadie más lo cambió mientras tanto.
            if (document.body.style.overflow === 'hidden' && !overflowPrevio) {
                var porton = document.getElementById('gate-acceso');
                var portonVisible = porton && !porton.classList.contains('gate-oculto');
                if (!portonVisible) document.body.style.overflow = '';
            }
        }, 900);
    }

    intro.addEventListener('click', cerrar);
    setTimeout(cerrar, DURACION);
})();

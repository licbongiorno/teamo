// ============================================================
// intro-teamo.js — animación de entrada al abrir index.html.
//
// Guion (~7 s, se saltea tocando, con el botón "Saltar" o Esc):
//   1. Dos luces, una rosa (Carito) y una celeste (Nico), aparecen en
//      lados opuestos y giran en espiral hasta encontrarse.
//   2. Al chocar estallan y sus chispas dibujan un corazón mitad rosa,
//      mitad celeste, que late.
//   3. Alrededor empiezan a orbitar los "planetas" del refugio
//      (música, juegos, deseos, preguntas, momentos, sanación) y pasan
//      frases de lo que hay adentro.
//   4. Aparece "Nuestro Refugio — Carito & Nico".
//   5. La pantalla se abre como una puerta de dos hojas y deja ver la web.
//
// Todo el dibujo es un <canvas> (sin librerías); los textos son DOM.
// Sale una vez por pestaña (sessionStorage). Con "reducir movimiento"
// muestra sólo el título y se va con un fundido.
// Se incluye apenas abre el <body>, antes del portón, para tapar todo
// desde el primer cuadro.
// ============================================================
(function () {
    var LLAVE = 'introTeamoVista';
    try { if (sessionStorage.getItem(LLAVE)) return; } catch (e) {}

    var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Momentos del guion, en milisegundos
    var T = {
        encuentro: 2100,   // las dos luces se tocan
        corazon: 3300,     // el corazón ya está armado
        planetas: 3000,
        frases: [2300, 2950, 3600],
        titulo: 4300,
        firma: 4950,
        salida: reducido ? 2600 : 6500
    };

    var FRASES = ['para jugar juntos', 'para escucharnos', 'para guardar lo nuestro'];

    // ---------- Estructura ----------
    var intro = document.createElement('div');
    intro.className = 'intro-teamo' + (reducido ? ' intro-quieta' : '');
    intro.setAttribute('role', 'dialog');
    intro.setAttribute('aria-label', 'Nuestro Refugio, de Carito y Nico');

    var titulo = 'Nuestro Refugio';
    var letras = '';
    for (var i = 0; i < titulo.length; i++) {
        var c = titulo[i];
        letras += c === ' '
            ? '<span class="ir-espacio"></span>'
            : '<span class="ir-letra" style="--i:' + i + '">' + c + '</span>';
    }
    var frasesHtml = '';
    for (var f = 0; f < FRASES.length; f++) frasesHtml += '<span class="ir-frase">' + FRASES[f] + '</span>';

    intro.innerHTML =
        '<div class="ir-hoja ir-hoja-izq"></div>' +
        '<div class="ir-hoja ir-hoja-der"></div>' +
        '<div class="ir-escena">' +
            '<canvas class="ir-lienzo" aria-hidden="true"></canvas>' +
            '<div class="ir-textos">' +
                '<p class="ir-frases" aria-hidden="true">' + frasesHtml + '</p>' +
                '<h1 class="ir-titulo">' + letras + '</h1>' +
                '<p class="ir-firma"><span class="ir-nombre ir-carito">Carito</span><span class="ir-y">&amp;</span><span class="ir-nombre ir-nico">Nico</span></p>' +
            '</div>' +
        '</div>' +
        '<button type="button" class="ir-saltar">Saltar</button>';

    var overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.insertBefore(intro, document.body.firstChild);

    var lienzo = intro.querySelector('.ir-lienzo');
    var frasesEls = intro.querySelectorAll('.ir-frase');

    // ---------- Textos (con timers, el CSS hace la animación) ----------
    var timers = [];
    function luego(ms, fn) { timers.push(setTimeout(fn, ms)); }

    if (reducido) {
        intro.classList.add('ir-ver-titulo', 'ir-ver-firma');
    } else {
        T.frases.forEach(function (ms, k) {
            luego(ms, function () {
                for (var j = 0; j < frasesEls.length; j++) frasesEls[j].classList.toggle('ir-activa', j === k);
            });
        });
        luego(T.titulo - 150, function () { frasesEls[frasesEls.length - 1].classList.remove('ir-activa'); });
        luego(T.titulo, function () { intro.classList.add('ir-ver-titulo'); });
        luego(T.firma, function () { intro.classList.add('ir-ver-firma'); });
    }

    // ---------- Cierre: la pantalla se abre como puerta ----------
    var cerrada = false;
    var rafId = 0;
    function cerrar() {
        if (cerrada) return;
        cerrada = true;
        timers.forEach(clearTimeout);
        try { sessionStorage.setItem(LLAVE, '1'); } catch (e) {}
        intro.classList.add('intro-saliendo');
        document.removeEventListener('keydown', alTeclado);
        setTimeout(function () {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', medir);
            intro.remove();
            // El portón (auth-gate.js) puede haber dejado overflow:hidden a propósito:
            // sólo restauramos si nadie más lo cambió mientras tanto.
            if (document.body.style.overflow === 'hidden' && !overflowPrevio) {
                var porton = document.getElementById('gate-acceso');
                var portonVisible = porton && !porton.classList.contains('gate-oculto');
                if (!portonVisible) document.body.style.overflow = '';
            }
        }, reducido ? 700 : 1500);
    }
    function alTeclado(e) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cerrar(); }
    }
    intro.addEventListener('click', cerrar);
    document.addEventListener('keydown', alTeclado);
    luego(T.salida, cerrar);

    if (reducido) return;

    // =================================================================
    // Canvas
    // =================================================================
    var ctx = lienzo.getContext('2d');
    var W = 0, H = 0, DPR = 1, S = 1, CX = 0, CY = 0;

    function medir() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        lienzo.width = Math.round(W * DPR); lienzo.height = Math.round(H * DPR);
        lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        S = Math.min(W / 46, H / 75);      // escala del corazón (unidades de la curva → px)
        CX = W / 2; CY = H * 0.38;
    }
    medir();
    window.addEventListener('resize', medir);

    // Colores: rosa de Carito → celeste de Nico
    var ROSA = [255, 143, 184], CELESTE = [143, 184, 255], BLANCO = [255, 240, 246];
    function mezcla(a, b, t) {
        return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
    }

    // Brillos pre-dibujados (mucho más barato que shadowBlur en el celu)
    var TONOS = 12;
    function hacerBrillo(rgb, tam) {
        var c = document.createElement('canvas');
        c.width = c.height = tam;
        var g = c.getContext('2d');
        var r = tam / 2;
        var gr = g.createRadialGradient(r, r, 0, r, r, r);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.18, 'rgba(' + rgb + ',0.95)');
        gr.addColorStop(0.45, 'rgba(' + rgb + ',0.28)');
        gr.addColorStop(1, 'rgba(' + rgb + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, tam, tam);
        return c;
    }
    var brillos = [];
    for (var b = 0; b < TONOS; b++) brillos.push(hacerBrillo(mezcla(ROSA, CELESTE, b / (TONOS - 1)).join(','), 64));
    var brilloBlanco = hacerBrillo(BLANCO.join(','), 128);
    function brilloDe(t) { return brillos[Math.max(0, Math.min(TONOS - 1, Math.round(t * (TONOS - 1))))]; }

    function sello(img, x, y, tam, alfa) {
        if (alfa <= 0) return;
        ctx.globalAlpha = alfa;
        ctx.drawImage(img, x - tam / 2, y - tam / 2, tam, tam);
    }

    // Curvas de suavizado
    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function easeOutBack(t) { var c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

    // Corazón paramétrico clásico
    function puntoCorazon(a) {
        var s = Math.sin(a);
        return {
            x: 16 * s * s * s,
            y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
        };
    }
    // Latido: dos golpes y pausa, como un corazón de verdad
    function latido(ms) {
        var p = (ms % 1150) / 1150;
        var g1 = Math.exp(-Math.pow((p - 0.08) / 0.05, 2));
        var g2 = Math.exp(-Math.pow((p - 0.28) / 0.06, 2)) * 0.6;
        return 1 + 0.07 * (g1 + g2);
    }

    // ---------- Fondo: polvo de estrellas ----------
    var estrellas = [];
    for (var e = 0; e < 70; e++) {
        estrellas.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.1 + 0.3, fase: Math.random() * 6.28, vel: 0.6 + Math.random() * 1.4 });
    }

    // ---------- Chispas del corazón ----------
    var N = W < 500 ? 170 : 240;
    var chispas = [];
    for (var k = 0; k < N; k++) {
        var a = (k / N) * Math.PI * 2;
        var lado = (Math.sin(a) + 1) / 2;                 // 0 = izquierda (rosa, Carito), 1 = derecha (celeste, Nico)
        var ang = Math.random() * Math.PI * 2, vel = 4 + Math.random() * 9;
        chispas.push({
            a: a, tono: lado,
            x: 0, y: 0, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
            demora: Math.random() * 380, tam: 10 + Math.random() * 14,
            ruido: Math.random() * 6.28
        });
    }
    // Brillitos que sueltan las dos luces en la espiral
    var estela = [];

    // ---------- Planetas del refugio ----------
    var PLANETAS = [
        { rgb: [255, 170, 160], tam: 1.0 },  // música
        { rgb: [178, 212, 255], tam: 0.85 }, // juegos
        { rgb: [184, 232, 201], tam: 0.75 }, // deseos
        { rgb: [216, 196, 255], tam: 0.9 },  // preguntas
        { rgb: [255, 226, 159], tam: 0.7 },  // momentos
        { rgb: [199, 179, 250], tam: 0.8 }   // sanación
    ];
    PLANETAS.forEach(function (p, idx) {
        p.fase = (idx / PLANETAS.length) * Math.PI * 2;
        p.img = hacerBrillo(p.rgb.join(','), 64);
    });

    var t0 = performance.now();
    var antes = t0;
    var destello = 0;

    function cuadro(ahora) {
        var ms = ahora - t0;
        var dt = Math.min(48, ahora - antes) / 16.67;   // 1 = un cuadro a 60 fps
        antes = ahora;

        // Estelas: en vez de borrar, se va desvaneciendo lo anterior
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(0,0,0,' + (ms < T.encuentro ? 0.14 : 0.32) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';

        // Estrellas
        for (var i = 0; i < estrellas.length; i++) {
            var st = estrellas[i];
            var al = (0.25 + 0.35 * Math.sin(ms / 1000 * st.vel + st.fase)) * clamp01(ms / 900);
            ctx.globalAlpha = Math.max(0, al) * 0.5;
            ctx.fillStyle = '#fff';
            ctx.fillRect(st.x * W, st.y * H, st.r, st.r);
        }

        // ---- 1. Espiral de las dos luces ----
        if (ms < T.encuentro + 60) {
            var p = clamp01(ms / T.encuentro);
            var e = easeInOut(p);
            var R = Math.max(W, H) * 0.42 * (1 - e);
            var giro = -0.6 + e * Math.PI * 3.2;
            var aparicion = clamp01(ms / 500);
            var luces = [
                { x: CX + Math.cos(giro + Math.PI) * R, y: CY + Math.sin(giro + Math.PI) * R * 0.62, img: brillos[0] },
                { x: CX + Math.cos(giro) * R, y: CY + Math.sin(giro) * R * 0.62, img: brillos[TONOS - 1] }
            ];
            for (var l = 0; l < 2; l++) {
                var lu = luces[l];
                var tamLuz = (34 + 30 * e) * (0.6 + 0.4 * aparicion);
                sello(lu.img, lu.x, lu.y, tamLuz * 2.4, 0.35 * aparicion);
                sello(lu.img, lu.x, lu.y, tamLuz, 0.95 * aparicion);
                if (Math.random() < 0.9) {
                    estela.push({ x: lu.x, y: lu.y, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8 + 0.2, vida: 1, img: lu.img, tam: 6 + Math.random() * 8 });
                }
            }
        } else if (!destello) {
            destello = ahora;
            if (navigator.vibrate) { try { navigator.vibrate(18); } catch (e2) {} }
        }

        // Brillitos sueltos de la estela
        for (var s = estela.length - 1; s >= 0; s--) {
            var q = estela[s];
            q.x += q.vx * dt; q.y += q.vy * dt; q.vida -= 0.022 * dt;
            if (q.vida <= 0) { estela.splice(s, 1); continue; }
            sello(q.img, q.x, q.y, q.tam * q.vida, q.vida * 0.7);
        }

        // ---- 2. Destello del encuentro ----
        if (destello) {
            var d = (ahora - destello) / 900;
            if (d < 1) {
                var onda = easeInOut(clamp01(d));
                sello(brilloBlanco, CX, CY, 60 + onda * Math.max(W, H) * 0.9, (1 - d) * 0.85);
                // Anillo expansivo
                ctx.globalAlpha = (1 - d) * 0.6;
                ctx.strokeStyle = 'rgba(255,220,235,1)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(CX, CY, onda * W * 0.55, onda * W * 0.55 * 0.62, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        // ---- 3. Las chispas arman el corazón ----
        if (destello) {
            var desde = ahora - destello;
            var escala = S * (ms > T.corazon ? latido(ms - T.corazon) : 1);
            for (var c = 0; c < chispas.length; c++) {
                var ch = chispas[c];
                var hp = puntoCorazon(ch.a);
                var tx = CX + hp.x * escala, ty = CY + hp.y * escala + S * 1.5;
                var vidaCh = desde - ch.demora;
                if (vidaCh < 0) {
                    // todavía volando por el estallido
                    if (!ch.lanzada) { ch.x = CX; ch.y = CY; ch.lanzada = true; }
                    ch.x += ch.vx * dt; ch.y += ch.vy * dt;
                    ch.vx *= 0.93; ch.vy *= 0.93;
                } else {
                    if (!ch.lanzada) { ch.x = CX; ch.y = CY; ch.lanzada = true; }
                    var fuerza = 0.06 + 0.1 * clamp01(vidaCh / 900);
                    ch.vx = ch.vx * 0.82 + (tx - ch.x) * fuerza;
                    ch.vy = ch.vy * 0.82 + (ty - ch.y) * fuerza;
                    ch.x += ch.vx * dt; ch.y += ch.vy * dt;
                }
                var tit = 0.75 + 0.25 * Math.sin(ms / 180 + ch.ruido);
                sello(brilloDe(ch.tono), ch.x, ch.y, ch.tam * tit, 0.85);
            }
            // resplandor interior suave del corazón ya armado
            var lleno = clamp01((ms - T.corazon + 400) / 900);
            if (lleno > 0) {
                sello(brillos[0], CX - S * 4.5, CY - S * 1, S * 22 * latido(ms), 0.18 * lleno);
                sello(brillos[TONOS - 1], CX + S * 4.5, CY - S * 1, S * 22 * latido(ms), 0.18 * lleno);
            }
        }

        // ---- 4. Planetas del refugio en órbita ----
        var pp = clamp01((ms - T.planetas) / 1100);
        if (pp > 0) {
            var rx = S * 22 * easeOutBack(pp), ry = S * 6.5 * easeOutBack(pp);
            var inclinacion = -0.22;
            var ci = Math.cos(inclinacion), si = Math.sin(inclinacion);
            for (var pl = 0; pl < PLANETAS.length; pl++) {
                var pla = PLANETAS[pl];
                var ang2 = pla.fase + ms / 1000 * 0.55;
                var ox = Math.cos(ang2) * rx, oy = Math.sin(ang2) * ry;
                var px = CX + ox * ci - oy * si, py = CY + S * 1.5 + ox * si + oy * ci;
                var frente = (Math.sin(ang2) + 1) / 2;    // 1 = adelante del corazón
                var tamP = S * (1.6 + 1.4 * frente) * pla.tam;
                sello(pla.img, px, py, tamP * 3.2, pp * (0.15 + 0.25 * frente));
                sello(pla.img, px, py, tamP, pp * (0.45 + 0.55 * frente));
            }
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (!cerrada || intro.isConnected) rafId = requestAnimationFrame(cuadro);
    }
    rafId = requestAnimationFrame(cuadro);
})();

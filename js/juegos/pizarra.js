// ==================== PIZARRA EN VIVO ====================
// Una hoja compartida para dibujar juntos. Cada trazo terminado se
// guarda en juegos/pizarra (lista de trazos); mientras alguien dibuja,
// su trazo en curso va a juegos/pizarra_vivo (cada ~120 ms) para que
// el otro lo vea aparecer en el momento.
// Coordenadas en una grilla fija de 1000 x 1333, así se ve igual en
// cualquier pantalla.
(function () {
    const ANCHO = 1000, ALTO = 1333;
    const MAX_TRAZOS = 450, MAX_PUNTOS = 400;
    const PAPEL = '#fffaf2';
    const COLORES = ['#2b2230', '#e63956', '#ff8fa3', '#ff9f1c', '#ffd23f', '#3bb273', '#3a86ff', '#8e5cf7', '#8d6e63', '#ffffff'];
    const GROSORES = [5, 12, 26];
    const refT = () => window.doc(window.db, 'juegos', 'pizarra');
    const refV = () => window.doc(window.db, 'juegos', 'pizarra_vivo');
    const yo = () => (typeof miIdentidad !== 'undefined' ? miIdentidad : null);
    const otro = () => (typeof miRival !== 'undefined' ? miRival : null);
    const nom = (q) => (typeof nombreJugador === 'function' ? nombreJugador(q) : q);
    const sonar = (n) => { if (window.sfx && window.sfx[n]) window.sfx[n](); };
    const vib = (p) => { if (typeof vibrarJ === 'function') vibrarJ(p); };

    let trazos = [];
    let vivo = {};
    let color = localStorage.getItem('pizarraColor') || COLORES[1];
    let grosor = Number(localStorage.getItem('pizarraGrosor')) || GROSORES[1];
    let goma = false;
    let actual = null;
    let ultimoEnvio = 0, envioPendiente = null;
    let canvas = null, ctx = null, escala = 1;

    function iniciar() {
        const c = document.getElementById('contenido-pizarra');
        c.innerHTML = `
            <div class="pz-barra">
                <div class="pz-colores">${COLORES.map((col) => `<button class="pz-color ${col === color && !goma ? 'activo' : ''}" style="--c:${col}" data-color="${col}" onclick="pizarra.color('${col}')" aria-label="Color"></button>`).join('')}</div>
                <div class="pz-herr">
                    ${GROSORES.map((g, i) => `<button class="pz-grosor ${g === grosor ? 'activo' : ''}" data-g="${g}" onclick="pizarra.grosor(${g})" aria-label="Grosor ${i + 1}"><i style="--g:${4 + i * 5}px"></i></button>`).join('')}
                    <button class="pz-btn ${goma ? 'activo' : ''}" id="pz-goma" onclick="pizarra.goma()" aria-label="Goma">🧽</button>
                    <button class="pz-btn" onclick="pizarra.deshacer()" aria-label="Deshacer mi último trazo">↩️</button>
                    <button class="pz-btn" onclick="pizarra.guardar()" aria-label="Guardar imagen">💾</button>
                    <button class="pz-btn" onclick="pizarra.borrarTodo()" aria-label="Borrar todo">🗑️</button>
                </div>
            </div>
            <div class="pz-hoja"><canvas id="pz-canvas"></canvas><div class="pz-aviso" id="pz-aviso"></div></div>
            <div class="texto-tenue texto-centro pz-ayuda">Dibujen los dos a la vez: lo que hace cada uno aparece en el otro celu. ↩️ deshace solo tus trazos.</div>`;
        canvas = document.getElementById('pz-canvas');
        ctx = canvas.getContext('2d');
        ajustarTamano();
        canvas.addEventListener('pointerdown', abajo);
        canvas.addEventListener('pointermove', mueve);
        canvas.addEventListener('pointerup', arriba);
        canvas.addEventListener('pointercancel', arriba);
        canvas.addEventListener('pointerleave', arriba);
        window.addEventListener('resize', ajustarTamano);

        if (window._unsubPizarra) window._unsubPizarra();
        if (window._unsubPizarraVivo) window._unsubPizarraVivo();
        window._unsubPizarra = window.onSnapshot(refT(), (snap) => {
            trazos = (snap.exists() && snap.data().trazos) || [];
            dibujarTodo();
        }, (err) => { document.getElementById('pz-aviso').textContent = '⚠️ Sin conexión (' + (err.code || 'error') + ')'; });
        window._unsubPizarraVivo = window.onSnapshot(refV(), (snap) => {
            vivo = snap.exists() ? snap.data() : {};
            dibujarTodo();
            const suyo = vivo[otro()];
            const aviso = document.getElementById('pz-aviso');
            if (aviso) aviso.textContent = suyo && suyo.p && Date.now() - (suyo.ts || 0) < 5000 ? `✏️ ${nom(otro())} está dibujando…` : '';
        });
        window._unsubPizarraResize = () => window.removeEventListener('resize', ajustarTamano);
    }

    function ajustarTamano() {
        if (!canvas || !canvas.isConnected) return;
        const ancho = canvas.parentElement.clientWidth;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        canvas.style.width = ancho + 'px';
        canvas.style.height = (ancho * ALTO / ANCHO) + 'px';
        canvas.width = Math.round(ancho * dpr);
        canvas.height = Math.round(ancho * ALTO / ANCHO * dpr);
        escala = canvas.width / ANCHO;
        dibujarTodo();
    }

    // ---------- dibujo ----------
    const decodificar = (txt) => (txt || '').split(' ').filter(Boolean).map((par) => par.split(',').map(Number));
    const codificar = (pts) => pts.map(([x, y]) => `${x},${y}`).join(' ');
    function trazar(t, pts) {
        if (!pts.length) return;
        ctx.strokeStyle = t.goma ? PAPEL : t.c;
        ctx.fillStyle = ctx.strokeStyle;
        ctx.lineWidth = t.g * escala;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (pts.length === 1) {
            ctx.beginPath(); ctx.arc(pts[0][0] * escala, pts[0][1] * escala, t.g * escala / 2, 0, Math.PI * 2); ctx.fill();
            return;
        }
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * escala, pts[0][1] * escala);
        // Curvas suaves pasando por el punto medio de cada par.
        for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
            ctx.quadraticCurveTo(pts[i][0] * escala, pts[i][1] * escala, mx * escala, my * escala);
        }
        const u = pts[pts.length - 1];
        ctx.lineTo(u[0] * escala, u[1] * escala);
        ctx.stroke();
    }
    function dibujarTodo() {
        if (!ctx) return;
        ctx.fillStyle = PAPEL;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        trazos.forEach((t) => trazar(t, decodificar(t.p)));
        Object.entries(vivo).forEach(([q, t]) => { if (q !== yo() && t && t.p && Date.now() - (t.ts || 0) < 8000) trazar(t, decodificar(t.p)); });
        if (actual) trazar(actual, actual.pts);
    }

    // ---------- entrada ----------
    function punto(ev) {
        const r = canvas.getBoundingClientRect();
        return [Math.round((ev.clientX - r.left) / r.width * ANCHO), Math.round((ev.clientY - r.top) / r.height * ALTO)];
    }
    function abajo(ev) {
        if (actual) return;
        ev.preventDefault();
        canvas.setPointerCapture?.(ev.pointerId);
        actual = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), q: yo(), c: color, g: grosor, goma, pts: [punto(ev)], pid: ev.pointerId };
        dibujarTodo();
    }
    function mueve(ev) {
        if (!actual || ev.pointerId !== actual.pid) return;
        ev.preventDefault();
        const eventos = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
        for (const e of eventos) {
            const p = punto(e), u = actual.pts[actual.pts.length - 1];
            if (Math.hypot(p[0] - u[0], p[1] - u[1]) >= 4 && actual.pts.length < MAX_PUNTOS) actual.pts.push(p);
        }
        dibujarTodo();
        enviarVivo();
    }
    function enviarVivo(final) {
        const ahora = Date.now();
        if (!final && ahora - ultimoEnvio < 120) {
            if (!envioPendiente) envioPendiente = setTimeout(() => { envioPendiente = null; enviarVivo(); }, 130);
            return;
        }
        ultimoEnvio = ahora;
        const datos = final || !actual ? null : { c: actual.c, g: actual.g, goma: actual.goma, p: codificar(actual.pts), ts: ahora };
        window.setDoc(refV(), { [yo()]: datos }, { merge: true }).catch(() => {});
    }
    async function arriba(ev) {
        if (!actual || (ev && ev.pointerId !== actual.pid)) return;
        const t = actual;
        actual = null;
        if (envioPendiente) { clearTimeout(envioPendiente); envioPendiente = null; }
        const nuevo = { id: t.id, q: t.q, c: t.c, g: t.g, goma: t.goma, p: codificar(t.pts) };
        trazos = [...trazos, nuevo]; // se ve al toque, sin esperar a Firestore
        dibujarTodo();
        try {
            await window.runTransaction(window.db, async (tx) => {
                const s = await tx.get(refT());
                const lista = (s.exists() && s.data().trazos) || [];
                tx.set(refT(), { trazos: [...lista, nuevo].slice(-MAX_TRAZOS) });
            });
        } catch (e) { console.warn('No se pudo guardar el trazo', e); }
        enviarVivo(true);
    }

    // ---------- herramientas ----------
    function marcarActivos() {
        document.querySelectorAll('.pz-color').forEach((b) => b.classList.toggle('activo', !goma && b.dataset.color === color));
        document.querySelectorAll('.pz-grosor').forEach((b) => b.classList.toggle('activo', Number(b.dataset.g) === grosor));
        document.getElementById('pz-goma')?.classList.toggle('activo', goma);
    }
    async function deshacer() {
        vib(10); sonar('swoosh');
        await window.runTransaction(window.db, async (tx) => {
            const s = await tx.get(refT());
            const lista = (s.exists() && s.data().trazos) || [];
            let i = lista.length - 1;
            while (i >= 0 && lista[i].q !== yo()) i--;
            if (i < 0) return;
            lista.splice(i, 1);
            tx.set(refT(), { trazos: lista });
        });
    }
    async function borrarTodo() {
        if (!confirm('¿Borrar toda la pizarra? Se borra para los dos.')) return;
        vib([20, 40, 20]); sonar('explosion');
        await window.setDoc(refT(), { trazos: [], borradaPor: yo(), borradaEn: Date.now() });
    }
    function guardarImagen() {
        vib(10); sonar('click');
        const a = document.createElement('a');
        a.download = `pizarra-${new Date().toISOString().slice(0, 10)}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
    }

    window.pizarra = {
        color: (c) => { color = c; goma = false; localStorage.setItem('pizarraColor', c); vib(6); marcarActivos(); },
        grosor: (g) => { grosor = g; localStorage.setItem('pizarraGrosor', g); vib(6); marcarActivos(); },
        goma: () => { goma = !goma; vib(6); marcarActivos(); },
        deshacer, borrarTodo, guardar: guardarImagen,
    };
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    window.INICIAR_JUEGO.pizarra = iniciar;
})();

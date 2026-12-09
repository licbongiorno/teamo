// ==================== PRÓXIMO ENCUENTRO ====================
// Cuenta regresiva hasta la próxima vez que se ven (fecha que carga
// cualquiera de los dos), con un caminito donde los dos corazones se
// van acercando, y dos listas: qué van a hacer y qué llevar.
// Todo vive en juegos/encuentro. (La cuenta del Refugio, en el inicio,
// es la del primer encuentro y no se toca.)
(function () {
    const ref = () => window.doc(window.db, 'juegos', 'encuentro');
    const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const yo = () => (typeof miIdentidad !== 'undefined' ? miIdentidad : null);
    const nom = (q) => (typeof nombreJugador === 'function' ? nombreJugador(q) : q);
    const sonar = (n) => { if (window.sfx && window.sfx[n]) window.sfx[n](); };
    const vib = (p) => { if (typeof vibrarJ === 'function') vibrarJ(p); };
    const cont = () => document.getElementById('contenido-encuentro');
    const pad = (n) => String(n).padStart(2, '0');

    let estado = {};
    let editando = false;
    let reloj = null;

    function iniciar() {
        editando = false;
        if (window._unsubEncuentro) window._unsubEncuentro();
        window._unsubEncuentro = window.onSnapshot(ref(), (snap) => {
            estado = snap.exists() ? snap.data() : {};
            render();
        }, (err) => {
            const c = cont();
            if (c) c.innerHTML = `<div class="panel texto-centro texto-tenue">⚠️ No se pudo conectar (${esc(err.code || 'error')}).</div>`;
        });
        if (reloj) clearInterval(reloj);
        reloj = setInterval(tick, 1000);
        window._unsubEncuentroReloj = () => { clearInterval(reloj); reloj = null; };
    }

    function fechaObj() { return estado.fecha ? new Date(estado.fecha) : null; }
    function partes(ms) {
        const s = Math.max(0, Math.floor(ms / 1000));
        return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    }
    // Avance del caminito: desde que se fijó la fecha hasta el día.
    function progreso() {
        const f = fechaObj(); if (!f) return 0;
        const desde = estado.fijadaEn || (f.getTime() - 30 * 86400e3);
        const total = f.getTime() - desde;
        return total <= 0 ? 1 : Math.min(1, Math.max(0, (Date.now() - desde) / total));
    }

    function caminito(p) {
        // Dos corazones que arrancan en las puntas y se encuentran en el medio.
        const x1 = 30 + p * 125, x2 = 290 - p * 125;
        const y = (x) => 70 - 26 * Math.sin((x - 30) / 260 * Math.PI);
        const llegaron = p >= 1;
        return `<svg viewBox="0 0 320 110" class="en-camino">
            <defs><linearGradient id="en-g" x1="0" x2="1"><stop offset="0" stop-color="#ff8fa3"/><stop offset=".5" stop-color="#ffd59a"/><stop offset="1" stop-color="#8fb8ff"/></linearGradient></defs>
            <path d="M30 70 Q160 18 290 70" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 10"/>
            <path d="M30 70 Q160 18 290 70" fill="none" stroke="url(#en-g)" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="${(p * 50).toFixed(1)} ${(100 - p * 100).toFixed(1)} ${(p * 50).toFixed(1)}"/>
            <g class="en-casita"><text x="30" y="100" text-anchor="middle" font-size="12">🏠</text><text x="290" y="100" text-anchor="middle" font-size="12">🏠</text></g>
            ${llegaron ? `<text x="160" y="52" text-anchor="middle" font-size="34" class="en-latido">💞</text>`
                : `<text x="${x1.toFixed(1)}" y="${(y(x1) + 8).toFixed(1)}" text-anchor="middle" font-size="22" class="en-salto">💖</text>
                   <text x="${x2.toFixed(1)}" y="${(y(x2) + 8).toFixed(1)}" text-anchor="middle" font-size="22" class="en-salto en-salto-2">💙</text>
                   <text x="160" y="36" text-anchor="middle" font-size="12" opacity=".7">✨</text>`}
        </svg>`;
    }

    function render() {
        const c = cont();
        if (!c) return;
        const f = fechaObj();
        if (!f || editando) { c.innerHTML = formulario(f); return; }
        const falta = f.getTime() - Date.now();
        const p = partes(falta);
        const esHoy = new Date().toDateString() === f.toDateString();
        const pasado = falta <= 0;
        const fechaTxt = f.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + f.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
        const noches = Math.max(0, Math.ceil(falta / 86400e3));
        c.innerHTML = `
            <div class="en-escena ${pasado ? 'llego' : ''}">
                <div class="en-estrellas"></div>
                <div class="en-sub">${pasado ? (esHoy || falta > -86400e3 ? '¡Es hoy!' : 'Ya pasó… ¿cuándo es el próximo?') : 'Faltan'}</div>
                ${pasado ? '' : `<div class="en-numeros">
                    ${[['d', 'días'], ['h', 'horas'], ['m', 'min'], ['s', 'seg']].map(([k, et]) => `<div class="en-bloque"><span class="en-valor" id="en-${k}">${k === 'd' ? p.d : pad(p[k])}</span><span class="en-etiqueta">${et}</span></div>`).join('')}
                </div>`}
                ${caminito(pasado ? 1 : progreso())}
                <div class="en-titulo">${esc(estado.titulo || 'Nuestro próximo encuentro')}</div>
                <div class="en-fecha">📅 ${esc(fechaTxt)}${estado.lugar ? ` · 📍 ${esc(estado.lugar)}` : ''}</div>
                ${!pasado && noches > 0 ? `<div class="en-noches">${noches === 1 ? '¡Una sola noche más! 🌙' : `${noches} noches más 🌙`}</div>` : ''}
                <button class="btn-secundario en-editar" onclick="encuentro.editar()">✏️ ${pasado ? 'Poner la próxima fecha' : 'Cambiar fecha o lugar'}</button>
            </div>
            ${lista('plan', '🗺️ Qué vamos a hacer', 'Ir a ver el atardecer…')}
            ${lista('llevar', '🎒 Qué llevar', 'El cargador, un regalito…')}
            ${estado.actualizadoPor ? `<div class="texto-tenue texto-centro" style="font-size:.72rem;margin:6px 0 14px;">La fecha la puso ${esc(nom(estado.actualizadoPor))}</div>` : ''}`;
    }
    function lista(clave, titulo, ph) {
        const items = estado[clave] || [];
        const hechos = items.filter((i) => i.hecho).length;
        return `<div class="panel en-lista">
            <div class="en-lista-tit">${titulo}${items.length ? ` <span class="texto-tenue">${hechos}/${items.length}</span>` : ''}</div>
            ${items.map((i) => `<div class="en-item ${i.hecho ? 'hecho' : ''}">
                <button class="li-check" onclick="encuentro.marcar('${clave}','${i.id}')">${i.hecho ? '✅' : '⬜'}</button>
                <span class="en-item-txt">${esc(i.texto)} <span class="texto-tenue">· ${esc(nom(i.quien))}</span></span>
                <button class="li-borrar" onclick="encuentro.borrar('${clave}','${i.id}')" aria-label="Borrar">✕</button></div>`).join('')}
            <form class="li-agregar" onsubmit="encuentro.agregar(event,'${clave}')">
                <input type="text" id="en-nuevo-${clave}" class="input-buscador" maxlength="80" placeholder="${esc(ph)}" autocomplete="off">
                <button class="btn-principal" type="submit" aria-label="Agregar">＋</button>
            </form></div>`;
    }
    function formulario(f) {
        const valor = f ? new Date(f.getTime() - f.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
        return `<div class="en-escena">
            <div class="en-estrellas"></div>
            <div class="en-titulo">⏳ ¿Cuándo se ven?</div>
            <div class="en-sub">Pongan la fecha y empieza la cuenta regresiva en los dos celus</div>
            <div class="en-form">
                <label>Fecha y hora<input type="datetime-local" id="en-fecha" class="input-buscador" value="${esc(valor)}"></label>
                <label>¿Cómo le dicen a este encuentro?<input type="text" id="en-titulo" class="input-buscador" maxlength="60" value="${esc(estado.titulo || '')}" placeholder="Nuestro próximo encuentro"></label>
                <label>Lugar (opcional)<input type="text" id="en-lugar" class="input-buscador" maxlength="60" value="${esc(estado.lugar || '')}" placeholder="Rosario, la playa, casa…"></label>
                <button class="btn-principal" onclick="encuentro.guardar()">💞 Empezar la cuenta</button>
                ${f && editando ? `<button class="btn-secundario" onclick="encuentro.cancelar()">Cancelar</button>` : ''}
            </div></div>`;
    }
    function tick() {
        const f = fechaObj();
        if (!f || editando || !document.getElementById('en-d')) return;
        const falta = f.getTime() - Date.now();
        if (falta <= 0) { sonar('victoria'); if (window.fx) window.fx.confeti(80); render(); return; }
        const p = partes(falta);
        const poner = (k, v) => { const el = document.getElementById('en-' + k); if (el && el.textContent !== String(v)) { el.textContent = v; el.classList.remove('cambio'); void el.offsetWidth; el.classList.add('cambio'); } };
        poner('d', p.d); poner('h', pad(p.h)); poner('m', pad(p.m)); poner('s', pad(p.s));
    }

    async function guardar() {
        const v = document.getElementById('en-fecha')?.value;
        if (!v) { document.getElementById('en-fecha')?.focus(); return; }
        const f = new Date(v);
        if (isNaN(f)) return;
        vib(15); sonar('logro');
        const cambiaFecha = f.toISOString() !== estado.fecha;
        const datos = {
            fecha: f.toISOString(),
            titulo: (document.getElementById('en-titulo')?.value || '').trim().slice(0, 60),
            lugar: (document.getElementById('en-lugar')?.value || '').trim().slice(0, 60),
            actualizadoPor: yo(),
        };
        if (cambiaFecha) datos.fijadaEn = Date.now();
        editando = false;
        await window.setDoc(ref(), datos, { merge: true });
        if (cambiaFecha && window.fx) window.fx.confeti(40);
    }
    async function modificarLista(clave, fn) {
        await window.runTransaction(window.db, async (tx) => {
            const s = await tx.get(ref());
            const arr = ((s.exists() && s.data()[clave]) || []).slice();
            tx.set(ref(), { [clave]: fn(arr).slice(-60) }, { merge: true });
        });
    }
    async function agregar(ev, clave) {
        ev?.preventDefault();
        const inp = document.getElementById('en-nuevo-' + clave);
        const texto = (inp?.value || '').trim().slice(0, 80);
        if (!texto) return;
        inp.value = '';
        vib(10); sonar('pop');
        await modificarLista(clave, (a) => [...a, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), texto, quien: yo(), hecho: false }]);
    }
    async function marcar(clave, id) {
        vib(10); sonar('seleccionar');
        await modificarLista(clave, (a) => a.map((i) => (i.id === id ? { ...i, hecho: !i.hecho } : i)));
    }
    async function borrar(clave, id) {
        vib(10);
        await modificarLista(clave, (a) => a.filter((i) => i.id !== id));
    }

    window.encuentro = {
        guardar, agregar, marcar, borrar,
        editar: () => { editando = true; vib(8); render(); },
        cancelar: () => { editando = false; render(); },
    };
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    window.INICIAR_JUEGO.encuentro = iniciar;
})();

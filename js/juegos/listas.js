// ==================== LISTAS Y RULETA ====================
// Listas compartidas (pelis, lugares, comidas, planes). Cada uno puede
// sumar cosas, marcar "a mí también", tacharlas cuando las hicieron y,
// si no se deciden, girar una ruleta que elige entre las pendientes.
// Todo vive en juegos/listas.
(function () {
    const LISTAS = {
        pelis: { nombre: 'Pelis y series', icono: '🎬', ph: 'Una peli o serie para ver…' },
        lugares: { nombre: 'Lugares', icono: '📍', ph: 'Un lugar al que ir…' },
        comidas: { nombre: 'Comidas', icono: '🍕', ph: 'Algo rico para comer o cocinar…' },
        planes: { nombre: 'Planes', icono: '💡', ph: 'Un plan para hacer juntos…' },
    };
    const COLORES = ['#ff8fa3', '#c9b6ff', '#ffd59a', '#a8d8ff', '#a8edea', '#ffb3c6', '#b8e8c9', '#f5b7a0'];
    const MAX_ITEMS = 120;
    const ref = () => window.doc(window.db, 'juegos', 'listas');
    const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const yo = () => (typeof miIdentidad !== 'undefined' ? miIdentidad : null);
    const otro = () => (typeof miRival !== 'undefined' ? miRival : null);
    const nom = (q) => (typeof nombreJugador === 'function' ? nombreJugador(q) : q);
    const sonar = (n) => { if (window.sfx && window.sfx[n]) window.sfx[n](); };
    const vib = (p) => { if (typeof vibrarJ === 'function') vibrarJ(p); };
    const cont = () => document.getElementById('contenido-listas');

    let estado = { listas: {} };
    let tab = localStorage.getItem('listasTab') || 'pelis';
    let verHechos = false;
    let girando = false;
    let ultimaRuletaVista = null;

    function iniciar() {
        if (window._unsubListas) window._unsubListas();
        // Si se cierra la pantalla con la ruleta abierta, se va con ella.
        window._unsubListasCapa = () => { document.getElementById('li-capa')?.remove(); girando = false; };
        window._unsubListas = window.onSnapshot(ref(), (snap) => {
            estado = snap.exists() ? snap.data() : { listas: {} };
            estado.listas = estado.listas || {};
            if (!girando) render();
        }, (err) => {
            const c = cont();
            if (c) c.innerHTML = `<div class="panel texto-centro texto-tenue">⚠️ No se pudo conectar (${esc(err.code || 'error')}).</div>`;
        });
    }

    async function modificar(fn) {
        await window.runTransaction(window.db, async (tx) => {
            const s = await tx.get(ref());
            const d = s.exists() ? s.data() : {};
            const listas = d.listas || {};
            const extra = fn(listas) || {};
            tx.set(ref(), { listas, ...extra }, { merge: true });
        });
    }

    function render() {
        const c = cont();
        if (!c) return;
        const items = estado.listas[tab] || [];
        const pendientes = items.filter((i) => !i.hecho);
        const hechos = items.filter((i) => i.hecho);
        // Primero lo que quieren los dos, después lo más nuevo.
        const ordenados = [...pendientes].sort((a, b) => (ambos(b) - ambos(a)) || (b.ts - a.ts));
        const ult = estado.ultimaRuleta;
        c.innerHTML = `
            <div class="li-tabs">${Object.entries(LISTAS).map(([k, l]) => {
                const n = (estado.listas[k] || []).filter((i) => !i.hecho).length;
                return `<button class="li-tab ${k === tab ? 'activa' : ''}" onclick="listas.tab('${k}')">${l.icono}<span>${l.nombre}</span>${n ? `<b>${n}</b>` : ''}</button>`;
            }).join('')}</div>
            ${ult && Date.now() - ult.ts < 36 * 3600e3 ? `<div class="panel li-ultima">🎡 ${esc(nom(ult.quien))} giró la ruleta de ${esc(LISTAS[ult.lista]?.nombre || '')}: <b>${esc(ult.texto)}</b></div>` : ''}
            <div class="panel">
                <form class="li-agregar" onsubmit="listas.agregar(event)">
                    <input type="text" id="li-nuevo" class="input-buscador" maxlength="80" placeholder="${esc(LISTAS[tab].ph)}" autocomplete="off">
                    <button class="btn-principal" type="submit" aria-label="Agregar">＋</button>
                </form>
                ${pendientes.length >= 2 ? `<button class="btn-principal li-btn-ruleta" onclick="listas.abrirRuleta()">🎡 ¡Que decida la ruleta! (${pendientes.length})</button>` : ''}
                <div class="li-lista">${ordenados.length ? ordenados.map(itemHtml).join('') : `<div class="texto-tenue texto-centro li-vacio">${LISTAS[tab].icono} Todavía no hay nada acá. ¡Sumen lo primero!</div>`}</div>
                ${hechos.length ? `<button class="btn-secundario li-ver-hechos" onclick="listas.toggleHechos()">${verHechos ? '▲' : '▼'} Ya lo hicimos (${hechos.length})</button>
                    ${verHechos ? `<div class="li-lista hechos">${[...hechos].sort((a, b) => (b.hechoTs || 0) - (a.hechoTs || 0)).map(itemHtml).join('')}</div>` : ''}` : ''}
            </div>`;
        // Aviso cuando el otro giró la ruleta mientras estábamos acá.
        if (ult && ult.quien !== yo() && ultimaRuletaVista && ult.ts > ultimaRuletaVista) {
            sonar('revelar'); vib([20, 40, 20]);
        }
        if (ult) ultimaRuletaVista = Math.max(ultimaRuletaVista || 0, ult.ts);
    }
    const ambos = (i) => (i.quieren?.nico && i.quieren?.carito ? 1 : 0);
    function itemHtml(i) {
        const quiero = !!i.quieren?.[yo()];
        const losDos = ambos(i);
        return `<div class="li-item ${i.hecho ? 'hecho' : ''} ${losDos ? 'los-dos' : ''}">
            <button class="li-check" onclick="listas.hecho('${i.id}')" aria-label="${i.hecho ? 'Volver a pendiente' : 'Marcar como hecho'}">${i.hecho ? '✅' : '⬜'}</button>
            <div class="li-texto"><div>${esc(i.texto)}</div>
                <div class="texto-tenue li-meta">${esc(nom(i.quien))}${losDos ? ' · <span class="li-badge">💞 los dos quieren</span>' : ''}</div></div>
            ${i.hecho ? '' : `<button class="li-corazon ${quiero ? 'activo' : ''}" onclick="listas.quiero('${i.id}')" aria-label="A mí también">${quiero ? '❤️' : '🤍'}</button>`}
            <button class="li-borrar" onclick="listas.borrar('${i.id}')" aria-label="Borrar">🗑️</button>
        </div>`;
    }

    async function agregar(ev) {
        ev?.preventDefault();
        const inp = document.getElementById('li-nuevo');
        const texto = (inp?.value || '').trim().slice(0, 80);
        if (!texto || !yo()) return;
        inp.value = '';
        vib(10); sonar('pop');
        const lista = tab;
        await modificar((L) => {
            const arr = L[lista] || [];
            if (arr.some((i) => !i.hecho && i.texto.toLowerCase() === texto.toLowerCase())) return;
            arr.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), texto, quien: yo(), ts: Date.now(), quieren: { [yo()]: true }, hecho: false });
            L[lista] = arr.slice(-MAX_ITEMS);
        });
    }
    async function quiero(id) {
        vib(10); sonar('seleccionar');
        const lista = tab;
        await modificar((L) => {
            const it = (L[lista] || []).find((i) => i.id === id);
            if (it) { it.quieren = { ...(it.quieren || {}) }; it.quieren[yo()] = !it.quieren[yo()]; }
        });
    }
    async function hecho(id) {
        vib(12);
        const lista = tab;
        let ahoraHecho = false;
        await modificar((L) => {
            const it = (L[lista] || []).find((i) => i.id === id);
            if (it) { it.hecho = !it.hecho; it.hechoTs = it.hecho ? Date.now() : null; ahoraHecho = it.hecho; }
        });
        if (ahoraHecho) { sonar('logro'); if (window.fx) window.fx.confeti(30); }
    }
    async function borrar(id) {
        const lista = tab;
        const it = (estado.listas[lista] || []).find((i) => i.id === id);
        if (!it || !confirm(`¿Borrar "${it.texto}"?`)) return;
        vib(10);
        await modificar((L) => { L[lista] = (L[lista] || []).filter((i) => i.id !== id); });
    }

    // ---------- Ruleta ----------
    // Colores de las porciones: [claro, oscuro] para un degradé con volumen.
    const TONOS = [['#ffb3c1', '#ff6f8e'], ['#ddd0ff', '#a98bff'], ['#ffe2b3', '#ffb755'], ['#c7e6ff', '#6fb4ff'],
        ['#c6f4ee', '#5fd3c4'], ['#ffd0dc', '#ff8fb0'], ['#d4f2dd', '#7fd39b'], ['#ffd6c6', '#ff9d7a']];
    function ruedaSvg(items) {
        const n = items.length, paso = 360 / n;
        const p = (r, ang) => { const a = (ang - 90) * Math.PI / 180; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
        const ps = (r, ang) => p(r, ang).map((v) => v.toFixed(2)).join(' ');
        const largoMax = n <= 4 ? 22 : n <= 8 ? 18 : 15;
        const fuente = n <= 4 ? 15 : n <= 8 ? 13 : 11;
        const grads = TONOS.map(([cl, os], i) => `<radialGradient id="li-t${i}" cx="150" cy="150" r="132" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="${cl}"/><stop offset="1" stop-color="${os}"/></radialGradient>`).join('');
        const sectores = items.map((it, i) => {
            const a1 = i * paso, a2 = (i + 1) * paso, mid = a1 + paso / 2;
            const texto = it.texto.length > largoMax ? it.texto.slice(0, largoMax - 1) + '…' : it.texto;
            // Entre el centro dorado y las clavijas hay ~82 px: si el texto no
            // entra, se achica la letra (hasta 9 px) y, si hace falta, se comprime.
            const DISPONIBLE = 82;
            const tam = Math.max(9, Math.min(fuente, DISPONIBLE / (texto.length * 0.6)));
            const ajuste = texto.length * tam * 0.6 > DISPONIBLE ? ` textLength="${DISPONIBLE}" lengthAdjust="spacingAndGlyphs"` : '';
            const relleno = `url(#li-t${i % TONOS.length})`;
            const sector = n === 1 ? `<circle cx="150" cy="150" r="132" fill="${relleno}"/>`
                : `<path d="M150 150 L${ps(132, a1)} A132 132 0 ${paso > 180 ? 1 : 0} 1 ${ps(132, a2)}Z" fill="${relleno}" stroke="#fff6e8" stroke-opacity=".9" stroke-width="1.6"/>`;
            const izq = mid > 180;
            return `<g class="li-sector" data-i="${i}">${sector}
                <text transform="rotate(${(izq ? mid + 90 : mid - 90).toFixed(2)} 150 150)" x="${izq ? 34 : 266}" y="${(150 + tam * 0.36).toFixed(1)}" class="li-rueda-txt" style="font-size:${tam.toFixed(1)}px"${ajuste} text-anchor="${izq ? 'start' : 'end'}">${esc(texto)}</text></g>`;
        }).join('');
        // Clavijas doradas en el borde, una por división (son las que hacen "tac" contra el puntero).
        const clavijas = (n === 1 ? [0] : items.map((_, i) => i * paso)).map((a) => { const [x, y] = p(126, a); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4" fill="url(#li-oro)" stroke="#7a5418" stroke-width=".8"/>`; }).join('');
        const luces = Array.from({ length: 28 }, (_, i) => { const [x, y] = p(143, i * (360 / 28)); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3" class="li-luz ${i % 2 ? 'b' : ''}"/>`; }).join('');
        return `<svg viewBox="0 0 300 300" class="li-rueda-svg">
            <defs>${grads}
                <linearGradient id="li-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c1"/><stop offset=".45" stop-color="#e0b453"/><stop offset=".7" stop-color="#b07d27"/><stop offset="1" stop-color="#f3d68b"/></linearGradient>
                <radialGradient id="li-sombra" cx="150" cy="150" r="132" gradientUnits="userSpaceOnUse"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
                <radialGradient id="li-hub" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#5a3a7a"/><stop offset="1" stop-color="#1e1030"/></radialGradient>
                <linearGradient id="li-reflejo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
            </defs>
            <circle cx="150" cy="150" r="149" fill="#24142f"/>
            <circle cx="150" cy="150" r="143" fill="none" stroke="url(#li-oro)" stroke-width="11"/>
            <circle cx="150" cy="150" r="137.5" fill="none" stroke="#7a5418" stroke-width="1"/>
            ${luces}
            <g id="li-rueda-giro">${sectores}${clavijas}</g>
            <circle cx="150" cy="150" r="132" fill="url(#li-sombra)" pointer-events="none"/>
            <path d="M40 112 A118 118 0 0 1 260 112 Q150 70 40 112Z" fill="url(#li-reflejo)" opacity=".55" pointer-events="none"/>
            <circle cx="150" cy="150" r="27" fill="url(#li-oro)"/>
            <circle cx="150" cy="150" r="22" fill="url(#li-hub)"/>
            <ellipse cx="144" cy="141" rx="10" ry="5" fill="#fff" opacity=".18"/>
            <text x="150" y="158" text-anchor="middle" font-size="21">${LISTAS[tab].icono}</text>
        </svg>`;
    }
    const PUNTERO = `<svg viewBox="0 0 40 52" class="li-puntero-svg"><defs><linearGradient id="li-oro-p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c1"/><stop offset=".5" stop-color="#e0b453"/><stop offset="1" stop-color="#9c6b1f"/></linearGradient>
        <radialGradient id="li-gema" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffc2cf"/><stop offset=".6" stop-color="#e63956"/><stop offset="1" stop-color="#7a0d22"/></radialGradient></defs>
        <path d="M20 50 L5 18 A15 15 0 1 1 35 18 Z" fill="url(#li-oro-p)" stroke="#7a5418" stroke-width="1.2"/>
        <circle cx="20" cy="15" r="7.5" fill="url(#li-gema)" stroke="#7a5418" stroke-width=".8"/><circle cx="17.5" cy="12.5" r="2" fill="#fff" opacity=".7"/></svg>`;
    function abrirRuleta() {
        const pendientes = (estado.listas[tab] || []).filter((i) => !i.hecho);
        if (pendientes.length < 2) return;
        vib(12); sonar('abrirJuego');
        // Hasta 12 porciones. Lo que quieren los dos tiene doble chance de entrar.
        const bolsa = [];
        pendientes.forEach((i) => { bolsa.push(i); if (ambos(i)) bolsa.push(i); });
        const enRueda = [];
        for (const i of bolsa.sort(() => Math.random() - 0.5)) { if (!enRueda.includes(i)) enRueda.push(i); if (enRueda.length >= 12) break; }
        const capa = document.createElement('div');
        capa.className = 'li-capa';
        capa.id = 'li-capa';
        capa.innerHTML = `<div class="li-ruleta">
            <div class="li-ruleta-titulo">${LISTAS[tab].icono} ${esc(LISTAS[tab].nombre)}</div>
            <div class="li-rueda-caja"><div class="li-puntero" id="li-puntero">${PUNTERO}</div>${ruedaSvg(enRueda)}<div class="li-base"></div></div>
            <div id="li-resultado" class="li-resultado"></div>
            <div class="btn-fila" id="li-ruleta-btns">
                <button class="btn-principal" onclick="listas.girar()">🎡 ¡Girar!</button>
                <button class="btn-secundario" onclick="listas.cerrarRuleta()">Cerrar</button>
            </div></div>`;
        document.body.appendChild(capa);
        capa._items = enRueda;
        capa._rot = 0;
    }
    async function girar() {
        const capa = document.getElementById('li-capa');
        if (!capa || girando) return;
        girando = true;
        const items = capa._items, n = items.length, paso = 360 / n;
        const elegido = Math.floor(Math.random() * n);
        const mid = elegido * paso + paso / 2;
        const jitter = (Math.random() - 0.5) * paso * 0.6;
        const inicio = capa._rot;
        const base = inicio - (inicio % 360);
        const destino = base + 360 * 6 + (360 - mid) + jitter;
        capa._rot = destino;
        const g = document.getElementById('li-rueda-giro');
        const puntero = document.getElementById('li-puntero');
        document.querySelectorAll('.li-sector').forEach((el) => el.classList.remove('ganador', 'apagado'));
        document.getElementById('li-resultado').innerHTML = '';
        document.getElementById('li-ruleta-btns').style.visibility = 'hidden';
        vib([10, 30, 10]);
        // Giro animado a mano (no con transition) para saber en cada
        // cuadro cuándo una clavija pasa por el puntero: ahí suena el "tac"
        // y el puntero se sacude, cada vez más espaciado hasta frenar.
        const DUR = 5200;
        const t0 = performance.now();
        let ultimaClavija = Math.floor(inicio / paso);
        await new Promise((fin) => {
            const cuadro = (ahora) => {
                if (!document.getElementById('li-capa')) { fin(); return; }
                const t = Math.min(1, (ahora - t0) / DUR);
                const e = 1 - Math.pow(1 - t, 4); // frena suave
                const ang = inicio + (destino - inicio) * e;
                g.setAttribute('transform', `rotate(${ang.toFixed(2)} 150 150)`);
                const clav = Math.floor(ang / paso);
                if (clav !== ultimaClavija) {
                    ultimaClavija = clav;
                    sonar('tick');
                    puntero.classList.remove('tac'); void puntero.offsetWidth; puntero.classList.add('tac');
                }
                if (t < 1) requestAnimationFrame(cuadro); else fin();
            };
            requestAnimationFrame(cuadro);
        });
        if (!document.getElementById('li-capa')) { girando = false; return; }
        document.querySelectorAll('.li-sector').forEach((el) => el.classList.add(Number(el.dataset.i) === elegido ? 'ganador' : 'apagado'));
        const it = items[elegido];
        sonar('victoria'); vib([30, 50, 60]);
        if (window.fx) window.fx.confeti(60);
        document.getElementById('li-resultado').innerHTML = `<div class="li-toca">¡Toca!</div><div class="li-elegido">${esc(it.texto)}</div>`;
        document.getElementById('li-ruleta-btns').innerHTML = `
            <button class="btn-principal" onclick="listas.aceptar('${it.id}')">💪 ¡Dale, lo hacemos!</button>
            <button class="btn-secundario" onclick="listas.girar()">🔁 Otra vuelta</button>`;
        document.getElementById('li-ruleta-btns').style.visibility = '';
        girando = false;
        try {
            await modificar(() => ({ ultimaRuleta: { lista: tab, texto: it.texto, quien: yo(), ts: Date.now() } }));
        } catch (e) { /* sin conexión: igual se ve en este celu */ }
    }
    function cerrarRuleta() {
        document.getElementById('li-capa')?.remove();
        girando = false;
        render();
    }
    async function aceptar(id) {
        cerrarRuleta();
        const it = (estado.listas[tab] || []).find((i) => i.id === id);
        if (it && !it.hecho && confirm(`¿Lo marcamos como hecho? (Si es para más adelante, tocá Cancelar y queda en la lista)`)) await hecho(id);
    }

    window.listas = {
        tab: (k) => { if (!LISTAS[k]) return; tab = k; localStorage.setItem('listasTab', k); verHechos = false; vib(8); sonar('seleccionar'); render(); },
        toggleHechos: () => { verHechos = !verHechos; render(); },
        agregar, quiero, hecho, borrar, abrirRuleta, girar, cerrarRuleta, aceptar,
    };
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    window.INICIAR_JUEGO.listas = iniciar;
})();

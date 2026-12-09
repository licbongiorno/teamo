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
    function ruedaSvg(items) {
        const n = items.length, paso = 360 / n;
        const p = (r, ang) => { const a = (ang - 90) * Math.PI / 180; return `${(150 + r * Math.cos(a)).toFixed(2)} ${(150 + r * Math.sin(a)).toFixed(2)}`; };
        const sectores = items.map((it, i) => {
            const a1 = i * paso, a2 = (i + 1) * paso, mid = a1 + paso / 2;
            const texto = it.texto.length > 18 ? it.texto.slice(0, 17) + '…' : it.texto;
            const sector = n === 1 ? `<circle cx="150" cy="150" r="140" fill="${COLORES[0]}"/>`
                : `<path d="M150 150 L${p(140, a1)} A140 140 0 ${paso > 180 ? 1 : 0} 1 ${p(140, a2)}Z" fill="${COLORES[i % COLORES.length]}" stroke="#2a1d3a" stroke-width="1.5"/>`;
            // Del lado izquierdo el texto se da vuelta para que no quede patas arriba.
            const izq = mid > 180;
            return `${sector}<text transform="rotate(${(izq ? mid + 90 : mid - 90).toFixed(2)} 150 150)" x="${izq ? 18 : 282}" y="154" class="li-rueda-txt" text-anchor="${izq ? 'start' : 'end'}">${esc(texto)}</text>`;
        }).join('');
        const luces = Array.from({ length: 24 }, (_, i) => { const a = i * 15; return `<circle cx="${p(146, a).split(' ')[0]}" cy="${p(146, a).split(' ')[1]}" r="3.2" class="li-luz" style="animation-delay:${(i % 2) * 0.4}s"/>`; }).join('');
        return `<svg viewBox="0 0 300 300" class="li-rueda-svg">
            <circle cx="150" cy="150" r="149" fill="#2a1d3a"/>
            <g id="li-rueda-giro">${sectores}</g>
            ${luces}
            <circle cx="150" cy="150" r="22" fill="#2a1d3a" stroke="#ffd59a" stroke-width="3"/>
            <text x="150" y="157" text-anchor="middle" font-size="20">${LISTAS[tab].icono}</text>
        </svg>`;
    }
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
            <div class="li-rueda-caja"><div class="li-puntero"></div>${ruedaSvg(enRueda)}</div>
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
        const base = capa._rot - (capa._rot % 360);
        const destino = base + 360 * 6 + (360 - mid) + jitter;
        capa._rot = destino;
        const g = document.getElementById('li-rueda-giro');
        g.style.transition = 'transform 4.6s cubic-bezier(.12,.75,.12,1)';
        g.style.transform = `rotate(${destino}deg)`;
        document.getElementById('li-resultado').innerHTML = '';
        document.getElementById('li-ruleta-btns').style.visibility = 'hidden';
        // Tic-tac mientras gira, cada vez más lento.
        let t = 0;
        for (let k = 0; k < 26; k++) { t += 40 + k * k * 0.55; setTimeout(() => { sonar('tick'); }, t); }
        vib([10, 30, 10, 30, 10]);
        await new Promise((r) => setTimeout(r, 4700));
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

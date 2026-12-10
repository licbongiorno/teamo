// ==================== ORÁCULOS ====================
// Sección "Oráculos": Tarot, I Ching, Galleta de la Fortuna, Runas y
// Bola Mágica. Todo se dibuja acá (SVG + CSS en css/oraculos.css), sin
// imágenes. Cada tirada se guarda en juegos/oraculos (últimas 24) para
// que el otro vea qué le salió. Los textos están en oraculos-datos.js.
(function () {
    // Los textos (oraculos-datos.js) se bajan en paralelo con este archivo:
    // se toman recién al abrir un oráculo.
    let D = window.ORACULOS_DATOS;
    const ICONOS = { tarot: '🔮', cartadeldia: '🌅', signos: '♌', numerologia: '🔢', iching: '☯️', galleta: '🥠', runas: 'ᚱ', bolamagica: '🎱', maya: '🌀', astrologia: '🪐', chino: '🧧', vedica: '🕉️', biorritmo: '〰️', arcanos: '🃏', arboles: '🌳', lenormand: '🍀', fengshui: '🧭' };
    const NOMBRES = { tarot: 'Tarot', cartadeldia: 'Carta del día', signos: 'Signos', numerologia: 'Numerología', iching: 'I Ching', galleta: 'Galleta', runas: 'Runas', bolamagica: 'Bola mágica', maya: 'Calendario maya', astrologia: 'Carta natal', chino: 'Horóscopo chino', vedica: 'Astrología védica', biorritmo: 'Biorritmos', arcanos: 'Arcanos de nacimiento', arboles: 'Árbol y tótem', lenormand: 'Lenormand', fengshui: 'Feng shui' };

    const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const azar = (n) => Math.floor(Math.random() * n);
    const mezclar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = azar(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const sonar = (n) => { if (window.sfx && window.sfx[n]) window.sfx[n](); };
    const vib = (p) => { if (typeof vibrarJ === 'function') vibrarJ(p); };
    const cont = (id) => document.getElementById('contenido-' + id);
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    const yo = () => (typeof miIdentidad !== 'undefined' ? miIdentidad : null);
    const elOtro = () => (typeof miRival !== 'undefined' ? miRival : null);
    const nombre = (q) => (typeof nombreJugador === 'function' ? nombreJugador(q) : q);
    const pregunta = (id) => (document.getElementById('or-preg-' + id)?.value || '').trim();

    // ---------- estilos y degradés compartidos ----------
    function asegurarRecursos() {
        D = window.ORACULOS_DATOS;
        if (!document.getElementById('css-oraculos')) {
            const l = document.createElement('link');
            l.id = 'css-oraculos'; l.rel = 'stylesheet'; l.href = 'css/oraculos.css?v=8';
            document.head.appendChild(l);
        }
        if (!document.getElementById('or-defs')) {
            document.body.insertAdjacentHTML('beforeend', `<svg id="or-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
                <linearGradient id="orG-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c1"/><stop offset=".45" stop-color="#e0b453"/><stop offset="1" stop-color="#9c6b1f"/></linearGradient>
                <radialGradient id="orG-fondo" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#3a2466"/><stop offset=".6" stop-color="#1b1238"/><stop offset="1" stop-color="#0b0820"/></radialGradient>
                <radialGradient id="orG-dorso" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#5b2a6e"/><stop offset="1" stop-color="#1a0d2b"/></radialGradient>
                <radialGradient id="orG-piedra" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#a7a3a0"/><stop offset=".55" stop-color="#6c6764"/><stop offset="1" stop-color="#3a3634"/></radialGradient>
                <radialGradient id="orG-galleta" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".6" stop-color="#e6a94f"/><stop offset="1" stop-color="#b8742a"/></radialGradient>
                <radialGradient id="orG-moneda" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0b8"/><stop offset=".6" stop-color="#d7a640"/><stop offset="1" stop-color="#8a5f1a"/></radialGradient>
                <radialGradient id="orG-moneda-b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e3d2b0"/><stop offset=".6" stop-color="#9a8257"/><stop offset="1" stop-color="#4f3f24"/></radialGradient>
                <radialGradient id="orG-vineta" cx=".5" cy=".45" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
                <filter id="or-brillo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <filter id="or-brillo-fuerte" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs></svg>`);
        }
    }

    // ---------- historial compartido ----------
    const refOr = () => window.doc(window.db, 'juegos', 'oraculos');
    async function guardarTirada(tipo, titulo, texto, preg) {
        if (!window.runTransaction || !window.db || !yo()) return;
        try {
            await window.runTransaction(window.db, async (tx) => {
                const s = await tx.get(refOr());
                const h = (s.exists() && Array.isArray(s.data().historial)) ? s.data().historial : [];
                h.push({ quien: yo(), tipo, titulo: String(titulo).slice(0, 120), texto: String(texto).slice(0, 260), pregunta: String(preg || '').slice(0, 140), ts: Date.now() });
                tx.set(refOr(), { historial: h.slice(-24) }, { merge: true });
            });
        } catch (e) { console.warn('No se pudo guardar la tirada', e); }
    }
    // Último historial dibujado: las pantallas que se redibujan solas
    // (signos, numerología) lo reponen sin esperar otro cambio.
    let _histHtml = '';
    function escucharHistorial(id) {
        if (window._unsubOraculos) window._unsubOraculos();
        if (!window.onSnapshot || !window.db) return;
        window._unsubOraculos = window.onSnapshot(refOr(), (snap) => {
            const caja = document.getElementById('or-hist-' + id);
            if (!caja) return;
            const h = (snap.exists() && snap.data().historial) || [];
            const ult = h.slice(-6).reverse();
            if (!ult.length) { _histHtml = caja.innerHTML = '<div class="texto-tenue or-hist-vacio">Todavía no hay tiradas. ¡Estrenen el oráculo!</div>'; return; }
            _histHtml = caja.innerHTML = ult.map((t) => `<div class="or-hist-item ${t.quien === yo() ? 'mio' : ''}">
                <span class="or-hist-ico">${ICONOS[t.tipo] || '✨'}</span>
                <div><b>${esc(nombre(t.quien))}</b> · ${esc(NOMBRES[t.tipo] || t.tipo)} <span class="texto-tenue">${hace(t.ts)}</span>
                ${t.pregunta ? `<div class="or-hist-preg">“${esc(t.pregunta)}”</div>` : ''}
                <div class="or-hist-tit">${esc(t.titulo)}</div><div class="texto-tenue or-hist-txt">${esc(t.texto)}</div></div>
            </div>`).join('');
        }, () => {});
    }
    function hace(ts) {
        const m = Math.round((Date.now() - (ts || 0)) / 60000);
        if (m < 1) return 'recién';
        if (m < 60) return `hace ${m} min`;
        const h = Math.round(m / 60);
        if (h < 24) return `hace ${h} h`;
        const d = Math.round(h / 24);
        return `hace ${d} día${d === 1 ? '' : 's'}`;
    }
    const bloqueHistorial = (id) => `<details class="panel or-hist" open><summary>📜 Lo que les salió últimamente</summary><div id="or-hist-${id}">${_histHtml || '<div class="texto-tenue">Cargando…</div>'}</div></details>`;
    const campoPregunta = (id, ph) => `<input type="text" id="or-preg-${id}" class="input-buscador or-preg" maxlength="140" placeholder="${esc(ph)}" autocomplete="off">`;
    const otrosOraculos = (id) => `<div class="or-otros">${Object.keys(ICONOS).filter((k) => k !== id).map((k) => `<button class="or-chip" onclick="abrirJuego('${k}')">${ICONOS[k]} ${NOMBRES[k]}</button>`).join('')}</div>`;

    // =====================================================================
    // TAROT
    // =====================================================================
    const ROMANOS = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
    const estrellaPath = (cx, cy, r1, r2, n) => {
        let d = '';
        for (let i = 0; i < n * 2; i++) {
            const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / n;
            d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
        }
        return d + 'Z';
    };
    const corazonPath = (cx, cy, s) => `M${cx} ${cy + 9 * s} C${cx - 14 * s} ${cy} ${cx - 10 * s} ${cy - 10 * s} ${cx} ${cy - 4 * s} C${cx + 10 * s} ${cy - 10 * s} ${cx + 14 * s} ${cy} ${cx} ${cy + 9 * s}Z`;
    const rayos = (cx, cy, r1, r2, n, ondas) => {
        let s = '';
        for (let i = 0; i < n; i++) {
            const a = i * 2 * Math.PI / n, c = Math.cos(a), si = Math.sin(a);
            const x1 = cx + r1 * c, y1 = cy + r1 * si, x2 = cx + r2 * c, y2 = cy + r2 * si;
            if (ondas && i % 2) {
                const mx = (x1 + x2) / 2 - 3 * si, my = (y1 + y2) / 2 + 3 * c;
                s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
            } else s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        }
        return s;
    };
    const infinito = (cx, cy, s) => `<path d="M${cx} ${cy} C${cx - 4 * s} ${cy - 7 * s} ${cx - 12 * s} ${cy - 7 * s} ${cx - 12 * s} ${cy} C${cx - 12 * s} ${cy + 7 * s} ${cx - 4 * s} ${cy + 7 * s} ${cx} ${cy} C${cx + 4 * s} ${cy - 7 * s} ${cx + 12 * s} ${cy - 7 * s} ${cx + 12 * s} ${cy} C${cx + 12 * s} ${cy + 7 * s} ${cx + 4 * s} ${cy + 7 * s} ${cx} ${cy}Z"/>`;
    const relleno = 'fill="url(#orG-oro)" stroke="none"';
    // Luna creciente: arco exterior por la izquierda y uno interior más cerrado.
    const luna = (cx, cy, r) => { const x = (cx + r * 0.5).toFixed(1), y1 = (cy - r * 0.866).toFixed(1), y2 = (cy + r * 0.866).toFixed(1); return `<path ${relleno} d="M${x} ${y1} A${r} ${r} 0 1 0 ${x} ${y2} A${(r * 0.9).toFixed(1)} ${(r * 0.9).toFixed(1)} 0 0 1 ${x} ${y1}Z"/>`; };
    const rosa = (cx, cy, r) => [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return `<circle cx="${(cx + r * 0.75 * Math.cos(a)).toFixed(1)}" cy="${(cy + r * 0.75 * Math.sin(a)).toFixed(1)}" r="${(r * 0.55).toFixed(1)}"/>`; }).join('') + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.35).toFixed(1)}" ${relleno}/>`;
    const estrellitas = (pts) => pts.map(([x, y, r]) => `<path ${relleno} d="${estrellaPath(x, y, r, r * 0.4, 4)}"/>`).join('');

    const SIMBOLOS = [
        // 0 El Loco
        () => `<circle cx="74" cy="42" r="7" ${relleno}/>${rayos(74, 42, 10, 15, 12)}
            <circle cx="44" cy="64" r="6"/><path d="M44 70 V94 M44 94 L37 112 M44 94 L55 108 M44 77 L60 68 M44 79 L32 88"/>
            <path d="M60 68 L30 46"/><circle cx="28" cy="45" r="5" ${relleno}/><path d="M12 116 H66 L78 132"/>${rosa(26, 104, 5)}`,
        // I El Mago
        () => `${infinito(50, 40, 1)}<path d="M50 54 V86"/><circle cx="50" cy="53" r="2.5" ${relleno}/><circle cx="50" cy="87" r="2.5" ${relleno}/>
            <rect x="18" y="100" width="64" height="6" rx="1"/><path d="M24 128 V106 M76 128 V106"/>
            <path d="M24 90 h10 l-2 8 h-6z"/><circle cx="44" cy="94" r="4"/><path d="M54 98 L60 86 M57 92 l4 2"/><path d="M70 98 V86" stroke-width="2.4"/>`,
        // II La Sacerdotisa
        () => `<rect x="18" y="46" width="11" height="76"/><rect x="71" y="46" width="11" height="76"/><path d="M15 46 H32 M68 46 H85 M15 122 H32 M68 122 H85"/>
            <text x="23.5" y="90" class="or-letra">B</text><text x="76.5" y="90" class="or-letra">J</text>
            ${luna(50, 62, 13)}<rect x="40" y="94" width="20" height="16" rx="2"/><path d="M44 100 H56 M44 104 H54"/>`,
        // III La Emperatriz
        () => `<circle cx="50" cy="70" r="14"/><path d="M50 84 V112 M38 100 H62"/>
            ${estrellitas(Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i + 1) * Math.PI / 10; return [50 + 30 * Math.cos(a), 70 + 30 * Math.sin(a), 3.2]; }))}
            <path d="M22 128 Q26 116 24 108 M30 128 Q33 118 32 110 M78 128 Q74 116 76 108 M70 128 Q67 118 68 110"/>`,
        // IV El Emperador
        () => `<path ${relleno} d="M33 64 L37 48 L44 58 L50 42 L56 58 L63 48 L67 64Z"/><rect x="30" y="70" width="40" height="46" rx="2"/>
            <path d="M30 76 C20 74 20 88 28 86 M70 76 C80 74 80 88 72 86"/><circle cx="50" cy="92" r="8"/><path d="M50 84 V78 M46 81 H54"/><path d="M26 124 H74"/>`,
        // V El Hierofante
        () => `<path d="M50 38 V118 M38 52 H62 M41 62 H59 M44 72 H56" stroke-width="2.2"/>
            <circle cx="30" cy="124" r="5"/><path d="M34 120 L58 98 M52 104 l4 4 M56 100 l3 3"/><circle cx="70" cy="124" r="5"/><path d="M66 120 L42 98 M48 104 l-4 4 M44 100 l-3 3"/>`,
        // VI Los Enamorados
        () => `<circle cx="50" cy="40" r="7" ${relleno}/>${rayos(50, 40, 10, 15, 14)}
            <path d="${corazonPath(42, 86, 1.5)}"/><path d="${corazonPath(58, 86, 1.5)}" fill="url(#orG-oro)" fill-opacity=".35"/>
            <path d="M24 124 Q50 110 76 124"/>`,
        // VII El Carro
        () => `${estrellitas([[30, 40, 3], [42, 36, 3], [58, 36, 3], [70, 40, 3]])}<path d="M24 46 Q50 34 76 46 M28 46 V64 M72 46 V64"/>
            <rect x="26" y="64" width="48" height="32" rx="2"/><path ${relleno} d="${estrellaPath(50, 80, 9, 4, 8)}"/>
            <circle cx="32" cy="108" r="10"/><circle cx="68" cy="108" r="10"/>${rayos(32, 108, 0, 10, 8)}${rayos(68, 108, 0, 10, 8)}`,
        // VIII La Fuerza
        () => `${infinito(50, 40, 1)}<circle cx="50" cy="88" r="14"/>${rayos(50, 88, 16, 26, 20, true)}
            <circle cx="45" cy="85" r="1.6" ${relleno}/><circle cx="55" cy="85" r="1.6" ${relleno}/><path d="M46 93 Q50 97 54 93"/>`,
        // IX El Ermitaño
        () => `<path d="M30 40 L24 130" stroke-width="2.2"/><path d="M62 50 V60"/><path d="M54 60 H70 L68 86 H56Z"/>
            <path ${relleno} filter="url(#or-brillo-fuerte)" d="${estrellaPath(62, 73, 7, 3, 6)}"/>
            <g stroke-dasharray="2 3" opacity=".7">${rayos(62, 73, 16, 28, 10)}</g><path d="M40 128 Q60 118 84 128"/>`,
        // X La Rueda de la Fortuna
        () => `<circle cx="50" cy="80" r="32"/><circle cx="50" cy="80" r="22"/><circle cx="50" cy="80" r="5" ${relleno}/>${rayos(50, 80, 5, 32, 8)}
            <text x="50" y="54" class="or-letra">T</text><text x="78" y="83" class="or-letra">A</text><text x="50" y="112" class="or-letra">R</text><text x="22" y="83" class="or-letra">O</text>`,
        // XI La Justicia
        () => `<path d="M50 36 V122" stroke-width="2.2"/><path d="M42 112 H58"/><path ${relleno} d="M47 36 L50 30 L53 36Z"/>
            <path d="M22 56 H78"/><path d="M22 56 L14 80 M22 56 L30 80 M78 56 L70 80 M78 56 L86 80"/>
            <path d="M12 80 Q22 92 32 80Z M68 80 Q78 92 88 80Z" fill="url(#orG-oro)" fill-opacity=".35"/>`,
        // XII El Colgado
        () => `<path d="M16 36 H84 M24 36 V130 M76 36 V130" stroke-width="2.2"/><path d="M50 36 V48"/>
            <path d="M50 48 V78 M50 60 L62 68 L50 72"/><path d="M50 78 L50 102 M50 84 L40 96 L50 100 M50 84 L60 96 L50 100"/>
            <circle cx="50" cy="110" r="6"/><circle cx="50" cy="110" r="11" stroke-dasharray="2 2.5" filter="url(#or-brillo)"/>`,
        // XIII La Muerte (transformación)
        () => `${rosa(50, 64, 14)}<path d="M50 78 V100 M50 90 Q58 86 62 80"/>
            <rect x="14" y="96" width="12" height="28"/><rect x="74" y="96" width="12" height="28"/>
            <path ${relleno} d="M36 124 A14 14 0 0 1 64 124Z"/><g opacity=".85">${rayos(50, 124, 17, 24, 12)}</g><path d="M10 126 H90"/>`,
        // XIV La Templanza
        () => `<path d="M24 56 h16 l-3 14 h-10z"/><path d="M60 92 h16 l-3 14 h-10z"/>
            <path d="M38 60 C56 56 62 72 66 92" stroke-dasharray="3 2.5" filter="url(#or-brillo)"/>
            <path d="M42 120 L50 106 L58 120Z"/><rect x="38" y="102" width="24" height="22"/>${estrellitas([[74, 44, 4]])}`,
        // XV El Diablo
        () => `<circle cx="50" cy="62" r="22"/><path d="${(() => { let d = ''; for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * 4 * Math.PI / 5; d += (i ? 'L' : 'M') + (50 + 21 * Math.cos(a)).toFixed(1) + ' ' + (62 + 21 * Math.sin(a)).toFixed(1); } return d + 'Z'; })()}"/>
            ${[0, 1, 2, 3].map((i) => `<ellipse cx="34" cy="${92 + i * 9}" rx="3.2" ry="5"/><ellipse cx="66" cy="${92 + i * 9}" rx="3.2" ry="5"/>`).join('')}`,
        // XVI La Torre
        () => `<path d="M38 128 L41 64 H59 L62 128Z"/><path d="M40 64 V58 H44 V62 H48 V58 H52 V62 H56 V58 H60 V64"/>
            <rect x="46" y="80" width="8" height="10" rx="4"/><rect x="46" y="100" width="8" height="10" rx="4"/>
            <path ${relleno} filter="url(#or-brillo-fuerte)" d="M84 26 L62 48 L70 50 L50 70 L66 46 L58 44 Z"/>
            <path ${relleno} transform="rotate(-25 30 44)" d="M22 48 L24 38 L28 44 L30 36 L32 44 L36 38 L38 48Z"/>
            <path d="M24 82 l-4 6 M76 90 l5 5 M20 104 l-3 4 M80 110 l4 3" stroke-dasharray="1.5 2"/>`,
        // XVII La Estrella
        () => `<path ${relleno} filter="url(#or-brillo-fuerte)" d="${estrellaPath(50, 62, 22, 8, 8)}"/>
            ${estrellitas([[20, 40, 4], [80, 40, 4], [16, 70, 3.5], [84, 70, 3.5], [26, 92, 3.5], [74, 92, 3.5], [50, 32, 3]])}
            <path d="M12 112 Q22 106 32 112 T52 112 T72 112 T92 112 M12 122 Q22 116 32 122 T52 122 T72 122 T92 122"/>`,
        // XVIII La Luna
        () => `<circle cx="50" cy="54" r="18"/>${luna(50, 54, 15)}<g opacity=".8">${rayos(50, 54, 21, 27, 16)}</g>
            <path d="M44 80 v4 M56 82 v4 M50 86 v4" stroke-dasharray="1.6 1.6"/>
            <rect x="12" y="92" width="12" height="32"/><rect x="76" y="92" width="12" height="32"/>
            <path d="M50 130 Q38 118 50 108 Q60 100 50 92"/><path d="M10 130 H90"/>`,
        // XIX El Sol
        () => `<circle cx="50" cy="66" r="18" ${relleno} filter="url(#or-brillo-fuerte)"/>${rayos(50, 66, 22, 36, 16, true)}
            <circle cx="45" cy="63" r="1.8" fill="#3a2466" stroke="none"/><circle cx="55" cy="63" r="1.8" fill="#3a2466" stroke="none"/><path d="M44 71 Q50 76 56 71" stroke="#3a2466"/>
            ${[22, 36, 64, 78].map((x) => `<path d="M${x} 130 V116"/><circle cx="${x}" cy="112" r="4" ${relleno}/>`).join('')}`,
        // XX El Juicio
        () => `<g opacity=".75">${rayos(30, 36, 6, 18, 10)}</g><path d="M30 40 L68 66 L64 72 L28 46Z"/><path d="M68 66 L76 62 L74 78 L64 72"/>
            <path d="M44 52 V68 H58 V54" fill="url(#orG-oro)" fill-opacity=".3"/><path d="M51 56 V66 M47 60 H55"/>
            ${[28, 50, 72].map((x) => `<circle cx="${x}" cy="100" r="5"/><path d="M${x} 105 V118 M${x - 7} 104 L${x} 110 L${x + 7} 104"/>`).join('')}
            <path d="M16 118 H84 V128 H16Z"/>`,
        // XXI El Mundo
        () => `<ellipse cx="50" cy="80" rx="22" ry="34"/><ellipse cx="50" cy="80" rx="25" ry="37" stroke-dasharray="3 3"/>
            <path ${relleno} filter="url(#or-brillo)" d="${estrellaPath(50, 80, 14, 6, 5)}"/>
            ${[[16, 38], [84, 38], [16, 122], [84, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('')}
            ${estrellitas([[16, 38, 3], [84, 38, 3], [16, 122, 3], [84, 122, 3]])}`,
    ];

    // Paleta de cada arcano: [cielo arriba, cielo abajo, suelo, tipo de suelo]
    const PALETAS = [
        ['#2d4f8c', '#e0875a', '#3a2440', 'colinas'], ['#3d1a66', '#b0457a', '#2a1238', 'piso'], ['#0c1a48', '#2e5594', '#0a1230', 'agua'],
        ['#173f30', '#7aa84e', '#1d3a1a', 'colinas'], ['#4e1414', '#b84a2e', '#2a0c0c', 'piso'], ['#2e2258', '#8a6440', '#21183a', 'piso'],
        ['#4e2268', '#e07a8a', '#3a1a3a', 'colinas'], ['#173468', '#4f86bc', '#132242', 'piso'], ['#6a2e12', '#d8903a', '#3a1a0a', 'colinas'],
        ['#070c26', '#283062', '#0a0c1e', 'colinas'], ['#2a1a5e', '#7e4cb0', '#1c1040', 'nada'], ['#3a1630', '#94404e', '#24101e', 'piso'],
        ['#12384a', '#3c8484', '#0c2430', 'colinas'], ['#100c16', '#54405e', '#0a080e', 'colinas'], ['#264a72', '#8fb8d4', '#1a3450', 'agua'],
        ['#260808', '#841c1c', '#140404', 'piso'], ['#0b0b1c', '#46305a', '#08080e', 'colinas'], ['#081848', '#3a5cac', '#061030', 'agua'],
        ['#060f2a', '#1e3060', '#040a1a', 'agua'], ['#7a2a0c', '#e08a2a', '#4a1a06', 'colinas'], ['#2e3c72', '#a08ac8', '#1e2448', 'colinas'],
        ['#14345a', '#6a3c84', '#0e2038', 'nada'],
    ];
    const ARCO = 'M12 136 V54 A38 38 0 0 1 88 54 V136Z';
    const SUELOS = {
        colinas: '<path d="M10 140 V114 Q24 100 40 110 Q56 120 70 106 Q80 98 90 104 V140Z"/>',
        agua: '<path d="M10 140 V116 Q20 111 30 116 T50 116 T70 116 T90 114 V140Z"/><path d="M10 140 V124 Q22 120 34 124 T58 124 T90 122 V140Z" opacity=".6"/>',
        piso: '<path d="M10 140 V118 H90 V140Z"/><path d="M10 118 H90" stroke="#e0b453" stroke-opacity=".35" stroke-width=".5" fill="none"/>',
        nada: '',
    };
    function azarFijo(semilla) { let x = semilla * 7919 % 233280; return () => (x = (x * 9301 + 49297) % 233280) / 233280; }
    const esquinas = (color) => [[9, 9, 1, 1], [91, 9, -1, 1], [9, 151, 1, -1], [91, 151, -1, -1]].map(([x, y, sx, sy]) =>
        `<path d="M${x} ${y + 9 * sy} V${y} H${x + 9 * sx}" fill="none" stroke="${color}" stroke-width=".8"/><path fill="${color}" d="M${x + 3 * sx} ${y + 1.2 * sy} l${1.8 * sx} ${1.8 * sy} l${-1.8 * sx} ${1.8 * sy} l${-1.8 * sx} ${-1.8 * sy}Z"/>`).join('');

    function svgCarta(n) {
        const [c1, c2, suelo, tipo] = PALETAS[n];
        const id = 'orC' + n;
        const r = azarFijo(n + 3);
        const estrellas = Array.from({ length: 16 }, () => `<circle cx="${(14 + r() * 72).toFixed(1)}" cy="${(20 + r() * 70).toFixed(1)}" r="${(0.25 + r() * 0.75).toFixed(2)}"/>`).join('');
        const nom = D.tarot[n][0].toUpperCase();
        const largo = nom.length > 11 ? ` textLength="${Math.min(66, nom.length * 4.2).toFixed(0)}" lengthAdjust="spacingAndGlyphs"` : '';
        const numLargo = ROMANOS[n].length > 3 ? ` textLength="12.5" lengthAdjust="spacingAndGlyphs"` : '';
        const sim = SIMBOLOS[n]();
        return `<svg viewBox="0 0 100 160" class="or-svg-carta" role="img" aria-label="${esc(D.tarot[n][0])}">
            <defs>
                <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
                <clipPath id="${id}a"><path d="${ARCO}"/></clipPath>
            </defs>
            <rect x="1" y="1" width="98" height="158" rx="7" fill="#140b26" stroke="url(#orG-oro)" stroke-width="2.2"/>
            <rect x="4.5" y="4.5" width="91" height="151" rx="5" fill="none" stroke="#e0b453" stroke-opacity=".55" stroke-width=".6"/>
            ${esquinas('#e0b453')}
            <g clip-path="url(#${id}a)">
                <rect x="10" y="10" width="80" height="130" fill="url(#${id}c)"/>
                <circle cx="50" cy="70" r="34" fill="#fff4cf" opacity=".10"/><circle cx="50" cy="70" r="22" fill="#fff4cf" opacity=".08"/>
                <g fill="#fff8e0" opacity=".85">${estrellas}</g>
                <g fill="${suelo}" opacity=".9">${SUELOS[tipo]}</g>
                <rect x="10" y="10" width="80" height="130" fill="url(#orG-vineta)"/>
            </g>
            <path d="${ARCO}" fill="none" stroke="url(#orG-oro)" stroke-width="1.6"/>
            <path d="M15.5 136 V54 A34.5 34.5 0 0 1 84.5 54 V136" fill="none" stroke="#f3d68b" stroke-opacity=".35" stroke-width=".5"/>
            <g fill="none" stroke="#1a0a2a" stroke-opacity=".55" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(.8 1.2)">${sim}</g>
            <g class="or-simbolo" fill="none" stroke="url(#orG-oro)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" filter="url(#or-brillo)">${sim}</g>
            <circle cx="50" cy="16" r="9.5" fill="#140b26" stroke="url(#orG-oro)" stroke-width="1.4"/>
            <circle cx="50" cy="16" r="7.4" fill="none" stroke="#e0b453" stroke-opacity=".5" stroke-width=".5"/>
            <text x="50" y="18.6" class="or-num"${numLargo}>${ROMANOS[n]}</text>
            <path d="M9 139 H91 L87 146 L91 153 H9 L13 146Z" fill="url(#orG-oro)" stroke="#7a5418" stroke-width=".5"/>
            <path d="M13 141.5 H87 M13 150.5 H87" stroke="#7a5418" stroke-opacity=".5" stroke-width=".4"/>
            <text x="50" y="148.6" class="or-nom"${largo}>${nom}</text>
        </svg>`;
    }
    function svgDorso() {
        return `<svg viewBox="0 0 100 160" class="or-svg-carta" aria-hidden="true">
            <rect x="1" y="1" width="98" height="158" rx="7" fill="url(#orG-dorso)" stroke="url(#orG-oro)" stroke-width="2.2"/>
            <rect x="4.5" y="4.5" width="91" height="151" rx="5" fill="none" stroke="#e0b453" stroke-opacity=".6" stroke-width=".6"/>
            <rect x="8" y="8" width="84" height="144" rx="4" fill="none" stroke="#e0b453" stroke-opacity=".7" stroke-width="1" stroke-dasharray=".1 2.6" stroke-linecap="round"/>
            ${esquinas('#e0b453')}
            <g stroke="#e0b453" stroke-opacity=".13" stroke-width=".5">${Array.from({ length: 9 }, (_, i) => `<path d="M${6 + i * 11} 10 L${6 + i * 11 - 44} 150 M${6 + i * 11} 10 L${6 + i * 11 + 44} 150"/>`).join('')}</g>
            <circle cx="50" cy="80" r="36" fill="#1a0d2b" fill-opacity=".7" stroke="url(#orG-oro)" stroke-width=".6"/>
            <g fill="none" stroke="url(#orG-oro)" stroke-width=".8">${rayos(50, 80, 26, 35, 24)}</g>
            <circle cx="50" cy="80" r="25" fill="none" stroke="url(#orG-oro)" stroke-width="1.2"/>
            <path fill="url(#orG-oro)" opacity=".9" d="${estrellaPath(50, 80, 22, 10, 12)}"/>
            <circle cx="50" cy="80" r="11" fill="#1a0d2b" stroke="url(#orG-oro)" stroke-width="1"/>
            ${luna(50, 80, 7)}
            <g fill="url(#orG-oro)">${[[50, 30], [50, 130], [20, 80], [80, 80]].map(([x, y]) => `<path d="${estrellaPath(x, y, 5, 1.8, 4)}"/>`).join('')}</g>
            <g fill="#fff4cf" opacity=".7">${[[30, 40], [70, 40], [30, 120], [70, 120], [22, 56], [78, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8"/>`).join('')}</g>
        </svg>`;
    }

    // Carta en grande (al tocarla una vez revelada).
    function verCarta(k) {
        if (!T || T.fase !== 'listo') return;
        const { n, inv } = T.mazo[T.elegidas[k]];
        const [nom, der, rev, amor] = D.tarot[n];
        vib(10); sonar('cartaFlip');
        const capa = document.createElement('div');
        capa.className = 'or-zoom';
        capa.onclick = () => { capa.classList.add('saliendo'); setTimeout(() => capa.remove(), 250); };
        capa.innerHTML = `<div class="or-zoom-carta ${inv ? 'invertida' : ''}">${svgCarta(n)}</div>
            <div class="or-zoom-txt"><div class="or-lectura-nom">${ROMANOS[n]} · ${esc(nom)} ${inv ? '<span class="or-inv">invertida</span>' : ''}</div>
            <div>${esc(inv ? rev : der)}</div><div class="or-amor">💞 ${esc(amor)}</div><div class="texto-tenue or-ayuda">Tocá para cerrar</div></div>`;
        document.body.appendChild(capa);
    }

    const TIRADAS_TAROT = {
        una: { nombre: '1 carta', desc: 'Un mensaje para hoy', pos: () => ['Tu mensaje'] },
        tres: { nombre: 'Pasado · Presente · Futuro', desc: 'Tres cartas en línea', pos: () => ['Pasado', 'Presente', 'Futuro'] },
        pareja: { nombre: 'De a dos', desc: 'Vos, el otro y lo que los une', pos: () => [nombre(yo()) || 'Vos', nombre(elOtro()) || 'El otro', 'Lo que los une'] },
    };
    let T = null;
    function iniciarTarot() {
        asegurarRecursos();
        T = { tirada: T?.tirada || 'tres', elegidas: [], mazo: [], fase: 'elegir' };
        renderTarot();
        escucharHistorial('tarot');
    }
    function renderTarot() {
        const c = cont('tarot');
        const t = TIRADAS_TAROT[T.tirada];
        T.mazo = mezclar([...Array(22).keys()]).map((n) => ({ n, inv: Math.random() < 0.3 }));
        T.elegidas = []; T.fase = 'elegir';
        const n = t.pos().length;
        c.innerHTML = `<div class="or-escena or-escena-tarot">
                <div class="or-titulo">Tarot de los Arcanos</div>
                <div class="or-sub">Pensá en tu pregunta, respirá hondo y elegí ${n === 1 ? 'una carta' : `${n} cartas`} del abanico</div>
                ${campoPregunta('tarot', 'Tu pregunta (opcional)')}
                <div class="or-tabs">${Object.entries(TIRADAS_TAROT).map(([k, v]) => `<button class="or-tab ${k === T.tirada ? 'activa' : ''}" onclick="oraculos.tiradaTarot('${k}')">${v.nombre}</button>`).join('')}</div>
                <div class="or-abanico" id="or-abanico">${T.mazo.map((_, i) => {
                    const ang = -38 + i * (76 / 21);
                    return `<button class="or-abanico-carta" style="--a:${ang}deg; --d:${i * 22}ms" onclick="oraculos.elegirTarot(${i})" aria-label="Carta ${i + 1}">${svgDorso()}</button>`;
                }).join('')}</div>
                <div class="or-contador" id="or-contador-tarot">0 / ${n}</div>
                <div class="or-mesa or-mesa-${n}" id="or-mesa-tarot">${t.pos().map((p, i) => `<div class="or-slot"><div class="or-slot-hueco" id="or-slot-${i}"></div><div class="or-slot-pos">${esc(p)}</div></div>`).join('')}</div>
            </div>
            <div id="or-lectura-tarot"></div>
            ${bloqueHistorial('tarot')}${otrosOraculos('tarot')}`;
    }
    function tiradaTarot(k) { vib(10); sonar('seleccionar'); T.tirada = k; renderTarot(); escucharHistorial('tarot'); }
    async function elegirTarot(i) {
        const t = TIRADAS_TAROT[T.tirada], pos = t.pos();
        if (T.fase !== 'elegir' || T.elegidas.includes(i) || T.elegidas.length >= pos.length) return;
        vib(12); sonar('cartaFlip');
        T.elegidas.push(i);
        const btn = document.querySelectorAll('#or-abanico .or-abanico-carta')[i];
        if (btn) btn.classList.add('tomada');
        const k = T.elegidas.length - 1;
        const { n, inv } = T.mazo[i];
        const slot = document.getElementById('or-slot-' + k);
        if (slot) slot.outerHTML = `<div class="or-carta llegando" id="or-carta-${k}" onclick="oraculos.verCarta(${k})"><div class="or-carta-int"><div class="or-cara or-cara-dorso">${svgDorso()}</div><div class="or-cara or-cara-frente ${inv ? 'invertida' : ''}">${svgCarta(n)}</div></div></div>`;
        const cnt = document.getElementById('or-contador-tarot');
        if (cnt) cnt.textContent = `${T.elegidas.length} / ${pos.length}`;
        if (T.elegidas.length < pos.length) return;
        T.fase = 'revelando';
        document.getElementById('or-abanico')?.classList.add('cerrado');
        await espera(650);
        for (let j = 0; j < pos.length; j++) {
            document.getElementById('or-carta-' + j)?.classList.add('volteada');
            sonar('revelar'); vib(15);
            await espera(700);
        }
        mostrarLecturaTarot();
    }
    function mostrarLecturaTarot() {
        const pos = TIRADAS_TAROT[T.tirada].pos();
        const cartas = T.elegidas.map((i) => T.mazo[i]);
        const caja = document.getElementById('or-lectura-tarot');
        if (!caja) return;
        caja.innerHTML = `<div class="panel or-lectura">${cartas.map(({ n, inv }, k) => {
            const [nom, der, rev, amor] = D.tarot[n];
            return `<div class="or-lectura-item" style="--d:${k * 140}ms">
                <div class="or-lectura-pos">${esc(pos[k])}</div>
                <div class="or-lectura-nom">${ROMANOS[n]} · ${esc(nom)} ${inv ? '<span class="or-inv">invertida</span>' : ''}</div>
                <div>${esc(inv ? rev : der)}</div>
                <div class="or-amor">💞 ${esc(amor)}</div>
            </div>`;
        }).join('')}
            <div class="texto-tenue or-ayuda">Tocá una carta para verla en grande</div><button class="btn-principal" onclick="oraculos.tiradaTarot('${T.tirada}')">🔮 Volver a tirar</button></div>`;
        caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
        T.fase = 'listo';
        const titulo = cartas.map(({ n, inv }) => D.tarot[n][0] + (inv ? ' (inv.)' : '')).join(' · ');
        const texto = cartas.map(({ n, inv }, k) => `${pos[k]}: ${inv ? D.tarot[n][2] : D.tarot[n][1]}`).join(' ');
        guardarTirada('tarot', titulo, texto, pregunta('tarot'));
    }

    // =====================================================================
    // I CHING
    // =====================================================================
    let I = null;
    function iniciarIChing() {
        asegurarRecursos();
        I = { lineas: [], tirando: false };
        const c = cont('iching');
        c.innerHTML = `<div class="or-escena or-escena-iching">
                <div class="or-titulo">I Ching</div>
                <div class="or-sub">El Libro de los Cambios. Tirá las tres monedas seis veces. Cada tirada arma una línea, de abajo hacia arriba.</div>
                ${campoPregunta('iching', 'Tu consulta (opcional)')}
                <div class="or-iching-mesa">
                    <div class="or-monedas" id="or-monedas">${[0, 1, 2].map((i) => moneda(i)).join('')}</div>
                    <div class="or-hexa-armado" id="or-hexa-armado">${[5, 4, 3, 2, 1, 0].map((i) => `<div class="or-linea-slot" id="or-lin-${i}"><span class="or-lin-num">${i + 1}</span></div>`).join('')}</div>
                </div>
                <button class="btn-principal or-btn-tirar" id="or-btn-iching" onclick="oraculos.tirarMonedas()">🪙 Tirar las monedas (línea 1 de 6)</button>
                <div class="texto-tenue or-ayuda">Cara (☰) vale 3 · Cruz (☷) vale 2 · 6 y 9 son líneas que cambian</div>
            </div>
            <div id="or-lectura-iching"></div>
            ${bloqueHistorial('iching')}${otrosOraculos('iching')}`;
        escucharHistorial('iching');
    }
    function moneda(i) {
        const marcas = (cara) => cara
            ? `<g fill="#5b3a0c" font-size="11" font-family="serif" text-anchor="middle"><text x="40" y="20">通</text><text x="40" y="69">寶</text><text x="16" y="44">乾</text><text x="64" y="44">元</text></g>`
            : `<g fill="none" stroke="#2c2010" stroke-width="1.6"><path d="M12 40 Q19 33 26 40 T40 40"/><path d="M40 40 Q47 33 54 40 T68 40"/></g>`;
        const cara = (lado) => `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="url(#${lado ? 'orG-moneda' : 'orG-moneda-b'})" stroke="#6b4a12" stroke-width="1.5"/>
            <circle cx="40" cy="40" r="31" fill="none" stroke="#6b4a12" stroke-opacity=".5"/><rect x="31" y="31" width="18" height="18" fill="#140c26" stroke="#6b4a12" stroke-width="1.5"/>${marcas(lado)}</svg>`;
        return `<div class="or-moneda" id="or-moneda-${i}"><div class="or-moneda-int"><div class="or-moneda-cara">${cara(true)}</div><div class="or-moneda-cruz">${cara(false)}</div></div></div>`;
    }
    async function tirarMonedas() {
        if (!I || I.tirando || I.lineas.length >= 6) return;
        I.tirando = true; vib([8, 30, 8]); sonar('dado');
        const btn = document.getElementById('or-btn-iching');
        if (btn) btn.disabled = true;
        const caras = [0, 1, 2].map(() => Math.random() < 0.5);
        caras.forEach((cara, i) => {
            const m = document.getElementById('or-moneda-' + i);
            if (!m) return;
            const int = m.querySelector('.or-moneda-int');
            int.style.transition = 'none';
            int.style.transform = 'rotateY(0deg)';
            void int.offsetWidth;
            m.classList.remove('saltando'); void m.offsetWidth; m.classList.add('saltando');
            int.style.transition = `transform ${1.1 + i * 0.15}s cubic-bezier(.2,.7,.25,1)`;
            int.style.transform = `rotateY(${(4 + i) * 360 + (cara ? 0 : 180)}deg)`;
        });
        await espera(1500);
        sonar('golpe');
        const valor = caras.reduce((s, c) => s + (c ? 3 : 2), 0); // 6,7,8,9
        I.lineas.push(valor);
        const idx = I.lineas.length - 1;
        const slot = document.getElementById('or-lin-' + idx);
        if (slot) slot.innerHTML = `<span class="or-lin-num">${idx + 1}</span>${svgLinea(valor)}<span class="or-lin-val">${valor}${valor === 6 ? ' ✕' : valor === 9 ? ' ○' : ''}</span>`;
        slot?.classList.add('puesta');
        I.tirando = false;
        if (I.lineas.length < 6) {
            if (btn) { btn.disabled = false; btn.textContent = `🪙 Tirar las monedas (línea ${I.lineas.length + 1} de 6)`; }
            return;
        }
        if (btn) btn.style.display = 'none';
        await espera(500);
        mostrarLecturaIChing();
    }
    function svgLinea(v, ancho) {
        const yang = v === 7 || v === 9, mut = v === 6 || v === 9;
        const w = ancho || 120;
        const barra = yang ? `<rect x="0" y="2" width="${w}" height="10" rx="2"/>` : `<rect x="0" y="2" width="${w * 0.42}" height="10" rx="2"/><rect x="${w * 0.58}" y="2" width="${w * 0.42}" height="10" rx="2"/>`;
        return `<svg class="or-linea ${mut ? 'mutante' : ''}" viewBox="0 0 ${w} 14" preserveAspectRatio="none"><g fill="url(#orG-oro)" filter="url(#or-brillo)">${barra}</g></svg>`;
    }
    function hexDeLineas(bits) {
        const ord = D.ordenTrigramas;
        const tri = (b) => ord.find((k) => D.trigramas[k][2].join('') === b.join(''));
        const abajo = tri(bits.slice(0, 3)), arriba = tri(bits.slice(3, 6));
        return { num: D.tablaHexagramas[ord.indexOf(abajo)][ord.indexOf(arriba)], abajo, arriba };
    }
    function svgHexagrama(bits, mutantes) {
        return `<div class="or-hexa-grande">${[5, 4, 3, 2, 1, 0].map((i) => svgLinea(bits[i] ? (mutantes?.[i] ? 9 : 7) : (mutantes?.[i] ? 6 : 8), 100)).join('')}</div>`;
    }
    function mostrarLecturaIChing() {
        const bits = I.lineas.map((v) => (v === 7 || v === 9 ? 1 : 0));
        const mut = I.lineas.map((v) => v === 6 || v === 9);
        const h = hexDeLineas(bits);
        const [nom, msj] = D.hexagramas[h.num - 1];
        const tri = (k) => `${D.trigramas[k][1]} ${D.trigramas[k][0]}`;
        let html = `<div class="panel or-lectura or-lectura-iching">
            <div class="or-hexa-par">
                <div class="or-hexa-col">${svgHexagrama(bits, mut)}<div class="or-hexa-num">${h.num}</div></div>
                <div><div class="or-lectura-nom">${esc(nom)}</div><div class="texto-tenue">Arriba ${tri(h.arriba)} · abajo ${tri(h.abajo)}</div>
                <div class="or-dictamen">${esc(msj)}</div></div>
            </div>`;
        let titulo = `${h.num} · ${nom}`, texto = msj;
        if (mut.some(Boolean)) {
            const bits2 = bits.map((b, i) => (mut[i] ? 1 - b : b));
            const h2 = hexDeLineas(bits2);
            const [nom2, msj2] = D.hexagramas[h2.num - 1];
            const cuales = mut.map((m, i) => (m ? i + 1 : null)).filter(Boolean);
            html += `<div class="or-mutacion"><div class="texto-tenue">Línea${cuales.length > 1 ? 's' : ''} que cambia${cuales.length > 1 ? 'n' : ''}: ${cuales.join(', ')} → la situación se transforma en</div>
                <div class="or-hexa-par">
                    <div class="or-hexa-col">${svgHexagrama(bits2)}<div class="or-hexa-num">${h2.num}</div></div>
                    <div><div class="or-lectura-nom">${esc(nom2)}</div><div class="texto-tenue">Arriba ${tri(h2.arriba)} · abajo ${tri(h2.abajo)}</div><div class="or-dictamen">${esc(msj2)}</div></div>
                </div></div>`;
            titulo += ` → ${h2.num} · ${nom2}`; texto += ' Se transforma: ' + msj2;
        } else {
            html += `<div class="texto-tenue or-ayuda">Sin líneas que cambian: la situación es estable.</div>`;
        }
        html += `<button class="btn-principal" onclick="oraculos.iniciar('iching')">☯️ Nueva consulta</button></div>`;
        const caja = document.getElementById('or-lectura-iching');
        caja.innerHTML = html;
        caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
        sonar('revelar');
        guardarTirada('iching', titulo, texto, pregunta('iching'));
    }

    // =====================================================================
    // GALLETA DE LA FORTUNA
    // =====================================================================
    let G = null;
    const svgMitadGalleta = (lado) => `<svg viewBox="0 0 100 90" class="or-galleta-mitad ${lado}">
        <defs><clipPath id="or-clip-${lado}"><rect x="${lado === 'izq' ? 0 : 50}" y="0" width="50" height="90"/></clipPath></defs>
        <g clip-path="url(#or-clip-${lado})">
            <path d="M6 58 C4 22 34 6 50 30 C66 6 96 22 94 58 C80 48 62 52 50 74 C38 52 20 48 6 58Z" fill="url(#orG-galleta)" stroke="#a8641f" stroke-width="1.4"/>
            <path d="M14 52 C18 34 36 24 48 40 M86 52 C82 34 64 24 52 40" fill="none" stroke="#fff3cf" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
            <path d="M50 30 C46 48 46 60 50 74" fill="none" stroke="#a8641f" stroke-width="1.2"/>
            ${[[30, 44], [40, 56], [24, 54], [70, 44], [60, 56], [76, 54], [36, 34], [64, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#a8641f" opacity=".5"/>`).join('')}
        </g></svg>`;
    function iniciarGalleta() {
        asegurarRecursos();
        G = { abierta: false };
        const c = cont('galleta');
        c.innerHTML = `<div class="or-escena or-escena-galleta">
                <div class="or-titulo">Galleta de la Fortuna</div>
                <div class="or-sub">Tocá la galleta para partirla</div>
                <div class="or-galleta" id="or-galleta" onclick="oraculos.partirGalleta()" role="button" aria-label="Partir la galleta">
                    <div class="or-galleta-sombra"></div>
                    ${svgMitadGalleta('izq')}${svgMitadGalleta('der')}
                    <div class="or-papelito" id="or-papelito"></div>
                    <div class="or-migas" id="or-migas"></div>
                </div>
                <div id="or-galleta-extra"></div>
            </div>
            ${bloqueHistorial('galleta')}${otrosOraculos('galleta')}`;
        escucharHistorial('galleta');
    }
    async function partirGalleta() {
        if (!G || G.abierta) return;
        G.abierta = true;
        const g = document.getElementById('or-galleta');
        vib([10, 20, 10]); sonar('swoosh');
        g.classList.add('temblando');
        await espera(550);
        sonar('pop'); vib(25);
        g.classList.remove('temblando'); g.classList.add('abierta');
        const migas = document.getElementById('or-migas');
        migas.innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="--x:${azar(160) - 80}px; --y:${-azar(60) - 10}px; --r:${azar(360)}deg; --d:${i * 15}ms"></i>`).join('');
        const frase = D.galletas[azar(D.galletas.length)];
        const nums = mezclar([...Array(45).keys()].map((n) => n + 1)).slice(0, 6).sort((a, b) => a - b);
        const [zh, py, sig] = D.palabrasChino[azar(D.palabrasChino.length)];
        document.getElementById('or-papelito').innerHTML = `<div class="or-papelito-txt">${esc(frase)}</div>
            <div class="or-papelito-pie"><span>🍀 ${nums.join(' · ')}</span><span>${zh} <i>${py}</i> = ${sig}</span></div>`;
        await espera(900);
        sonar('revelar');
        document.getElementById('or-galleta-extra').innerHTML = `<button class="btn-principal" onclick="oraculos.iniciar('galleta')">🥠 Abrir otra galleta</button>`;
        guardarTirada('galleta', frase, `Números de la suerte: ${nums.join(', ')} · ${zh} (${py}) = ${sig}`, '');
    }

    // =====================================================================
    // RUNAS
    // =====================================================================
    let R = null;
    function svgRuna(idx) {
        const trazos = D.runas[idx][1].map((t) => {
            const pts = []; for (let i = 0; i < t.length; i += 2) pts.push(`${14 + t[i] * 3.6},${16 + t[i + 1] * 3.6}`);
            return `<polyline points="${pts.join(' ')}"/>`;
        }).join('');
        return `<svg viewBox="0 0 64 90" class="or-svg-piedra">
            <path d="M32 3 C52 4 61 20 60 46 C59 72 50 87 31 87 C12 87 4 72 4 46 C4 20 13 2 32 3Z" fill="url(#orG-piedra)" stroke="#2a2725" stroke-width="1.2"/>
            <path d="M14 18 C20 10 30 8 38 9" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.5" stroke-linecap="round"/>
            <g class="or-runa-surco" fill="none" stroke="#1c1a19" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">${trazos}</g>
            <g class="or-runa-luz" fill="none" stroke="#9fe7ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#or-brillo-fuerte)">${trazos.replace(/<polyline /g, '<polyline pathLength="1" ')}</g>
        </svg>`;
    }
    function iniciarRunas() {
        asegurarRecursos();
        R = { sacando: false };
        const c = cont('runas');
        c.innerHTML = `<div class="or-escena or-escena-runas">
                <div class="or-titulo">Runas Nórdicas</div>
                <div class="or-sub">Concentrate y sacá piedras de la bolsita</div>
                ${campoPregunta('runas', '¿Qué querés saber? (opcional)')}
                <div class="or-bolsa" id="or-bolsa">
                    <svg viewBox="0 0 120 110"><path d="M30 34 C10 50 8 96 30 104 C50 110 70 110 90 104 C112 96 110 50 90 34Z" fill="#5a3a26" stroke="#2e1d12" stroke-width="2"/>
                    <path d="M36 34 C30 22 40 14 60 16 C80 14 90 22 84 34" fill="#6e4a31" stroke="#2e1d12" stroke-width="2"/>
                    <path d="M30 36 Q60 44 90 36" fill="none" stroke="#d9b45a" stroke-width="3"/><circle cx="90" cy="38" r="3" fill="#d9b45a"/><path d="M90 40 q4 10 -2 18" fill="none" stroke="#d9b45a" stroke-width="2"/>
                    <path d="M40 60 q10 30 0 40 M80 60 q-10 30 0 40" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="2"/>
                    <text x="60" y="82" text-anchor="middle" fill="#d9b45a" font-size="22" font-family="serif" opacity=".8">ᚱ</text></svg>
                </div>
                <div class="btn-fila or-btns-runas">
                    <button class="btn-principal" onclick="oraculos.sacarRunas(1)">Una runa</button>
                    <button class="btn-secundario" onclick="oraculos.sacarRunas(3)">Tres Nornas</button>
                </div>
                <div class="or-piedras" id="or-piedras"></div>
            </div>
            <div id="or-lectura-runas"></div>
            ${bloqueHistorial('runas')}${otrosOraculos('runas')}`;
        escucharHistorial('runas');
    }
    async function sacarRunas(n) {
        if (!R || R.sacando) return;
        R.sacando = true;
        vib(12); sonar('dado');
        const bolsa = document.getElementById('or-bolsa');
        bolsa.classList.remove('sacudiendo'); void bolsa.offsetWidth; bolsa.classList.add('sacudiendo');
        document.getElementById('or-lectura-runas').innerHTML = '';
        const elegidas = mezclar([...Array(D.runas.length).keys()]).slice(0, n);
        const piedras = document.getElementById('or-piedras');
        piedras.className = 'or-piedras n' + n;
        piedras.innerHTML = elegidas.map((r, i) => `<div class="or-piedra" id="or-piedra-${i}" style="--d:${i * 260}ms">${svgRuna(r)}${n === 3 ? `<div class="or-slot-pos">${esc(D.nornas[i])}</div>` : ''}</div>`).join('');
        await espera(700 + n * 260);
        for (let i = 0; i < n; i++) {
            document.getElementById('or-piedra-' + i)?.classList.add('encendida');
            sonar('revelar'); vib(10);
            await espera(550);
        }
        const caja = document.getElementById('or-lectura-runas');
        caja.innerHTML = `<div class="panel or-lectura">${elegidas.map((r, i) => {
            const [nom, , sig, amor] = D.runas[r];
            return `<div class="or-lectura-item" style="--d:${i * 140}ms">${n === 3 ? `<div class="or-lectura-pos">${esc(D.nornas[i])}</div>` : ''}
                <div class="or-lectura-nom">${esc(nom)}</div><div>${esc(sig)}</div><div class="or-amor">💞 ${esc(amor)}</div></div>`;
        }).join('')}</div>`;
        caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
        R.sacando = false;
        guardarTirada('runas', elegidas.map((r) => D.runas[r][0]).join(' · '), elegidas.map((r) => D.runas[r][2]).join(' '), pregunta('runas'));
    }

    // =====================================================================
    // BOLA MÁGICA
    // =====================================================================
    let B = null;
    function iniciarBola() {
        asegurarRecursos();
        B = { agitando: false };
        const c = cont('bolamagica');
        c.innerHTML = `<div class="or-escena or-escena-bola">
                <div class="or-titulo">La Bola Mágica</div>
                <div class="or-sub">Hacé una pregunta de sí o no y tocá la bola</div>
                ${campoPregunta('bolamagica', '¿Vamos a comer pizza hoy?')}
                <div class="or-bola" id="or-bola" onclick="oraculos.agitarBola()" role="button" aria-label="Agitar la bola mágica">
                    <div class="or-bola-brillo"></div>
                    <div class="or-bola-ventana"><div class="or-bola-ocho">8</div>
                        <div class="or-bola-triangulo" id="or-bola-tri"><svg viewBox="0 0 100 90"><path d="M50 4 L96 84 H4Z" fill="#2440b8" stroke="#6f8cff" stroke-width="2"/></svg><span id="or-bola-txt"></span></div>
                    </div>
                </div>
                <div class="texto-tenue or-ayuda" id="or-bola-ayuda">La bola sabe todo. O casi.</div>
            </div>
            ${bloqueHistorial('bolamagica')}${otrosOraculos('bolamagica')}`;
        escucharHistorial('bolamagica');
    }
    async function agitarBola() {
        if (!B || B.agitando) return;
        const preg = pregunta('bolamagica');
        if (!preg) {
            const inp = document.getElementById('or-preg-bolamagica');
            inp?.focus(); inp?.classList.add('falta'); setTimeout(() => inp?.classList.remove('falta'), 700);
            document.getElementById('or-bola-ayuda').textContent = 'Primero escribí tu pregunta 👆';
            return;
        }
        B.agitando = true;
        const bola = document.getElementById('or-bola');
        const tri = document.getElementById('or-bola-tri');
        tri.classList.remove('visible');
        bola.classList.remove('agitando'); void bola.offsetWidth; bola.classList.add('agitando');
        vib([20, 40, 20, 40, 20]); sonar('swoosh');
        await espera(1100);
        bola.classList.remove('agitando');
        const [resp, tono] = D.bola[azar(D.bola.length)];
        document.getElementById('or-bola-txt').textContent = resp;
        tri.dataset.tono = tono;
        await espera(150);
        tri.classList.add('visible');
        sonar(tono === 'si' ? 'acierto' : tono === 'no' ? 'error' : 'empate');
        document.getElementById('or-bola-ayuda').textContent = 'Tocá de nuevo para otra pregunta';
        B.agitando = false;
        guardarTirada('bolamagica', resp, '', preg);
    }


    // =====================================================================
    // PERFILES (fecha de nacimiento y nombre completo, compartidos)
    // =====================================================================
    // Fechas de nacimiento de base (se pueden cambiar desde cada oráculo).
    const NAC_BASE = { nico: { nac: '1985-01-04', hora: '20:15', nombreCompleto: 'Nicolás Raúl Bongiorno' }, carito: { nac: '1984-07-03', hora: '08:00', nombreCompleto: 'Carolina Noemí Torancio' } };
    let PERFILES = { nico: { ...NAC_BASE.nico }, carito: { ...NAC_BASE.carito } };
    let _delDia = {};
    function escucharPerfiles(alCambiar) {
        if (window._unsubOraculosPerfiles) window._unsubOraculosPerfiles();
        if (!window.onSnapshot || !window.db) { alCambiar(); return; }
        window._unsubOraculosPerfiles = window.onSnapshot(refOr(), (snap) => {
            const d = snap.exists() ? snap.data() : {};
            const guardados = d.perfiles || {};
            PERFILES = {};
            ['nico', 'carito'].forEach((q) => { PERFILES[q] = { ...NAC_BASE[q], ...(guardados[q] || {}) }; });
            _delDia = d.cartaDelDia || {};
            alCambiar();
        }, () => alCambiar());
    }
    async function guardarPerfil(campos) {
        if (!yo() || !window.runTransaction) return;
        try {
            await window.runTransaction(window.db, async (tx) => {
                const s = await tx.get(refOr());
                const perfiles = (s.exists() && s.data().perfiles) || {};
                perfiles[yo()] = { ...(perfiles[yo()] || {}), ...campos };
                tx.set(refOr(), { perfiles }, { merge: true });
            });
        } catch (e) { console.warn('No se pudo guardar el perfil', e); }
    }
    function hoyClave() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
    function hash(t) { let h = 2166136261; for (const ch of String(t)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
    const fechaLinda = (iso) => { if (!iso) return ''; const [a, m, d] = iso.split('-').map(Number); return `${d}/${m}/${a}`; };
    function formularioPerfil(id, pideNombre) {
        const p = PERFILES[yo()] || {};
        return `<div class="or-perfil">
            ${pideNombre ? `<label>Tu nombre completo<input type="text" id="or-nombre-${id}" class="input-buscador or-preg" maxlength="60" value="${esc(p.nombreCompleto || '')}" placeholder="Como figura en tu documento"></label>` : ''}
            <label>Tu fecha de nacimiento<input type="date" id="or-nac-${id}" class="input-buscador or-preg" value="${esc(p.nac || '')}"></label>
            <button class="btn-principal" onclick="oraculos.guardarDatos('${id}')">Guardar mis datos ✨</button>
        </div>`;
    }
    async function guardarDatos(id) {
        const nac = document.getElementById('or-nac-' + id)?.value || '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(nac)) { document.getElementById('or-nac-' + id)?.classList.add('falta'); return; }
        const campos = { nac };
        const nomInp = document.getElementById('or-nombre-' + id);
        if (nomInp) campos.nombreCompleto = nomInp.value.trim().slice(0, 60);
        vib(12); sonar('acierto');
        await guardarPerfil(campos);
    }

    // =====================================================================
    // SIGNOS: compatibilidad y horóscopo del día
    // =====================================================================
    function signoDe(iso) {
        if (!iso) return null;
        const [, m, d] = iso.split('-').map(Number);
        const orden = [...D.signos].sort((a, b) => a[3][0] - b[3][0] || a[3][1] - b[3][1]);
        let sig = D.signos[0]; // Capricornio (fin y principio del año)
        orden.forEach((sg) => { if (m > sg[3][0] || (m === sg[3][0] && d >= sg[3][1])) sig = sg; });
        if (m === 12 && d >= 22) sig = D.signos[0];
        return sig;
    }
    // Rueda zodiacal con los dos signos marcados.
    function ruedaZodiaco(a, b) {
        const orden = ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'];
        const colorEl = { fuego: '#ff8a5c', tierra: '#9ccc65', aire: '#b3e5fc', agua: '#7986cb' };
        const pos = (nom) => { const i = orden.indexOf(nom); const ang = (-90 + i * 30 + 15) * Math.PI / 180; return [100 + 74 * Math.cos(ang), 100 + 74 * Math.sin(ang)]; };
        const sectores = orden.map((nom, i) => {
            const sg = D.signos.find((x) => x[0] === nom);
            const a1 = (-90 + i * 30) * Math.PI / 180, a2 = (-90 + (i + 1) * 30) * Math.PI / 180;
            const p = (r, an) => `${(100 + r * Math.cos(an)).toFixed(1)} ${(100 + r * Math.sin(an)).toFixed(1)}`;
            const [gx, gy] = pos(nom);
            const activo = (a && a[0] === nom) || (b && b[0] === nom);
            return `<path d="M${p(60, a1)} L${p(92, a1)} A92 92 0 0 1 ${p(92, a2)} L${p(60, a2)} A60 60 0 0 0 ${p(60, a1)}Z" fill="${colorEl[sg[2]]}" fill-opacity="${activo ? '.55' : '.12'}" stroke="#e0b453" stroke-opacity=".5" stroke-width=".6"/>
                <text x="${gx.toFixed(1)}" y="${(gy + 5).toFixed(1)}" class="or-glifo ${activo ? 'activo' : ''}">${sg[1]}&#xFE0E;</text>`;
        }).join('');
        let linea = '';
        if (a && b) { const [x1, y1] = pos(a[0]), [x2, y2] = pos(b[0]); linea = `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q100 100 ${x2.toFixed(1)} ${y2.toFixed(1)}" class="or-hilo"/>`; }
        return `<svg viewBox="0 0 200 200" class="or-rueda-zodiaco">
            <circle cx="100" cy="100" r="96" fill="none" stroke="url(#orG-oro)" stroke-width="1.4"/>${sectores}
            <circle cx="100" cy="100" r="58" fill="#120b26" stroke="url(#orG-oro)" stroke-width="1"/>
            <g fill="none" stroke="url(#orG-oro)" stroke-width=".7" opacity=".7">${rayos(100, 100, 40, 56, 24)}</g>
            ${linea}
            <circle cx="100" cy="100" r="16" fill="url(#orG-oro)" filter="url(#or-brillo)"/>${luna(100, 100, 9).replace(relleno, 'fill="#120b26" stroke="none"')}
        </svg>`;
    }
    function iniciarSignos() {
        asegurarRecursos();
        escucharPerfiles(renderSignos);
        escucharHistorial('signos');
    }
    function horoscopoDe(sg, quien) {
        const h = hash(hoyClave() + sg[0] + quien), H = D.horoscopo;
        return { amor: H.amor[h % H.amor.length], dia: H.dia[(h >>> 5) % H.dia.length], color: H.colores[(h >>> 9) % H.colores.length], numero: 1 + (h >>> 13) % 99, estrellas: 3 + (h >>> 3) % 3 };
    }
    function renderSignos() {
        const c = cont('signos');
        if (!c) return;
        const sYo = signoDe(PERFILES[yo()]?.nac), sOtro = signoDe(PERFILES[elOtro()]?.nac);
        const tarjeta = (q, sg) => {
            if (!sg) return `<div class="or-signo-tarjeta vacia"><div class="or-signo-glifo">?</div><b>${esc(nombre(q))}</b><div class="texto-tenue">${q === yo() ? 'Cargá tu fecha abajo' : 'Todavía no cargó su fecha'}</div></div>`;
            const [nom, gl, el, , reg] = sg;
            return `<div class="or-signo-tarjeta el-${el}"><div class="or-signo-glifo">${gl}&#xFE0E;</div><b>${esc(nombre(q))}</b><div>${nom}</div>
                <div class="texto-tenue">${D.elementos[el][0]} ${el} · regido por ${reg}</div></div>`;
        };
        let compat = '';
        if (sYo && sOtro) {
            const clave = [sYo[2], sOtro[2]].sort().join('-');
            const [base, txt] = D.compatElementos[clave];
            const pct = Math.max(40, Math.min(99, base + (hash([sYo[0], sOtro[0]].sort().join()) % 11) - 5));
            compat = `<div class="or-compat"><div class="or-compat-titulo">${sYo[1]}&#xFE0E; ${esc(sYo[0])} + ${esc(sOtro[0])} ${sOtro[1]}&#xFE0E;</div>
                <div class="or-medidor"><div class="or-medidor-barra" style="--p:${pct}%"></div><span>${pct}%</span></div>
                <div>${esc(txt)}</div>
                <div class="texto-tenue or-ayuda">${D.elementos[sYo[2]][0]} ${esc(D.elementos[sYo[2]][1])} · ${D.elementos[sOtro[2]][0]} ${esc(D.elementos[sOtro[2]][1])}</div></div>`;
        }
        const horo = (q, sg) => {
            if (!sg) return '';
            const h = horoscopoDe(sg, q);
            return `<div class="or-lectura-item"><div class="or-lectura-pos">${sg[1]}&#xFE0E; ${esc(sg[0])} · ${esc(nombre(q))}</div>
                <div class="or-estrellas">${'★'.repeat(h.estrellas)}${'☆'.repeat(5 - h.estrellas)}</div>
                <div>💞 ${esc(h.amor)}</div><div>☀️ ${esc(h.dia)}</div>
                <div class="texto-tenue">Color: ${h.color} · Número: ${h.numero}</div></div>`;
        };
        const hoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
        c.innerHTML = `<div class="or-escena or-escena-signos">
                <div class="or-titulo">Signos</div>
                <div class="or-sub">Compatibilidad astral y horóscopo del día</div>
                ${ruedaZodiaco(sYo, sOtro)}
                <div class="or-signos-par">${tarjeta(yo(), sYo)}<div class="or-mas">💫</div>${tarjeta(elOtro(), sOtro)}</div>
                ${compat}
            </div>
            ${sYo || sOtro ? `<div class="panel or-lectura"><div class="or-lectura-pos">Horóscopo de hoy · ${esc(hoy)}</div>${horo(yo(), sYo)}${horo(elOtro(), sOtro)}</div>` : ''}
            <details class="panel" ${sYo ? '' : 'open'}><summary>🎂 ${sYo ? 'Cambiar mi fecha' : 'Cargá tu fecha de nacimiento'}</summary>${formularioPerfil('signos', false)}</details>
            ${bloqueHistorial('signos')}${otrosOraculos('signos')}`;
    }

    // =====================================================================
    // NUMEROLOGÍA
    // =====================================================================
    function reducir(n) { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split('').reduce((a, b) => a + Number(b), 0); return n; }
    const caminoDeVida = (iso) => iso ? reducir(iso.replace(/-/g, '').split('').reduce((a, b) => a + Number(b), 0)) : null;
    const letrasNombre = (nom) => (nom || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
    const valorLetra = (ch) => ((ch.charCodeAt(0) - 65) % 9) + 1;
    function numeroNombre(nom, filtro) {
        const l = letrasNombre(nom).split('').filter((ch) => !filtro || filtro(ch));
        return l.length ? reducir(l.reduce((a, ch) => a + valorLetra(ch), 0)) : null;
    }
    const esVocal = (ch) => 'AEIOU'.includes(ch);
    function anioPersonalDe(iso) {
        if (!iso) return null;
        const [, m, d] = iso.split('-');
        return reducir(`${d}${m}${new Date().getFullYear()}`.split('').reduce((a, b) => a + Number(b), 0));
    }
    function medallonNumero(n, etiqueta) {
        return `<div class="or-num-medallon"><svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="56" fill="#140b26" stroke="url(#orG-oro)" stroke-width="1.6"/>
            <g fill="none" stroke="url(#orG-oro)" stroke-width=".7" opacity=".55">${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3; return `<circle cx="${(60 + 20 * Math.cos(a)).toFixed(1)}" cy="${(60 + 20 * Math.sin(a)).toFixed(1)}" r="20"/>`; }).join('')}<circle cx="60" cy="60" r="20"/><circle cx="60" cy="60" r="40"/></g>
            <text x="60" y="${n > 9 ? 74 : 76}" class="or-num-grande">${n ?? '?'}</text></svg><div class="or-num-etiqueta">${esc(etiqueta)}</div></div>`;
    }
    function iniciarNumerologia() {
        asegurarRecursos();
        escucharPerfiles(renderNumerologia);
        escucharHistorial('numerologia');
    }
    function renderNumerologia() {
        const c = cont('numerologia');
        if (!c) return;
        const datos = (q) => { const p = PERFILES[q] || {}, nom = p.nombreCompleto || nombre(q);
            return { vida: caminoDeVida(p.nac), alma: numeroNombre(nom), corazon: numeroNombre(nom, esVocal), perso: numeroNombre(nom, (ch) => !esVocal(ch)), anio: anioPersonalDe(p.nac), nom, p }; };
        const a = datos(yo()), b = datos(elOtro());
        const linea = (n, t, txt) => n ? `<div class="or-lectura-item"><div class="or-lectura-pos">${t} · ${n}</div><div class="or-lectura-nom">${esc(D.numeros[n][0])}</div><div>${esc(txt || D.numeros[n][1])}</div></div>` : '';
        const bloque = (q, d) => `<div class="or-num-persona-full"><div class="or-lectura-nom">${esc(nombre(q))}</div><div class="texto-tenue">${esc(d.nom)}${d.p.nac ? ' · ' + fechaLinda(d.p.nac) : ''}</div>
            <div class="or-num-fila">${medallonNumero(d.vida, 'Vida')}${medallonNumero(d.alma, 'Expresión')}${medallonNumero(d.corazon, 'Alma')}${medallonNumero(d.perso, 'Persona')}${medallonNumero(d.anio, 'Año ' + new Date().getFullYear())}</div>
            <div class="or-lectura">${linea(d.vida, 'Camino de vida: su misión')}${linea(d.alma, 'Expresión: sus talentos (todo el nombre)')}${linea(d.corazon, 'Alma: lo que desea su corazón (vocales)')}${linea(d.perso, 'Personalidad: cómo lo ven (consonantes)')}${linea(d.anio, 'Año personal ' + new Date().getFullYear(), D.anioPersonal[d.anio])}</div></div>`;
        let pareja = '';
        if (a.vida && b.vida) {
            const np = reducir(a.vida + b.vida);
            pareja = `<div class="or-compat">${medallonNumero(np, 'Número de la pareja')}<div class="or-lectura-nom">${esc(D.numeros[np][0])}</div><div>${esc(D.numerosPareja[np])}</div></div>`;
        }
        c.innerHTML = `<div class="or-escena or-escena-numeros">
                <div class="or-titulo">Numerología</div>
                <div class="or-sub">Los números escondidos en sus fechas y sus nombres</div>
                ${pareja}
                ${bloque(yo(), a)}${bloque(elOtro(), b)}
            </div>
            <details class="panel" ${a.p.nac ? '' : 'open'}><summary>✍️ ${a.p.nac ? 'Cambiar mis datos' : 'Cargá tus datos'}</summary>${formularioPerfil('numerologia', true)}
                <div class="texto-tenue or-ayuda">El camino de vida suma todos los dígitos de tu fecha. Los del nombre usan la tabla pitagórica (A=1, B=2… I=9, J=1…): todas las letras dan la expresión, las vocales el alma y las consonantes la personalidad. El año personal suma tu día y mes de nacimiento con el año actual.</div></details>
            ${bloqueHistorial('numerologia')}${otrosOraculos('numerologia')}`;
    }

    // =====================================================================
    // CARTA DEL DÍA (una por persona por día, la misma todo el día)
    // =====================================================================
    function cartaDelDia(q) { const h = hash('carta' + hoyClave() + q); return { n: h % 22, inv: (h >>> 8) % 10 < 3 }; }
    function iniciarCartaDelDia() {
        asegurarRecursos();
        escucharPerfiles(renderCartaDelDia);
        escucharHistorial('cartadeldia');
    }
    function renderCartaDelDia() {
        const c = cont('cartadeldia');
        if (!c) return;
        const hoy = hoyClave();
        const revYo = _delDia[yo()] === hoy, revOtro = _delDia[elOtro()] === hoy;
        const carta = (q, revelada, puedo) => {
            const { n, inv } = cartaDelDia(q);
            return `<div class="or-cdd"><div class="or-carta ${revelada ? 'volteada' : ''} ${puedo && !revelada ? 'or-cdd-tocable' : ''}" ${puedo && !revelada ? 'onclick="oraculos.revelarCartaDelDia()"' : ''}>
                <div class="or-carta-int"><div class="or-cara or-cara-dorso">${svgDorso()}</div><div class="or-cara or-cara-frente ${inv ? 'invertida' : ''}">${svgCarta(n)}</div></div></div>
                <div class="or-slot-pos">${esc(nombre(q))}</div></div>`;
        };
        const lect = (q) => { const { n, inv } = cartaDelDia(q); const [nom, der, rev, amor] = D.tarot[n];
            return `<div class="or-lectura-item"><div class="or-lectura-pos">${esc(nombre(q))}</div><div class="or-lectura-nom">${ROMANOS[n]} · ${esc(nom)} ${inv ? '<span class="or-inv">invertida</span>' : ''}</div><div>${esc(inv ? rev : der)}</div><div class="or-amor">💞 ${esc(amor)}</div></div>`; };
        c.innerHTML = `<div class="or-escena or-escena-cdd">
                <div class="or-titulo">Carta del Día</div>
                <div class="or-sub">${revYo ? 'Esta es tu carta para hoy. Mañana te espera otra.' : 'Cada uno tiene una carta para hoy. Tocá la tuya para darla vuelta.'}</div>
                <div class="or-mesa or-mesa-2">${carta(yo(), revYo, true)}${carta(elOtro(), revOtro, false)}</div>
                ${!revOtro ? `<div class="texto-tenue or-ayuda">La de ${esc(nombre(elOtro()))} se ve cuando la dé vuelta.</div>` : ''}
            </div>
            ${revYo || revOtro ? `<div class="panel or-lectura">${revYo ? lect(yo()) : ''}${revOtro ? lect(elOtro()) : ''}</div>` : ''}
            ${bloqueHistorial('cartadeldia')}${otrosOraculos('cartadeldia')}`;
    }
    async function revelarCartaDelDia() {
        const el = document.querySelector('#contenido-cartadeldia .or-cdd-tocable');
        if (!el) return;
        el.classList.add('volteada'); el.classList.remove('or-cdd-tocable');
        vib(15); sonar('revelar');
        const { n, inv } = cartaDelDia(yo());
        _delDia = { ..._delDia, [yo()]: hoyClave() };
        await espera(900);
        try { await window.updateDoc(refOr(), { ['cartaDelDia.' + yo()]: hoyClave() }); }
        catch (e) { try { await window.setDoc(refOr(), { cartaDelDia: { [yo()]: hoyClave() } }, { merge: true }); } catch (e2) { /* sin conexión */ } }
        renderCartaDelDia();
        guardarTirada('cartadeldia', D.tarot[n][0] + (inv ? ' (inv.)' : ''), inv ? D.tarot[n][2] : D.tarot[n][1], '');
    }

    // =====================================================================
    // CALENDARIO MAYA (Sincronario de las 13 Lunas / Tzolkin de 260 kines)
    // =====================================================================
    const diasUTC = (iso) => { const [a, m, d] = iso.split('-').map(Number); return Math.floor(Date.UTC(a, m - 1, d) / 864e5); };
    const esBisiesto = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
    function bisiestosEntre(a, b) { // 29 de febrero en (a, b], con a <= b (días UTC)
        let n = 0;
        const ya = new Date(a * 864e5).getUTCFullYear(), yb = new Date(b * 864e5).getUTCFullYear();
        for (let y = ya; y <= yb; y++) if (esBisiesto(y)) { const f = Math.floor(Date.UTC(y, 1, 29) / 864e5); if (f > a && f <= b) n++; }
        return n;
    }
    // Referencia: 26/7/1987 = kin 34. Los 29 de febrero no cuentan (son "0.0 Hunab Ku").
    function kinDe(iso) {
        const ref = diasUTC('1987-07-26'), f = diasUTC(iso);
        let n = f - ref;
        n -= n >= 0 ? bisiestosEntre(ref, f) : -bisiestosEntre(f, ref);
        return (((33 + n) % 260) + 260) % 260 + 1;
    }
    const selloN = (k) => (k - 1) % 20 + 1;
    const tonoN = (k) => (k - 1) % 13 + 1;
    const modS = (s) => ((s - 1) % 20 + 20) % 20 + 1;
    const COLORES_MAYA = ['#f2c335', '#e0483a', '#f4efe4', '#3d74d6']; // índice = sello % 4
    const colorIdx = (s) => [3, 0, 1, 2][s % 4]; // 0 rojo, 1 blanco, 2 azul, 3 amarillo
    const FEMENINOS = new Set([3, 4, 5, 7, 8, 9, 15, 17, 19]);
    function kinST(s, t) { for (let k = 1; k <= 260; k++) if (selloN(k) === s && tonoN(k) === t) return k; return 1; }
    function nombreKin(k) {
        const s = selloN(k), t = tonoN(k), fem = FEMENINOS.has(s);
        const tono = D.tonos[t - 1][0], col = D.coloresMaya[colorIdx(s)][0];
        const g = (w) => (fem && /o$/.test(w) ? w.slice(0, -1) + 'a' : w);
        return `${D.sellos[s - 1][0]} ${g(tono)} ${g(col)}`;
    }
    function oraculoKin(k) {
        const s = selloN(k), t = tonoN(k);
        const off = { 1: 0, 6: 0, 11: 0, 2: 12, 7: 12, 12: 12, 3: 4, 8: 4, 13: 4, 4: 16, 9: 16, 5: 8, 10: 8 }[t];
        return { destino: k, guia: kinST(modS(s + off), t), analogo: kinST(modS(19 - s), t), antipoda: kinST(modS(s + 10), t), oculto: 261 - k };
    }
    const ondaDe = (k) => selloN(((k - tonoN(k)) % 260 + 260) % 260 + 1);
    const PORTALES = new Set([1, 20, 22, 39, 43, 50, 51, 58, 64, 69, 72, 77, 85, 88, 93, 96, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115,
        146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 165, 168, 173, 176, 184, 189, 192, 197, 203, 210, 211, 218, 222, 239, 241, 260]);
    function afirmacion(k) {
        const S = D.sellos[selloN(k) - 1], T = D.tonos[tonoN(k) - 1];
        const g = oraculoKin(k).guia;
        return `${T[1]} para ${S[2]}, ${T[2]} ${S[3]}. Sello ${S[4]} con el tono ${T[0].toLowerCase()} ${T[3]}. ${g === k ? 'Me guía mi propio poder duplicado.' : `Me guía el poder de ${D.sellos[selloN(g) - 1][4]}.`.replace('de el ', 'del ')}`;
    }
    // Fecha en las 13 lunas de 28 días (el año empieza el 26 de julio).
    function fecha13Lunas(iso) {
        const [a, m, d] = iso.split('-').map(Number);
        if (m === 2 && d === 29) return { hunab: true };
        const anioIni = (m > 7 || (m === 7 && d >= 26)) ? a : a - 1;
        const ini = `${anioIni}-07-26`;
        const n = diasUTC(iso) - diasUTC(ini) - bisiestosEntre(diasUTC(ini), diasUTC(iso));
        const portador = kinDe(ini);
        if (n >= 364) return { fuera: true, portador };
        return { luna: Math.floor(n / 28) + 1, dia: n % 28 + 1, plasma: n % 7, portador };
    }
    // Numeral maya (puntos y barras) en dorado.
    function numeralMaya(t, cx, y) {
        const barras = Math.floor(t / 5), puntos = t % 5;
        let out = '';
        const py = y;
        for (let i = 0; i < puntos; i++) out += `<circle cx="${(cx + (i - (puntos - 1) / 2) * 11).toFixed(1)}" cy="${py}" r="3.6"/>`;
        for (let i = 0; i < barras; i++) out += `<rect x="${cx - 24}" y="${py + 7 + i * 8}" width="48" height="5" rx="2.5"/>`;
        return `<g fill="url(#orG-oro)" filter="url(#or-brillo)">${out}</g>`;
    }
    // Glifo de un kin: numeral arriba y cartucho del color del sello con su ícono.
    function glifoKin(k, clase = '') {
        const s = selloN(k), t = tonoN(k), ci = colorIdx(s);
        const col = ['#e0483a', '#f4efe4', '#3d74d6', '#f2c335'][ci], osc = ['#7a1c14', '#9b927f', '#163a7c', '#8f6a0e'][ci];
        const gid = 'mg' + k + Math.random().toString(36).slice(2, 6);
        return `<svg viewBox="0 0 80 112" class="mk-glifo ${clase}" role="img" aria-label="Kin ${k}: ${esc(nombreKin(k))}">
            <defs><radialGradient id="${gid}" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="${col}"/><stop offset="1" stop-color="${osc}"/></radialGradient></defs>
            ${numeralMaya(t, 40, 6)}
            <rect x="6" y="${t >= 5 ? 30 : 22}" width="68" height="${t >= 5 ? 78 : 86}" rx="16" fill="url(#${gid})" stroke="url(#orG-oro)" stroke-width="2.4"/>
            <rect x="11" y="${t >= 5 ? 35 : 27}" width="58" height="${t >= 5 ? 68 : 76}" rx="12" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.2" stroke-dasharray="3 3"/>
            <text x="40" y="${t >= 5 ? 80 : 76}" class="mk-emoji">${D.sellos[s - 1][1]}</text>
        </svg>`;
    }
    function cruzOraculo(k) {
        const o = oraculoKin(k);
        const celda = (kk, rol) => `<div class="mk-cruz-celda mk-${rol}" onclick="oraculos.verKin(${kk})">${glifoKin(kk, 'chico')}<div class="mk-cruz-rol">${{ guia: 'Guía', analogo: 'Análogo', antipoda: 'Antípoda', oculto: 'Oculto', destino: 'Destino' }[rol]}</div><div class="mk-cruz-nom">${esc(D.sellos[selloN(kk) - 1][0])}</div></div>`;
        return `<div class="mk-cruz"><div></div>${celda(o.guia, 'guia')}<div></div>${celda(o.antipoda, 'antipoda')}${celda(o.destino, 'destino')}${celda(o.analogo, 'analogo')}<div></div>${celda(o.oculto, 'oculto')}<div></div></div>`;
    }
    function fichaKin(k, titulo, extra = '') {
        const S = D.sellos[selloN(k) - 1], T = D.tonos[tonoN(k) - 1], C = D.coloresMaya[colorIdx(selloN(k))];
        const cast = D.castillos[Math.floor((k - 1) / 52)], onda = D.sellos[ondaDe(k) - 1];
        return `<div class="mk-ficha">
            ${titulo ? `<div class="or-lectura-pos">${titulo}</div>` : ''}
            <div class="mk-ficha-cab">${glifoKin(k, 'grande')}<div><div class="mk-kin-num">Kin ${k}${PORTALES.has(k) ? ' <span class="mk-portal" title="Portal de activación galáctica">✦ portal</span>' : ''}</div>
                <div class="mk-kin-nom">${esc(nombreKin(k))}</div>
                <div class="mk-tags"><span>${S[1]} ${esc(S[0])}: ${esc(S[2])}</span><span>Tono ${tonoN(k)} · ${esc(T[0])}</span><span class="mk-c${colorIdx(selloN(k))}">${esc(C[0])}: ${esc(C[1])}</span></div></div></div>
            ${extra}
            <div class="mk-afirmacion">«${esc(afirmacion(k))}»</div>
            <div>${esc(S[5])}</div>
            <div class="texto-tenue or-ayuda">${esc(T[4])} · Onda encantada: ${esc(onda[0])} ${onda[1]} · Castillo ${esc(cast[0])} ${esc(cast[1])}, de ${esc(cast[2])}</div>
            ${cruzOraculo(k)}
        </div>`;
    }
    let _mayaTab = 'hoy', _mayaBuscado = null;
    function iniciarMaya() {
        asegurarRecursos();
        escucharPerfiles(renderMaya);
        escucharHistorial('maya');
    }
    function tabla13(iso) {
        const f = fecha13Lunas(iso);
        if (f.hunab) return '<div class="mk-13">Hoy es <b>0.0 Hunab Ku</b>: el 29 de febrero queda fuera de la cuenta.</div>';
        const anio = `Año ${esc(nombreKin(f.portador))}`;
        if (f.fuera) return `<div class="mk-13"><b>Día Fuera del Tiempo</b> 🎉 · día de arte, perdón y fiesta<br><span class="texto-tenue">${anio}</span></div>`;
        const L = D.lunas[f.luna - 1];
        const dots = Array.from({ length: 28 }, (_, i) => `<i class="${i + 1 === f.dia ? 'hoy' : i + 1 < f.dia ? 'ya' : ''}"></i>`).join('');
        return `<div class="mk-13"><div><b>Luna ${esc(L[0])} del ${esc(L[1])}</b> · día ${f.dia} de 28 · plasma <b>${D.plasmas[f.plasma]}</b></div>
            <div class="mk-luna-dias">${dots}</div>
            <div class="texto-tenue">${esc(L[2])} · ${anio}</div></div>`;
    }
    function paraVos(q, kHoy) {
        const mio = kinDe(PERFILES[q].nac), o = oraculoKin(mio), s = selloN(kHoy);
        const falta = (mio - kHoy + 260) % 260;
        let rel = '';
        if (falta === 0) rel = '🎂 ¡Hoy es su cumpleaños galáctico! Su kin vuelve después de 260 días.';
        else if (s === selloN(o.guia)) rel = 'Hoy la energía es su <b>guía</b>: buen día para seguir la intuición.';
        else if (s === selloN(o.analogo)) rel = 'Hoy es su <b>análogo</b>: el día le juega a favor.';
        else if (s === selloN(o.antipoda)) rel = 'Hoy es su <b>antípoda</b>: un desafío que hace crecer.';
        else if (s === selloN(o.oculto)) rel = 'Hoy es su <b>poder oculto</b>: algo inesperado sale a la luz.';
        else if (colorIdx(s) === colorIdx(selloN(mio))) rel = `Hoy es de su mismo color (${esc(D.coloresMaya[colorIdx(s)][0].toLowerCase())}): se siente en casa.`;
        return `<div class="mk-para"><b>${esc(nombre(q))}</b> · ${rel || 'Un día para dejarse llevar.'} ${falta ? `<span class="texto-tenue">Cumpleaños galáctico en ${falta} día${falta === 1 ? '' : 's'}.</span>` : ''}</div>`;
    }
    function tzolkin() {
        const kHoy = kinDe(hoyClave()), kN = kinDe(PERFILES.nico.nac), kC = kinDe(PERFILES.carito.nac);
        const W = 22, H = 15, X0 = 26, Y0 = 8;
        let celdas = '';
        for (let col = 0; col < 13; col++) for (let r = 0; r < 20; r++) {
            const k = col * 20 + r + 1, x = X0 + col * W, y = Y0 + r * H, ci = colorIdx(r + 1);
            const marca = k === kHoy ? 'hoy' : k === kN ? 'nico' : k === kC ? 'carito' : '';
            celdas += `<g class="mk-tz-celda ${marca} ${PORTALES.has(k) ? 'portal' : ''} ${col === 6 ? 'mistica' : ''}" onclick="oraculos.verKin(${k})">
                <rect x="${x + 1}" y="${y + 1}" width="${W - 2}" height="${H - 2}" rx="3" class="mk-tz-c${ci}"/><text x="${x + W / 2}" y="${y + H / 2 + 3.3}">${k}</text></g>`;
        }
        const sellos = D.sellos.map((S, r) => `<text x="12" y="${Y0 + r * H + H / 2 + 4}" class="mk-tz-sello">${S[1]}</text>`).join('');
        return `<svg viewBox="0 0 ${X0 + 13 * W + 4} ${Y0 + 20 * H + 6}" class="mk-tzolkin">${sellos}${celdas}</svg>
            <div class="mk-tz-ley"><span class="hoy">Hoy</span><span class="nico">${esc(nombre('nico'))}</span><span class="carito">${esc(nombre('carito'))}</span><span class="portal">Portal</span></div>
            <div class="texto-tenue or-ayuda">Los 260 kines del Tzolkin: 20 sellos × 13 tonos. Tocá cualquiera para ver su energía. La columna del medio es la columna mística.</div>`;
    }
    function renderMaya() {
        const c = cont('maya');
        if (!c) return;
        const hoy = hoyClave(), kHoy = kinDe(hoy);
        const kYo = kinDe(PERFILES[yo()]?.nac || NAC_BASE.nico.nac), kOtro = kinDe(PERFILES[elOtro()]?.nac || NAC_BASE.carito.nac);
        const tabs = [['hoy', '☀️ Hoy'], ['kines', '💞 Sus kines'], ['tzolkin', '🔳 Tzolkin'], ['buscar', '🔎 Buscar']]
            .map(([id, t]) => `<button class="mk-tab ${_mayaTab === id ? 'activa' : ''}" onclick="oraculos.mayaTab('${id}')">${t}</button>`).join('');
        let cuerpo = '';
        if (_mayaTab === 'hoy') {
            cuerpo = `${tabla13(hoy)}${fichaKin(kHoy, 'Energía del día · ' + new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}
                <div class="mk-paras">${paraVos(yo(), kHoy)}${paraVos(elOtro(), kHoy)}</div>`;
        } else if (_mayaTab === 'kines') {
            const kP = ((kYo + kOtro - 1) % 260) + 1;
            const persona = (q, k) => { const p = PERFILES[q] || {}; return fichaKin(k, `${esc(nombre(q))} · ${fechaLinda(p.nac)}${p.hora ? ' · ' + esc(p.hora) + ' h' : ''}`); };
            cuerpo = `${persona(yo(), kYo)}${persona(elOtro(), kOtro)}
                ${fichaKin(kP, 'Kin de la pareja (la suma de los dos)', `<div class="mk-pareja-txt">Juntos son ${esc(nombreKin(kP))}: la energía de ${esc(D.sellos[selloN(kP) - 1][3])} con el tono ${esc(D.tonos[tonoN(kP) - 1][0].toLowerCase())}.</div>`)}`;
        } else if (_mayaTab === 'tzolkin') {
            cuerpo = tzolkin();
        } else {
            cuerpo = `<div class="mk-buscar"><input type="date" id="mk-fecha" class="input-buscador or-preg" value="${esc(_mayaBuscado || '')}">
                <button class="btn-principal" onclick="oraculos.buscarKin()">Ver su kin 🌀</button></div>
                ${_mayaBuscado ? fichaKin(kinDe(_mayaBuscado), 'Kin del ' + fechaLinda(_mayaBuscado)) : '<div class="texto-tenue or-ayuda">Probá con la fecha en que se conocieron, un aniversario o un cumpleaños.</div>'}`;
        }
        c.innerHTML = `<div class="or-escena or-escena-maya">
                <div class="or-titulo">Calendario Maya</div>
                <div class="or-sub">Sincronario de las 13 Lunas · kin de hoy ${kHoy}</div>
                <div class="mk-tabs">${tabs}</div>
                <div class="mk-cuerpo" id="mk-cuerpo">${cuerpo}</div>
            </div>
            <details class="panel"><summary>🎂 Cambiar mi fecha de nacimiento</summary>${formularioPerfil('maya', false)}</details>
            ${bloqueHistorial('maya')}${otrosOraculos('maya')}`;
    }
    function mayaTab(t) { _mayaTab = t; vib(8); renderMaya(); }
    function verKin(k) {
        vib(10); sonar('revelar');
        document.querySelector('.or-zoom')?.remove();
        document.body.insertAdjacentHTML('beforeend', `<div class="or-zoom mk-zoom" onclick="if(event.target===this)this.remove()"><div class="mk-zoom-caja or-escena or-escena-maya">${fichaKin(k, '')}<button class="btn-principal" onclick="this.closest('.or-zoom').remove()">Cerrar</button></div></div>`);
    }
    function buscarKin() {
        const v = document.getElementById('mk-fecha')?.value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) { document.getElementById('mk-fecha')?.classList.add('falta'); return; }
        _mayaBuscado = v; vib(12); sonar('revelar');
        renderMaya();
        const k = kinDe(v);
        guardarTirada('maya', `Kin ${k} · ${nombreKin(k)}`, `Fecha ${fechaLinda(v)}`, '');
    }

    // =====================================================================
    // ASTROLOGÍA: carta natal de cada uno, sinastría y el cielo de hoy
    // =====================================================================
    const ORDEN_PL = ['sol', 'luna', 'mercurio', 'venus', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno', 'pluton', 'nodo', 'asc', 'mc'];
    const lon = (v) => v[0] * 30 + v[1] + v[2] / 60;
    const gradoTxt = (v) => `${v[1]}°${String(v[2]).padStart(2, '0')}'`;
    const COLOR_EL = { fuego: '#ff8a5c', tierra: '#9ccc65', aire: '#b3e5fc', agua: '#7986cb' };
    const gl = (t) => `${t}&#xFE0E;`;
    function cuspides(c) { // casas Porfirio a partir del Ascendente y el Medio Cielo
        const asc = lon(c.p.asc), mc = lon(c.p.mc), ic = (mc + 180) % 360, ds = (asc + 180) % 360;
        const arco = (a, b) => ((b - a) % 360 + 360) % 360;
        const out = [];
        [[asc, ic], [ic, ds], [ds, mc], [mc, asc]].forEach(([a, b]) => { const w = arco(a, b) / 3; for (let i = 0; i < 3; i++) out.push((a + w * i) % 360); });
        return out;
    }
    function casaDe(c, l) {
        const cu = cuspides(c);
        for (let i = 0; i < 12; i++) { const a = cu[i], b = cu[(i + 1) % 12]; const d = ((l - a) % 360 + 360) % 360, w = ((b - a) % 360 + 360) % 360; if (d < w) return i + 1; }
        return 1;
    }
    function aspectoEntre(l1, l2) {
        let d = Math.abs(l1 - l2) % 360; if (d > 180) d = 360 - d;
        for (const a of D.astroAspectos) { const orbe = Math.abs(d - a[2]); if (orbe <= a[3]) return { a, orbe }; }
        return null;
    }
    // Cielo de hoy (aproximado, ±1°): Sol y Luna.
    function cieloHoy(fecha = new Date()) {
        const n = fecha.getTime() / 864e5 + 2440587.5 - 2451545, r = Math.PI / 180, m360 = (x) => ((x % 360) + 360) % 360;
        const g = m360(357.528 + 0.9856003 * n);
        const sol = m360(280.460 + 0.9856474 * n + 1.915 * Math.sin(g * r) + 0.020 * Math.sin(2 * g * r));
        const Lm = 218.316 + 13.176396 * n, M = m360(134.963 + 13.064993 * n), F = m360(93.272 + 13.229350 * n), Dd = m360(297.850 + 12.190749 * n);
        const luna = m360(Lm + 6.289 * Math.sin(M * r) - 1.274 * Math.sin((2 * Dd - M) * r) + 0.658 * Math.sin(2 * Dd * r) + 0.214 * Math.sin(2 * M * r) - 0.186 * Math.sin(g * r) - 0.114 * Math.sin(2 * F * r));
        return { sol, luna, fase: m360(luna - sol) };
    }
    // Rueda: una carta (o dos, para la sinastría).
    function ruedaCarta(cA, cB) {
        const C = 160, asc = lon(cA.p.asc);
        const ang = (l) => (180 + l - asc) * Math.PI / 180;
        const P = (r, l) => [C + r * Math.cos(ang(l)), C - r * Math.sin(ang(l))];
        const f = (n) => n.toFixed(1);
        let s = '';
        for (let i = 0; i < 12; i++) {
            const S = D.astroSignos[i], a1 = i * 30, a2 = a1 + 30;
            const [x1, y1] = P(150, a1), [x2, y2] = P(150, a2), [x3, y3] = P(126, a2), [x4, y4] = P(126, a1);
            s += `<path d="M${f(x1)} ${f(y1)} A150 150 0 0 0 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A126 126 0 0 1 ${f(x4)} ${f(y4)}Z" fill="${COLOR_EL[S[2]]}" fill-opacity=".22" stroke="#e0b453" stroke-opacity=".45" stroke-width=".6"/>`;
            const [gx, gy] = P(138, a1 + 15);
            s += `<text x="${f(gx)}" y="${f(gy + 4.5)}" class="as-signo" fill="${COLOR_EL[S[2]]}">${gl(S[1])}</text>`;
        }
        for (let d = 0; d < 360; d += 5) { const [x1, y1] = P(126, d), [x2, y2] = P(d % 30 ? 122 : 118, d); s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#e0b453" stroke-opacity=".5" stroke-width=".5"/>`; }
        const cu = cuspides(cA);
        cu.forEach((l, i) => {
            const eje = i % 3 === 0;
            const [x1, y1] = P(126, l), [x2, y2] = P(46, l);
            s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${eje ? '#ffe7a6' : '#e0b453'}" stroke-opacity="${eje ? .9 : .35}" stroke-width="${eje ? 1.3 : .6}"/>`;
            const sig = cu[(i + 1) % 12], medio = l + (((sig - l) % 360 + 360) % 360) / 2;
            const [nx, ny] = P(53, medio);
            s += `<text x="${f(nx)}" y="${f(ny + 3)}" class="as-casa">${i + 1}</text>`;
        });
        // Planetas (separados para que no se pisen).
        const ubicar = (c, r, clase) => {
            const lista = ORDEN_PL.filter((k) => k !== 'asc' && k !== 'mc').map((k) => ({ k, l: lon(c.p[k]) })).sort((a, b) => a.l - b.l);
            const pos = lista.map((x) => x.l);
            for (let it = 0; it < 6; it++) for (let i = 0; i < pos.length; i++) { const j = (i + 1) % pos.length; let d = ((pos[j] - pos[i]) % 360 + 360) % 360; if (d < 8) { pos[i] -= (8 - d) / 2; pos[j] += (8 - d) / 2; } }
            return lista.map((x, i) => {
                const [px, py] = P(r, pos[i]), [tx, ty] = P(126, x.l), [ux, uy] = P(r + 9, pos[i]);
                return `<line x1="${f(tx)}" y1="${f(ty)}" x2="${f(ux)}" y2="${f(uy)}" class="as-tick ${clase}"/><text x="${f(px)}" y="${f(py + 4.5)}" class="as-pl ${clase}">${gl(D.astroPlanetas[x.k][1])}</text>`;
            }).join('');
        };
        // Líneas de aspecto en el centro.
        let lineas = '';
        const pers = ['sol', 'luna', 'mercurio', 'venus', 'marte', 'jupiter', 'saturno'];
        const A = cB || cA;
        pers.forEach((k1, i) => pers.forEach((k2, j) => {
            if (!cB && j <= i) return;
            const asp = aspectoEntre(lon(cA.p[k1]), lon(A.p[k2]));
            if (!asp || asp.a[2] === 0) return;
            const [x1, y1] = P(44, lon(cA.p[k1])), [x2, y2] = P(44, lon(A.p[k2]));
            lineas += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="as-asp ${asp.a[4] > 0 ? 'arm' : 'ten'}" style="opacity:${(1 - asp.orbe / asp.a[3] * .7).toFixed(2)}"/>`;
        }));
        const [ax, ay] = P(160, asc), [mx, my] = P(160, lon(cA.p.mc));
        return `<svg viewBox="-16 -16 352 352" class="as-rueda">
            <circle cx="${C}" cy="${C}" r="156" fill="#0d0a22" stroke="url(#orG-oro)" stroke-width="1.5"/>${s}
            <circle cx="${C}" cy="${C}" r="126" fill="none" stroke="url(#orG-oro)" stroke-width="1"/>
            <circle cx="${C}" cy="${C}" r="46" fill="#120d2c" stroke="url(#orG-oro)" stroke-width="1"/>${lineas}
            ${cB ? `<circle cx="${C}" cy="${C}" r="88" fill="none" stroke="#e0b453" stroke-opacity=".25" stroke-dasharray="2 3"/>${ubicar(cA, 74, 'a')}${ubicar(cB, 104, 'b')}` : ubicar(cA, 100, 'solo')}
            <text x="${f(ax - 2)}" y="${f(ay + 4)}" class="as-eje" text-anchor="end">AC</text><text x="${f(mx)}" y="${f(my - 3)}" class="as-eje">MC</text>
        </svg>`;
    }
    function balance(c) {
        const cnt = { fuego: 0, tierra: 0, aire: 0, agua: 0 }, peso = { sol: 2, luna: 2, asc: 2, mercurio: 1, venus: 1, marte: 1, jupiter: 1, saturno: 1 };
        Object.entries(peso).forEach(([k, w]) => { cnt[D.astroSignos[c.p[k][0]][2]] += w; });
        const tot = Object.values(cnt).reduce((a, b) => a + b, 0);
        return `<div class="as-balance">${Object.entries(cnt).map(([el, n]) => `<div><span>${D.elementos[el][0]} ${el}</span><i style="--p:${(n / tot * 100).toFixed(0)}%;--c:${COLOR_EL[el]}"></i></div>`).join('')}</div>`;
    }
    function fichaCarta(q) {
        const c = D.cartas[q];
        const tres = [['sol', 4, 'Su esencia'], ['luna', 5, 'Lo que necesita'], ['asc', 6, 'Cómo se muestra']].map(([k, idx, t]) => {
            const S = D.astroSignos[c.p[k][0]];
            return `<div class="as-tres-item el-${S[2]}"><div class="as-tres-gl">${gl(D.astroPlanetas[k][1])}</div><div class="as-tres-t">${t}</div><b>${S[0]} ${gl(S[1])}</b><div>${esc(S[idx])}</div></div>`;
        }).join('');
        const filas = ORDEN_PL.map((k) => {
            const v = c.p[k], S = D.astroSignos[v[0]], Pn = D.astroPlanetas[k];
            return `<details class="as-fila"><summary><span class="as-fila-gl">${gl(Pn[1])}</span><span>${Pn[0]}</span><span class="as-fila-sig" style="color:${COLOR_EL[S[2]]}">${gl(S[1])} ${S[0]} ${gradoTxt(v)}</span><span class="as-fila-casa">${k === 'asc' || k === 'mc' ? '' : 'casa ' + v[3]}</span></summary>
                <div>${Pn[0]}, ${Pn[2]}, en ${S[0]}: ${esc(S[4].toLowerCase())}${k === 'asc' || k === 'mc' ? '' : ` Lo vive en la casa ${v[3]}, la de ${D.astroCasas[v[3] - 1]}.`}</div></details>`;
        }).join('');
        return `<div class="as-ficha"><div class="or-lectura-pos">${esc(nombre(q))} · ${c.fecha} · ${c.hora} h · ${esc(c.lugar)}</div>
            ${ruedaCarta(c)}
            <div class="as-tres">${tres}</div>
            <div class="mk-afirmacion">${esc(c.resumen)}</div>
            ${balance(c)}
            <div class="as-filas">${filas}</div></div>`;
    }
    function aspectosSinastria() {
        const a = D.cartas.nico, b = D.cartas.carito, lista = [];
        const claves = ORDEN_PL.filter((k) => k !== 'mc');
        claves.forEach((k1) => claves.forEach((k2) => {
            if (k1 === 'nodo' || k2 === 'nodo') return;
            const asp = aspectoEntre(lon(a.p[k1]), lon(b.p[k2]));
            if (!asp) return;
            const imp = (['sol', 'luna', 'venus', 'marte', 'asc'].includes(k1) ? 2 : ['mercurio', 'jupiter', 'saturno'].includes(k1) ? 1 : 0.3) + (['sol', 'luna', 'venus', 'marte', 'asc'].includes(k2) ? 2 : ['mercurio', 'jupiter', 'saturno'].includes(k2) ? 1 : 0.3);
            lista.push({ k1, k2, ...asp, imp, peso: imp * (1 - asp.orbe / (asp.a[3] + 1)) });
        }));
        return lista.sort((x, y) => y.peso - x.peso);
    }
    function sinastria() {
        const lista = aspectosSinastria();
        const arm = lista.reduce((s, x) => s + (x.a[4] >= 0 ? x.peso : 0), 0), ten = lista.reduce((s, x) => s + (x.a[4] < 0 ? x.peso : 0), 0);
        const pct = Math.round(60 + 39 * (arm / (arm + ten + 0.001)));
        const dest = D.sinastriaDestacada.map(([g, t, d], i) => `<div class="or-lectura-item" style="--d:${i * 90}ms"><div class="as-dest-gl">${g}</div><div class="or-lectura-nom">${esc(t)}</div><div>${esc(d)}</div></div>`).join('');
        const top = lista.slice(0, 12).map((x) => {
            const P1 = D.astroPlanetas[x.k1], P2 = D.astroPlanetas[x.k2];
            return `<div class="as-asp-fila ${x.a[4] > 0 ? 'arm' : x.a[4] < 0 ? 'ten' : 'con'}"><span class="as-asp-g">${gl(P1[1])} ${x.a[1]} ${gl(P2[1])}</span>
                <span><b>${P1[0]} de ${esc(nombre('nico'))}</b> ${x.a[0]} <b>${P2[0]} de ${esc(nombre('carito'))}</b> <span class="texto-tenue">(orbe ${x.orbe.toFixed(1)}°)</span><br><span class="texto-tenue">${esc(P1[2])} y ${esc(P2[2])} ${esc(x.a[5])}.</span></span></div>`;
        }).join('');
        return `<div class="as-ficha"><div class="or-lectura-pos">Sinastría · por dentro ${esc(nombre('nico'))}, por fuera ${esc(nombre('carito'))}</div>
            ${ruedaCarta(D.cartas.nico, D.cartas.carito)}
            <div class="as-ley"><span class="a">● ${esc(nombre('nico'))}</span><span class="b">● ${esc(nombre('carito'))}</span><span class="arm">— armonía</span><span class="ten">— tensión</span></div>
            <div class="or-compat"><div class="or-compat-titulo">Afinidad astral</div><div class="or-medidor"><div class="or-medidor-barra" style="--p:${pct}%"></div><span>${pct}%</span></div>
                <div class="texto-tenue or-ayuda">${lista.filter((x) => x.a[4] > 0).length} aspectos armónicos, ${lista.filter((x) => x.a[4] < 0).length} de tensión y ${lista.filter((x) => x.a[4] === 0).length} conjunciones entre sus cartas.</div></div>
            <div class="or-lectura">${dest}</div>
            <div class="or-lectura-pos" style="margin-top:6px">Los aspectos más fuertes entre los dos</div>
            <div class="as-asps">${top}</div></div>`;
    }
    function cieloDeHoy() {
        const h = cieloHoy(), sigS = D.astroSignos[Math.floor(h.sol / 30)], sigL = D.astroSignos[Math.floor(h.luna / 30)];
        const fase = D.fasesLuna[Math.floor(((h.fase + 22.5) % 360) / 45)];
        const ilum = Math.round((1 - Math.cos(h.fase * Math.PI / 180)) / 2 * 100);
        const para = (q) => {
            const c = D.cartas[q], casa = casaDe(c, h.luna);
            const toques = ['sol', 'luna', 'venus', 'marte', 'asc'].map((k) => { const asp = aspectoEntre(h.luna, lon(c.p[k])); return asp && asp.orbe <= 4 ? `la Luna de hoy ${asp.a[0] === 'conjunción' ? 'pasa sobre' : 'hace ' + asp.a[0] + ' con'} su ${D.astroPlanetas[k][0]} (${asp.a[5]})` : null; }).filter(Boolean);
            return `<div class="mk-para"><b>${esc(nombre(q))}</b> · La Luna transita su casa ${casa}: hoy las emociones pasan por ${D.astroCasas[casa - 1]}.${toques.length ? ' Además, ' + esc(toques.join('; ')) + '.' : ''}</div>`;
        };
        const iluminada = (() => { const k = Math.cos(h.fase * Math.PI / 180), cre = h.fase < 180, rx = (Math.abs(k) * 30).toFixed(1);
            const sw = cre ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
            return `<path d="M50 20 A30 30 0 0 ${cre ? 1 : 0} 50 80 A${rx} 30 0 0 ${sw} 50 20Z" fill="#f6ecd2" filter="url(#or-brillo-fuerte)"/>`; })();
        return `<div class="as-ficha"><div class="as-cielo"><svg viewBox="0 0 100 100" class="as-luna"><circle cx="50" cy="50" r="30" fill="#1f1a3d" stroke="#f6ecd2" stroke-opacity=".25"/>${iluminada}</svg>
            <div><div class="or-lectura-nom">${fase}</div><div>Iluminada al ${ilum}%</div>
            <div>☉ Sol en <b>${sigS[0]} ${gl(sigS[1])}</b> · ☽ Luna en <b>${sigL[0]} ${gl(sigL[1])}</b></div></div></div>
            <div>Con la Luna en ${sigL[0]}, el clima emocional del día: ${esc(sigL[5].toLowerCase())}</div>
            <div class="mk-paras">${para(yo() || 'nico')}${para(elOtro() || 'carito')}</div>
            <div class="texto-tenue or-ayuda">Posiciones de hoy calculadas en el momento (aprox. ±1°).</div></div>`;
    }
    let _astroTab = null;
    function iniciarAstrologia() { asegurarRecursos(); _astroTab = _astroTab || 'sinastria'; renderAstrologia(); escucharHistorial('astrologia'); }
    function renderAstrologia() {
        const c = cont('astrologia');
        if (!c) return;
        const tabs = [['nico', '☉ ' + nombre('nico')], ['carito', '☽ ' + nombre('carito')], ['sinastria', '💞 Sinastría'], ['hoy', '🌙 Hoy']]
            .map(([id, t]) => `<button class="mk-tab ${_astroTab === id ? 'activa' : ''}" onclick="oraculos.astroTab('${id}')">${esc(t)}</button>`).join('');
        const cuerpo = _astroTab === 'sinastria' ? sinastria() : _astroTab === 'hoy' ? cieloDeHoy() : fichaCarta(_astroTab);
        c.innerHTML = `<div class="or-escena or-escena-astro">
                <div class="or-titulo">Carta Natal</div>
                <div class="or-sub">Astrología tradicional · zodíaco tropical</div>
                <div class="mk-tabs">${tabs}</div>
                <div class="mk-cuerpo">${cuerpo}</div>
            </div>${bloqueHistorial('astrologia')}${otrosOraculos('astrologia')}`;
    }
    function astroTab(t) { _astroTab = t; vib(8); renderAstrologia(); }

    // =====================================================================
    // HORÓSCOPO Y CALENDARIO CHINO
    // =====================================================================
    function anioChino(iso) { // año chino (cambia con el Año Nuevo Chino)
        const [a, m, d] = iso.split('-').map(Number);
        const ny = D.anioNuevoChino[a] || [2, 4];
        return (m < ny[0] || (m === ny[0] && d < ny[1])) ? a - 1 : a;
    }
    const ciclo = (anio) => ((anio - 4) % 60 + 60) % 60; // 0 = 甲子 (1984)
    function pilarDia(iso) { const jdn = diasUTC(iso) + 2440588; return (jdn + 49) % 60; }
    function pilares(iso, hora) {
        const [a, m, d] = iso.split('-').map(Number);
        // Año y mes de los "cuatro pilares": empiezan con los términos solares (aprox.).
        const anioSolar = (m < 2 || (m === 2 && d < 4)) ? a - 1 : a;
        const inicios = [[2, 4], [3, 6], [4, 5], [5, 6], [6, 6], [7, 7], [8, 8], [9, 8], [10, 8], [11, 7], [12, 7]];
        let mes = 11; // Buey (6 de enero – 3 de febrero)
        if (m === 1 && d < 6) mes = 10; else inicios.forEach(([mm, dd], i) => { if (m > mm || (m === mm && d >= dd)) mes = i; });
        if (m === 12 && d >= 7) mes = 10;
        const yS = ciclo(anioSolar) % 10, mesS = ((yS % 5) * 2 + 2 + mes) % 10, mesR = (mes + 2) % 12;
        const dia = pilarDia(iso), dS = dia % 10;
        const [hh] = (hora || '12:00').split(':').map(Number), hR = Math.floor((hh + 1) / 2) % 12, hS = ((dS % 5) * 2 + hR) % 10;
        return { anio: [ciclo(anioSolar) % 10, ciclo(anioSolar) % 12], mes: [mesS, mesR], dia: [dS, dia % 12], hora: [hS, hR] };
    }
    function relacionChina(a, b) {
        if (a === b) return 'igual';
        if ((a - b + 12) % 4 === 0) return 'trino';
        if ((a + b) % 12 === 1) return 'amigo';
        if ((a - b + 12) % 12 === 6) return 'choque';
        return 'neutro';
    }
    const artEl = (el) => ({ Madera: 'La madera', Fuego: 'El fuego', Tierra: 'La tierra', Metal: 'El metal', Agua: 'El agua' }[el]);
    const delAn = (i) => ([0, 5, 7].includes(i) ? 'de la ' : 'del ') + D.animalesChinos[i][0];
    const laAn = (i) => ([0, 5, 7].includes(i) ? 'la ' : 'el ') + D.animalesChinos[i][0];
    const nomAnimal = (i) => D.animalesChinos[i][0];
    function medallonChino(i, el, clase = '') {
        const E = D.elementosChinos[el], A = D.animalesChinos[i];
        const gid = 'mc' + Math.random().toString(36).slice(2, 7);
        return `<svg viewBox="0 0 120 120" class="ch-medallon ${clase}" role="img" aria-label="${A[0]} de ${el}">
            <defs><radialGradient id="${gid}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="${E[2]}"/><stop offset="1" stop-color="#5a0e12"/></radialGradient></defs>
            <circle cx="60" cy="60" r="56" fill="#7a1018" stroke="url(#orG-oro)" stroke-width="3"/>
            <g fill="none" stroke="url(#orG-oro)" stroke-width=".8" opacity=".6">${Array.from({ length: 24 }, (_, k) => { const t = k * Math.PI / 12; return `<line x1="${(60 + 47 * Math.cos(t)).toFixed(1)}" y1="${(60 + 47 * Math.sin(t)).toFixed(1)}" x2="${(60 + 53 * Math.cos(t)).toFixed(1)}" y2="${(60 + 53 * Math.sin(t)).toFixed(1)}"/>`; }).join('')}</g>
            <circle cx="60" cy="60" r="44" fill="url(#${gid})" stroke="url(#orG-oro)" stroke-width="1.5"/>
            <text x="60" y="66" class="ch-emoji">${A[1]}</text>
            <text x="98" y="104" class="ch-hanzi">${A[2]}</text>
        </svg>`;
    }
    function ruedaChina(marcas) {
        const C = 150; let s = '';
        D.animalesChinos.forEach((A, i) => {
            const t = (-90 + i * 30) * Math.PI / 180, x = C + 112 * Math.cos(t), y = C + 112 * Math.sin(t);
            let m = marcas.filter((mk) => mk.i === i);
            if (m.length > 1) m = [{ i, t: m.map((x) => x.t).join(' y '), color: '#ffe7a6' }];
            s += `<g class="ch-rueda-an ${m.length ? 'activo' : ''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="22" fill="${m.length ? '#b3141d' : '#3a0c12'}" stroke="url(#orG-oro)" stroke-width="${m.length ? 2 : 1}"/>
                <text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" class="ch-rueda-emoji">${A[1]}</text>
                ${m.map((mk, j) => `<text x="${x.toFixed(1)}" y="${(y + 36 + j * 11).toFixed(1)}" class="ch-rueda-etq" fill="${mk.color}">${esc(mk.t)}</text>`).join('')}</g>`;
        });
        // Trinos de afinidad
        const tri = [0, 1, 2, 3].map((g) => { const pts = [g, g + 4, g + 8].map((i) => { const t = (-90 + i * 30) * Math.PI / 180; return `${(C + 86 * Math.cos(t)).toFixed(1)},${(C + 86 * Math.sin(t)).toFixed(1)}`; }); return `<polygon points="${pts.join(' ')}" class="ch-trino ${marcas.some((mk) => mk.i % 4 === g) ? 'activo' : ''}"/>`; }).join('');
        return `<svg viewBox="0 0 300 310" class="ch-rueda"><circle cx="${C}" cy="${C}" r="140" fill="#1a0508" stroke="url(#orG-oro)" stroke-width="1.5"/>
            <circle cx="${C}" cy="${C}" r="86" fill="none" stroke="url(#orG-oro)" stroke-opacity=".4"/>${tri}
            <circle cx="${C}" cy="${C}" r="30" fill="#7a1018" stroke="url(#orG-oro)" stroke-width="1.5"/>
            <path d="M${C} ${C - 30} A15 15 0 0 1 ${C} ${C} A15 15 0 0 0 ${C} ${C + 30} A30 30 0 0 1 ${C} ${C - 30}Z" fill="#f6ecd2"/>
            <circle cx="${C}" cy="${C - 15}" r="4" fill="#7a1018"/><circle cx="${C}" cy="${C + 15}" r="4" fill="#f6ecd2"/>${s}</svg>`;
    }
    function tablaPilares(pl) {
        const col = (t, [st, br]) => {
            const S = D.troncosChinos[st], eB = D.ramasElemento[br];
            return `<div class="ch-pilar"><div class="ch-pilar-t">${t}</div>
                <div class="ch-tile" style="--c:${D.elementosChinos[S[1]][2]}"><b>${S[0]}</b><span>${S[2] ? '+' : '−'} ${S[1]}</span></div>
                <div class="ch-tile" style="--c:${D.elementosChinos[eB][2]}"><b>${D.animalesChinos[br][2]}</b><span>${D.animalesChinos[br][1]} ${nomAnimal(br)}</span></div></div>`;
        };
        return `<div class="ch-pilares">${col('Hora', pl.hora)}${col('Día', pl.dia)}${col('Mes', pl.mes)}${col('Año', pl.anio)}</div>`;
    }
    function balanceChino(pl) {
        const n = { Madera: 0, Fuego: 0, Tierra: 0, Metal: 0, Agua: 0 };
        Object.values(pl).forEach(([st, br]) => { n[D.troncosChinos[st][1]]++; n[D.ramasElemento[br]]++; });
        const max = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0], fal = Object.entries(n).filter(([, v]) => !v).map(([k]) => k);
        return `<div class="ch-balance">${Object.entries(n).map(([el, v]) => `<div class="ch-bal-item" style="--c:${D.elementosChinos[el][2]}"><div class="ch-bal-barra"><i style="height:${v * 22}%"></i></div><span>${D.elementosChinos[el][0]}</span><small>${el} ${v}</small></div>`).join('')}</div>
            <div class="texto-tenue or-ayuda">Elemento dominante: <b>${max}</b> (${D.elementosChinos[max][3]}).${fal.length ? ` Le falta ${fal.join(' y ')}: buscalo en colores, comidas y personas.` : ''}</div>`;
    }
    function fichaChina(q) {
        const p = PERFILES[q] || NAC_BASE[q], ac = anioChino(p.nac), cy = ciclo(ac), an = cy % 12, el = D.troncosChinos[cy % 10][1], yang = D.troncosChinos[cy % 10][2];
        const pl = pilares(p.nac, p.hora), A = D.animalesChinos[an];
        return `<div class="mk-ficha"><div class="or-lectura-pos">${esc(nombre(q))} · ${fechaLinda(p.nac)}${p.hora ? ' · ' + esc(p.hora) + ' h' : ''}</div>
            <div class="mk-ficha-cab">${medallonChino(an, el, 'grande')}<div><div class="mk-kin-num">Año chino ${ac}–${ac + 1}</div>
                <div class="mk-kin-nom">${A[0]} de ${el}</div>
                <div class="mk-tags"><span>${D.elementosChinos[el][0]} ${el} ${yang ? 'yang' : 'yin'}</span><span>${D.troncosChinos[cy % 10][0]}${A[2]}</span></div></div></div>
            <div>${esc(A[3])}</div><div class="mk-pareja-txt">💞 ${esc(A[4])}</div>
            <div class="texto-tenue">${artEl(el)} le suma ${D.elementosChinos[el][3]}.</div>
            <div class="or-lectura-pos" style="margin-top:6px">Los cuatro pilares del destino</div>
            ${tablaPilares(pl)}
            <div class="ch-sec">
                <div><b>${D.animalesChinos[pl.hora[1]][1]} Ascendente: ${nomAnimal(pl.hora[1])}</b> <span class="texto-tenue">(animal de la hora: cómo se muestra)</span><br>${esc(D.animalesChinos[pl.hora[1]][3])}</div>
                <div><b>${D.animalesChinos[pl.mes[1]][1]} Animal del mes: ${nomAnimal(pl.mes[1])}</b> <span class="texto-tenue">(su mundo interior)</span></div>
                <div><b>${D.animalesChinos[pl.dia[1]][1]} Maestro del día: ${D.troncosChinos[pl.dia[0]][0]} ${D.troncosChinos[pl.dia[0]][1]} ${D.troncosChinos[pl.dia[0]][2] ? 'yang' : 'yin'}</b> <span class="texto-tenue">(su esencia, en la astrología BaZi)</span></div>
            </div>
            ${balanceChino(pl)}</div>`;
    }
    let _chTab = 'ustedes';
    function iniciarChino() { asegurarRecursos(); escucharPerfiles(renderChino); escucharHistorial('chino'); }
    function renderChino() {
        const c = cont('chino');
        if (!c) return;
        const hoy = hoyClave();
        const anim = (q) => { const p = PERFILES[q] || NAC_BASE[q]; return ciclo(anioChino(p.nac)) % 12; };
        const aY = anim(yo() || 'nico'), aO = anim(elOtro() || 'carito');
        const tabs = [['ustedes', '🧧 Ustedes'], ['hoy', '🏮 Hoy'], ['anio', '🎆 Este año'], ['animales', '🐉 Los 12']]
            .map(([id, t]) => `<button class="mk-tab ${_chTab === id ? 'activa' : ''}" onclick="oraculos.chinoTab('${id}')">${t}</button>`).join('');
        let cuerpo = '';
        if (_chTab === 'ustedes') {
            const rel = relacionChina(aY, aO);
            const txtRel = { igual: `Los dos son ${nomAnimal(aY)}: se entienden sin explicaciones, tienen el mismo ritmo y los mismos valores. Una pareja de cómplices.`, trino: 'Están en el mismo triángulo de afinidad: de las mejores combinaciones del zodíaco chino.', amigo: 'Son "amigos secretos": una alianza muy especial, se protegen y se complementan.', choque: 'Son signos opuestos: se atraen fuerte y se desafían; el amor crece con paciencia.', neutro: 'Una combinación tranquila que se construye día a día.' }[rel];
            const pct = { igual: 90, trino: 95, amigo: 97, choque: 62, neutro: 78 }[rel];
            cuerpo = `${ruedaChina([{ i: aY, t: nombre(yo() || 'nico'), color: '#9fd0ff' }, { i: aO, t: nombre(elOtro() || 'carito'), color: '#ffb3c7' }])}
                <div class="or-compat"><div class="or-compat-titulo">${D.animalesChinos[aY][1]} ${nomAnimal(aY)} + ${nomAnimal(aO)} ${D.animalesChinos[aO][1]}</div>
                    <div class="or-medidor"><div class="or-medidor-barra" style="--p:${pct}%"></div><span>${pct}%</span></div><div>${esc(txtRel)}</div>
                    <div class="texto-tenue or-ayuda">Aliados ${delAn(aY)}: ${[4, 8].map((k) => nomAnimal((aY + k) % 12)).join(' y ')} · amigo secreto: ${nomAnimal((13 - aY) % 12)} · opuesto: ${nomAnimal((aY + 6) % 12)}</div></div>
                ${fichaChina(yo() || 'nico')}${fichaChina(elOtro() || 'carito')}`;
        } else if (_chTab === 'hoy') {
            const pd = pilarDia(hoy), dS = D.troncosChinos[pd % 10], dA = pd % 12;
            const h = cieloHoy(), diaLunar = Math.floor(h.fase / (360 / 29.53)) + 1;
            const ac = anioChino(hoy), cy = ciclo(ac);
            const para = (q, a) => { const r = relacionChina(a, dA), hh = hash(hoy + 'chino' + q); return `<div class="mk-para"><b>${esc(nombre(q))}</b> (${nomAnimal(a)}) · ${esc(D.diaChino[r])}<br><span class="texto-tenue">💞 ${esc(D.horoscopo.amor[hh % D.horoscopo.amor.length])} · Color de la suerte: ${esc(D.horoscopo.colores[(hh >>> 7) % D.horoscopo.colores.length])}</span></div>`; };
            cuerpo = `<div class="mk-ficha"><div class="or-lectura-pos">Calendario chino · ${new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                <div class="mk-ficha-cab">${medallonChino(dA, D.ramasElemento[dA], 'grande')}<div><div class="mk-kin-num">Día ${dS[0]}${D.animalesChinos[dA][2]}</div>
                    <div class="mk-kin-nom">Día ${delAn(dA)} de ${dS[1]}</div>
                    <div class="mk-tags"><span>Día ${diaLunar} de la luna</span><span>Año ${delAn(cy % 12)} de ${D.troncosChinos[cy % 10][1]}</span></div></div></div>
                <div class="texto-tenue">${artEl(dS[1])} trae ${D.elementosChinos[dS[1]][3]}.</div></div>
                <div class="mk-paras">${para(yo() || 'nico', aY)}${para(elOtro() || 'carito', aO)}</div>`;
        } else if (_chTab === 'anio') {
            const ac = anioChino(hoy), cy = ciclo(ac), aA = cy % 12, el = D.troncosChinos[cy % 10][1];
            const ny = D.anioNuevoChino[ac + 1];
            const rel = relacionChina(aY, aA);
            const txt = (ac === 2026 && aY === 0) ? D.anioRata2026 : `Para ${laAn(aY)}: ${D.diaChino[rel].replace(/^Día/, 'Año').replace('día', 'año')}`;
            cuerpo = `<div class="mk-ficha"><div class="mk-ficha-cab">${medallonChino(aA, el, 'grande')}<div><div class="mk-kin-num">Año chino ${ac}–${ac + 1}</div>
                <div class="mk-kin-nom">Año ${delAn(aA)} de ${el}</div>
                <div class="mk-tags"><span>${D.troncosChinos[cy % 10][0]}${D.animalesChinos[aA][2]}</span>${ny ? `<span>Termina el ${ny[1]}/${ny[0]}/${ac + 1}</span>` : ''}</div></div></div>
                <div>${esc(D.animalesChinos[aA][3])}</div>
                <div class="mk-afirmacion">${esc(txt)}</div></div>`;
        } else {
            const anioAct = anioChino(hoy);
            cuerpo = `<div class="ch-grilla">${D.animalesChinos.map((A, i) => { const ys = []; for (let y = anioAct - 72; y <= anioAct; y++) if (ciclo(y) % 12 === i) ys.push(y); return `<details class="ch-an"><summary>${medallonChino(i, D.ramasElemento[i], 'chico')}<b>${A[0]}</b></summary><div>${esc(A[3])}</div><div class="texto-tenue">${ys.slice(-5).join(' · ')}</div></details>`; }).join('')}</div>
                <div class="texto-tenue or-ayuda">Ojo: el año chino empieza entre el 21 de enero y el 20 de febrero, así que los nacidos en enero o principios de febrero son del animal del año anterior.</div>`;
        }
        c.innerHTML = `<div class="or-escena or-escena-chino">
                <div class="or-titulo">Horóscopo Chino</div>
                <div class="or-sub">Su animal, sus cuatro pilares y el calendario lunar</div>
                <div class="mk-tabs">${tabs}</div>
                <div class="mk-cuerpo">${cuerpo}</div>
            </div>
            <details class="panel"><summary>🎂 Cambiar mi fecha de nacimiento</summary>${formularioPerfil('chino', false)}</details>
            ${bloqueHistorial('chino')}${otrosOraculos('chino')}`;
    }
    function chinoTab(t) { _chTab = t; vib(8); renderChino(); }

    // ---------- registro ----------
    const ARRANQUES = { tarot: iniciarTarot, cartadeldia: iniciarCartaDelDia, signos: iniciarSignos, numerologia: iniciarNumerologia, iching: iniciarIChing, galleta: iniciarGalleta, runas: iniciarRunas, bolamagica: iniciarBola, maya: iniciarMaya, astrologia: iniciarAstrologia, chino: iniciarChino };
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    Object.entries(ARRANQUES).forEach(([id, fn]) => { window.INICIAR_JUEGO[id] = fn; });
    window.oraculos = {
        iniciar: (id) => ARRANQUES[id] && ARRANQUES[id](),
        tiradaTarot, elegirTarot, verCarta, guardarDatos, revelarCartaDelDia, tirarMonedas, partirGalleta, sacarRunas, agitarBola, mayaTab, verKin, buscarKin, astroTab, chinoTab, _pilares: (i, h) => { D = window.ORACULOS_DATOS; return pilares(i, h); }, _anioChino: (i) => { D = window.ORACULOS_DATOS; return anioChino(i); },
        _kinDe: (iso) => { D = window.ORACULOS_DATOS; return kinDe(iso); }, _nombreKin: (k) => { D = window.ORACULOS_DATOS; return nombreKin(k); }, _oraculoKin: oraculoKin, _f13: fecha13Lunas,
        // Para pruebas: dibujo de una carta suelta.
        _svgCarta: svgCarta,
        // Herramientas para los oráculos de oraculos-mas.js
        _h: () => { asegurarRecursos(); return { D, esc, cont, nombre, yo, elOtro, perfiles: () => PERFILES, NAC_BASE, escucharPerfiles, escucharHistorial, bloqueHistorial, otrosOraculos,
            formularioPerfil, fechaLinda, hoyClave, hash, svgCarta, svgDorso, ROMANOS, reducir, guardarTirada, vib, sonar, diasUTC, espera, lon, cieloHoy }; },
    };
})();

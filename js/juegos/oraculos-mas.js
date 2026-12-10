// ==================== MÁS ORÁCULOS ====================
// Astrología védica, biorritmos, arcanos de nacimiento, árbol celta + ogham +
// tótem + rueda del año, Lenormand y feng shui (número Kua).
// Usa las herramientas de oraculos.js (window.oraculos._h) al abrir cada uno.
(function () {
    let H = null;
    const h = () => (H = window.oraculos._h());
    const fechaAR = () => new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    const nac = (q) => (H.perfiles()[q] || H.NAC_BASE[q]).nac;
    const quienes = () => [H.yo() || 'nico', H.elOtro() || 'carito'];
    const tabsHtml = (lista, activa, fn) => `<div class="mk-tabs">${lista.map(([id, t]) => `<button class="mk-tab ${activa === id ? 'activa' : ''}" onclick="oraculosMas.${fn}('${id}')">${H.esc(t)}</button>`).join('')}</div>`;
    const escena = (id, clase, titulo, sub, cuerpo, conPerfil) => `<div class="or-escena ${clase}">
            <div class="or-titulo">${titulo}</div><div class="or-sub">${sub}</div>${cuerpo}</div>
        ${conPerfil ? `<details class="panel"><summary>🎂 Cambiar mi fecha de nacimiento</summary>${H.formularioPerfil(id, false)}</details>` : ''}
        ${H.bloqueHistorial(id)}${H.otrosOraculos(id)}`;

    // =====================================================================
    // ASTROLOGÍA VÉDICA (Jyotish): zodíaco sideral, nakshatras
    // =====================================================================
    const AYANAMSA = 23.64; // Lahiri, 1984-85
    const RASHIS = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
    const SIGNOS_ES = ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'];
    // [nombre, símbolo, deidad, regente, gana, animal, significado]
    const NAKSHATRAS = [
        ['Ashwini', '🐎', 'los Ashvins, médicos de los dioses', 'Ketu', 'deva', 'caballo', 'Rapidez, frescura y don de curar. Arranca las cosas con entusiasmo.'],
        ['Bharani', '🌺', 'Yama', 'Venus', 'manushya', 'elefante', 'Intensidad, creatividad y capacidad de sostener grandes cambios.'],
        ['Krittika', '🔥', 'Agni, el fuego', 'Sol', 'rakshasa', 'oveja', 'Claridad, valentía y un fuego que purifica.'],
        ['Rohini', '🐂', 'Brahma, el creador', 'Luna', 'manushya', 'serpiente', 'Belleza, fertilidad y encanto. Hace crecer todo lo que toca.'],
        ['Mrigashira', '🦌', 'Soma, el néctar de la luna', 'Marte', 'deva', 'serpiente', 'La búsqueda: curiosidad, dulzura y un alma que siempre explora.'],
        ['Ardra', '💧', 'Rudra, la tormenta', 'Rahu', 'manushya', 'perro', 'Emociones profundas que limpian y renuevan, como la lluvia.'],
        ['Punarvasu', '🏹', 'Aditi, madre de los dioses', 'Júpiter', 'deva', 'gato', 'La vuelta de la luz: optimismo, hogar y segundas oportunidades.'],
        ['Pushya', '🌸', 'Brihaspati, el maestro', 'Saturno', 'deva', 'oveja', 'El más nutritivo: cuidado, protección y generosidad.'],
        ['Ashlesha', '🐍', 'los Nagas, serpientes sabias', 'Mercurio', 'rakshasa', 'gato', 'Intuición, magnetismo y sabiduría escondida.'],
        ['Magha', '👑', 'los ancestros', 'Ketu', 'rakshasa', 'rata', 'Nobleza, raíces y orgullo por la propia historia.'],
        ['Purva Phalguni', '🛋️', 'Bhaga, dios del placer y la fortuna', 'Venus', 'manushya', 'rata', 'El nakshatra del amor y el disfrute: alegría, romance, arte y descanso.'],
        ['Uttara Phalguni', '🛏️', 'Aryaman, dios de los acuerdos', 'Sol', 'manushya', 'vaca', 'Compromiso, amistad y lealtad: el amor que se elige todos los días.'],
        ['Hasta', '✋', 'Savitar, el sol creador', 'Luna', 'deva', 'búfalo', 'Manos hábiles, ingenio y humor.'],
        ['Chitra', '💎', 'Vishvakarma, el arquitecto divino', 'Marte', 'rakshasa', 'tigre', 'Brillo, diseño y belleza que se construye.'],
        ['Swati', '🌱', 'Vayu, el viento', 'Rahu', 'deva', 'búfalo', 'Libertad, independencia y flexibilidad.'],
        ['Vishakha', '🎯', 'Indra y Agni', 'Júpiter', 'rakshasa', 'tigre', 'Determinación: va hacia su meta sin soltarla.'],
        ['Anuradha', '🪷', 'Mitra, dios de la amistad', 'Saturno', 'deva', 'ciervo', 'Devoción, amistad y amor que florece aun en lo difícil.'],
        ['Jyeshtha', '🧿', 'Indra, rey de los dioses', 'Mercurio', 'rakshasa', 'ciervo', 'Protección, liderazgo y responsabilidad por los suyos.'],
        ['Mula', '🌿', 'Nirriti', 'Ketu', 'rakshasa', 'perro', 'Ir a la raíz: búsqueda de la verdad y transformación.'],
        ['Purva Ashadha', '🪭', 'Apas, las aguas', 'Venus', 'manushya', 'mono', 'Invencibilidad, entusiasmo y fe.'],
        ['Uttara Ashadha', '🐘', 'los Vishvadevas', 'Sol', 'manushya', 'mangosta', 'La victoria que dura: integridad y constancia.'],
        ['Shravana', '👂', 'Vishnu, el que sostiene', 'Luna', 'deva', 'mono', 'Saber escuchar: aprendizaje, conexión y palabra.'],
        ['Dhanishta', '🥁', 'los Vasus', 'Marte', 'rakshasa', 'león', 'Ritmo, música y abundancia.'],
        ['Shatabhisha', '⭕', 'Varuna, señor de las aguas', 'Rahu', 'rakshasa', 'caballo', 'Sanación, misterio y mente independiente.'],
        ['Purva Bhadrapada', '⚔️', 'Aja Ekapada', 'Júpiter', 'manushya', 'león', 'Fuego espiritual e idealismo.'],
        ['Uttara Bhadrapada', '🌊', 'Ahir Budhnya, la serpiente del fondo', 'Saturno', 'manushya', 'vaca', 'Profundidad, calma y sabiduría.'],
        ['Revati', '🐟', 'Pushan, el que guía', 'Mercurio', 'deva', 'elefante', 'Dulzura, compasión y protección en los viajes.'],
    ];
    const GANAS = { deva: 'divino (deva): suave, generoso, idealista', manushya: 'humano (manushya): equilibrado, práctico, afectivo', rakshasa: 'intenso (rakshasa): fuerte, independiente, apasionado' };
    const sid = (l) => ((l - AYANAMSA) % 360 + 360) % 360;
    const nakDe = (l) => { const x = sid(l); return { i: Math.floor(x / (360 / 27)), pada: Math.floor((x % (360 / 27)) / (360 / 108)) + 1 }; };
    const rashiDe = (l) => Math.floor(sid(l) / 30);
    const gradoS = (l) => { const x = sid(l) % 30; return `${Math.floor(x)}°${String(Math.round((x % 1) * 60)).padStart(2, '0')}'`; };
    function cartaSurIndia(c) {
        const pos = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]]; // Aries … Piscis
        const PL = [['asc', 'Lg'], ['sol', 'Su'], ['luna', 'Ch'], ['mercurio', 'Bu'], ['venus', 'Sk'], ['marte', 'Ma'], ['jupiter', 'Gu'], ['saturno', 'Sa'], ['nodo', 'Ra']];
        const casas = Array.from({ length: 12 }, () => []);
        PL.forEach(([k, ab]) => casas[rashiDe(H.lon(c.p[k]))].push(ab));
        casas[(rashiDe(H.lon(c.p.nodo)) + 6) % 12].push('Ke');
        const lg = rashiDe(H.lon(c.p.asc)), S = 70;
        const celdas = pos.map(([x, y], i) => `<g><rect x="${x * S + 2}" y="${y * S + 2}" width="${S - 4}" height="${S - 4}" rx="6" class="ve-celda ${i === lg ? 'lagna' : ''}"/>
            <text x="${x * S + 8}" y="${y * S + 15}" class="ve-signo">${RASHIS[i]}</text>
            ${casas[i].map((ab, j) => `<text x="${x * S + S / 2}" y="${y * S + 32 + j * 13 - (casas[i].length > 2 ? 6 : 0)}" class="ve-pl ${ab === 'Lg' ? 'lg' : ''}">${ab}</text>`).join('')}</g>`).join('');
        return `<svg viewBox="0 0 280 280" class="ve-carta">${celdas}
            <rect x="72" y="72" width="136" height="136" rx="10" class="ve-centro"/>
            <text x="140" y="128" class="ve-om">ॐ</text><text x="140" y="160" class="ve-centro-t">Rashi chakra</text><text x="140" y="175" class="ve-centro-t">sideral · Lahiri</text></svg>`;
    }
    let _veTab = 'ustedes';
    function fichaVedica(q) {
        const c = H.D.cartas[q], ln = H.lon(c.p.luna), nk = nakDe(ln), N = NAKSHATRAS[nk.i];
        const fila = (k, t) => { const l = H.lon(c.p[k]), r = rashiDe(l); return `<div class="as-tres-item"><div class="as-tres-t">${t}</div><b>${RASHIS[r]}</b><div>${SIGNOS_ES[r]} ${gradoS(l)}</div></div>`; };
        return `<div class="mk-ficha"><div class="or-lectura-pos">${H.esc(H.nombre(q))} · ${c.fecha} · ${c.hora} h</div>
            ${cartaSurIndia(c)}
            <div class="as-tres">${fila('luna', 'Chandra · Luna')}${fila('asc', 'Lagna · Ascendente')}${fila('sol', 'Surya · Sol')}</div>
            <div class="ve-nak"><div class="ve-nak-sim">${N[1]}</div><div><div class="mk-kin-num">Nakshatra lunar · pada ${nk.pada}</div><div class="mk-kin-nom">${N[0]}</div>
                <div class="mk-tags"><span>Deidad: ${H.esc(N[2])}</span><span>Regente: ${N[3]}</span><span>Animal: ${N[5]}</span></div></div></div>
            <div>${H.esc(N[6])}</div><div class="texto-tenue">Temperamento ${H.esc(GANAS[N[4]])}.</div></div>`;
    }
    function vedicaPareja() {
        const [a, b] = quienes(), ca = H.D.cartas[a], cb = H.D.cartas[b];
        const na = nakDe(H.lon(ca.p.luna)), nb = nakDe(H.lon(cb.p.luna)), ra = rashiDe(H.lon(ca.p.luna)), rb = rashiDe(H.lon(cb.p.luna));
        const ga = NAKSHATRAS[na.i][4], gb = NAKSHATRAS[nb.i][4];
        const ganaTxt = ga === gb ? 'Mismo temperamento: se entienden de forma natural.' : (ga === 'rakshasa' || gb === 'rakshasa') && (ga === 'deva' || gb === 'deva') ? 'Temperamentos muy distintos: uno suaviza, el otro da fuerza.' : 'Temperamentos compatibles: uno inspira y el otro baja a tierra.';
        const dist = ((rb - ra + 12) % 12) + 1;
        const bh = { 1: 'Lunas en el mismo signo: sienten igual.', 7: 'Lunas enfrentadas (1-7): se atraen y se completan.', 3: 'Lunas a 3-11: amistad y apoyo mutuo.', 11: 'Lunas a 3-11: amistad y apoyo mutuo.', 4: 'Lunas a 4-10: armonía en lo práctico y en el hogar.', 10: 'Lunas a 4-10: armonía en lo práctico y en el hogar.', 2: 'Lunas a 2-12: piden paciencia con la plata y los tiempos de cada uno.', 12: 'Lunas a 2-12: piden paciencia con la plata y los tiempos de cada uno.', 5: 'Lunas a 5-9: mucho romance; cuidar no idealizar al otro.', 9: 'Lunas a 5-9: mucho romance; cuidar no idealizar al otro.', 6: 'Lunas a 6-8: intensidad emocional; el diálogo es la clave.', 8: 'Lunas a 6-8: intensidad emocional; el diálogo es la clave.' }[dist];
        const tara = ((nb.i - na.i + 27) % 27) % 9;
        const taraTxt = ['Janma: misma energía', 'Sampat: prosperidad', 'Vipat: desafío', 'Kshema: bienestar', 'Pratyari: obstáculos que fortalecen', 'Sadhana: logro', 'Naidhana: transformación', 'Mitra: amistad', 'Parama mitra: gran amistad'][tara];
        return `<div class="mk-ficha"><div class="or-lectura-pos">Compatibilidad védica (Kuta)</div>
            <div class="ve-par">${[[a, na], [b, nb]].map(([q, n]) => `<div class="ve-par-item"><div class="ve-nak-sim">${NAKSHATRAS[n.i][1]}</div><b>${H.esc(H.nombre(q))}</b><div>${NAKSHATRAS[n.i][0]}</div><div class="texto-tenue">Luna en ${RASHIS[rashiDe(H.lon(H.D.cartas[q].p.luna))]}</div></div>`).join('<div class="or-mas">🪷</div>')}</div>
            <div class="or-lectura-item"><div class="or-lectura-pos">Gana · temperamento</div><div>${H.esc(ganaTxt)}</div></div>
            <div class="or-lectura-item"><div class="or-lectura-pos">Bhakoot · distancia entre sus lunas</div><div>${H.esc(bh)}</div></div>
            <div class="or-lectura-item"><div class="or-lectura-pos">Tara · estrella de ${H.esc(H.nombre(b))} vista desde ${H.esc(H.nombre(a))}</div><div>${taraTxt}</div></div>
            <div class="texto-tenue or-ayuda">La astrología védica usa el zodíaco sideral (las constelaciones reales), unos 23° corrido respecto del tropical: por eso los signos cambian. La Luna y su nakshatra son lo más importante.</div></div>`;
    }
    function renderVedica() {
        const c = H.cont('vedica'); if (!c) return;
        const [a, b] = quienes();
        const ln = H.cieloHoy().luna, nk = nakDe(ln), N = NAKSHATRAS[nk.i];
        const cuerpo = _veTab === 'ustedes' ? vedicaPareja() + fichaVedica(a) + fichaVedica(b)
            : `<div class="mk-ficha"><div class="or-lectura-pos">Hoy · ${fechaAR()}</div><div class="ve-nak"><div class="ve-nak-sim">${N[1]}</div><div><div class="mk-kin-num">La Luna transita</div><div class="mk-kin-nom">${N[0]}</div>
                <div class="mk-tags"><span>${RASHIS[rashiDe(ln)]} (${SIGNOS_ES[rashiDe(ln)]})</span><span>Regente: ${N[3]}</span></div></div></div><div>${H.esc(N[6])}</div>
                <div class="mk-paras">${[a, b].map((q) => { const t = ((nk.i - nakDe(H.lon(H.D.cartas[q].p.luna)).i + 27) % 27) % 9; const ok = [1, 3, 5, 7, 8].includes(t); return `<div class="mk-para"><b>${H.esc(H.nombre(q))}</b> · ${ok ? '✨ Día favorable para su estrella: buen momento para empezar cosas.' : t === 0 ? '🌙 Día de su propia estrella: sensibilidad a flor de piel.' : '🍃 Día para ir despacio y cuidarse.'}</div>`; }).join('')}</div></div>`;
        c.innerHTML = escena('vedica', 'or-escena-vedica', 'Astrología Védica', 'Jyotish: la astrología de la India', tabsHtml([['ustedes', '🪷 Ustedes'], ['hoy', '🌙 Hoy']], _veTab, 'vedicaTab') + `<div class="mk-cuerpo">${cuerpo}</div>`, false);
    }

    // =====================================================================
    // BIORRITMOS
    // =====================================================================
    const CICLOS = [['Físico', 23, '#ff6b6b', '💪'], ['Emocional', 28, '#6fd3ff', '💗'], ['Intelectual', 33, '#ffd66b', '🧠']];
    const diasVividos = (iso, off = 0) => Math.floor(Date.now() / 864e5) - H.diasUTC(iso) + off;
    const valor = (t, p) => Math.sin(2 * Math.PI * t / p);
    let _bioTab = null;
    function graficoBio(q) {
        const W = 300, Hh = 150, X0 = 10, dias = 31, paso = (W - 20) / (dias - 1), y = (v) => Hh / 2 - v * (Hh / 2 - 14);
        const curvas = CICLOS.map(([, p, col]) => { let d = ''; for (let i = 0; i < dias * 4; i++) { const off = -7 + i / 4; d += `${i ? 'L' : 'M'}${(X0 + (off + 7) * paso).toFixed(1)} ${y(valor(diasVividos(nac(q), off), p)).toFixed(1)}`; } return `<path d="${d}" stroke="${col}" class="bio-curva"/>`; }).join('');
        const hoyX = X0 + 7 * paso;
        const marcas = Array.from({ length: dias }, (_, i) => i % 7 === 0 ? `<text x="${(X0 + i * paso).toFixed(1)}" y="${Hh + 12}" class="bio-dia">${i - 7 === 0 ? 'hoy' : (i - 7 > 0 ? '+' : '') + (i - 7)}</text>` : '').join('');
        return `<svg viewBox="0 0 ${W} ${Hh + 16}" class="bio-graf"><rect x="0" y="0" width="${W}" height="${Hh}" rx="10" class="bio-fondo"/>
            <line x1="${X0}" x2="${W - 10}" y1="${Hh / 2}" y2="${Hh / 2}" class="bio-eje"/><line x1="${hoyX}" x2="${hoyX}" y1="6" y2="${Hh - 6}" class="bio-hoy"/>${curvas}
            ${CICLOS.map(([, p, col]) => `<circle cx="${hoyX}" cy="${y(valor(diasVividos(nac(q)), p)).toFixed(1)}" r="4" fill="${col}" class="bio-punto"/>`).join('')}${marcas}</svg>`;
    }
    function lecturaBio(v, sube) {
        if (Math.abs(v) < 0.12) return 'Día crítico (cruza el cero): ir con cuidado.';
        if (v > 0.6) return 'En lo más alto: aprovechalo.';
        if (v > 0) return sube ? 'Subiendo.' : 'Bien, pero empezando a bajar.';
        if (v < -0.6) return 'En lo más bajo: recargar energía.';
        return sube ? 'Recuperándose.' : 'Bajando: tomarlo con calma.';
    }
    function fichaBio(q) {
        const t = diasVividos(nac(q));
        return `<div class="mk-ficha"><div class="or-lectura-pos">${H.esc(H.nombre(q))} · ${t.toLocaleString('es-AR')} días de vida</div>${graficoBio(q)}
            <div class="bio-vals">${CICLOS.map(([n, p, col, e]) => { const v = valor(t, p), sube = valor(t + 1, p) > v; return `<div class="bio-val" style="--c:${col}"><div>${e} ${n}</div><b>${Math.round(v * 100)}%</b><div class="texto-tenue">${sube ? '↗' : '↘'} ${lecturaBio(v, sube)}</div></div>`; }).join('')}</div></div>`;
    }
    function bioJuntos() {
        const [a, b] = quienes(), d = Math.abs(H.diasUTC(nac(a)) - H.diasUTC(nac(b)));
        const compat = CICLOS.map(([n, p, col, e]) => { const pct = Math.round((1 + Math.cos(2 * Math.PI * d / p)) / 2 * 100); return { n, col, e, pct }; });
        const hoy = CICLOS.map(([n, p, , e]) => { const va = valor(diasVividos(nac(a)), p), vb = valor(diasVividos(nac(b)), p); return `${e} ${n}: ${va > 0 && vb > 0 ? 'los dos arriba, ¡a aprovechar juntos!' : va < 0 && vb < 0 ? 'los dos abajo, día de mimos y sillón.' : `${H.esc(H.nombre(va > vb ? a : b))} está más arriba: hoy le toca sostener.`}`; });
        const txt = { Físico: 'energía y ritmo del cuerpo', Emocional: 'humor y sensibilidad', Intelectual: 'forma de pensar y de charlar' };
        return `<div class="mk-ficha"><div class="or-lectura-pos">Sus ciclos, uno encima del otro</div>
            ${compat.map((x) => `<div class="bio-compat"><span>${x.e} ${x.n}</span><div class="or-medidor"><div class="or-medidor-barra" style="--p:${x.pct}%;background:${x.col}"></div><span>${x.pct}%</span></div>
                <div class="texto-tenue">${x.pct > 70 ? `Van sincronizados en ${txt[x.n]}: suben y bajan a la vez.` : x.pct < 30 ? `En ${txt[x.n]} se compensan: cuando uno baja, el otro sube y lo levanta.` : `En ${txt[x.n]} van medio desfasados: a veces juntos, a veces turnándose.`}</div></div>`).join('')}
            <div class="or-lectura-pos" style="margin-top:6px">Hoy</div><div class="mk-paras">${hoy.map((x) => `<div class="mk-para">${x}</div>`).join('')}</div>
            <div class="texto-tenue or-ayuda">Los biorritmos son tres ondas que arrancan el día en que nacés: física (23 días), emocional (28) e intelectual (33).</div></div>`;
    }
    function renderBio() {
        const c = H.cont('biorritmo'); if (!c) return;
        const [a, b] = quienes(); _bioTab = _bioTab || 'juntos';
        const cuerpo = _bioTab === 'juntos' ? bioJuntos() : fichaBio(_bioTab);
        c.innerHTML = escena('biorritmo', 'or-escena-bio', 'Biorritmos', 'Sus ciclos físico, emocional e intelectual', tabsHtml([['juntos', '💞 Juntos'], [a, H.nombre(a)], [b, H.nombre(b)]], _bioTab, 'bioTab') + `<div class="mk-cuerpo">${cuerpo}</div>`, true);
    }

    // =====================================================================
    // ARCANOS DE NACIMIENTO (tarot)
    // =====================================================================
    const sumaDig = (n) => String(n).split('').reduce((a, b) => a + Number(b), 0);
    function arcano(n) { while (n > 22) n = sumaDig(n); return n === 22 ? 0 : n; }
    function arcanosDe(iso) {
        const [y, m, d] = iso.split('-').map(Number), total = y + m + d, base = arcano(total);
        const sec = base >= 10 ? arcano(sumaDig(base)) : null;
        return { base, sec, anio: arcano(new Date().getFullYear() + m + d) };
    }
    function cartaArc(n, titulo, texto) {
        const T = H.D.tarot[n];
        return `<div class="arc-item"><div class="arc-carta" onclick="oraculosMas.verArcano(${n})">${H.svgCarta(n)}</div>
            <div><div class="or-lectura-pos">${titulo}</div><div class="or-lectura-nom">${H.ROMANOS[n]} · ${H.esc(T[0])}</div><div>${H.esc(texto || T[1])}</div><div class="or-amor">💞 ${H.esc(T[3])}</div></div></div>`;
    }
    function renderArcanos() {
        const c = H.cont('arcanos'); if (!c) return;
        const [a, b] = quienes(), A = arcanosDe(nac(a)), B = arcanosDe(nac(b));
        const pareja = arcano(A.base + B.base), anio = new Date().getFullYear();
        const persona = (q, X) => `<div class="mk-ficha"><div class="or-lectura-pos">${H.esc(H.nombre(q))} · ${H.fechaLinda(nac(q))}</div>
            ${cartaArc(X.base, 'Arcano de nacimiento: su esencia')}
            ${X.sec !== null && X.sec !== X.base ? cartaArc(X.sec, 'Arcano del alma: su camino interior') : ''}
            ${cartaArc(X.anio, `Arcano del año ${anio}: lo que trae este año`)}</div>`;
        c.innerHTML = escena('arcanos', 'or-escena-arcanos', 'Arcanos de Nacimiento', 'Las cartas del tarot que los acompañan desde que nacieron',
            `<div class="mk-cuerpo"><div class="mk-ficha">${cartaArc(pareja, 'Arcano de la pareja (sus dos arcanos sumados)')}</div>${persona(a, A)}${persona(b, B)}
            <div class="texto-tenue or-ayuda">Se suman día + mes + año de nacimiento y se reduce hasta 22 (el 22 es El Loco). El del año usa el año actual en vez del de nacimiento.</div></div>`, true);
    }
    function verArcano(n) {
        const T = H.D.tarot[n];
        H.vib(10); H.sonar('cartaFlip');
        const capa = document.createElement('div');
        capa.className = 'or-zoom';
        capa.onclick = () => { capa.classList.add('saliendo'); setTimeout(() => capa.remove(), 250); };
        capa.innerHTML = `<div class="or-zoom-carta">${H.svgCarta(n)}</div><div class="or-zoom-txt"><div class="or-lectura-nom">${H.ROMANOS[n]} · ${H.esc(T[0])}</div><div>${H.esc(T[1])}</div><div class="or-amor">💞 ${H.esc(T[3])}</div><div class="texto-tenue or-ayuda">Tocá para cerrar</div></div>`;
        document.body.appendChild(capa);
    }

    // =====================================================================
    // ÁRBOL Y TÓTEM: horóscopo celta de los árboles, calendario lunar ogham,
    // rueda medicinal (tótem, clan, viento) y la Rueda del Año.
    // =====================================================================
    // [desde mes, desde día, árbol, emoji, cómo es]
    const ARBOLES = [
        [1, 2, 'Abeto', '🌲', 'Elegante, misterioso y exigente con lo que ama. Pocas palabras y mucha profundidad.'],
        [1, 12, 'Olmo', '🌳', 'Generoso, sereno y práctico. Un buen consejero.'], [1, 25, 'Ciprés', '🌲', 'Fiel, fuerte y adaptable: se conforma con ser feliz.'],
        [2, 4, 'Álamo', '🌳', 'Sensible, valiente cuando hace falta, y muy leal.'], [2, 9, 'Cedro', '🌲', 'Seguro, optimista y con buena estrella.'],
        [2, 19, 'Pino', '🌲', 'Ordenado, constante y cálido con los suyos.'], [3, 1, 'Sauce', '🌿', 'Melancólico, romántico, intuitivo y artista.'],
        [3, 11, 'Tilo', '🌳', 'Dulce, tranquilo y encantador.'], [3, 21, 'Roble', '🌳', 'Fuerte, valiente y protector.'],
        [3, 22, 'Avellano', '🌰', 'Ingenioso, simpático y sorprendente.'], [4, 1, 'Serbal', '🍒', 'Sensible, alegre y con gusto por lo lindo.'],
        [4, 11, 'Arce', '🍁', 'Original, curioso e imaginativo.'], [4, 21, 'Nogal', '🌰', 'Apasionado, intenso y lleno de contrastes.'],
        [5, 1, 'Álamo', '🌳', 'Sensible, valiente cuando hace falta, y muy leal.'], [5, 15, 'Castaño', '🌰', 'Honesto, justo y con un gran sentido de la verdad.'],
        [5, 25, 'Fresno', '🌳', 'Ambicioso, inteligente y con mucha energía.'], [6, 4, 'Carpe', '🌳', 'Disciplinado, de buen gusto y responsable.'],
        [6, 14, 'Higuera', '🌿', 'Sensible, familiera y muy afectuosa.'], [6, 24, 'Abedul', '🌳', 'Inspirado, elegante y sencillo.'],
        [6, 25, 'Manzano', '🍎', 'El árbol del amor: cariñoso, encantador, alegre y romántico. Vive para querer y ser querido.'],
        [7, 5, 'Abeto', '🌲', 'Elegante, misterioso y exigente con lo que ama.'], [7, 15, 'Olmo', '🌳', 'Generoso, sereno y práctico.'],
        [7, 26, 'Ciprés', '🌲', 'Fiel, fuerte y adaptable.'], [8, 5, 'Álamo', '🌳', 'Sensible y muy leal.'], [8, 14, 'Cedro', '🌲', 'Seguro y optimista.'],
        [8, 24, 'Pino', '🌲', 'Ordenado, constante y cálido.'], [9, 3, 'Sauce', '🌿', 'Romántico, intuitivo y artista.'], [9, 13, 'Tilo', '🌳', 'Dulce y encantador.'],
        [9, 23, 'Olivo', '🫒', 'Sabio, pacífico y justo.'], [9, 24, 'Avellano', '🌰', 'Ingenioso y sorprendente.'], [10, 4, 'Serbal', '🍒', 'Sensible y alegre.'],
        [10, 14, 'Arce', '🍁', 'Original e imaginativo.'], [10, 24, 'Nogal', '🌰', 'Apasionado e intenso.'], [11, 12, 'Castaño', '🌰', 'Honesto y justo.'],
        [11, 22, 'Fresno', '🌳', 'Ambicioso e inteligente.'], [12, 2, 'Carpe', '🌳', 'Disciplinado y responsable.'], [12, 12, 'Higuera', '🌿', 'Sensible y afectuosa.'],
        [12, 22, 'Haya', '🌳', 'Creativa, organizada y con los pies en la tierra.'],
        [12, 23, 'Manzano', '🍎', 'El árbol del amor: cariñoso, encantador y romántico.'],
    ];
    // Perfil completo de cada árbol: [cómo es, en el amor, su don, su sombra, consejo]
    const PERFIL_ARBOL = {
        Abeto: ['Tiene un gusto refinado y una vida interior muy rica. Le cuesta abrirse, pero cuando lo hace es para siempre. Es ambicioso, inteligente y muy trabajador, y le gustan las cosas bien hechas.', 'Exigente y difícil de conquistar, pero cuando elige se entrega entero. Necesita sentirse admirado y cuidado, aunque no lo pida. Ama en serio, sin medias tintas.', 'La profundidad y la lealtad: es de los que están en las malas.', 'Puede parecer distante o frío, y guardarse lo que siente hasta que pesa.', 'Mostrá lo que sentís antes de que se te acumule: tu ternura es un regalo.'],
        Olmo: ['Tranquilo, de buen corazón y con los pies sobre la tierra. Tiene sentido común, es generoso y le gusta ayudar.', 'Quiere con hechos: cuida, resuelve, acompaña. Busca una pareja con la que construir algo estable.', 'El buen consejo y la generosidad.', 'Puede querer tener siempre la razón o mandar un poco de más.', 'A veces el otro no necesita una solución, sino que lo escuches.'],
        'Ciprés': ['Fuerte, adaptable y nada complicado: con poco es feliz. Le gusta la naturaleza y la vida simple.', 'Fiel y apasionado. Necesita afecto y presencia, más que grandes gestos.', 'La fidelidad y la capacidad de adaptarse.', 'Puede volverse descuidado con lo que ya da por seguro.', 'Seguí sorprendiendo a quien ya tenés.'],
        'Álamo': ['Sensible, de apariencia delicada y alma valiente. Se preocupa por los demás y por lo que viene.', 'Muy leal y protector, pero necesita sentirse seguro para entregarse.', 'La valentía para los momentos difíciles.', 'Puede preocuparse de más y anticipar problemas que no existen.', 'Confiá: no todo lo que imaginás va a pasar.'],
        Cedro: ['Seguro de sí, optimista, con buena estrella y mucha salud. Se adapta a todo y sale adelante.', 'Ama con entusiasmo y es muy fiel. Necesita sentirse libre aun en pareja.', 'El optimismo contagioso.', 'Puede volverse impaciente o subestimar lo que siente el otro.', 'Frená a escuchar antes de decidir.'],
        Pino: ['Ordenado, constante, valiente y con buen gusto. Construye su lugar en el mundo con esfuerzo.', 'Cálido y fiel con los suyos, aunque al principio cuesta conquistarlo.', 'La constancia y el saber cuidar el nido.', 'Puede ser rígido con sus ideas.', 'Dejá que entre un poco de caos: también trae alegría.'],
        Sauce: ['Melancólico, romántico, intuitivo y artista. Siente todo con intensidad y tiene un mundo interior enorme.', 'Romántico de película: le encanta enamorarse y ser enamorado. Necesita poesía en lo cotidiano.', 'La intuición y la sensibilidad artística.', 'Puede quedarse en la tristeza o en la nostalgia.', 'Lo lindo también está en el presente: buscalo.'],
        Tilo: ['Dulce, encantador y tranquilo. Le gusta la armonía y escapa del conflicto.', 'Tierno y atento. Necesita paz y demostraciones de cariño.', 'La dulzura que calma a los demás.', 'Puede evitar los conflictos hasta que explotan.', 'Decir lo que te molesta también es cuidar la paz.'],
        Roble: ['Fuerte, valiente y protector, con un sentido muy claro de la justicia.', 'Protector y confiable: en sus brazos uno se siente a salvo.', 'La fortaleza y la protección.', 'Puede ser terco y no querer mostrarse vulnerable.', 'Ser fuerte también es dejarse cuidar.'],
        Avellano: ['Ingenioso, simpático y sorprendente. Tiene una inteligencia práctica y mucha chispa.', 'Encantador y divertido. Puede ser muy fiel cuando se siente comprendido.', 'El ingenio y el humor.', 'Puede ser cambiante o un poco desconfiado.', 'Dejá que te conozcan del todo.'],
        Serbal: ['Sensible, alegre y con gusto por lo lindo. Le gusta dar y le cuesta perdonar las traiciones.', 'Entrega mucho y espera lo mismo. Necesita sentirse elegido.', 'La alegría y el buen gusto.', 'Puede sentirse herido fácilmente.', 'Decí lo que te dolió en vez de alejarte.'],
        Arce: ['Original, curioso e imaginativo. Le gusta lo nuevo y no soporta la rutina.', 'Necesita una pareja que lo acompañe en sus aventuras y lo deje ser.', 'La imaginación y la apertura.', 'Puede aburrirse rápido o dispersarse.', 'Encontrá lo nuevo dentro de lo conocido.'],
        Nogal: ['Apasionado, intenso, estratega y lleno de contrastes. No pasa desapercibido.', 'Amor intenso, a veces celoso. Necesita sentirse único.', 'La pasión y la estrategia.', 'Puede ser posesivo o impredecible.', 'La confianza une más que el control.'],
        'Castaño': ['Honesto, justo y con un gran sentido de la verdad. Tiene mucha energía y fuerza interior.', 'Le cuesta mostrarse, pero ama con profundidad y para siempre.', 'La honestidad y la justicia.', 'Puede sentirse incomprendido y cerrarse.', 'No todos tienen que entenderte: alcanza con que te escuchen los que querés.'],
        Fresno: ['Ambicioso, inteligente, con mucha energía y seguridad. Va por sus metas.', 'Elige con la cabeza y luego con el corazón; una vez que elige, es muy fiel.', 'La energía y la claridad.', 'Puede ser exigente y querer controlar.', 'No todo tiene que salir perfecto para estar bien.'],
        Carpe: ['Disciplinado, responsable y de buen gusto. Le importa hacer las cosas bien.', 'Fiel y cumplidor. Busca una pareja con la que compartir valores.', 'La responsabilidad y la elegancia.', 'Puede ser muy autoexigente.', 'Permitite equivocarte.'],
        Higuera: ['Sensible, familiera y muy afectuosa. Necesita un lugar cálido donde echar raíces.', 'Muy cariñosa y entregada: su hogar es su pareja.', 'La calidez y el sentido de familia.', 'Puede postergarse por los demás.', 'Cuidarte también es cuidar a los tuyos.'],
        Abedul: ['Inspirado, elegante y sencillo, con mucha imaginación y poca vanidad.', 'Tierno y fiel, le gustan los planes tranquilos y compartidos.', 'La sencillez y la inspiración.', 'Puede cerrarse cuando algo lo incomoda.', 'Compartí tus ideas: valen mucho.'],
        Manzano: ['El árbol del amor: encantador, alegre, cariñoso y con muchísima vida. Generoso, curioso y optimista; contagia ganas de disfrutar.', 'Vive para amar y ser amado. Es tierno, sensual, atento a los detalles y muy fiel. Necesita sentir cariño todos los días: palabras, abrazos, gestos chiquitos.', 'El amor y la alegría de vivir.', 'Puede darlo todo y olvidarse de pedir lo que necesita, o tomarse a pecho la indiferencia.', 'Pedí con la misma generosidad con la que das.'],
        Olivo: ['Sabio, pacífico y justo. Tiene una calma que ordena todo a su alrededor.', 'Comprensivo y tolerante, ama sin celos y con mucha paz.', 'La sabiduría y la paz.', 'Puede postergar su opinión para no generar conflicto.', 'Tu voz también importa en la pareja.'],
        Haya: ['Creativa, organizada y con los pies en la tierra. Planifica y concreta.', 'Busca estabilidad y una pareja con la que construir un proyecto.', 'La capacidad de concretar.', 'Puede volverse rígida con los planes.', 'Dejá espacio para lo inesperado.'],
    };
    // Lecturas especiales para pares (en orden alfabético).
    const PAR_ARBOLES = {
        'Abeto|Manzano': 'El Abeto y el Manzano son una pareja de contrastes que se completan: el Abeto aporta profundidad, firmeza y una lealtad a prueba de todo; el Manzano, la alegría, la ternura y las ganas de disfrutar. El Manzano le enseña al Abeto a mostrar lo que siente, y el Abeto le da al Manzano la seguridad que necesita para entregarse tranquilo. Cuidado con una cosa: el Abeto puede callar y el Manzano puede leer ese silencio como falta de amor. Para ustedes, las palabras de cariño son fundamentales.',
    };
    // Calendario lunar de los árboles (13 lunas, alfabeto ogham)
    // [desde mes, desde día, letra, ogham, árbol, emoji, tema, texto]
    const LUNAS_ARBOL = [
        [12, 24, 'Beith', 'ᚁ', 'Abedul', '🌳', 'el renacimiento', 'La primera luna del año: la de los comienzos. Los nacidos en el Abedul son pioneros, motivados y con una gran fuerza para empezar de nuevo. Traen luz a donde van.'],
        [1, 21, 'Luis', 'ᚂ', 'Serbal', '🍒', 'la visión', 'Luna de la protección y la intuición. Pensadores originales, idealistas y visionarios.'],
        [2, 18, 'Nion', 'ᚅ', 'Fresno', '🌳', 'la conexión', 'Luna que une los mundos. Imaginativos, artistas y libres.'],
        [3, 18, 'Fearn', 'ᚃ', 'Aliso', '🌿', 'el guía', 'Luna de la valentía. Seguros, decididos y llenos de energía.'],
        [4, 15, 'Saille', 'ᚄ', 'Sauce', '🌿', 'la luna y las emociones', 'Luna de la intuición. Sensibles, pacientes y con una memoria muy profunda.'],
        [5, 13, 'Huath', 'ᚆ', 'Espino', '🌸', 'la esperanza', 'Luna de la limpieza y la fertilidad. Por fuera tranquilos, por dentro muy creativos.'],
        [6, 10, 'Duir', 'ᚇ', 'Roble', '🌳', 'la puerta y la fuerza', 'La luna del Roble, el rey del bosque. Los nacidos acá son protectores, valientes y generosos, con una gran fortaleza interior. Son la puerta: el que sostiene y el que abre caminos.'],
        [7, 8, 'Tinne', 'ᚈ', 'Acebo', '🌿', 'el equilibrio', 'Luna del guerrero noble. Competitivos, regios y muy leales.'],
        [8, 5, 'Coll', 'ᚉ', 'Avellano', '🌰', 'la sabiduría', 'Luna del conocimiento. Analíticos, organizados y muy intuitivos.'],
        [9, 2, 'Muin', 'ᚋ', 'Vid', '🍇', 'la alegría', 'Luna de la cosecha. Refinados, sensibles y con gusto por la vida.'],
        [9, 30, 'Gort', 'ᚌ', 'Hiedra', '🌿', 'la tenacidad', 'Luna del crecimiento en espiral. Compasivos, leales y resistentes.'],
        [10, 28, 'Ngetal', 'ᚍ', 'Junco', '🌾', 'la dirección', 'Luna de la verdad escondida. Profundos, curiosos y magnéticos.'],
        [11, 25, 'Ruis', 'ᚏ', 'Saúco', '🌼', 'el final y la renovación', 'Luna de la transformación. Libres, aventureros y muy francos.'],
    ];
    // Los 20 ogham para consultar: [nombre, letra, árbol, emoji, mensaje, para la pareja]
    const OGHAM = [
        ['Beith', 'ᚁ', 'Abedul', '🌳', 'Un nuevo comienzo. Soltá lo viejo y empezá limpio.', 'Es buen momento para empezar algo juntos.'],
        ['Luis', 'ᚂ', 'Serbal', '🍒', 'Protección. Confiá en tu intuición: te está cuidando.', 'Cuídense de las influencias de afuera.'],
        ['Fearn', 'ᚃ', 'Aliso', '🌿', 'Valentía. Animate a dar el paso que venís postergando.', 'Uno tiene que poner el cuerpo primero: animate.'],
        ['Saille', 'ᚄ', 'Sauce', '🌿', 'Las emociones mandan. Escuchalas sin pelearte con ellas.', 'Hablen de lo que sienten, no solo de lo que pasa.'],
        ['Nion', 'ᚅ', 'Fresno', '🌳', 'Conexión. Todo está unido: lo que hacés vuelve.', 'Son un puente entre dos mundos: el de cada uno.'],
        ['Huath', 'ᚆ', 'Espino', '🌸', 'Paciencia y limpieza. Antes de florecer hay que esperar.', 'Algo se tiene que aclarar antes de avanzar.'],
        ['Duir', 'ᚇ', 'Roble', '🌳', 'Fuerza y puertas que se abren. Sostené tu lugar.', 'Lo de ustedes es sólido: confíen.'],
        ['Tinne', 'ᚈ', 'Acebo', '🌿', 'Equilibrio. Ni atacar ni rendirse: el justo medio.', 'Repartan las cargas: que nadie tire solo.'],
        ['Coll', 'ᚉ', 'Avellano', '🌰', 'Sabiduría. La respuesta ya la sabés.', 'Escuchá lo que el otro sabe de vos.'],
        ['Quert', 'ᚊ', 'Manzano', '🍎', 'Amor y elección. Elegí lo que te hace bien.', 'La carta del amor: elíjanse de nuevo, hoy.'],
        ['Muin', 'ᚋ', 'Vid', '🍇', 'La verdad y la cosecha. Recogés lo que sembraste.', 'Celebren lo que ya construyeron.'],
        ['Gort', 'ᚌ', 'Hiedra', '🌿', 'Crecer en espiral. Los mismos temas vuelven, pero más arriba.', 'Un tema viejo vuelve: ahora tienen más herramientas.'],
        ['nGéadal', 'ᚍ', 'Junco', '🌾', 'Dirección. Elegí un rumbo y seguilo.', 'Pónganse de acuerdo en hacia dónde van.'],
        ['Straif', 'ᚎ', 'Endrino', '🌑', 'Lo inevitable. Lo que tiene que pasar, pasa.', 'Acepten lo que no pueden cambiar y cuídense en eso.'],
        ['Ruis', 'ᚏ', 'Saúco', '🌼', 'Final y renacimiento. Algo termina para que empiece otra cosa.', 'Dejen atrás una vieja costumbre que no les hace bien.'],
        ['Ailm', 'ᚐ', 'Abeto', '🌲', 'Mirada alta. Subí y mirá el panorama completo.', 'Miren el largo plazo: lo de hoy es chiquito al lado.'],
        ['Onn', 'ᚑ', 'Tojo', '🌼', 'Esperanza y energía. Lo que buscás está llegando.', 'Viene una época linda: prepárense para disfrutarla.'],
        ['Úr', 'ᚒ', 'Brezo', '🌸', 'Sanación y hogar. Volvé a lo que te hace bien.', 'Mímense. El hogar que arman es medicina.'],
        ['Eadhadh', 'ᚓ', 'Álamo', '🌳', 'Superar miedos. Lo que temés es más chico de lo que parece.', 'Hablen del miedo que ninguno dice.'],
        ['Iodhadh', 'ᚔ', 'Tejo', '🌲', 'Lo eterno. Lo importante permanece.', 'Lo esencial entre ustedes no se rompe.'],
    ];
    // Rueda medicinal: [desde mes, desde día, animal, emoji, cómo es, luna, viento, clan, color, piedra, planta]
    const TOTEMS = [
        [1, 20, 'Nutria', '🦦', 'Original, independiente, ingeniosa y muy amiga de sus amigos.', 'Luna del Descanso y la Purificación', 'Norte', 'Mariposa', 'plateado', 'plata', 'álamo temblón'],
        [2, 19, 'Lobo', '🐺', 'Sensible, intuitivo, compasivo y protector de su manada.', 'Luna de los Grandes Vientos', 'Norte', 'Rana', 'verde azulado', 'jade', 'llantén'],
        [3, 21, 'Halcón', '🦅', 'Valiente, rápido, con visión y ganas de liderar.', 'Luna del Despertar', 'Este', 'Ave del Trueno', 'amarillo', 'ópalo de fuego', 'diente de león'],
        [4, 20, 'Castor', '🦫', 'Trabajador, constante, constructor de hogar.', 'Luna del Crecimiento', 'Este', 'Tortuga', 'azul', 'crisocola', 'camas azul'],
        [5, 21, 'Ciervo', '🦌', 'Simpático, curioso, conversador y lleno de vida.', 'Luna de la Siembra del Maíz', 'Este', 'Mariposa', 'blanco y verde', 'ágata musgo', 'milenrama'],
        [6, 21, 'Pájaro carpintero', '🐦', 'El tótem del cuidado: cariñoso, protector, empático y muy de su nido. Alimenta y acompaña a los que ama.', 'Luna de los Días Largos', 'Sur', 'Rana', 'rosa', 'cornalina', 'rosa silvestre'],
        [7, 23, 'Salmón', '🐟', 'Apasionado, generoso, con energía y gran corazón.', 'Luna de la Maduración', 'Sur', 'Ave del Trueno', 'rojo', 'granate', 'frambuesa'],
        [8, 23, 'Oso', '🐻', 'Práctico, paciente, confiable y de buen consejo.', 'Luna de la Cosecha', 'Sur', 'Tortuga', 'violeta', 'amatista', 'violeta'],
        [9, 23, 'Cuervo', '🐦‍⬛', 'Diplomático, romántico, busca la armonía.', 'Luna de los Patos que Vuelan', 'Oeste', 'Mariposa', 'marrón', 'jaspe', 'gordolobo'],
        [10, 24, 'Serpiente', '🐍', 'Intensa, misteriosa, sanadora y transformadora.', 'Luna de las Heladas', 'Oeste', 'Rana', 'naranja', 'malaquita', 'cardo'],
        [11, 23, 'Búho', '🦉', 'Libre, aventurero, sabio y optimista.', 'Luna de las Nieves Largas', 'Oeste', 'Ave del Trueno', 'negro y azul', 'obsidiana', 'muérdago'],
        [12, 22, 'Ganso', '🪿', 'Decidido, perseverante y con metas altas: llega siempre a la cima. Serio por fuera, muy tierno con los suyos.', 'Luna de la Renovación de la Tierra', 'Norte', 'Tortuga', 'blanco', 'cuarzo blanco', 'abedul'],
    ];
    const TOTEM_AMOR = {
        Ganso: 'En el amor es fiel, comprometido y muy protector. Le cuesta soltar sus emociones, pero cuando confía se vuelve tierno y juguetón. Necesita una pareja que respete sus metas y lo ayude a relajarse.',
        'Pájaro carpintero': 'En el amor es el más devoto de la rueda: romántico, atento, muy de piel y de hogar. Necesita sentirse necesitado y valorado, y le hace muy bien que lo cuiden a él también.',
        Nutria: 'Necesita libertad y conversación; ama a su manera, con mucha amistad.', Lobo: 'Ama con el alma entera y necesita mucha ternura.', 'Halcón': 'Apasionado y directo, necesita admiración y aventura.',
        Castor: 'Ama con hechos y estabilidad: construye nido.', Ciervo: 'Divertido y coqueto, necesita estímulo y novedad.', 'Salmón': 'Intenso y generoso, necesita sentirse admirado.',
        Oso: 'Leal y tranquilo, le cuesta expresarlo con palabras pero está siempre.', Cuervo: 'Romántico y diplomático, necesita armonía y belleza.', Serpiente: 'Intensa y misteriosa, ama en profundidad y para siempre.', 'Búho': 'Libre y optimista, necesita aventura compartida.',
    };
    const CLANES = { Tortuga: ['🐢', 'tierra', 'estable, práctico, constructor'], Rana: ['🐸', 'agua', 'emocional, intuitivo, sanador'], 'Ave del Trueno': ['⚡', 'fuego', 'apasionado, activo, inspirador'], Mariposa: ['🦋', 'aire', 'mental, comunicativo, cambiante'] };
    const VIENTOS = { Norte: ['Waboose', 'renovación y sabiduría: el invierno que purifica'], Este: ['Wabun', 'despertar e iluminación: la primavera'], Sur: ['Shawnodese', 'crecimiento y confianza: el verano'], Oeste: ['Mudjekeewis', 'introspección y fuerza: el otoño'] };
    const PAR_ELEM = {
        'agua|tierra': 'Tierra y agua: la combinación que hace crecer las cosas. La tierra le da forma y contención al agua; el agua ablanda y nutre a la tierra. Juntos son un jardín.',
        'fuego|tierra': 'Tierra y fuego: estabilidad y pasión. Cuiden que uno no apague al otro.', 'aire|tierra': 'Tierra y aire: los pies en el suelo y la cabeza en las nubes. Se complementan si se escuchan.',
        'agua|fuego': 'Agua y fuego: vapor. Mucha intensidad; conviene bajar la temperatura antes de hablar.', 'agua|aire': 'Agua y aire: emoción y palabra. Juntos saben ponerle nombre a lo que sienten.',
        'aire|fuego': 'Aire y fuego: el aire aviva el fuego. Mucha energía y entusiasmo compartido.',
        'tierra|tierra': 'Dos tierras: una base firmísima.', 'agua|agua': 'Dos aguas: una conexión emocional profunda.', 'fuego|fuego': 'Dos fuegos: pasión pura.', 'aire|aire': 'Dos aires: charla infinita.',
    };
    // La Rueda del Año, adaptada al hemisferio sur: [mes, día, nombre, emoji, qué se celebra, ritual para dos]
    const RUEDA_SUR = [
        [2, 1, 'Lughnasadh', '🌾', 'la primera cosecha', 'Agradezcan algo que lograron juntos este año.'],
        [3, 21, 'Mabon', '🍂', 'el equinoccio de otoño: equilibrio y gratitud', 'Hagan una lista de lo que quieren soltar antes del invierno.'],
        [5, 1, 'Samhain', '🕯️', 'el año nuevo celta: honrar a los que ya no están', 'Prendan una vela y cuéntense un recuerdo de alguien querido.'],
        [6, 21, 'Yule', '❄️', 'el solsticio de invierno: vuelve la luz', 'Escríbanse un deseo para la mitad luminosa del año.'],
        [8, 1, 'Imbolc', '🕯️', 'las primeras señales de la primavera', 'Planten una semilla, literal o un proyecto.'],
        [9, 21, 'Ostara', '🌷', 'el equinoccio de primavera: renacer', 'Algo nuevo para hacer juntos por primera vez.'],
        [11, 1, 'Beltane', '🔥', 'la fiesta del amor y la fertilidad', 'La noche más romántica del año celta: celébrense.'],
        [12, 21, 'Litha', '☀️', 'el solsticio de verano: la luz en su punto más alto', 'Miren el atardecer del día más largo, juntos o en videollamada.'],
    ];
    function buscarPorFecha(lista, iso) {
        const [, m, d] = iso.split('-').map(Number);
        let r = lista[lista.length - 1];
        lista.forEach((x) => { if (m > x[0] || (m === x[0] && d >= x[1])) r = x; });
        if (m < lista[0][0] || (m === lista[0][0] && d < lista[0][1])) r = lista[lista.length - 1];
        return r;
    }
    const LUNAS_ORD = [...LUNAS_ARBOL.slice(1), [12, 23, null], LUNAS_ARBOL[0]];
    const lunaArbol = (iso) => { const r = buscarPorFecha(LUNAS_ORD, iso); return r[2] ? r : null; };
    const hoyIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    let _arbTab = 'ustedes', _ogham = null;
    function ruedaAnioSvg() {
        const hoy = new Date(), doy = (m, d) => (Date.UTC(2001, m - 1, d) - Date.UTC(2001, 0, 1)) / 864e5;
        const hoyD = doy(hoy.getMonth() + 1, hoy.getDate()), ang = (dd) => dd / 365 * 2 * Math.PI - Math.PI / 2;
        const prox = RUEDA_SUR.find((f) => doy(f[0], f[1]) >= hoyD) || RUEDA_SUR[0];
        const pts = RUEDA_SUR.map((f) => { const a = ang(doy(f[0], f[1])), x = 150 + 108 * Math.cos(a), y = 150 + 108 * Math.sin(a), lx = 150 + 136 * Math.cos(a), ly = 150 + 136 * Math.sin(a), es = f === prox;
            return `<line x1="150" y1="150" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(200,230,170,.18)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${es ? 17 : 13}" fill="${es ? '#ffe7a6' : '#1d3a1f'}" stroke="#bfe3a0" stroke-width="1.5"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="${es ? 16 : 13}">${f[3]}</text>
            <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="${es ? '#ffe7a6' : '#cfe8c0'}" font-weight="${es ? 700 : 400}">${f[2]}</text>`; }).join('');
        const a = ang(hoyD);
        return { prox, svg: `<svg viewBox="-12 -12 324 324" class="arb-rueda"><circle cx="150" cy="150" r="108" fill="none" stroke="#bfe3a0" stroke-width="2" stroke-dasharray="3 5"/><circle cx="150" cy="150" r="60" fill="rgba(255,231,166,.08)" stroke="rgba(255,231,166,.4)"/>${pts}
            <line x1="150" y1="150" x2="${(150 + 92 * Math.cos(a)).toFixed(1)}" y2="${(150 + 92 * Math.sin(a)).toFixed(1)}" stroke="#ffe7a6" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="150" r="6" fill="#ffe7a6"/>
            <text x="150" y="196" text-anchor="middle" font-size="10" fill="#ffe7a6">hoy</text></svg>` };
    }
    function vara(o, i) {
        return `<div class="arb-vara" style="animation-delay:${i * 0.25}s"><div class="arb-vara-palo"><span>${o[1]}</span></div><div class="arb-vara-txt"><b>${o[0]} · ${o[3]} ${o[2]}</b><div>${H.esc(o[4])}</div><div class="texto-tenue">💞 ${H.esc(o[5])}</div></div></div>`;
    }
    function renderArboles() {
        const c = H.cont('arboles'); if (!c) return;
        const [a, b] = quienes(), E = (q) => ({ ar: buscarPorFecha(ARBOLES, nac(q)), lu: lunaArbol(nac(q)), to: buscarPorFecha(TOTEMS, nac(q)) });
        const A = E(a), B = E(b), nA = H.esc(H.nombre(a)), nB = H.esc(H.nombre(b));
        const tabs = tabsHtml([['ustedes', '🌳 Ustedes'], ['arbol', '🍃 Árboles'], ['luna', 'ᚁ Ogham'], ['totem', '🪶 Tótem'], ['rueda', '☀️ Rueda del año']], _arbTab, 'arbTab');
        let cuerpo = '';
        if (_arbTab === 'ustedes') {
            const par = [A.ar[2], B.ar[2]].sort().join('|');
            const ela = CLANES[A.to[7]][1], elb = CLANES[B.to[7]][1];
            cuerpo = `<div class="arb-bosque">${[[a, A], [b, B]].map(([q, X]) => `<div><div class="arb-grande">${X.ar[3]}</div><b>${H.esc(H.nombre(q))}</b><div class="texto-tenue">${X.ar[2]}</div></div>`).join('<div class="arb-mas">💚</div>')}</div>
                <div class="arb-tabla">${[[a, A], [b, B]].map(([q, X]) => `<div class="arb-col"><div class="or-lectura-pos">${H.esc(H.nombre(q))}</div>
                    <div class="arb-fila"><span>🍃 Árbol celta</span><b>${X.ar[3]} ${X.ar[2]}</b></div>
                    <div class="arb-fila"><span>🌙 Luna ogham</span><b>${X.lu ? `${X.lu[3]} ${X.lu[4]}` : 'Día sin nombre'}</b></div>
                    <div class="arb-fila"><span>🪶 Tótem</span><b>${X.to[3]} ${X.to[2]}</b></div>
                    <div class="arb-fila"><span>${CLANES[X.to[7]][0]} Clan</span><b>${X.to[7]} (${CLANES[X.to[7]][1]})</b></div>
                    <div class="arb-fila"><span>🧭 Viento</span><b>${X.to[6]}</b></div>
                    <div class="arb-fila"><span>💎 Piedra</span><b>${X.to[9]}</b></div></div>`).join('')}</div>
                <div class="mk-ficha"><div class="as-tres-t">🌳 Sus árboles juntos</div><div>${H.esc(PAR_ARBOLES[par] || `${A.ar[2]} y ${B.ar[2]}: ${PERFIL_ARBOL[A.ar[2]][1]} Y del otro lado: ${PERFIL_ARBOL[B.ar[2]][1]}`)}</div></div>
                <div class="mk-ficha"><div class="as-tres-t">🪶 Sus clanes</div><div>${CLANES[A.to[7]][0]} ${nA} es del clan ${A.to[7]} y ${CLANES[B.to[7]][0]} ${nB} del clan ${B.to[7]}. ${H.esc(PAR_ELEM[[ela, elb].sort().join('|')] || '')}</div></div>
                ${A.lu && B.lu ? `<div class="mk-ficha"><div class="as-tres-t">ᚁ Sus lunas</div><div>${nA} nació en la luna ${A.lu[2]} ${A.lu[3]} (${A.lu[4]}, ${A.lu[6]}) y ${nB} en la luna ${B.lu[2]} ${B.lu[3]} (${B.lu[4]}, ${B.lu[6]}).${A.lu[4] === 'Abedul' && B.lu[4] === 'Roble' || A.lu[4] === 'Roble' && B.lu[4] === 'Abedul' ? ' El Abedul abre el año y el Roble es la puerta de la mitad del año: entre los dos sostienen el ciclo completo.' : ''}</div></div>` : ''}`;
        } else if (_arbTab === 'arbol') {
            cuerpo = [[a, A], [b, B]].map(([q, X]) => { const P = PERFIL_ARBOL[X.ar[2]]; return `<div class="mk-ficha arb-perfil"><div class="arb-perfil-cab"><span class="arb-emoji">${X.ar[3]}</span><div><div class="or-lectura-pos">${H.esc(H.nombre(q))} · ${H.fechaLinda(nac(q))}</div><b class="arb-nombre">${X.ar[2]}</b></div></div>
                <div>${H.esc(P[0])}</div><div><b>💞 En el amor:</b> ${H.esc(P[1])}</div><div><b>✨ Su don:</b> ${H.esc(P[2])}</div><div><b>🌑 Su sombra:</b> ${H.esc(P[3])}</div><div class="arb-consejo">🍃 ${H.esc(P[4])}</div></div>`; }).join('') +
                `<div class="texto-tenue or-ayuda">El horóscopo de los árboles se atribuye a los antiguos galos: cada árbol rige dos períodos del año (y los equinoccios y solsticios tienen el suyo).</div>`;
        } else if (_arbTab === 'luna') {
            const hoyLu = lunaArbol(hoyIso());
            cuerpo = `<div class="mk-ficha"><div class="as-tres-t">🌙 Luna de los árboles de hoy</div>${hoyLu ? `<div class="arb-ogham-hoy"><span>${hoyLu[3]}</span><div><b>${hoyLu[2]} · ${hoyLu[5]} ${hoyLu[4]}</b><div>Luna ${hoyLu[6].startsWith('el ') ? 'del ' + hoyLu[6].slice(3) : 'de ' + hoyLu[6]}.</div></div></div>` : '<div>Hoy es el día sin nombre: el día entre un año y el otro.</div>'}</div>
                ${[[a, A], [b, B]].map(([q, X]) => X.lu ? `<div class="mk-ficha"><div class="arb-ogham-hoy"><span>${X.lu[3]}</span><div><div class="or-lectura-pos">${H.esc(H.nombre(q))}</div><b>${X.lu[2]} · ${X.lu[5]} ${X.lu[4]}</b></div></div><div>${H.esc(X.lu[7])}</div></div>` : '').join('')}
                <div class="mk-ficha"><div class="as-tres-t">🪵 Consultar el ogham</div><div class="texto-tenue">El ogham es el alfabeto sagrado de los druidas: cada letra es un árbol. Pensá una pregunta y sacá una vara, o tres (lo que fue, lo que es, lo que conviene).</div>
                <div class="btn-fila"><button class="btn-principal" onclick="oraculosMas.sacarOgham(1)">🪵 Sacar una vara</button><button class="btn-secundario" onclick="oraculosMas.sacarOgham(3)">Sacar tres</button></div>
                ${_ogham ? `<div class="arb-varas">${_ogham.map((o, i) => `${_ogham.length === 3 ? `<div class="or-lectura-pos">${['Lo que fue', 'Lo que es', 'Lo que conviene'][i]}</div>` : ''}${vara(OGHAM[o], i)}`).join('')}</div>` : ''}</div>
                <details class="panel"><summary>📜 Las 13 lunas de los árboles</summary>${LUNAS_ARBOL.map((l) => `<div class="arb-luna-fila"><span class="arb-ogham-l">${l[3]}</span><b>${l[5]} ${l[4]}</b><span class="texto-tenue">desde el ${l[1]}/${l[0]} · ${l[6]}</span></div>`).join('')}</details>`;
        } else if (_arbTab === 'totem') {
            const hoyT = buscarPorFecha(TOTEMS, hoyIso());
            cuerpo = [[a, A], [b, B]].map(([q, X]) => { const T = X.to, C = CLANES[T[7]], V = VIENTOS[T[6]]; return `<div class="mk-ficha arb-perfil"><div class="arb-perfil-cab"><span class="arb-emoji">${T[3]}</span><div><div class="or-lectura-pos">${H.esc(H.nombre(q))}</div><b class="arb-nombre">${T[2]}</b><div class="texto-tenue">${T[5]}</div></div></div>
                <div>${H.esc(T[4])}</div><div><b>💞 En el amor:</b> ${H.esc(TOTEM_AMOR[T[2]] || '')}</div>
                <div class="arb-tabla2"><div><span>${C[0]} Clan</span><b>${T[7]}</b><small>${C[1]}: ${C[2]}</small></div><div><span>🧭 Viento</span><b>${T[6]} (${V[0]})</b><small>${V[1]}</small></div>
                <div><span>🎨 Color</span><b>${T[8]}</b></div><div><span>💎 Piedra</span><b>${T[9]}</b></div><div><span>🌿 Planta</span><b>${T[10]}</b></div></div></div>`; }).join('') +
                `<div class="mk-ficha"><div class="as-tres-t">🌕 Luna de la rueda de hoy</div><div>${hoyT[3]} Estamos en la ${hoyT[5]}, la luna del ${hoyT[2]}: ${H.esc(hoyT[4].split(':')[0].split('.')[0].toLowerCase())}. Viento del ${hoyT[6]}.</div></div>
                <div class="texto-tenue or-ayuda">Rueda medicinal de Sun Bear y Wabun (inspirada en tradiciones de pueblos originarios de Norteamérica). Las lunas siguen las estaciones del norte.</div>`;
        } else {
            const { prox, svg } = ruedaAnioSvg();
            cuerpo = `<div class="arb-rueda-caja">${svg}</div>
                <div class="mk-ficha"><div class="as-tres-t">Próxima fiesta</div><div class="arb-fiesta"><span>${prox[3]}</span><div><b>${prox[2]}</b> · ${prox[1]}/${prox[0]}<div>Se celebra ${H.esc(prox[4])}.</div><div class="arb-consejo">💞 Para ustedes: ${H.esc(prox[5])}</div></div></div></div>
                <details class="panel"><summary>☀️ Las ocho fiestas</summary>${RUEDA_SUR.map((f) => `<div class="arb-luna-fila"><span class="arb-ogham-l">${f[3]}</span><b>${f[2]}</b><span class="texto-tenue">${f[1]}/${f[0]} · ${H.esc(f[4])}</span></div>`).join('')}</details>
                <div class="texto-tenue or-ayuda">La Rueda del Año celta, con las fechas dadas vuelta para el hemisferio sur: acá el solsticio de verano es en diciembre.</div>`;
        }
        c.innerHTML = escena('arboles', 'or-escena-arboles', 'Árbol y Tótem', 'El bosque celta, el ogham de los druidas y la rueda medicinal', `${tabs}<div class="mk-cuerpo">${cuerpo}</div>`, true);
    }

    // =====================================================================
    // LENORMAND: 36 cartas, tirada de tres y tirada de ustedes
    // =====================================================================
    // [nombre, emoji, palabra clave, significado, en el amor]
    const LENORMAND = [
        ['El Jinete', '🏇', 'una noticia', 'Noticias, movimiento, algo o alguien que llega rápido.', 'Llega una noticia o un gesto que reactiva todo.'],
        ['El Trébol', '🍀', 'una suerte chiquita', 'Una oportunidad breve, un golpe de suerte, alivio.', 'Una alegría chiquita: aprovéchenla.'],
        ['El Barco', '⛵', 'un viaje', 'Viajes, distancia, deseo de algo lejano.', 'La distancia o un viaje juntos; ganas de lo que viene.'],
        ['La Casa', '🏠', 'el hogar', 'Hogar, familia, seguridad, lo propio.', 'El nido que arman: estabilidad y pertenencia.'],
        ['El Árbol', '🌳', 'el crecimiento lento', 'Salud, raíces, crecimiento paciente.', 'Un amor con raíces que crece despacio y firme.'],
        ['Las Nubes', '☁️', 'la confusión', 'Dudas, cosas poco claras, momentos inciertos.', 'Un malentendido pasajero: aclaren antes de suponer.'],
        ['La Serpiente', '🐍', 'un rodeo', 'Complicaciones, deseo, caminos indirectos.', 'Celos o tentaciones: conviene hablar derecho.'],
        ['El Ataúd', '⚰️', 'un final', 'Cierre, transformación, algo que termina para renovarse.', 'Una costumbre vieja que se termina para bien.'],
        ['El Ramo', '💐', 'un regalo', 'Alegría, regalos, reconocimiento, belleza.', 'Un mimo, una sorpresa, un piropo.'],
        ['La Guadaña', '🌾', 'algo repentino', 'Decisiones rápidas, cortes, sorpresas.', 'Algo que se decide de golpe: cuidado con las palabras filosas.'],
        ['El Látigo', '🪢', 'la repetición', 'Discusiones, cosas que se repiten, también pasión.', 'Una discusión que se repite… o mucha pasión.'],
        ['Los Pájaros', '🐦', 'la charla', 'Conversaciones, nervios, llamadas.', 'Muchas charlas: hablen, pero también escuchen.'],
        ['El Niño', '🧒', 'un comienzo', 'Algo nuevo, inocencia, empezar de cero.', 'Volver a mirarse con ojos nuevos.'],
        ['El Zorro', '🦊', 'la astucia', 'Estrategia, trabajo, desconfianza.', 'Ojo con las estrategias: mejor ser transparentes.'],
        ['El Oso', '🐻', 'la fuerza', 'Poder, protección, fortaleza.', 'Uno cuida al otro con mucha fuerza.'],
        ['Las Estrellas', '⭐', 'la esperanza', 'Deseos, guía, claridad, inspiración.', 'Un deseo compartido que se acerca.'],
        ['La Cigüeña', '🕊️', 'un cambio', 'Cambios, mudanzas, mejoras.', 'Un cambio para bien, quizás de lugar.'],
        ['El Perro', '🐕', 'la lealtad', 'Amistad, fidelidad, confianza.', 'Compañerismo y lealtad: son amigos además de pareja.'],
        ['La Torre', '🗼', 'la distancia', 'Instituciones, soledad, mirar desde arriba.', 'Alguien necesita su espacio: respétenlo.'],
        ['El Jardín', '🌷', 'lo social', 'Encuentros, gente, eventos.', 'Salir, ver amigos, mostrarse juntos.'],
        ['La Montaña', '⛰️', 'un obstáculo', 'Bloqueos, demoras, desafíos.', 'Un obstáculo que se supera con paciencia, juntos.'],
        ['Los Caminos', '🛤️', 'una elección', 'Decisiones, opciones, bifurcaciones.', 'Hay que elegir: elijan juntos.'],
        ['Los Ratones', '🐭', 'el desgaste', 'Pérdidas chiquitas, estrés, preocupaciones.', 'El estrés de todos los días come de a poco: cuídense.'],
        ['El Corazón', '❤️', 'el amor', 'Amor, afecto, ternura.', 'La carta del amor: está todo ahí.'],
        ['El Anillo', '💍', 'el compromiso', 'Compromiso, acuerdo, ciclos.', 'Un compromiso, una promesa, un "sí".'],
        ['El Libro', '📖', 'un secreto', 'Conocimiento, estudio, algo oculto.', 'Algo por descubrir del otro: pregunten.'],
        ['La Carta', '✉️', 'un mensaje', 'Mensajes, papeles, comunicación escrita.', 'Un mensaje importante: escríbanse.'],
        ['El Caballero', '🤵', 'él', 'El consultante o el hombre de la lectura.', 'Representa a Nico.'],
        ['La Dama', '👩', 'ella', 'La consultante o la mujer de la lectura.', 'Representa a Carito.'],
        ['Los Lirios', '⚜️', 'la paz', 'Paz, madurez, sensualidad, familia.', 'Armonía madura y sensual.'],
        ['El Sol', '☀️', 'el éxito', 'Energía, éxito, alegría, claridad.', 'Todo brilla: es buen momento.'],
        ['La Luna', '🌙', 'el romance', 'Emociones, intuición, reconocimiento.', 'Romance y emociones a flor de piel.'],
        ['La Llave', '🔑', 'la solución', 'Respuestas, certezas, puertas que se abren.', 'Tienen la llave: la solución es más simple de lo que parece.'],
        ['Los Peces', '🐟', 'la abundancia', 'Dinero, abundancia, fluir.', 'Prosperidad compartida.'],
        ['El Ancla', '⚓', 'la estabilidad', 'Estabilidad, perseverancia, puerto seguro.', 'Un amor que es puerto seguro.'],
        ['La Cruz', '✝️', 'una prueba', 'Cargas, destino, pruebas.', 'Una prueba que, atravesada juntos, los une más.'],
    ];
    let _lenTirada = null;
    const cartaLen = (i, pos, delay) => { const L = LENORMAND[i]; return `<div class="len-carta" style="animation-delay:${delay || 0}s"><div class="len-num">${i + 1}</div><div class="len-emoji">${L[1]}</div><div class="len-nombre">${L[0]}</div>${pos ? `<div class="len-pos">${pos}</div>` : ''}</div>`; };
    function sacarLen(n, excluir) { const pool = LENORMAND.map((_, i) => i).filter((i) => !excluir.includes(i)), r = []; while (r.length < n) { const k = Math.floor(Math.random() * pool.length); r.push(pool.splice(k, 1)[0]); } return r; }
    function tirarLenormand(tipo) {
        h(); H.vib([10, 30, 10]); H.sonar && H.sonar('carta');
        const preg = (document.getElementById('or-preg-lenormand')?.value || '').trim();
        const cartas = sacarLen(3, tipo === 'ustedes' ? [27, 28] : []);
        _lenTirada = { tipo, cartas, preg };
        const L = cartas.map((i) => LENORMAND[i]);
        const frase = tipo === 'ustedes' ? `Los une ${L[0][2]}; les pide ${L[1][2]}; el consejo: ${L[2][2]}.` : `${L[0][2][0].toUpperCase() + L[0][2].slice(1)} que lleva a ${L[1][2]}, y termina en ${L[2][2]}.`;
        _lenTirada.frase = frase;
        H.guardarTirada('lenormand', L.map((x) => x[0]).join(' · '), frase, preg);
        renderLenormand();
    }
    function renderLenormand() {
        const c = H.cont('lenormand'); if (!c) return;
        const t = _lenTirada, [a, b] = quienes();
        let res = '';
        if (t) {
            const pos = t.tipo === 'ustedes' ? ['Lo que los une', 'Lo que les pide', 'El consejo'] : ['El comienzo', 'El centro', 'El final'];
            const caballero = a === 'nico' ? 27 : 28, dama = caballero === 27 ? 28 : 27;
            res = `<div class="len-mesa">${t.tipo === 'ustedes' ? cartaLen(caballero, H.esc(H.nombre(a))) : ''}${t.cartas.map((i, k) => cartaLen(i, pos[k], 0.15 * (k + 1))).join('')}${t.tipo === 'ustedes' ? cartaLen(dama, H.esc(H.nombre(b)), 0.6) : ''}</div>
                ${t.preg ? `<div class="or-hist-preg">“${H.esc(t.preg)}”</div>` : ''}
                <div class="mk-ficha"><div class="as-tres-t">✨ La lectura</div><div class="len-frase">${H.esc(t.frase)}</div>
                ${t.cartas.map((i, k) => `<div><b>${LENORMAND[i][1]} ${LENORMAND[i][0]}</b> <span class="texto-tenue">(${pos[k].toLowerCase()})</span>: ${H.esc(LENORMAND[i][3])} <i>${H.esc(LENORMAND[i][4])}</i></div>`).join('')}</div>`;
        }
        c.innerHTML = escena('lenormand', 'or-escena-lenormand', 'Lenormand', 'El oráculo de las 36 cartas de Mademoiselle Lenormand: se lee de corrido, como una frase',
            `<div class="mk-cuerpo">${!t ? `<div class="len-mazo">${[0, 1, 2, 3, 4].map((k) => `<div class="len-dorso" style="transform:rotate(${(k - 2) * 7}deg) translateY(${Math.abs(k - 2) * 4}px)"></div>`).join('')}</div>` : res}
            <input type="text" id="or-preg-lenormand" class="input-buscador or-preg" maxlength="140" placeholder="Tu pregunta (opcional)" autocomplete="off">
            <div class="btn-fila"><button class="btn-principal" onclick="oraculosMas.tirarLenormand('tres')">🃏 Tirada de tres</button><button class="btn-principal" onclick="oraculosMas.tirarLenormand('ustedes')">💞 De ustedes</button></div>
            <div class="texto-tenue or-ayuda">En la tirada de ustedes, ${H.esc(H.nombre('nico'))} es El Caballero y ${H.esc(H.nombre('carito'))} La Dama, y las cartas del medio cuentan lo que pasa entre los dos.</div></div>`);
    }

    // =====================================================================
    // FENG SHUI: número Kua y direcciones de cada uno
    // =====================================================================
    const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    const DIR_NOMBRE = { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sudeste', S: 'Sur', SO: 'Sudoeste', O: 'Oeste', NO: 'Noroeste' };
    // [trigrama, símbolo, imagen, elemento, grupo, [éxito, salud, amor, crecimiento], [mala suerte, cinco fantasmas, seis muertes, pérdida total], cómo es]
    const KUAS = {
        1: ['Kan', '☵', 'el agua', 'agua', 'Este', ['SE', 'E', 'S', 'N'], ['O', 'NE', 'NO', 'SO'], 'Profundo, adaptable e intuitivo, como el agua que encuentra siempre su camino.'],
        2: ['Kun', '☷', 'la tierra', 'tierra', 'Oeste', ['NE', 'O', 'NO', 'SO'], ['E', 'SE', 'S', 'N'], 'Receptivo, protector y maternal: sostiene a los demás.'],
        3: ['Zhen', '☳', 'el trueno', 'madera', 'Este', ['S', 'N', 'SE', 'E'], ['SO', 'NO', 'NE', 'O'], 'Dinámico, impulsivo y emprendedor: arranca las cosas.'],
        4: ['Xun', '☴', 'el viento', 'madera', 'Este', ['N', 'S', 'E', 'SE'], ['NO', 'SO', 'O', 'NE'], 'Suave, perseverante y flexible: llega a todos lados.'],
        6: ['Qian', '☰', 'el cielo', 'metal', 'Oeste', ['O', 'NE', 'SO', 'NO'], ['SE', 'E', 'N', 'S'], 'Fuerte, líder y con principios claros.'],
        7: ['Dui', '☱', 'el lago', 'metal', 'Oeste', ['NO', 'SO', 'NE', 'O'], ['N', 'S', 'SE', 'E'], 'Alegre, encantador y comunicativo: el lago sereno que refleja el cielo. Tiene don de palabra y disfruta de la vida.'],
        8: ['Gen', '☶', 'la montaña', 'tierra', 'Oeste', ['SO', 'NO', 'O', 'NE'], ['S', 'N', 'E', 'SE'], 'Firme, tranquila y sabia: la montaña quieta que da refugio. Constante y muy confiable, sabe esperar el momento justo.'],
        9: ['Li', '☲', 'el fuego', 'fuego', 'Este', ['E', 'SE', 'N', 'S'], ['NE', 'O', 'SO', 'NO'], 'Luminoso, apasionado y visible: brilla y da calor.'],
    };
    const BUENAS = [['🏆', 'Éxito (Sheng Chi)', 'para el escritorio o donde trabajás'], ['🌿', 'Salud (Tien Yi)', 'para recuperarte y descansar'], ['💞', 'Amor y relaciones (Yen Nien)', 'para la cabecera de la cama'], ['🧘', 'Crecimiento (Fu Wei)', 'para meditar, estudiar o pensar']];
    const GENERA = { madera: 'fuego', fuego: 'tierra', tierra: 'metal', metal: 'agua', agua: 'madera' };
    function kuaDe(iso, mujer) {
        let [y, m, d] = iso.split('-').map(Number);
        if (m === 1 || (m === 2 && d < 4)) y -= 1; // año solar chino
        let n = (y % 100); n = Math.floor(n / 10) + (n % 10); while (n > 9) n = Math.floor(n / 10) + (n % 10);
        let k;
        if (y < 2000) k = mujer ? (n + 5) : (10 - n); else k = mujer ? (n + 6) : (9 - n);
        while (k > 9) k = Math.floor(k / 10) + (k % 10);
        if (k <= 0) k += 9;
        if (k === 5) k = mujer ? 8 : 2;
        return k;
    }
    function brujula(ka, kb) {
        const A = KUAS[ka], B = KUAS[kb];
        const col = (K, dir) => K[5].includes(dir) ? 'rgba(125,255,178,.75)' : 'rgba(255,110,110,.55)';
        const sector = (i, r1, r2, fill) => { const a1 = (i * 45 - 22.5 - 90) * Math.PI / 180, a2 = (i * 45 + 22.5 - 90) * Math.PI / 180, p = (r, a) => `${(150 + r * Math.cos(a)).toFixed(1)} ${(150 + r * Math.sin(a)).toFixed(1)}`;
            return `<path d="M${p(r1, a1)} L${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)}Z" fill="${fill}" stroke="#0b1620" stroke-width="2"/>`; };
        let s = '';
        DIRS.forEach((d, i) => {
            s += sector(i, 52, 92, col(A, d)) + sector(i, 96, 130, col(B, d));
            const a = (i * 45 - 90) * Math.PI / 180;
            s += `<text x="${(150 + 143 * Math.cos(a)).toFixed(1)}" y="${(154 + 143 * Math.sin(a)).toFixed(1)}" text-anchor="middle" font-size="11" fill="#e8f4ff" font-weight="700">${d}</text>`;
            if (A[5].includes(d) && B[5].includes(d)) s += `<text x="${(150 + 111 * Math.cos(a)).toFixed(1)}" y="${(155 + 111 * Math.sin(a)).toFixed(1)}" text-anchor="middle" font-size="13">💞</text>`;
        });
        return `<svg viewBox="0 0 300 300" class="fs-brujula">${s}<circle cx="150" cy="150" r="48" fill="#0f2233" stroke="#ffe7a6"/><text x="150" y="146" text-anchor="middle" font-size="22" fill="#ffe7a6">${A[1]}${B[1]}</text><text x="150" y="166" text-anchor="middle" font-size="9" fill="#cfe3f5">${ka} · ${kb}</text></svg>`;
    }
    function renderFengshui() {
        const c = H.cont('fengshui'); if (!c) return;
        const [a, b] = quienes(), mujer = (q) => q === 'carito';
        const ka = kuaDe(nac(a), mujer(a)), kb = kuaDe(nac(b), mujer(b)), A = KUAS[ka], B = KUAS[kb];
        const comunes = DIRS.filter((d) => A[5].includes(d) && B[5].includes(d));
        const ficha = (q, k, K) => `<div class="mk-ficha"><div class="arb-perfil-cab"><span class="fs-trigrama">${K[1]}</span><div><div class="or-lectura-pos">${H.esc(H.nombre(q))}</div><b class="arb-nombre">Kua ${k} · ${K[0]}, ${K[2]}</b><div class="texto-tenue">Elemento ${K[3]} · grupo ${K[4]}</div></div></div>
            <div>${H.esc(K[7])}</div>
            <div class="fs-dirs">${K[5].map((d, i) => `<div class="fs-dir bien"><span>${BUENAS[i][0]}</span><b>${DIR_NOMBRE[d]}</b><small>${BUENAS[i][1]}: ${BUENAS[i][2]}</small></div>`).join('')}</div>
            <div class="texto-tenue">Direcciones a evitar: ${K[6].map((d) => DIR_NOMBRE[d]).join(', ')}.</div></div>`;
        const rel = GENERA[A[3]] === B[3] ? `${A[3][0].toUpperCase() + A[3].slice(1)} genera ${B[3]}: ${H.esc(H.nombre(a))} nutre a ${H.esc(H.nombre(b))}.` : GENERA[B[3]] === A[3] ? `${B[3][0].toUpperCase() + B[3].slice(1)} genera ${A[3]}: ${H.esc(H.nombre(b))} nutre a ${H.esc(H.nombre(a))}, como la montaña que guarda el metal en su interior.` : A[3] === B[3] ? 'Comparten elemento: se entienden sin explicarse.' : 'Elementos distintos que se equilibran con paciencia.';
        c.innerHTML = escena('fengshui', 'or-escena-fengshui', 'Feng Shui', 'Su número Kua: la energía personal de cada uno y las direcciones que le hacen bien',
            `<div class="mk-cuerpo">${brujula(ka, kb)}
            <div class="texto-tenue or-ayuda">Aro de adentro: ${H.esc(H.nombre(a))} · aro de afuera: ${H.esc(H.nombre(b))}. Verde: direcciones favorables; rojo: a evitar. 💞 donde coinciden.</div>
            <div class="mk-ficha"><div class="as-tres-t">💞 Ustedes dos</div>
            <div>${A[4] === B[4] ? `Los dos son del grupo ${A[4]}: comparten las mismas cuatro direcciones buenas. Una suerte para la convivencia: lo que le hace bien a uno, le hace bien al otro.` : 'Son de grupos distintos: busquen acomodar cada uno su lado de la cama y su lugar de trabajo según su número.'}</div>
            <div>${rel}</div>
            ${comunes.length ? `<div><b>Para la cama de los dos:</b> cabecera hacia el ${DIR_NOMBRE[A[5][2]]}${A[5][2] !== B[5][2] ? ` (amor para ${H.esc(H.nombre(a))}) o hacia el ${DIR_NOMBRE[B[5][2]]} (amor para ${H.esc(H.nombre(b))})` : ''}: las dos son buenas para ambos.</div>` : ''}</div>
            ${ficha(a, ka, A)}${ficha(b, kb, B)}
            <div class="mk-ficha"><div class="as-tres-t">🌸 El rincón del amor</div><div>En el feng shui, el rincón del amor de la casa es el sudoeste (el trigrama Kun, la tierra receptiva). Ideas: objetos de a pares, una foto de los dos contentos, flores frescas, velas, tonos rosados o tierra. Evitá cosas rotas, plantas secas o imágenes de una persona sola.</div></div>
            <div class="texto-tenue or-ayuda">El número Kua se calcula con el año solar chino de nacimiento (que empieza alrededor del 4 de febrero) y el género, según la escuela de las Ocho Mansiones.</div></div>`);
    }

    // ---------- registro ----------
    const SIMPLES = { vedica: renderVedica, biorritmo: renderBio, arcanos: renderArcanos, arboles: renderArboles, lenormand: renderLenormand, fengshui: renderFengshui };
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    Object.entries(SIMPLES).forEach(([id, render]) => {
        window.INICIAR_JUEGO[id] = () => { h(); H.escucharPerfiles(render); H.escucharHistorial(id); };
    });
    window.oraculosMas = {
        vedicaTab: (t) => { _veTab = t; H.vib(8); renderVedica(); },
        bioTab: (t) => { _bioTab = t; H.vib(8); renderBio(); },
        verArcano,
        arbTab: (t) => { _arbTab = t; H.vib(8); renderArboles(); },
        sacarOgham: (n) => {
            h(); H.vib([10, 30, 10]);
            const pool = OGHAM.map((_, i) => i); _ogham = [];
            while (_ogham.length < n) _ogham.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
            const O = _ogham.map((i) => OGHAM[i]);
            H.guardarTirada('arboles', 'Ogham: ' + O.map((o) => `${o[0]} (${o[2]})`).join(' · '), O.map((o) => o[4]).join(' '));
            renderArboles();
        },
        tirarLenormand, _kua: kuaDe,
        _arcanos: arcanosDe, _nak: (l) => nakDe(l),
    };
})();

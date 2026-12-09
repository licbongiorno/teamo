// ==================== MÁS ORÁCULOS ====================
// Astrología védica, biorritmos, arcanos de nacimiento y árbol celta + tótem.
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
    // ÁRBOL CELTA y TÓTEM (rueda medicinal)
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
    // [desde mes, desde día, animal, emoji, cómo es]
    const TOTEMS = [
        [1, 20, 'Nutria', '🦦', 'Original, independiente, ingeniosa y muy amiga de sus amigos.'], [2, 19, 'Lobo', '🐺', 'Sensible, intuitivo, compasivo y protector de su manada.'],
        [3, 21, 'Halcón', '🦅', 'Valiente, rápido, con visión y ganas de liderar.'], [4, 20, 'Castor', '🦫', 'Trabajador, constante, constructor de hogar.'],
        [5, 21, 'Ciervo', '🦌', 'Simpático, curioso, conversador y lleno de vida.'], [6, 21, 'Pájaro carpintero', '🐦', 'El tótem del cuidado: cariñoso, protector, empático y muy de su nido. Alimenta y acompaña a los que ama.'],
        [7, 23, 'Salmón', '🐟', 'Apasionado, generoso, con energía y gran corazón.'], [8, 23, 'Oso', '🐻', 'Práctico, paciente, confiable y de buen consejo.'],
        [9, 23, 'Cuervo', '🐦‍⬛', 'Diplomático, romántico, busca la armonía.'], [10, 24, 'Serpiente', '🐍', 'Intensa, misteriosa, sanadora y transformadora.'],
        [11, 23, 'Búho', '🦉', 'Libre, aventurero, sabio y optimista.'], [12, 22, 'Ganso', '🪿', 'Decidido, perseverante y con metas altas: llega siempre a la cima. Serio por fuera, muy tierno con los suyos.'],
    ];
    function buscarPorFecha(lista, iso) {
        const [, m, d] = iso.split('-').map(Number);
        let r = lista[lista.length - 1];
        lista.forEach((x) => { if (m > x[0] || (m === x[0] && d >= x[1])) r = x; });
        if (m === 1 && d < lista[0][1]) r = lista[lista.length - 1];
        return r;
    }
    function renderArboles() {
        const c = H.cont('arboles'); if (!c) return;
        const [a, b] = quienes();
        const ficha = (q) => {
            const ar = buscarPorFecha(ARBOLES, nac(q)), to = buscarPorFecha(TOTEMS, nac(q));
            return `<div class="mk-ficha"><div class="or-lectura-pos">${H.esc(H.nombre(q))} · ${H.fechaLinda(nac(q))}</div>
                <div class="arb-par"><div class="arb-item arb-celta"><div class="arb-emoji">${ar[3]}</div><div class="as-tres-t">Árbol celta</div><b>${ar[2]}</b></div>
                <div class="arb-item arb-totem"><div class="arb-emoji">${to[3]}</div><div class="as-tres-t">Tótem</div><b>${to[2]}</b></div></div>
                <div><b>${ar[3]} ${ar[2]}:</b> ${H.esc(ar[4])}</div><div><b>${to[3]} ${to[2]}:</b> ${H.esc(to[4])}</div></div>`;
        };
        const arA = buscarPorFecha(ARBOLES, nac(a))[2], arB = buscarPorFecha(ARBOLES, nac(b))[2];
        c.innerHTML = escena('arboles', 'or-escena-arboles', 'Árbol y Tótem', 'El horóscopo celta de los árboles y la rueda medicinal de los pueblos originarios',
            `<div class="mk-cuerpo"><div class="arb-bosque">${[a, b].map((q) => `<div><div class="arb-grande">${buscarPorFecha(ARBOLES, nac(q))[3]}</div><b>${H.esc(H.nombre(q))}</b></div>`).join('<div class="arb-mas">💚</div>')}</div>
            <div class="texto-tenue or-ayuda">${H.esc(H.nombre(a))} es ${arA} y ${H.esc(H.nombre(b))} es ${arB}: un bosque de dos.</div>
            ${ficha(a)}${ficha(b)}
            <div class="texto-tenue or-ayuda">El árbol celta sale de la fecha de nacimiento (calendario de los árboles galo). El tótem sale de la rueda medicinal de Sun Bear, también por fecha.</div></div>`, true);
    }

    // ---------- registro ----------
    const SIMPLES = { vedica: renderVedica, biorritmo: renderBio, arcanos: renderArcanos, arboles: renderArboles };
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    Object.entries(SIMPLES).forEach(([id, render]) => {
        window.INICIAR_JUEGO[id] = () => { h(); H.escucharPerfiles(render); H.escucharHistorial(id); };
    });
    window.oraculosMas = {
        vedicaTab: (t) => { _veTab = t; H.vib(8); renderVedica(); },
        bioTab: (t) => { _bioTab = t; H.vib(8); renderBio(); },
        verArcano,
        _arcanos: arcanosDe, _nak: (l) => nakDe(l),
    };
})();

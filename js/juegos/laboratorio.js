// ==================== LABORATORIO DE CONVERSACIONES ====================
// No es un juego: es un espacio para hablar temas difíciles con cuidado.
//  - Preparar: armar lo que quiero decir con Comunicación No Violenta
//    (observación, sentimiento, necesidad, pedido) con un "coach" que
//    avisa juicios, absolutos y pseudo-sentimientos.
//  - Temas: cada tema tiene categoría, termómetro de intensidad y una
//    mesa de diálogo por turnos (el que escucha refleja, valida y
//    empatiza antes de responder), con frases de reparación.
//  - Acuerdos: lo que deciden juntos, con fecha para revisarlo.
//  - Pausa: cualquiera la pide y el otro la ve (20 minutos para bajar).
//  - Herramientas: TCC (revisar pensamientos), DBT (DEAR MAN, STOP/TIPP,
//    validación), Gestalt (darse cuenta), Gottman (después de una pelea,
//    sueños, 5 a 1, charla semanal) y EFT/narrativa (nuestro ciclo).
// Todo en juegos/laboratorio. Los borradores quedan sólo en el celular.
(function () {
    const ref = () => window.doc(window.db, 'juegos', 'laboratorio');
    const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const nombre = (q) => (typeof nombreJugador === 'function' ? nombreJugador(q) : q);
    const yo = () => miIdentidad, otro = () => miRival;
    const vib = (p) => { if (typeof vibrarJ === 'function') vibrarJ(p); };
    const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const hace = (ts) => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : new Date(ts).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }); };

    // ---------------- Datos ----------------
    const CATEGORIAS = [
        ['convivencia', '🏠', 'Convivencia y casa'], ['tiempo', '⏳', 'Tiempo juntos'], ['plata', '💸', 'Plata'], ['familia', '👨‍👩‍👧', 'Familia y amigos'],
        ['intimidad', '💞', 'Intimidad y cariño'], ['confianza', '🔐', 'Confianza y celos'], ['distancia', '✈️', 'Distancia'], ['futuro', '🧭', 'Futuro y proyectos'],
        ['salud', '🩺', 'Salud y bienestar'], ['comunicacion', '🗣️', 'Cómo nos hablamos'], ['otro', '✨', 'Otro'],
    ];
    const catDe = (id) => CATEGORIAS.find((c) => c[0] === id) || CATEGORIAS[CATEGORIAS.length - 1];
    const SENTIMIENTOS = {
        'Cuando algo me falta': [
            ['😟 Miedo', ['asustado/a', 'preocupado/a', 'ansioso/a', 'nervioso/a', 'inseguro/a', 'inquieto/a']],
            ['😢 Tristeza', ['triste', 'desanimado/a', 'decepcionado/a', 'melancólico/a', 'solo/a', 'nostálgico/a']],
            ['😠 Enojo', ['enojado/a', 'frustrado/a', 'irritado/a', 'molesto/a', 'impaciente', 'harto/a']],
            ['😵‍💫 Confusión', ['confundido/a', 'dividido/a', 'perdido/a', 'desconcertado/a', 'con dudas']],
            ['🥱 Cansancio', ['agotado/a', 'saturado/a', 'abrumado/a', 'sin energía', 'desbordado/a']],
            ['💔 Dolor', ['dolido/a', 'herido/a', 'vulnerable', 'avergonzado/a', 'culpable', 'desilusionado/a']],
        ],
        'Cuando algo está bien': [
            ['😊 Alegría', ['contento/a', 'feliz', 'entusiasmado/a', 'agradecido/a']],
            ['😌 Paz', ['tranquilo/a', 'aliviado/a', 'en calma', 'relajado/a']],
            ['🥰 Amor', ['conmovido/a', 'tierno/a', 'cercano/a', 'enamorado/a']],
            ['🌟 Confianza', ['seguro/a', 'esperanzado/a', 'inspirado/a', 'orgulloso/a']],
        ],
    };
    const NECESIDADES = [
        ['🤝 Conexión', ['cercanía', 'cariño', 'ser escuchado/a', 'comprensión', 'apoyo', 'compañía', 'intimidad', 'reconocimiento', 'pertenencia']],
        ['🔐 Seguridad', ['confianza', 'previsibilidad', 'estabilidad', 'sentirme cuidado/a', 'tranquilidad']],
        ['🕊️ Autonomía', ['espacio propio', 'libertad', 'poder elegir', 'independencia', 'tiempo para mí']],
        ['🌿 Bienestar', ['descanso', 'salud', 'orden', 'equilibrio', 'tiempo']],
        ['⚖️ Equidad', ['reciprocidad', 'colaboración', 'justicia', 'que nos repartamos las cosas']],
        ['💡 Honestidad', ['sinceridad', 'transparencia', 'claridad', 'coherencia']],
        ['🎈 Disfrute', ['diversión', 'humor', 'aventura', 'novedad', 'juego']],
        ['🧭 Sentido', ['proyectos en común', 'crecer', 'aportar', 'que lo nuestro avance']],
    ];
    const REPARACION = ['Perdón, eso salió mal. ¿Lo digo de nuevo?', 'Necesito una pausa, no me voy: vuelvo.', 'Tenés razón en una parte.', 'Te quiero aunque estemos discutiendo.', 'Estoy de tu lado, quiero entenderte.', '¿Podemos bajar un cambio?', 'Gracias por decírmelo.', 'Eso me dolió, ¿podés decirlo de otra forma?'];

    // ---------------- Herramientas de otras escuelas ----------------
    // TCC: distorsiones cognitivas (con una pista para detectarlas en lo que escribís).
    const DISTORSIONES = [
        ['🔮 Lectura de mente', 'Suponer lo que el otro piensa o siente sin preguntarle.', /(seguro que|ya s[eé] que|piensa que|lo hace a prop|lo hizo a prop|no le importa|no le intereso)/i],
        ['🌪️ Catastrofizar', 'Imaginar lo peor y vivirlo como si ya estuviera pasando.', /(se termin|no tiene arreglo|va a salir mal|desastre|nunca va a cambiar|no da m[aá]s|me va a dejar)/i],
        ['⚫ Todo o nada', 'Ver todo blanco o negro, sin grises.', /\b(nada|nadie|ninguna|completamente|para nada|totalmente)\b/i],
        ['🔁 Generalizar', 'Sacar un "siempre" de una sola vez.', /\b(siempre|nunca|cada vez|todo el tiempo|jam[aá]s)/i],
        ['🕳️ Filtro negativo', 'Ver solo lo malo y dejar afuera todo lo bueno.', null],
        ['🎯 Personalizar', 'Creer que lo que hace el otro es por vos o contra vos.', /(por m[ií]|contra m[ií]|culpa m[ií]a|me lo hace|lo hace para)/i],
        ['🏷️ Etiquetar', 'Convertir una acción en lo que la persona "es".', /\b(es un|es una|soy un|soy una|es re|es muy|es tan)\b/i],
        ['📏 Los "debería"', 'Reglas rígidas de cómo tienen que ser el otro o las cosas.', /(deber[ií]a|tiene que|tendr[ií]a que|ten[ií]a que)/i],
        ['💭 Razonamiento emocional', '"Lo siento así, entonces es así."', /(siento que|me da la sensaci[oó]n|lo siento as[ií])/i],
    ];
    const CUERPO = ['Pecho apretado', 'Nudo en la garganta', 'Calor en la cara', 'Mandíbula tensa', 'Estómago revuelto', 'Ganas de llorar', 'Cansancio', 'Inquietud', 'Respiración corta', 'Calma'];
    const OBJETIVOS = ['🎯 Que pase algo concreto', '💞 Cuidar la relación', '🙋 Cuidar mi autorrespeto'];
    const CARGO = ['Estaba cansado/a o estresado/a', 'Estaba muy sensible', 'No dije lo que necesitaba', 'Me la agarré con vos', 'No te escuché', 'Subí el tono', 'Me cerré', 'Lo tomé como algo personal'];
    const SENT_PLANO = SENTIMIENTOS['Cuando algo me falta'].flatMap(([, ls]) => ls.slice(0, 4));
    const CICLO_HACE = ['Reclamo o critico', 'Insisto hasta que me contestes', 'Subo el tono', 'Pido explicaciones', 'Me callo', 'Me alejo o me voy a otra cosa', 'Me pongo frío/a', 'Minimizo ("no pasa nada")', 'Me pongo a la defensiva'];
    const CICLO_SIENTE = ['Miedo a perderte', 'Me siento solo/a', 'Que no te importo', 'Que no soy suficiente', 'Miedo a fallarte', 'Me siento criticado/a', 'Abrumado/a', 'Triste por dentro', 'Que no me ves'];
    const CICLO_NECESITA = ['Que me busques', 'Saber que estás ahí', 'Un abrazo', 'Que me tengas paciencia', 'Sentirme aceptado/a', 'Un rato de espacio y que volvamos', 'Que me digas que me querés', 'Que me escuches sin arreglarlo'];
    // DBT: niveles de validación (Linehan), para ayudar al que escucha.
    const VALIDAR = ['Con lo que viviste, tiene sentido que…', 'Cualquiera en tu lugar se sentiría…', 'Me doy cuenta de que para vos esto es importante porque…', 'Entiendo que te dolió que…', 'Yo también me sentiría así si…'];
    const APRECIO_INICIOS = ['Gracias por…', 'Me encantó cuando…', 'Admiro de vos…', 'Me sentí cuidado/a cuando…', 'Me hace feliz que…'];
    // Apego (inspirado en las escalas de apego adulto): [texto, eje] A = ansiedad, V = evitación
    const APEGO_ITEMS = [
        ['Me preocupa que no me quieras tanto como yo a vos.', 'A'], ['Me cuesta contar lo que siento.', 'V'],
        ['Cuando tardás en contestar, me imagino lo peor.', 'A'], ['Cuando las cosas se ponen muy cercanas, necesito espacio.', 'V'],
        ['Necesito que me confirmes seguido que todo está bien.', 'A'], ['Prefiero resolver mis problemas solo/a.', 'V'],
        ['Me da miedo que un día te vayas.', 'A'], ['Me incomoda depender de otra persona.', 'V'],
        ['Me angustio mucho cuando estamos lejos.', 'A'], ['Cuando hay un conflicto, tiendo a cerrarme.', 'V'],
        ['Si te enojás conmigo, siento que te puedo perder.', 'A'], ['Me cuesta pedir ayuda, aunque la necesite.', 'V'],
    ];
    const ESTILOS = {
        seguro: ['🏡', 'Seguro', 'Te sentís cómodo/a con la cercanía y también con la distancia. Confiás en que el vínculo aguanta los conflictos.', 'Seguí siendo base firme: tu calma ayuda al otro a calmarse.', 'Presencia, honestidad y que se cumpla lo que se dice.'],
        ansioso: ['🌊', 'Ansioso', 'Amás con intensidad y estás muy atento/a a las señales del otro. Cuando algo cambia, tu alarma se enciende rápido y buscás reconectar.', 'Cuando se te dispare la alarma, nombrala: "me asusté, ¿estamos bien?". Pedí en vez de reclamar.', 'Mensajes que tranquilicen, previsibilidad, que te avisen, palabras de amor dichas en voz alta.'],
        evitativo: ['🏔️', 'Evitativo', 'Valorás mucho tu independencia. Cuando la emoción sube, tu forma de cuidarte es tomar distancia y resolverlo por dentro.', 'Avisá cuando necesitás espacio y decí cuándo volvés: así el otro no lo vive como abandono.', 'Espacio sin castigo, calma, que no te presionen a hablar ya.'],
        temeroso: ['🌗', 'Temeroso', 'Querés cercanía y a la vez te da miedo. A veces buscás y a veces te alejás, y eso confunde (también a vos).', 'Ir despacio y poner en palabras las dos partes: "quiero estar cerca y me asusta".', 'Mucha paciencia, constancia y seguridad de que el otro no se va.'],
    };
    const estiloDe = (a, v) => a < 3 && v < 3 ? 'seguro' : a >= 3 && v < 3 ? 'ansioso' : a < 3 ? 'evitativo' : 'temeroso';
    const PAR_APEGO = {
        'ansioso|evitativo': 'La combinación más común y la más desafiante: cuando uno busca, el otro se aleja, y cuanto más se aleja, más busca el primero. No es falta de amor: son dos formas de cuidarse. La salida: el ansioso pide con calma y el evitativo avisa que vuelve. Miren "Nuestro ciclo".',
        'ansioso|ansioso': 'Dos personas que necesitan mucha confirmación: cuando están bien, es intenso y hermoso; cuando hay miedo, se contagian. Turnense para ser el que calma.',
        'evitativo|evitativo': 'Mucho respeto por el espacio del otro, pero cuidado con la distancia que se vuelve costumbre. Agenden momentos de cercanía.',
        'seguro|seguro': 'Una base muy firme: pueden pelear sin miedo a perderse.',
    };
    const MANUAL_PREG = [
        ['senial', '🚦 Cuando estoy mal se nota porque…', 'Ej: me quedo callado, contesto cortito'],
        ['ayuda', '💚 Lo que me ayuda en esos momentos', 'Ej: un abrazo sin preguntas, que me dejes un rato y vuelvas'],
        ['noayuda', '🚫 Lo que no me ayuda (aunque sea con buena intención)', 'Ej: que me digas que no es para tanto'],
        ['sensible', '🩹 Mis temas sensibles', 'Cosas que me tocan más de lo que parece'],
        ['carino', '🥰 Cómo me gusta recibir cariño', 'Ej: mensajes durante el día, que me cocines'],
        ['recargo', '🔋 Lo que me recarga', 'Ej: dormir, caminar, ver amigos'],
    ];
    const DISCULPA_LENG = ['Que digas "lo siento"', 'Que te hagas cargo de lo que hiciste', 'Que hagas algo para reparar', 'Que me digas qué vas a cambiar', 'Que me pidas perdón y esperes mi respuesta'];
    const OPC = {
        'pensamiento.dist': DISTORSIONES.map((d) => d[0]), 'darse.cuerpo': CUERPO, 'dearman.obj': OBJETIVOS,
        'pelea.sent': SENT_PLANO, 'pelea.cargo': CARGO, 'ciclo.hace': CICLO_HACE, 'ciclo.siente': CICLO_SIENTE, 'ciclo.necesita': CICLO_NECESITA, 'manual.disculpa': DISCULPA_LENG,
    };
    const HERR = [
        { id: 'pensamiento', e: '🧠', n: 'Revisar un pensamiento', esc: 'Terapia cognitivo-conductual', m: 'antes', d: 'Separar lo que pasó de lo que te dijiste sobre eso. Muchas veces lo que más duele es la interpretación.', priv: true },
        { id: 'darse', e: '👁️', n: 'Me doy cuenta', esc: 'Gestalt', m: 'antes', d: 'Volver al presente: qué pasa en tu cuerpo, de qué te hacés cargo y qué te quedó sin decir.', priv: true },
        { id: 'dearman', e: '🎯', n: 'Pedir algo difícil', esc: 'DBT · DEAR MAN', m: 'antes', d: 'Una receta para pedir lo que necesitás con claridad y sin romper el vínculo.' },
        { id: 'calma', e: '🆘', n: 'Bajar la intensidad', esc: 'DBT · STOP, TIPP y mente sabia', m: 'momento', d: 'Para cuando la emoción te pasa por encima: respirar, frenar y volver a tu mente sabia.' },
        { id: 'pelea', e: '🩹', n: 'Después de una pelea', esc: 'Gottman', m: 'despues', d: 'Procesar lo que pasó cuando ya están tranquilos: sin buscar culpables, entendiendo las dos realidades.' },
        { id: 'sueno', e: '🌌', n: 'El sueño detrás del conflicto', esc: 'Gottman', m: 'despues', d: 'Para los temas que vuelven siempre: qué historia y qué sueño hay debajo de cada postura.' },
        { id: 'ciclo', e: '🔄', n: 'Nuestro ciclo', esc: 'Terapia focalizada en las emociones (EFT) y narrativa', m: 'cuidar', d: 'El problema no es el otro: es el baile en el que caen los dos. Pónganle nombre y salgan juntos.' },
        { id: 'aprecios', e: '💚', n: 'Aprecios 5 a 1', esc: 'Gottman', m: 'cuidar', d: 'Las parejas que funcionan tienen cinco gestos positivos por cada roce. Un muro para llenarlo.' },
        { id: 'semanal', e: '📅', n: 'Charla de la semana', esc: 'Gottman · el estado de la unión', m: 'cuidar', d: 'Diez minutos por semana: qué funcionó, qué aprecio, qué me pesó y qué necesito.' },
        { id: 'disculpa', e: '🕊️', n: 'Pedir perdón de verdad', esc: 'Los cinco lenguajes de la disculpa', m: 'despues', d: 'Una disculpa que llega: lamentarlo, hacerse cargo, reparar, cambiar y pedir perdón.' },
        { id: 'apego', e: '🧲', n: 'Nuestros estilos de apego', esc: 'Teoría del apego', m: 'cuidar', d: 'Cómo busca cercanía cada uno y cómo se protege cuando tiene miedo. Un test corto y la lectura de los dos.' },
        { id: 'manual', e: '📘', n: 'Manual de uso', esc: 'Para conocerse', m: 'cuidar', d: 'Cómo se nota cuando estoy mal, qué me ayuda, qué no, y cómo me gusta que me pidan perdón.' },
        { id: 'diario', e: '📓', n: 'Mi diario', esc: 'Privado: solo lo ves vos', m: 'cuidar', d: 'Lo que guardaste de "Revisar un pensamiento" y "Me doy cuenta".', priv: true },
    ];
    const MOMENTOS = [['antes', '🌱 Antes de hablar'], ['momento', '🌊 En el momento'], ['despues', '🩹 Después'], ['cuidar', '💞 Para cuidarnos']];

    // ---------------- Coach CNV ----------------
    const REGLAS = [
        [/\b(siempre|nunca|jam[aá]s|todo el tiempo|todos los d[ií]as|cada vez que)\b/i, '🔁 Absolutos', '"Siempre" y "nunca" casi nunca son ciertos y el otro se defiende. Probá con una vez concreta: "el martes, cuando…".'],
        [/\bsos (un|una|muy|re|tan|medio)?\s*\w+/i, '🏷️ Etiqueta', 'Decir cómo "es" el otro es un juicio. Contá qué hizo o dijo, como lo vería una cámara.'],
        [/\b(ego[ií]sta|vag[oa]|loc[oa]|exagerad[oa]|insensible|inmadur[oa]|t[oó]xic[oa]|histéric[oa]|desconsiderad[oa]|irresponsable|controlador[a]?)\b/i, '🏷️ Juicio', 'Esa palabra juzga a la persona. ¿Qué pasó exactamente que te hizo pensar eso?'],
        [/\b(me hac[eé]s sentir|por tu culpa|me hiciste|me hac[eé]s)\b/i, '👉 Culpa', 'Lo que sentís viene de tus necesidades, no de lo que hace el otro. Probá: "cuando pasa X, me siento Y porque necesito Z".'],
        [/\b(ten[eé]s que|deber[ií]as|ten[ií]as que|tendr[ií]as que)\b/i, '📢 Exigencia', 'Una exigencia deja solo dos opciones: obedecer o rebelarse. Convertilo en un pedido: "¿estarías dispuesto/a a…?".'],
        [/\bme siento (ignorad[oa]|abandonad[oa]|manipulad[oa]|rechazad[oa]|traicionad[oa]|usad[oa]|atacad[oa]|juzgad[oa]|presionad[oa]|criticad[oa]|desvalorizad[oa]|invisible|no valorad[oa]|mentid[oa]|engañad[oa])\b/i, '🎭 Pseudo-sentimiento', 'Esa frase habla de lo que el otro te hace. ¿Qué sentís por dentro? Por ejemplo: triste, solo/a, dolido/a, preocupado/a.'],
        [/\bme siento (que|como que)\b/i, '🎭 Pensamiento', '"Me siento que…" suele ser un pensamiento, no un sentimiento. Probá con una emoción: "me siento triste".'],
        [/\b(obvio|obviamente|claramente|es evidente)\b/i, '🧱 Certeza', 'Suena a verdad absoluta. Decí que es tu mirada: "a mí me parece…".'],
        [/!{2,}|\?{2,}|[A-ZÁÉÍÓÚÑ]{5,}/, '🔊 Volumen', 'Los signos repetidos o las mayúsculas se leen como gritos.'],
        [/\S.{8,}\bpero\b/i, '🔀 "Pero" (Gestalt)', 'El "pero" borra lo que dijiste antes. Probá con "y": "te quiero y me dolió".'],
        [/\b(uno se|uno no|uno siente|la gente|cualquiera se)\b/i, '🙋 Primera persona (Gestalt)', 'Decí "yo" en vez de "uno": "yo me siento…". Te hacés cargo y llega más.'],
        [/\b(no te parece que|no ser[ií]a mejor que|por qu[eé] (no|nunca))\b/i, '❓ Pregunta que es opinión (Gestalt)', 'Es una opinión disfrazada de pregunta. Decila directo: "a mí me gustaría que…".'],
        [/\b(seguro que|ya s[eé] que|lo hac[eé]s a prop[oó]sito|lo hiciste a prop[oó]sito|no te importa)/i, '🔮 Lectura de mente (TCC)', 'Estás suponiendo lo que el otro piensa o siente. Mejor preguntá: "¿lo hiciste porque…?".'],
        [/\b(no tiene arreglo|se termin[oó]|nunca vas? a cambiar|es un desastre|no da m[aá]s)/i, '🌪️ Catastrofizar (TCC)', 'Suena a que todo está perdido. Contá lo que pasó esta vez, sin el final trágico.'],
        [/\b(ja ?ja|claro,? como siempre|pobrecit[oa]|qu[eé] novedad|bravo)/i, '😒 Ironía (Gottman)', 'La ironía se siente como desprecio, el jinete más dañino. Decí directo lo que te duele.'],
        [/\b(yo no fui|vos tambi[eé]n|y vos qu|no es mi culpa|no es para tanto)/i, '🛡️ A la defensiva (Gottman)', 'Probá hacerte cargo de una parte, aunque sea chiquita: "tenés razón en que…".'],
    ];
    function coach(texto, paso) {
        const t = texto || '', avisos = REGLAS.filter(([re]) => re.test(t)).map(([, n, d]) => [n, d]);
        if (paso === 'pedido' && t.trim()) {
            if (/\b(que no|dej[aá] de|no (me )?(hagas|digas|vuelvas))\b/i.test(t)) avisos.push(['➕ En positivo', 'Pedí lo que sí querés en lugar de lo que no. "Dejá de…" no dice qué hacer.']);
            if (/\b(m[aá]s|mejor|respet\w*|valor\w*|atenci[oó]n|importancia)\b/i.test(t) && !/\b(hoy|mañana|cuando|los \w+|cada|este|esta|antes|después|a las)\b/i.test(t)) avisos.push(['🎯 Concreto', 'Es un poco vago. ¿Qué acción concreta, y cuándo? Ej: "¿podemos hablar 10 minutos cuando llegues?".']);
            if (!/\?/.test(t)) avisos.push(['🙏 Pedido, no orden', 'Ponelo como pregunta: el otro tiene que poder decir que no.']);
        }
        return avisos;
    }
    const htmlCoach = (av) => av.length ? av.map(([n, d]) => `<div class="lab-aviso"><b>${n}</b> ${esc(d)}</div>`).join('') : '<div class="lab-ok">✨ Se lee claro y sin juicios.</div>';

    // ---------------- Estado ----------------
    const norm = (d) => ({ temas: d.temas || [], acuerdos: d.acuerdos || [], pausa: d.pausa || null, aprecios: d.aprecios || [], semanas: d.semanas || [], ciclo: d.ciclo || {}, apego: d.apego || {}, manual: d.manual || {} });
    let E = norm({});
    let forzar = 0;
    let V = { tab: 'temas', tema: null, filtro: 'todos', paso: 0, herr: null, herrTema: null };
    const BORRADOR = 'labBorrador';
    const borrador = () => { try { return JSON.parse(localStorage.getItem(BORRADOR)) || {}; } catch (e) { return {}; } };
    const guardarBorrador = (b) => localStorage.setItem(BORRADOR, JSON.stringify(b));
    function mensajeCNV(b) {
        const sents = (b.sent || []).join(', '), necs = (b.nec || []).join(' y ');
        let m = '';
        if (b.obs) m += `Cuando ${b.obs.replace(/^cuando\s+/i, '')}`;
        if (sents) m += `${m ? ', ' : ''}me siento ${sents}`;
        if (necs) m += ` porque necesito ${necs}`;
        if (m) m += '.';
        if (b.pedido) m += ` ${b.pedido.trim()}`;
        return m.trim();
    }

    async function cambiar(fn) {
        try {
            await window.runTransaction(window.db, async (tx) => {
                const s = await tx.get(ref());
                const d = s.exists() ? s.data() : {};
                const n = fn(norm(d));
                if (n) tx.set(ref(), n, { merge: true });
            });
            // Lo propio se ve enseguida aunque haya un campo de texto con foco.
            forzar = Date.now();
            const a = document.activeElement; if (a && cont() && cont().contains(a) && a.blur) a.blur();
            return true;
        } catch (e) { console.warn('Laboratorio: no se pudo guardar', e); alert('No se pudo guardar. Revisá la conexión.'); return false; }
    }
    const aTema = (id, msg) => conTema(id, (t) => {
        const n = { ...t, actualizado: Date.now(), estado: t.estado === 'guardado' ? 'abierto' : t.estado, mensajes: [...(t.mensajes || []), { quien: yo(), ts: Date.now(), ...msg }] };
        if (t.fase === 'libre') Object.assign(n, { fase: 'escuchar', habla: yo(), escucha: otro() });
        return n;
    });
    async function abrirTema({ titulo, categoria, texto, partes, termo, tipo }) {
        const id = nuevoId(), ahora = Date.now();
        const ok = await cambiar((d) => ({ temas: [...d.temas, { id, titulo, categoria: categoria || 'otro', autor: yo(), creado: ahora, actualizado: ahora, estado: 'abierto', fase: 'escuchar', habla: yo(), escucha: otro(), termo: { [yo()]: termo || 5 }, mensajes: [{ quien: yo(), tipo: tipo || 'plantea', texto: texto || '', partes, ts: ahora }], propuestas: [] }].slice(-60) }));
        if (!ok) return null;
        V.tab = 'temas'; V.tema = id; V.herr = null;
        if (typeof registrarEvento === 'function') registrarEvento('laboratorio', `${nombre(yo())} abrió un tema en el Laboratorio`);
        if (window.sfx && window.sfx.acierto) window.sfx.acierto();
        render();
        return id;
    }
    const conTema = (id, fn) => cambiar((d) => { const i = d.temas.findIndex((t) => t.id === id); if (i < 0) return null; const t = fn({ ...d.temas[i] }); if (!t) return null; d.temas[i] = t; return { temas: d.temas }; });

    // ---------------- Render ----------------
    const cont = () => document.getElementById('contenido-laboratorio');
    function render() {
        const c = cont(); if (!c) return;
        const foco = document.activeElement && document.activeElement.id;
        const tabs = [['temas', '🗂️ Temas'], ['preparar', '✍️ Preparar'], ['herramientas', '🧰 Herramientas'], ['acuerdos', '🤝 Acuerdos'], ['guia', '📖 Guía']];
        let cuerpo = V.tab === 'preparar' ? vistaPreparar() : V.tab === 'herramientas' ? vistaHerramientas() : V.tab === 'acuerdos' ? vistaAcuerdos() : V.tab === 'guia' ? vistaGuia() : V.tema ? vistaTema() : vistaTemas();
        c.innerHTML = `<div class="lab">
            <div class="lab-cabecera"><div class="lab-titulo">🧪 Laboratorio de Conversaciones</div>
                <div class="lab-sub">Para hablar lo difícil con cuidado: decir lo que sentimos y necesitamos, y escucharnos de verdad.</div></div>
            ${bannerPausa()}
            <div class="lab-tabs">${tabs.map(([id, t]) => `<button class="lab-tab ${V.tab === id ? 'activa' : ''}" onclick="lab.tab('${id}')">${t}</button>`).join('')}</div>
            ${cuerpo}</div>`;
        if (foco) { const el = document.getElementById(foco); if (el) { el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); } }
        respiracion(V.tab === 'herramientas' && V.herr === 'calma');
    }
    // Texto guía del círculo de respiración (4 inhalar, 2 sostener, 6 exhalar).
    let timerResp = null;
    function respiracion(activa) {
        clearInterval(timerResp); timerResp = null;
        if (!activa) return;
        const t0 = Date.now();
        const paso = () => { const el = document.getElementById('lab-resp-txt'); if (!el) { clearInterval(timerResp); return; } const s = ((Date.now() - t0) / 1000) % 12; el.textContent = s < 4 ? `Inhalá ${Math.ceil(4 - s)}` : s < 6 ? 'Sostené' : `Exhalá ${Math.ceil(12 - s)}`; };
        paso(); timerResp = setInterval(paso, 250);
    }
    function bannerPausa() {
        const p = E.pausa;
        if (!p || p.hasta < Date.now()) return `<button class="lab-btn-pausa" onclick="lab.pausa()">⏸️ Necesito una pausa</button>`;
        const min = Math.ceil((p.hasta - Date.now()) / 60000);
        return `<div class="lab-pausa"><div class="lab-respira"></div><div><b>⏸️ ${esc(nombre(p.quien))} pidió una pausa</b><div>Faltan ${min} min. Respiren: inhalar 4, sostener 4, exhalar 6. No es irse: es volver mejor.</div>
            <button class="lab-btn chico secundario" onclick="lab.h('calma')">🆘 Herramientas para bajar</button>
            ${p.quien === yo() ? `<button class="lab-btn chico" onclick="lab.finPausa()">Ya estoy listo/a para volver</button>` : ''}</div></div>`;
    }
    function vistaTemas() {
        const filtros = [['todos', 'Todos'], ['abierto', 'Abiertos'], ['acuerdo', 'Con acuerdo'], ['guardado', 'Guardados']];
        const lista = E.temas.filter((t) => V.filtro === 'todos' ? t.estado !== 'guardado' : t.estado === V.filtro).sort((a, b) => (b.actualizado || 0) - (a.actualizado || 0));
        const porCat = {};
        lista.forEach((t) => { (porCat[t.categoria] = porCat[t.categoria] || []).push(t); });
        const tarjeta = (t) => {
            const pend = pendienteDe(t);
            return `<button class="lab-tema-tarjeta ${pend === yo() ? 'me-toca' : ''}" onclick="lab.abrir('${t.id}')">
                <div class="lab-tema-tit">${esc(t.titulo)}</div>
                <div class="lab-tema-meta">${esc(nombre(t.autor))} · ${hace(t.actualizado || t.creado)} · ${(t.mensajes || []).length} mensajes ${t.estado === 'acuerdo' ? '· 🤝 acuerdo' : ''}</div>
                ${pend === yo() ? '<div class="lab-me-toca">👉 Te toca</div>' : ''}</button>`;
        };
        const hoyISO = new Date().toISOString().slice(0, 10), sem = semanaClave(), hoy = [];
        if (!E.semanas.some((s) => s.semana === sem && s.quien === yo())) hoy.push(`<button class="lab-chip" onclick="lab.h('semanal')">📅 ${E.semanas.some((s) => s.semana === sem && s.quien === otro()) ? `${esc(nombre(otro()))} ya hizo la charla de la semana` : 'Charla de la semana'}</button>`);
        const venc = E.acuerdos.filter((a) => a.revisar && a.revisar <= hoyISO).length;
        if (venc) hoy.push(`<button class="lab-chip" onclick="lab.tab('acuerdos')">⏰ ${venc} acuerdo${venc > 1 ? 's' : ''} para revisar</button>`);
        if (!E.aprecios.some((a) => a.quien === yo() && Date.now() - a.ts < 864e5)) hoy.push(`<button class="lab-chip" onclick="lab.h('aprecios')">💚 Dejale un aprecio a ${esc(nombre(otro()))}</button>`);
        const nuevos = E.aprecios.filter((a) => a.quien === otro() && Date.now() - a.ts < 3 * 864e5 && !a.corazon).length;
        if (nuevos) hoy.push(`<button class="lab-chip" onclick="lab.h('aprecios')">💌 ${esc(nombre(otro()))} te dejó ${nuevos} aprecio${nuevos > 1 ? 's' : ''}</button>`);
        if (!E.manual[yo()]) hoy.push(`<button class="lab-chip" onclick="lab.h('manual')">📘 Escribir tu manual de uso</button>`);
        if (!E.ciclo[yo()]) hoy.push(`<button class="lab-chip" onclick="lab.h('ciclo')">🔄 Completar "Nuestro ciclo"</button>`);
        return `${hoy.length ? `<div class="lab-hoy"><div class="lab-cat-tit">✨ Para hoy</div><div class="lab-grupo">${hoy.join('')}</div></div>` : ''}
            <div class="lab-filtros">${filtros.map(([id, t]) => `<button class="lab-chip ${V.filtro === id ? 'activa' : ''}" onclick="lab.filtro('${id}')">${t}</button>`).join('')}</div>
            <button class="lab-btn grande" onclick="lab.tab('preparar')">✍️ Quiero hablar de algo</button>
            ${lista.length ? Object.entries(porCat).map(([cat, ts]) => { const C = catDe(cat); return `<div class="lab-cat"><div class="lab-cat-tit">${C[1]} ${C[2]}</div>${ts.map(tarjeta).join('')}</div>`; }).join('')
                : `<div class="lab-vacio">${V.filtro === 'todos' ? 'No hay temas abiertos. Cuando algo les pese, empiecen por "Preparar": ordenar lo que uno siente antes de hablar ya cambia mucho la charla.' : 'Nada por acá.'}</div>`}`;
    }
    // Quién tiene que hacer algo en un tema.
    function pendienteDe(t) {
        if (t.estado === 'guardado') return null;
        if (t.fase === 'escuchar') return t.escucha;
        if (t.fase === 'confirmar') return t.habla;
        return null;
    }
    function burbuja(m) {
        const tipos = { plantea: '🗣️ Plantea', refleja: '🪞 Refleja', confirma: '💚 Confirma', aclara: '🔁 Aclara', responde: '🗣️ Responde', repara: '🩹 Reparación', nota: '📝 Nota', acuerdo: '🤝 Propone acuerdo', procesa: '🩹 Después de la pelea', sueno: '🌌 El sueño detrás', disculpa: '🕊️ Pide perdón' };
        return `<div class="lab-msg ${m.quien === yo() ? 'mio' : 'suyo'} t-${m.tipo} ${Date.now() - m.ts < 4000 ? 'nuevo' : ''}"><div class="lab-msg-cab">${tipos[m.tipo] || ''} · ${esc(nombre(m.quien))} · ${hace(m.ts)}</div>
            ${m.partes && m.partes.length ? m.partes.map(([k, v]) => `<div>${k ? `<b>${esc(k)}</b> ` : ''}${esc(v)}</div>`).join('') : `<div>${esc(m.texto)}</div>`}</div>`;
    }
    function vistaTema() {
        const t = E.temas.find((x) => x.id === V.tema);
        if (!t) { V.tema = null; return vistaTemas(); }
        const C = catDe(t.categoria), term = t.termo || {};
        let accion = '';
        if (t.estado === 'guardado') accion = `<div class="lab-vacio">Este tema está guardado. <button class="lab-btn chico" onclick="lab.estado('${t.id}','abierto')">Reabrir</button></div>`;
        else if (t.fase === 'escuchar' && t.escucha === yo()) {
            accion = `<div class="lab-paso"><div class="lab-paso-tit">👂 Te toca escuchar a ${esc(nombre(t.habla))}</div>
                <div class="texto-tenue">Antes de responder, mostrale que lo/la entendiste. No hace falta estar de acuerdo: solo entender. Con suavidad, interés y sin defenderte (GIVE, de DBT).</div>
                <label>🪞 Reflejar: lo que te escuché decir es…<textarea id="lab-r1" rows="2" placeholder="Con tus palabras, sin agregar ni interpretar"></textarea></label>
                <label>✅ Validar: tiene sentido para mí porque…<textarea id="lab-r2" rows="2" placeholder="Qué parte de lo que dice entendés desde su lugar"></textarea></label>
                <div class="lab-grupo"><span class="texto-tenue">Ayuda para validar (DBT):</span>${VALIDAR.map((v, i) => `<button class="lab-chip" onclick="lab.insertar('lab-r2', ${i})">${v}</button>`).join('')}</div>
                <label>💗 Empatizar: imagino que te sentís…<textarea id="lab-r3" rows="2" placeholder="Nombrá lo que crees que siente y necesita"></textarea></label>
                <button class="lab-btn" onclick="lab.reflejar('${t.id}')">Enviar mi reflejo</button></div>`;
        } else if (t.fase === 'confirmar' && t.habla === yo()) {
            accion = `<div class="lab-paso"><div class="lab-paso-tit">💚 ¿Te sentiste entendido/a?</div>
                <button class="lab-btn" onclick="lab.confirmar('${t.id}', true)">Sí, me entendiste</button>
                <label>Casi: te aclaro…<textarea id="lab-aclara" rows="2" placeholder="Lo que faltó o se entendió distinto"></textarea></label>
                <button class="lab-btn secundario" onclick="lab.confirmar('${t.id}', false)">Enviar aclaración</button></div>`;
        } else if (t.fase === 'libre') {
            accion = `<div class="lab-paso"><div class="lab-paso-tit">🔄 Ahora cualquiera puede plantear su parte</div>
                <div class="texto-tenue">El que responde también usa CNV, y el otro escucha y refleja.</div>
                <textarea id="lab-resp" rows="3" placeholder="Cuando…, me siento…, porque necesito… ¿Estarías dispuesto/a a…?" oninput="lab.coachEn('lab-resp','lab-resp-coach')"></textarea>
                <div id="lab-resp-coach"></div>
                <button class="lab-btn" onclick="lab.responder('${t.id}')">Plantear mi parte</button></div>`;
        } else {
            accion = `<div class="lab-espera">⏳ Esperando a ${esc(nombre(pendienteDe(t)))}…</div>`;
        }
        const termo = (q) => `<div class="lab-termo"><span>${esc(nombre(q))}</span><input type="range" min="1" max="10" value="${term[q] || 5}" ${q === yo() ? `onchange="lab.termo('${t.id}', this.value)"` : 'disabled'} aria-label="Intensidad de ${esc(nombre(q))}"><b class="t${term[q] >= 8 ? 'alto' : term[q] >= 5 ? 'medio' : 'bajo'}">${term[q] || '–'}</b></div>`;
        const alto = Math.max(term.nico || 0, term.carito || 0) >= 8;
        return `<button class="lab-volver" onclick="lab.abrir(null)">← Temas</button>
            <div class="lab-tema-cab"><div class="lab-cat-tit">${C[1]} ${C[2]}</div><div class="lab-tema-tit grande">${esc(t.titulo)}</div></div>
            <details class="lab-caja" ${alto ? 'open' : ''}><summary>🌡️ ¿Cuánto les mueve esto ahora? (1 a 10)</summary>${termo(yo())}${termo(otro())}
                ${alto ? '<div class="lab-aviso"><b>🌊 Intensidad alta</b> Con 8 o más el cuerpo entra en modo defensa y cuesta escuchar. Consideren una pausa de 20 minutos y volver. <button class="lab-btn chico secundario" onclick="lab.h(\'calma\')">🆘 Bajar la intensidad</button></div>' : ''}</details>
            <div class="lab-hilo">${(t.mensajes || []).map(burbuja).join('')}</div>
            ${accion}
            <details class="lab-caja"><summary>🧰 Herramientas para este tema</summary><div class="lab-grupo">
                <button class="lab-chip" onclick="lab.h('pelea', '${t.id}')">🩹 Procesar después de una pelea</button>
                <button class="lab-chip" onclick="lab.h('sueno', '${t.id}')">🌌 El sueño detrás del conflicto</button>
                <button class="lab-chip" onclick="lab.h('disculpa', '${t.id}')">🕊️ Pedir perdón</button>
                <button class="lab-chip" onclick="lab.h('calma')">🆘 Bajar la intensidad</button>
                <button class="lab-chip" onclick="lab.h('pensamiento')">🧠 Revisar lo que pienso</button></div></details>
            <details class="lab-caja"><summary>🩹 Frases de reparación</summary><div class="lab-reparar">${REPARACION.map((f, i) => `<button class="lab-chip" onclick="lab.reparar('${t.id}', ${i})">${esc(f)}</button>`).join('')}</div></details>
            <details class="lab-caja"><summary>🤝 Proponer un acuerdo</summary>
                <textarea id="lab-acuerdo" rows="2" placeholder="Ej: Los domingos a la noche planificamos juntos la semana."></textarea>
                <label class="lab-fila">Revisarlo el <input type="date" id="lab-revisar"></label>
                <button class="lab-btn" onclick="lab.proponerAcuerdo('${t.id}')">Proponer</button>
                ${(t.propuestas || []).filter((p) => !p.aceptado).map((p) => `<div class="lab-propuesta"><div>${esc(p.texto)}</div><div class="texto-tenue">Propuso ${esc(nombre(p.quien))}${p.revisar ? ' · revisar el ' + p.revisar.split('-').reverse().join('/') : ''}</div>
                    ${p.quien !== yo() ? `<button class="lab-btn chico" onclick="lab.aceptar('${t.id}','${p.id}')">Acepto 💚</button>` : '<div class="texto-tenue">Esperando que el otro acepte</div>'}</div>`).join('')}</details>
            <div class="lab-acciones-tema">${t.estado !== 'guardado' ? `<button class="lab-chip" onclick="lab.estado('${t.id}','guardado')">📦 Guardar tema (ya está hablado)</button>` : ''}</div>`;
    }
    function vistaPreparar() {
        const b = borrador(), pasos = ['Observación', 'Sentimiento', 'Necesidad', 'Pedido', 'Enviar'];
        const p = V.paso;
        const barra = `<div class="lab-pasos">${pasos.map((n, i) => `<button class="lab-paso-pt ${i === p ? 'activo' : i < p ? 'hecho' : ''}" onclick="lab.paso(${i})"><span>${i + 1}</span>${n}</button>`).join('')}</div>`;
        let cuerpo = '';
        if (p === 0) cuerpo = `<div class="lab-paso"><div class="lab-paso-tit">👀 ¿Qué pasó? Como lo grabaría una cámara</div>
            <div class="texto-tenue">Hechos concretos, sin interpretar ni juzgar. Un momento puntual, no "siempre".</div>
            ${b.notaGestalt ? `<div class="lab-info">👁️ De "Me doy cuenta": ${esc(b.notaGestalt)}</div>` : ''}
            <textarea id="lab-obs" rows="3" placeholder="Ej: cuando el sábado miraste el celular mientras te contaba lo del trabajo" oninput="lab.campo('obs', this.value); lab.coachEn('lab-obs','lab-obs-coach')">${esc(b.obs || '')}</textarea>
            <div id="lab-obs-coach">${b.obs ? htmlCoach(coach(b.obs)) : ''}</div></div>`;
        else if (p === 1) cuerpo = `<div class="lab-paso"><div class="lab-paso-tit">💗 ¿Qué sentís?</div><div class="texto-tenue">Elegí una o dos. Son emociones tuyas, no lo que el otro "te hace".</div>
            ${Object.entries(SENTIMIENTOS).map(([g, grupos]) => `<div class="lab-grupo-tit">${g}</div>${grupos.map(([n, ls]) => `<div class="lab-grupo"><span>${n}</span>${ls.map((s) => `<button class="lab-chip ${(b.sent || []).includes(s) ? 'activa' : ''}" onclick="lab.alternar('sent', '${s}')">${s}</button>`).join('')}</div>`).join('')}`).join('')}</div>`;
        else if (p === 2) cuerpo = `<div class="lab-paso"><div class="lab-paso-tit">🌱 ¿Qué necesitás?</div><div class="texto-tenue">Detrás de cada sentimiento hay una necesidad. Es universal: no depende de una persona ni de una acción.</div>
            ${NECESIDADES.map(([n, ls]) => `<div class="lab-grupo"><span>${n}</span>${ls.map((s) => `<button class="lab-chip ${(b.nec || []).includes(s) ? 'activa' : ''}" onclick="lab.alternar('nec', '${s}')">${s}</button>`).join('')}</div>`).join('')}</div>`;
        else if (p === 3) cuerpo = `<div class="lab-paso"><div class="lab-paso-tit">🙏 ¿Qué le pedís?</div><div class="texto-tenue">Algo concreto, en positivo, posible y que se pueda responder con un no.</div>
            <textarea id="lab-pedido" rows="2" placeholder="Ej: ¿Podemos dejar los celulares cuando cenamos?" oninput="lab.campo('pedido', this.value); lab.coachEn('lab-pedido','lab-pedido-coach','pedido')">${esc(b.pedido || '')}</textarea>
            <div id="lab-pedido-coach">${b.pedido ? htmlCoach(coach(b.pedido, 'pedido')) : ''}</div></div>`;
        else cuerpo = `<div class="lab-paso"><div class="lab-paso-tit">📨 Así queda</div>
            <div class="lab-mensaje-final" id="lab-final">${esc(mensajeCNV(b)) || '<span class="texto-tenue">Completá los pasos anteriores.</span>'}</div>
            <div id="lab-final-coach">${mensajeCNV(b) ? htmlCoach(coach(mensajeCNV(b))) : ''}</div>
            <label>Título del tema<input type="text" id="lab-titulo" maxlength="80" value="${esc(b.titulo || '')}" placeholder="Ej: El celular en la cena" oninput="lab.campo('titulo', this.value)"></label>
            <label>Categoría<select id="lab-cat" onchange="lab.campo('categoria', this.value)">${CATEGORIAS.map(([id, e, n]) => `<option value="${id}" ${b.categoria === id ? 'selected' : ''}>${e} ${n}</option>`).join('')}</select></label>
            <label class="lab-fila">🌡️ ¿Cuánto te mueve? <input type="range" min="1" max="10" value="${b.termo || 5}" oninput="lab.campo('termo', +this.value); this.nextElementSibling.textContent=this.value"><b>${b.termo || 5}</b></label>
            <div class="lab-botones"><button class="lab-btn" onclick="lab.enviarTema()">Abrir el tema con ${esc(nombre(otro()))}</button>
            <button class="lab-btn secundario" onclick="lab.borrarBorrador()">Borrar borrador</button></div>
            <div class="texto-tenue lab-ayuda">El borrador queda solo en tu celular hasta que lo envíes. Podés armarlo y mandarlo más tarde.</div></div>`;
        const nav = `<div class="lab-botones">${p > 0 ? `<button class="lab-btn secundario" onclick="lab.paso(${p - 1})">← Atrás</button>` : ''}${p < 4 ? `<button class="lab-btn" onclick="lab.paso(${p + 1})">Siguiente →</button>` : ''}</div>`;
        const vista = p < 4 && mensajeCNV(b) ? `<div class="lab-preview"><span class="texto-tenue">Va quedando:</span> ${esc(mensajeCNV(b))}</div>` : '';
        return barra + cuerpo + vista + nav;
    }
    function vistaAcuerdos() {
        const hoy = new Date().toISOString().slice(0, 10);
        const ls = [...E.acuerdos].sort((a, b) => (a.revisar || '9') < (b.revisar || '9') ? -1 : 1);
        return ls.length ? ls.map((a) => {
            const T = E.temas.find((t) => t.id === a.tema), vence = a.revisar && a.revisar <= hoy;
            return `<div class="lab-acuerdo ${vence ? 'vence' : ''}"><div class="lab-acuerdo-txt">🤝 ${esc(a.texto)}</div>
                <div class="texto-tenue">${T ? esc(catDe(T.categoria)[1] + ' ' + T.titulo) + ' · ' : ''}acordado ${hace(a.ts)}${a.revisar ? ` · ${vence ? '⏰ toca revisarlo' : 'revisar el ' + a.revisar.split('-').reverse().join('/')}` : ''}</div>
                <div class="lab-botones"><button class="lab-chip" onclick="lab.revisado('${a.id}', 'bien')">💚 Funciona</button><button class="lab-chip" onclick="lab.revisado('${a.id}', 'ajustar')">🔧 Hay que ajustarlo</button>${T ? `<button class="lab-chip" onclick="lab.tab('temas'); lab.abrir('${T.id}')">Ver tema</button>` : ''}</div>
                ${a.ultimaRevision ? `<div class="texto-tenue">Última revisión: ${a.ultimaRevision === 'bien' ? '💚 funciona' : '🔧 ajustar'}</div>` : ''}</div>`;
        }).join('') : '<div class="lab-vacio">Todavía no hay acuerdos. Se proponen desde cada tema.</div>';
    }
    // ---------------- Herramientas: utilidades ----------------
    const hb = (h) => { try { return JSON.parse(localStorage.getItem('labH_' + h)) || {}; } catch (e) { return {}; } };
    const hs = (h, b) => localStorage.setItem('labH_' + h, JSON.stringify(b));
    const diario = () => { try { return JSON.parse(localStorage.getItem('labDiario')) || []; } catch (e) { return []; } };
    const campoH = (h, k, label, ph, rows, paso) => {
        const v = hb(h)[k] || '', conCoach = paso !== undefined;
        return `<label><span>${label}</span><textarea id="lab-h-${k}" rows="${rows || 2}" placeholder="${esc(ph)}" oninput="lab.hc('${h}','${k}',this.value${conCoach ? `,'${paso}'` : ''})">${esc(v)}</textarea></label>
            ${conCoach ? `<div id="lab-h-${k}-coach">${v.trim() ? htmlCoach(coach(v, paso)) : ''}</div>` : ''}`;
    };
    const chipsH = (h, k, max) => `<div class="lab-grupo">${OPC[h + '.' + k].map((o, i) => `<button class="lab-chip ${(hb(h)[k] || []).includes(o) ? 'activa' : ''}" onclick="lab.ha('${h}','${k}',${i},${max || 3})">${esc(o)}</button>`).join('')}</div>`;
    const rangoH = (h, k, label) => { const v = hb(h)[k] || 5; return `<label class="lab-fila">${label} <input type="range" min="1" max="10" value="${v}" oninput="lab.hc('${h}','${k}',+this.value); this.nextElementSibling.textContent=this.value"><b>${v}</b></label>`; };
    const selTema = (h) => {
        const b = hb(h), sel = b.tema || V.herrTema || 'nuevo', abiertos = E.temas.filter((t) => t.estado !== 'guardado');
        return `<label>¿Sobre qué tema?<select onchange="lab.hc('${h}','tema',this.value); lab.h('${h}')">
            ${abiertos.map((t) => `<option value="${t.id}" ${sel === t.id ? 'selected' : ''}>${catDe(t.categoria)[1]} ${esc(t.titulo)}</option>`).join('')}
            <option value="nuevo" ${sel === 'nuevo' || !abiertos.some((t) => t.id === sel) ? 'selected' : ''}>✨ Un tema nuevo</option></select></label>
            ${sel === 'nuevo' || !abiertos.some((t) => t.id === sel) ? `<label>Título del tema nuevo<input type="text" maxlength="80" value="${esc(b.titulo || '')}" oninput="lab.hc('${h}','titulo',this.value)" placeholder="Ej: Lo del sábado"></label>` : ''}`;
    };
    const tarjetas = (ls) => `<div class="lab-tarjetas">${ls.map(([l, t, d]) => `<div class="lab-tarjeta"><div class="lab-tarjeta-l">${l}</div><div><b>${t}</b><div>${d}</div></div></div>`).join('')}</div>`;
    const info = (t) => `<div class="lab-info">${t}</div>`;
    function semanaClave(d) {
        d = d || new Date();
        const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), dia = t.getUTCDay() || 7;
        t.setUTCDate(t.getUTCDate() + 4 - dia);
        const y = t.getUTCFullYear();
        return `${y}-S${Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)}`;
    }
    function mensajeDM(b) {
        const s = (x) => (x || '').trim();
        const n = s(b.N).replace(/^si no te sirve as[ií],?\s*/i, '');
        return [s(b.D), s(b.E), s(b.A), s(b.R), n ? `Si no te sirve así, ${n}` : ''].filter(Boolean).join(' ');
    }
    const PREV = { dearman: mensajeDM };
    function avisosDisculpa(b) {
        const todo = ['lamento', 'cargo', 'reparar', 'cambio', 'pido'].map((k) => b[k] || '').join(' '), av = [];
        if (/perd[oó]n si te|si te (ofend|molest|lastim)/i.test(todo)) av.push(['⚠️ "Perdón si…"', 'El "si" pone en duda que te hayan herido. Mejor: "perdón por…".']);
        if (/que te hayas sentido|que lo hayas tomado/i.test(todo)) av.push(['⚠️ El problema no es que se haya sentido así', 'Hacete cargo de lo que hiciste, no de cómo lo tomó el otro.']);
        if (/\bpero\b/i.test(todo)) av.push(['⚠️ "Pero"', 'Un "pero" en una disculpa la borra. Las explicaciones, después y si te las piden.']);
        return av.map(([n, d]) => `<div class="lab-aviso"><b>${n}</b> ${esc(d)}</div>`).join('');
    }
    function sugerirDist(t) { return DISTORSIONES.filter(([, , re]) => re && re.test(t || '')).map((d) => d[0]); }

    // ---------------- Herramientas: vistas ----------------
    function vistaHerramientas() {
        if (V.herr) {
            const H = HERR.find((x) => x.id === V.herr), f = VISTAS_H[V.herr];
            if (H && f) return `<button class="lab-volver" onclick="lab.h(null)">← Herramientas</button>
                <div class="lab-h-cab"><div class="lab-h-emoji">${H.e}</div><div><div class="lab-tema-tit grande">${H.n}</div><div class="lab-escuela">${H.esc}</div></div></div>${f()}`;
        }
        return `<div class="lab-info">Herramientas de distintas escuelas (TCC, DBT, Gestalt, Gottman, EFT) adaptadas para ustedes dos. Usen la que les sirva en el momento.</div>` +
            MOMENTOS.map(([m, t]) => `<div class="lab-cat"><div class="lab-cat-tit">${t}</div><div class="lab-herr-grid">${HERR.filter((x) => x.m === m).map((x) => `<button class="lab-herr" onclick="lab.h('${x.id}')">
                <span class="lab-herr-e">${x.e}</span><span class="lab-herr-n">${x.n}</span><span class="lab-escuela">${x.esc}</span><span class="lab-herr-d">${x.d}</span>${x.priv ? '<span class="lab-priv">🔒 privado</span>' : ''}</button>`).join('')}</div></div>`).join('');
    }
    const VISTAS_H = {
        pensamiento() {
            const b = hb('pensamiento'), sug = sugerirDist(b.pens);
            return `${info('Un pensamiento no es un hecho. Entre lo que pasa y lo que sentimos hay una interpretación, y a veces es más dura que la realidad. Esto queda solo en tu celular.')}
                <div class="lab-paso">${campoH('pensamiento', 'sit', '1️⃣ ¿Qué pasó? (los hechos)', 'Ej: me contestó con un "ok" seco', 2)}
                ${campoH('pensamiento', 'pens', '2️⃣ ¿Qué te dijiste? (el pensamiento automático)', 'Ej: seguro está enojado conmigo, ya no le importo', 2)}
                <div id="lab-h-sug">${sug.length ? `<div class="lab-aviso"><b>👀 Puede haber:</b> ${sug.join(', ')}</div>` : ''}</div>
                ${campoH('pensamiento', 'emo', '3️⃣ ¿Qué sentiste?', 'Ej: angustia, enojo', 1)}
                ${rangoH('pensamiento', 'antes', '¿Cuánto? (1 a 10)')}</div>
                <div class="lab-paso"><div class="lab-paso-tit">4️⃣ ¿Qué trampas del pensamiento ves?</div>${chipsH('pensamiento', 'dist', 4)}
                ${(b.dist || []).map((n) => { const d = DISTORSIONES.find((x) => x[0] === n); return d ? `<div class="texto-tenue">${d[0]}: ${d[1]}</div>` : ''; }).join('')}</div>
                <div class="lab-paso">${campoH('pensamiento', 'favor', '5️⃣ ¿Qué hechos lo apoyan?', 'Solo hechos, no sensaciones', 2)}
                ${campoH('pensamiento', 'contra', '6️⃣ ¿Qué hechos no encajan?', 'Ej: ayer me escribió que me extrañaba', 2)}
                ${campoH('pensamiento', 'alt', '7️⃣ Un pensamiento más equilibrado', '¿Qué le dirías a un amigo/a que piensa esto? ¿Hay otra explicación?', 3)}
                ${rangoH('pensamiento', 'despues', 'Ahora, ¿cuánto lo sentís?')}
                ${b.antes && b.despues ? `<div class="lab-ok">${b.despues < b.antes ? `💙 Bajó de ${b.antes} a ${b.despues}.` : 'Está bien si no bajó: a veces lo que sentimos necesita ser dicho. Probá llevarlo a "Preparar".'}</div>` : ''}</div>
                <div class="lab-botones"><button class="lab-btn" onclick="lab.guardarDiario('pensamiento')">📓 Guardar en mi diario</button><button class="lab-btn secundario" onclick="lab.hBorrar('pensamiento')">Empezar de nuevo</button></div>`;
        },
        darse() {
            return `${info('En Gestalt, darse cuenta es el primer paso para cambiar: notar qué pasa ahora, en vos, antes de explicarlo o justificarlo. Esto queda solo en tu celular.')}
                <div class="lab-paso"><div class="lab-paso-tit">👁️ Ahora, en este momento, me doy cuenta de…</div>
                <div class="texto-tenue">En mi cuerpo:</div>${chipsH('darse', 'cuerpo', 4)}
                ${campoH('darse', 'siento', 'En lo que siento', 'Ahora me doy cuenta de que siento…', 2)}
                ${campoH('darse', 'imagino', 'En lo que imagino (y quizás no es real)', 'Me imagino que vos…', 2)}</div>
                <div class="lab-paso"><div class="lab-paso-tit">🙋 Me hago cargo</div>
                <div class="texto-tenue">Escribí una frase como te sale, con "vos" o "me hacés", y después decila desde el "yo".</div>
                ${campoH('darse', 'vos', 'Como me sale', 'Ej: vos me hacés sentir que no importo', 2)}
                ${campoH('darse', 'yo', 'Desde el yo', 'Ej: yo me siento poco importante y necesito sentirme elegida', 2, '')}</div>
                <div class="lab-paso"><div class="lab-paso-tit">✉️ Lo que quedó sin decir</div>
                <div class="texto-tenue">Una carta que no vas a mandar. Lo que quedó pendiente se queda dando vueltas hasta que se dice, aunque sea acá.</div>
                ${campoH('darse', 'carta', 'Lo que te quiero decir es…', 'Sin filtro: es solo para vos', 4)}
                ${campoH('darse', 'escuchar', '¿Qué necesitarías escuchar?', 'Ej: que me digas que no estoy sola en esto', 2)}</div>
                <div class="lab-botones"><button class="lab-btn" onclick="lab.guardarDiario('darse')">📓 Guardar en mi diario</button><button class="lab-btn secundario" onclick="lab.aPreparar()">✍️ Llevarlo a una charla</button></div>`;
        },
        dearman() {
            const b = hb('dearman');
            return `${info('Una receta de la Terapia Dialéctico Conductual para pedir algo difícil: clara, firme y cuidando el vínculo.')}
                <div class="lab-paso"><div class="lab-paso-tit">Primero: ¿qué es lo más importante para vos acá?</div>${chipsH('dearman', 'obj', 2)}
                <div class="texto-tenue">${(b.obj || []).includes(OBJETIVOS[1]) ? 'Si lo más importante es la relación, cuidá el tono y estate dispuesto/a a ceder en la forma.' : (b.obj || []).includes(OBJETIVOS[2]) ? 'Si es tu autorrespeto, no pidas perdón por pedir y sé fiel a tus valores.' : 'Saber qué priorizás te ayuda a decidir cuánto insistir y cuánto ceder.'}</div></div>
                <div class="lab-paso">${campoH('dearman', 'D', '<b>D</b> · Describí los hechos', 'Ej: Esta semana cociné yo los cinco días.', 2, '')}
                ${campoH('dearman', 'E', '<b>E</b> · Expresá lo que sentís', 'Ej: Me siento cansada y un poco sola con la casa.', 2, '')}
                ${campoH('dearman', 'A', '<b>A</b> · Afirmá: pedí claro', 'Ej: ¿Podés hacerte cargo de la cena martes y jueves?', 2, 'pedido')}
                ${campoH('dearman', 'R', '<b>R</b> · Reforzá: por qué les haría bien', 'Ej: Así llego con más ganas de estar con vos a la noche.', 2)}
                ${tarjetas([['M', 'Mantenete en foco', 'Si la charla se va a otro tema o aparece un ataque, volvé con calma a tu pedido ("disco rayado").'], ['A', 'Aparentá confianza', 'Tono tranquilo, mirada a los ojos, sin pedir perdón por pedir.']])}
                ${campoH('dearman', 'N', '<b>N</b> · Negociá: si no le sirve así…', 'Ej: podemos turnarnos semana por medio', 2)}</div>
                ${tarjetas([['G', 'Gentil', 'Sin ataques, amenazas ni juicios.'], ['I', 'Interesado/a', 'Escuchá su punto de vista, sin interrumpir.'], ['V', 'Validá', 'Reconocé lo que siente: "entiendo que estás con mucho trabajo".'], ['E', 'Con liviandad', 'Una sonrisa o un poco de humor ayudan.']])}
                <div class="lab-paso"><div class="lab-paso-tit">📨 Así queda</div><div class="lab-mensaje-final" id="lab-h-prev">${esc(mensajeDM(b)) || '<span class="texto-tenue">Completá los pasos de arriba.</span>'}</div>
                <label>Título del tema<input type="text" maxlength="80" value="${esc(b.titulo || '')}" oninput="lab.hc('dearman','titulo',this.value)" placeholder="Ej: La cena entre semana"></label>
                <label>Categoría<select onchange="lab.hc('dearman','categoria',this.value)">${CATEGORIAS.map(([id, e, n]) => `<option value="${id}" ${b.categoria === id ? 'selected' : ''}>${e} ${n}</option>`).join('')}</select></label>
                <div class="lab-botones"><button class="lab-btn" onclick="lab.enviarDM()">Abrir el tema con ${esc(nombre(otro()))}</button><button class="lab-btn secundario" onclick="lab.hBorrar('dearman')">Borrar</button></div></div>`;
        },
        calma() {
            const b = hb('calma');
            return `${info('Con la emoción muy alta el cuerpo entra en modo pelea o huida y nadie puede escuchar. Primero bajar, después hablar.')}
                <div class="lab-paso">${rangoH('calma', 'antes', '🌡️ ¿Cuánto estás ahora?')}</div>
                <div class="lab-respiracion"><div class="lab-resp-circulo"><span id="lab-resp-txt">Inhalá</span></div>
                <div class="texto-tenue">Respiración pausada: inhalá 4, sostené 2, exhalá 6. Exhalar más largo que inhalar baja el pulso. Hacelo un par de minutos.</div></div>
                <div class="lab-paso"><div class="lab-paso-tit">✋ STOP</div>${tarjetas([['S', 'Stop: frená', 'No contestes ni actúes todavía. Quedate quieto/a un momento.'], ['T', 'Tomá distancia', 'Un paso atrás, literal: otra habitación, una respiración.'], ['O', 'Observá', '¿Qué pasa en tu cuerpo? ¿Qué pensás? ¿Qué está pasando de verdad?'], ['P', 'Procedé con mente sabia', '¿Qué me acerca a lo que quiero de esta relación?']])}</div>
                <div class="lab-paso"><div class="lab-paso-tit">🧊 TIPP: para bajar rápido</div>${tarjetas([['🧊', 'Temperatura', 'Agua fría en la cara 30 segundos: activa un reflejo que baja el pulso.'], ['🏃', 'Ejercicio intenso', '5 minutos de saltos, escaleras o caminar rápido.'], ['🌬️', 'Respiración pausada', 'La del círculo de arriba.'], ['💪', 'Relajación', 'Apretá puños, hombros y cara 5 segundos y soltá. Repetí.']])}</div>
                <div class="lab-paso"><div class="lab-paso-tit">🔄 Acción opuesta</div><div class="texto-tenue">Si la emoción no ayuda, hacé lo contrario de lo que te pide:</div>
                ${tarjetas([['😠', 'Enojo pide atacar', 'Alejate con amabilidad, o hacé algo chiquito amable.'], ['😟', 'Miedo pide escapar', 'Acercate y decí lo que te asusta.'], ['😔', 'Vergüenza pide esconderse', 'Mostrate: "me da vergüenza esto".'], ['😢', 'Tristeza pide aislarse', 'Buscá compañía o movete un poco.']])}</div>
                <div class="lab-paso"><div class="lab-paso-tit">🧘 Mente sabia</div><div class="lab-venn"><span class="v1">Mente emocional<small>lo que siento</small></span><span class="v2">Mente razonable<small>lo que pienso</small></span><span class="v3">Mente sabia</span></div>
                <div class="texto-tenue">La mente sabia junta las dos. Preguntate: "si me quisiera mucho a mí y a esta relación, ¿qué haría ahora?"</div></div>
                <div class="lab-paso">${rangoH('calma', 'despues', '🌡️ ¿Y ahora?')}${b.antes && b.despues && b.despues < b.antes ? `<div class="lab-ok">💙 Bajaste de ${b.antes} a ${b.despues}. Bien ahí.</div>` : ''}</div>
                <button class="lab-btn grande secundario" onclick="lab.pausa()">⏸️ Avisarle a ${esc(nombre(otro()))} que necesito una pausa</button>`;
        },
        pelea() {
            return `${info('Hacelo cuando los dos estén tranquilos (al menos 20 minutos después). La idea no es ver quién tiene razón: las dos maneras de vivirlo pueden ser ciertas a la vez.')}
                <div class="lab-paso">${selTema('pelea')}</div>
                <div class="lab-paso"><div class="lab-paso-tit">1️⃣ Lo que sentí</div>${chipsH('pelea', 'sent', 4)}</div>
                <div class="lab-paso">${campoH('pelea', 'real', '2️⃣ Cómo lo viví yo', 'Mi realidad, sin decir qué hizo mal el otro', 3, '')}</div>
                <div class="lab-paso">${campoH('pelea', 'gatillo', '3️⃣ ¿Me tocó algo de antes?', 'Ej: me recordó a cuando en mi casa nadie me escuchaba', 2)}</div>
                <div class="lab-paso"><div class="lab-paso-tit">4️⃣ Me hago cargo de…</div>${chipsH('pelea', 'cargo', 3)}${campoH('pelea', 'cargoTxt', 'Y en concreto', 'Lo que yo hice que no ayudó', 2)}</div>
                <div class="lab-paso"><div class="lab-paso-tit">5️⃣ Para la próxima</div>${campoH('pelea', 'yoPuedo', 'Algo que yo puedo hacer distinto', 'Ej: avisar antes de que me desborde', 2)}${campoH('pelea', 'pido', 'Algo que te pido', '¿Podrías…?', 2, 'pedido')}</div>
                <button class="lab-btn grande" onclick="lab.hEnviar('pelea')">Compartirlo con ${esc(nombre(otro()))}</button>`;
        },
        sueno() {
            return `${info('Según John Gottman, la mayoría de los conflictos de pareja son perpetuos: no se resuelven, se aprenden a llevar. Debajo de cada postura suele haber un sueño o una historia. El objetivo no es convencer: es entender el sueño del otro.')}
                <div class="lab-paso">${selTema('sueno')}</div>
                <div class="lab-paso">${campoH('sueno', 'sig', '¿Qué significa para vos tu postura en esto?', '', 2)}
                ${campoH('sueno', 'hist', '¿Hay una historia detrás? (tu familia, algo que viviste)', '', 2)}
                ${campoH('sueno', 'sueno', '¿Cuál es tu sueño acá? Lo ideal para vos', '', 2)}
                ${campoH('sueno', 'miedo', '¿Hay un miedo debajo?', 'Ej: que nos pase lo que les pasó a mis viejos', 2)}</div>
                <div class="lab-paso"><div class="lab-paso-tit">⭕ Los dos círculos</div><div class="lab-circulos"><span class="c-afuera">flexible</span><span class="c-adentro">núcleo</span></div>
                ${campoH('sueno', 'nucleo', 'Lo que no puedo negociar (el círculo chico)', '', 2)}
                ${campoH('sueno', 'flex', 'En lo que sí puedo ser flexible (el grande)', '', 2)}</div>
                <button class="lab-btn grande" onclick="lab.hEnviar('sueno')">Compartirlo con ${esc(nombre(otro()))}</button>`;
        },
        ciclo() {
            const C = E.ciclo || {}, A = C[yo()], B = C[otro()];
            const fmt = (ls) => (ls || []).join(' · ').toLowerCase() || '…';
            const diagrama = A && B ? `<div class="lab-ciclo"><div class="lab-ciclo-aro"></div>
                <div class="n n1"><b>${esc(nombre(yo()))}</b> ${esc(fmt(A.hace))}</div>
                <div class="n n2"><b>${esc(nombre(otro()))} siente</b> ${esc(fmt(B.siente))}</div>
                <div class="n n3"><b>${esc(nombre(otro()))}</b> ${esc(fmt(B.hace))}</div>
                <div class="n n4"><b>${esc(nombre(yo()))} siente</b> ${esc(fmt(A.siente))}</div>
                <div class="centro">🌀<br>${esc(C.nombre || 'el ciclo')}</div></div>
                <div class="lab-ok">No es ${esc(nombre(yo()))} contra ${esc(nombre(otro()))}: son los dos contra ${esc(C.nombre || 'el ciclo')}.</div>
                <div class="lab-paso"><div class="lab-paso-tit">💗 Lo que cada uno necesita en ese momento</div>
                <div><b>${esc(nombre(yo()))}:</b> ${esc(fmt(A.necesita))}</div><div><b>${esc(nombre(otro()))}:</b> ${esc(fmt(B.necesita))}</div></div>
                <div class="lab-paso"><div class="lab-paso-tit">🏷️ Pónganle nombre</div><div class="texto-tenue">Ponerle nombre al problema lo saca de adentro de ustedes (terapia narrativa). Ej: "el Remolino", "la Tormenta".</div>
                <input type="text" id="lab-ciclo-nombre" maxlength="40" value="${esc(C.nombre || '')}" placeholder="Nombre del ciclo">
                <label>Cuando aparezca, vamos a…<textarea id="lab-ciclo-salida" rows="2" placeholder="Ej: decir 'llegó el Remolino', abrazarnos y hablar en 20 minutos">${esc(C.salida || '')}</textarea></label>
                <button class="lab-btn" onclick="lab.cicloNombre()">Guardar</button></div>`
                : `<div class="lab-espera">${A ? `⏳ Cuando ${esc(nombre(otro()))} complete su parte, aparece el ciclo de los dos.` : 'Completá tu parte. Cuando estén las dos, aparece el ciclo.'}</div>`;
            return `${info('Según la terapia focalizada en las emociones (Sue Johnson), cuando nos sentimos desconectados cada uno hace un movimiento (perseguir o alejarse) que asusta al otro, y el otro responde con el suyo. Se arma un baile que se repite. Verlo juntos es el primer paso para salir.')}
                ${diagrama}
                <details class="lab-caja" ${A ? '' : 'open'}><summary>✏️ ${A ? 'Cambiar mi parte' : 'Mi parte'}</summary>
                <div class="lab-paso-tit">Cuando me siento lejos de vos, lo que hago es…</div>${chipsH('ciclo', 'hace', 2)}
                <div class="lab-paso-tit">Pero por dentro lo que siento es…</div>${chipsH('ciclo', 'siente', 2)}
                <div class="lab-paso-tit">Y lo que necesito en ese momento es…</div>${chipsH('ciclo', 'necesita', 2)}
                <button class="lab-btn" onclick="lab.cicloGuardar()">Guardar mi parte</button></details>`;
        },
        aprecios() {
            const desde = Date.now() - 30 * 864e5, ap = E.aprecios || [];
            const a30 = ap.filter((a) => a.ts > desde).length, t30 = E.temas.filter((t) => t.creado > desde).length;
            const ratio = t30 ? a30 / t30 : a30;
            const lista = [...ap].sort((a, b) => b.ts - a.ts).slice(0, 30);
            return `${info('Gottman observó que las parejas que están bien tienen al menos cinco interacciones positivas por cada negativa. No hace falta nada grande: un gracias, un "me encantó cuando…".')}
                <div class="lab-medidor"><div class="lab-medidor-cab"><b>Últimos 30 días</b><span>${a30} aprecio${a30 === 1 ? '' : 's'} · ${t30} tema${t30 === 1 ? '' : 's'} difícil${t30 === 1 ? '' : 'es'}</span></div>
                <div class="lab-medidor-barra"><div style="width:${Math.min(100, ratio / 5 * 100)}%"></div><span class="meta">5 a 1</span></div>
                <div class="texto-tenue">${t30 ? (ratio >= 5 ? '💚 Van muy bien: más de cinco aprecios por cada tema difícil.' : `Faltan ${Math.ceil(5 * t30 - a30)} para llegar a 5 a 1.`) : 'Sin temas difíciles este mes. ¡Igual los aprecios suman!'}</div></div>
                <div class="lab-paso"><div class="lab-paso-tit">💚 Hoy aprecio de vos…</div>
                <div class="lab-grupo">${APRECIO_INICIOS.map((s, i) => `<button class="lab-chip" onclick="lab.insertar('lab-aprecio', ${i}, 'ap')">${s}</button>`).join('')}</div>
                <textarea id="lab-aprecio" rows="2" placeholder="Algo concreto que hizo o que valorás"></textarea>
                <button class="lab-btn" onclick="lab.aprecio()">Dejárselo a ${esc(nombre(otro()))}</button></div>
                <div class="lab-aprecios">${lista.map((a) => `<div class="lab-aprecio ${a.quien === yo() ? 'mio' : ''}"><div>${esc(a.texto)}</div>
                    <div class="lab-aprecio-pie">${esc(nombre(a.quien))} · ${hace(a.ts)} ${a.quien !== yo() ? `<button class="lab-corazon ${a.corazon ? 'on' : ''}" onclick="lab.corazon('${a.id}')" aria-label="Me llegó">${a.corazon ? '❤️' : '🤍'}</button>` : a.corazon ? '❤️' : ''}</div></div>`).join('') || '<div class="lab-vacio">Todavía no hay aprecios. ¡Estrenalo!</div>'}</div>`;
        },
        semanal() {
            const sem = semanaClave(), m = (E.semanas || []).find((s) => s.semana === sem && s.quien === yo()), o = (E.semanas || []).find((s) => s.semana === sem && s.quien === otro());
            const preg = [['funciono', '✅ Algo que funcionó esta semana'], ['aprecio', '💚 Algo que aprecio de vos'], ['peso', '🪨 Algo que me pesó (en CNV)'], ['necesito', '🌱 Lo que necesito la semana que viene'], ['plan', '🎈 Un plan o mimo para la semana']];
            const ver = (r) => preg.map(([k, t]) => r[k] ? `<div><b>${t}</b><div>${esc(r[k])}</div></div>` : '').join('');
            const viejas = (E.semanas || []).filter((s) => s.semana !== sem).sort((a, b) => b.ts - a.ts).slice(0, 8);
            let cuerpo;
            if (m && o) cuerpo = `<div class="lab-semana"><div class="lab-semana-col"><div class="lab-paso-tit">${esc(nombre(yo()))}</div>${ver(m.r)}</div><div class="lab-semana-col"><div class="lab-paso-tit">${esc(nombre(otro()))}</div>${ver(o.r)}</div></div>
                <div class="lab-ok">Si algo de "lo que me pesó" necesita más charla, ábranlo como tema. Lo demás, ¡a disfrutar la semana!</div>`;
            else if (m) cuerpo = `<div class="lab-espera">🔒 Ya hiciste la tuya. Se ven las dos cuando ${esc(nombre(otro()))} complete la suya.</div>`;
            else cuerpo = `${o ? `<div class="lab-ok">${esc(nombre(otro()))} ya completó la suya 🔒. La vas a ver cuando completes la tuya.</div>` : ''}
                <div class="lab-paso">${campoH('semanal', 'funciono', preg[0][1], '', 2)}${campoH('semanal', 'aprecio', preg[1][1], 'Se suma al muro de aprecios', 2)}
                ${campoH('semanal', 'peso', preg[2][1], 'Cuando…, me sentí…, porque necesito…', 2, '')}${campoH('semanal', 'necesito', preg[3][1], '', 2)}${campoH('semanal', 'plan', preg[4][1], 'Ej: el jueves videollamada con peli', 2)}
                <button class="lab-btn" onclick="lab.semanal()">Listo</button></div>`;
            return `${info('Un ratito por semana para mirar cómo están, antes de que las cosas chiquitas se acumulen. Cada uno completa la suya y se ven cuando están las dos.')}
                <div class="lab-cat-tit">Semana ${sem.split('-S')[1]}</div>${cuerpo}
                ${viejas.length ? `<details class="lab-caja"><summary>🗓️ Semanas anteriores</summary>${viejas.map((s) => `<div class="lab-diario-item"><div class="texto-tenue">Semana ${s.semana.split('-S')[1]} · ${esc(nombre(s.quien))}</div>${ver(s.r)}</div>`).join('')}</details>` : ''}`;
        },
        disculpa() {
            const b = hb('disculpa');
            const len = E.manual && E.manual[otro()] && E.manual[otro()].disculpa;
            return `${info('Los cinco lenguajes de la disculpa (Gary Chapman y Jennifer Thomas): no todos necesitamos lo mismo para sentir que nos pidieron perdón de verdad. Una buena disculpa tiene las cinco partes.')}
                ${len && len.length ? `<div class="lab-ok">💡 Según su "manual de uso", a ${esc(nombre(otro()))} le llega más: ${esc(len.join(', ').toLowerCase())}.</div>` : ''}
                <div class="lab-paso">${selTema('disculpa')}</div>
                <div class="lab-paso">${campoH('disculpa', 'lamento', '1️⃣ Expresar que lo lamentás', 'Ej: Lamento haberte hablado así el domingo.', 2)}
                ${campoH('disculpa', 'cargo', '2️⃣ Hacerte cargo', 'Ej: Me equivoqué: estaba cansado y me la agarré con vos.', 2)}
                ${campoH('disculpa', 'reparar', '3️⃣ Reparar', 'Ej: ¿Hay algo que pueda hacer para que te sientas mejor?', 2)}
                ${campoH('disculpa', 'cambio', '4️⃣ Lo que vas a hacer distinto', 'Ej: La próxima vez te aviso que necesito un rato antes de hablar.', 2)}
                ${campoH('disculpa', 'pido', '5️⃣ Pedir perdón', 'Ej: ¿Me perdonás?', 1)}
                <div id="lab-disc-av">${avisosDisculpa(b)}</div></div>
                <div class="texto-tenue lab-ayuda">Pedir perdón no obliga al otro a perdonar ya: dale su tiempo.</div>
                <button class="lab-btn grande" onclick="lab.hEnviar('disculpa')">Mandarle mi disculpa a ${esc(nombre(otro()))}</button>`;
        },
        apego() {
            const A = E.apego || {}, mio = A[yo()], suyo = A[otro()], b = hb('apego'), resp = b.r || {};
            const punto = (q, x) => x ? `<div class="lab-apego-pt ${q === yo() ? 'yo' : 'otro'}" style="left:${((x.v - 1) / 4 * 100).toFixed(0)}%;bottom:${((x.a - 1) / 4 * 100).toFixed(0)}%"><span>${esc(nombre(q))}</span></div>` : '';
            const ficha = (q, x) => { const S = ESTILOS[x.estilo]; return `<div class="lab-paso"><div class="lab-paso-tit">${S[0]} ${esc(nombre(q))}: ${S[1]}</div><div>${esc(S[2])}</div><div><b>Le hace bien:</b> ${esc(S[4])}</div>${q === yo() ? `<div class="lab-info">🌱 ${esc(S[3])}</div>` : ''}</div>`; };
            const par = mio && suyo ? PAR_APEGO[[mio.estilo, suyo.estilo].sort().join('|')] || (mio.estilo === 'seguro' || suyo.estilo === 'seguro' ? 'Uno de los dos aporta una base segura: eso ayuda muchísimo a que el otro se calme y confíe. Con el tiempo, el apego se puede volver más seguro para los dos.' : 'Dos estilos distintos que pueden aprender del otro: hablen de qué necesita cada uno cuando se asusta.') : '';
            const test = `<div class="lab-paso"><div class="lab-paso-tit">¿Cuánto te identificás? (1 nada · 5 mucho)</div>${APEGO_ITEMS.map(([t], i) => `<div class="lab-apego-item"><div>${esc(t)}</div><div class="lab-escala">${[1, 2, 3, 4, 5].map((n) => `<button class="${resp[i] === n ? 'activa' : ''}" onclick="lab.apegoResp(${i}, ${n})">${n}</button>`).join('')}</div></div>`).join('')}
                <button class="lab-btn" onclick="lab.apegoGuardar()">Ver mi estilo (${Object.keys(resp).length}/${APEGO_ITEMS.length})</button></div>`;
            return `${info('Según la teoría del apego (Bowlby, Hazan y Shaver), todos aprendimos de chicos una forma de buscar cercanía y de protegernos. En pareja se activa sobre todo cuando hay miedo. No es un diagnóstico ni una etiqueta: es un mapa para entenderse y puede cambiar.')}
                ${mio || suyo ? `<div class="lab-apego-mapa"><span class="q q1">🌊 Ansioso</span><span class="q q2">🌗 Temeroso</span><span class="q q3">🏡 Seguro</span><span class="q q4">🏔️ Evitativo</span>${punto(yo(), mio)}${punto(otro(), suyo)}
                    <span class="eje ejey">ansiedad ↑</span><span class="eje ejex">evitación →</span></div>` : ''}
                ${mio ? ficha(yo(), mio) : ''}${suyo ? ficha(otro(), suyo) : mio ? `<div class="lab-espera">⏳ Cuando ${esc(nombre(otro()))} haga el suyo, aparece la lectura de los dos.</div>` : ''}
                ${par ? `<div class="lab-paso"><div class="lab-paso-tit">💞 Ustedes dos</div><div>${esc(par)}</div></div>` : ''}
                ${mio ? `<details class="lab-caja"><summary>🔁 Hacerlo de nuevo</summary>${test}</details>` : test}`;
        },
        manual() {
            const M = E.manual || {}, b = hb('manual');
            const ver = (q) => { const m = M[q]; if (!m) return `<div class="lab-espera">${esc(nombre(q))} todavía no completó su manual.</div>`;
                return `<div class="lab-paso"><div class="lab-paso-tit">📘 Manual de ${esc(nombre(q))}</div>${MANUAL_PREG.map(([k, t]) => m[k] ? `<div><b>${t}</b><div>${esc(m[k])}</div></div>` : '').join('')}
                    ${m.disculpa && m.disculpa.length ? `<div><b>🕊️ Cuando me piden perdón, lo que más me llega</b><div>${esc(m.disculpa.join(', '))}</div></div>` : ''}</div>`; };
            return `${info('Un manual de instrucciones de cada uno: cómo darse cuenta de que el otro no está bien y qué le sirve en ese momento. Lo que a uno le sirve, al otro puede no servirle.')}
                ${ver(otro())}${M[yo()] ? ver(yo()) : ''}
                <details class="lab-caja" ${M[yo()] ? '' : 'open'}><summary>✏️ ${M[yo()] ? 'Editar mi manual' : 'Escribir mi manual'}</summary>
                ${MANUAL_PREG.map(([k, t, ph]) => campoH('manual', k, t, ph, 2)).join('')}
                <div class="lab-paso-tit">🕊️ Cuando me piden perdón, lo que más me llega es…</div>${chipsH('manual', 'disculpa', 2)}
                <button class="lab-btn" onclick="lab.manualGuardar()">Guardar mi manual</button></details>`;
        },
        diario() {
            const d = diario();
            const tit = { pensamiento: '🧠 Revisar un pensamiento', darse: '👁️ Me doy cuenta' };
            const et = { sit: 'Pasó', pens: 'Pensé', emo: 'Sentí', dist: 'Trampas', favor: 'A favor', contra: 'En contra', alt: 'Más equilibrado', antes: 'Antes', despues: 'Después', cuerpo: 'En el cuerpo', siento: 'Siento', imagino: 'Imagino', vos: 'Como me sale', yo: 'Desde el yo', carta: 'Sin decir', escuchar: 'Necesito escuchar' };
            return `${info('Esto está solo en este celular: no se sube a ningún lado.')}
                ${d.length ? [...d].reverse().map((x, i) => `<details class="lab-caja"><summary>${tit[x.tipo] || x.tipo} · ${hace(x.ts)}</summary>
                    ${Object.entries(x.datos).filter(([k, v]) => et[k] && v && (!Array.isArray(v) || v.length)).map(([k, v]) => `<div><b>${et[k]}:</b> ${esc(Array.isArray(v) ? v.join(', ') : v)}</div>`).join('')}
                    <button class="lab-chip" onclick="lab.borrarDiario(${d.length - 1 - i})">🗑️ Borrar</button></details>`).join('') : '<div class="lab-vacio">Todavía no guardaste nada.</div>'}`;
        },
    };

    function vistaGuia() {
        const bloque = (t, h) => `<details class="lab-caja"><summary>${t}</summary>${h}</details>`;
        return `${bloque('🌱 Comunicación No Violenta (Marshall Rosenberg)', `<ol class="lab-lista"><li><b>Observación:</b> lo que pasó, sin juicio. "Ayer llegaste a las 23" en vez de "nunca avisás".</li>
            <li><b>Sentimiento:</b> lo que sentís en el cuerpo: triste, preocupado/a, frustrado/a. Ojo con "me siento ignorado/a": eso es una interpretación.</li>
            <li><b>Necesidad:</b> lo que te importa y está en juego: tranquilidad, cercanía, previsibilidad.</li>
            <li><b>Pedido:</b> concreto, en positivo y que admita un no. "¿Me mandás un mensaje si vas a llegar después de las 22?"</li></ol>
            <div class="texto-tenue">Y al escuchar, lo mismo al revés: buscá qué siente y qué necesita el otro detrás de lo que dice, aunque lo diga mal.</div>`)}
            ${bloque('🪞 Escuchar de verdad (diálogo Imago)', `<ol class="lab-lista"><li><b>Reflejar:</b> repetir con tus palabras lo que escuchaste, sin agregar. "Lo que te escuché es…"</li>
            <li><b>Validar:</b> "Tiene sentido porque…". No es darle la razón: es entender su lógica.</li>
            <li><b>Empatizar:</b> "Imagino que te sentís…".</li><li>El que habla confirma si se sintió entendido/a. Recién ahí se cambian los roles.</li></ol>`)}
            ${bloque('🐎 Los cuatro jinetes y sus antídotos (Gottman)', `<div class="lab-jinetes">
                <div><b>Crítica</b> (atacar a la persona) → <b>Arranque suave</b>: hablar de vos y de lo que necesitás.</div>
                <div><b>Desprecio</b> (ironía, burla, ojos en blanco) → <b>Aprecio</b>: recordar lo que valorás del otro.</div>
                <div><b>Actitud defensiva</b> ("yo no fui", "vos también") → <b>Hacerse cargo</b> aunque sea de una parte.</div>
                <div><b>Evasión</b> (cerrarse, no contestar) → <b>Pausa consciente</b>: avisar que necesitás un rato y volver.</div></div>`)}
            ${bloque('⏸️ Cuándo pedir una pausa', `<div>Si el corazón late fuerte, subió el tono o ya no podés escuchar, el cuerpo está en modo pelea. Pedí una pausa de al menos 20 minutos: hacé algo que calme (caminar, respirar, música) <b>sin</b> repasar la discusión, y después vuelvan.</div>`)}
            ${bloque('💬 Para empezar con buen pie', `<ul class="lab-lista"><li>Elegir un buen momento: no con hambre, sueño o apuro.</li><li>Un tema por vez.</li><li>Empezar por algo que valorás: "Te quiero y me importa esto, por eso te lo digo".</li><li>Buscar entender antes que ganar: no hay un ganador, o ganan los dos o pierden los dos.</li><li>Cerrar con algo concreto: un acuerdo, aunque sea chiquito, y cuándo lo revisan.</li></ul>`)}
            ${bloque('🧠 Terapia cognitivo-conductual (TCC)', `<div>Lo que sentimos no depende solo de lo que pasa, sino de lo que nos decimos sobre lo que pasa. Un "ok" seco puede ser "está cansado" o "ya no me quiere": la emoción cambia mucho según cuál elijas.</div>
                <ul class="lab-lista"><li>Un pensamiento no es un hecho: se puede revisar.</li><li>Buscá las trampas: leer la mente, catastrofizar, el "siempre", los "debería".</li><li>Preguntate qué hechos lo apoyan y cuáles no.</li></ul>`)}
            ${bloque('🌊 Terapia dialéctico conductual (DBT)', `<ul class="lab-lista"><li><b>Dialéctica:</b> dos cosas opuestas pueden ser ciertas a la vez. "Te entiendo <i>y</i> me sigue doliendo."</li>
                <li><b>DEAR MAN:</b> describir, expresar, afirmar, reforzar; en foco, con confianza y negociando.</li><li><b>GIVE:</b> gentil, interesado/a, validar, con liviandad. Cuida el vínculo mientras pedís.</li>
                <li><b>Validar</b> no es estar de acuerdo: es mostrar que lo del otro tiene sentido desde su lugar.</li><li><b>STOP y TIPP</b> cuando la emoción desborda; y la <b>mente sabia</b>, que junta lo que sentís con lo que pensás.</li></ul>`)}
            ${bloque('👁️ Gestalt', `<ul class="lab-lista"><li><b>Darse cuenta:</b> notar qué pasa ahora en el cuerpo, la emoción y lo que imaginás.</li><li><b>Responsabilidad:</b> hablar en primera persona. "Yo me enojo cuando…" en vez de "vos me hacés enojar".</li>
                <li><b>"Y" en vez de "pero":</b> el "pero" borra lo anterior.</li><li><b>Asuntos inconclusos:</b> lo que no se dijo sigue pesando. A veces ayuda escribirlo aunque no se mande.</li><li>Convertir las preguntas que son opiniones en afirmaciones: "¿no te parece que…?" → "a mí me gustaría…".</li></ul>`)}
            ${bloque('🔄 Terapia focalizada en las emociones (EFT)', `<div>Detrás de casi todas las peleas hay una pregunta de apego: <b>"¿Estás ahí para mí? ¿Te importo?"</b>. Cuando sentimos que no, uno suele perseguir (reclamar, insistir) y el otro alejarse (callar, cerrarse). Los dos movimientos son intentos de cuidar el vínculo, pero juntos arman un ciclo que se repite.</div>
                <div class="texto-tenue">El enemigo es el ciclo, no el otro. Ponerle nombre (terapia narrativa) ayuda a enfrentarlo juntos.</div>`)}
            ${bloque('🧲 Teoría del apego', `<div>Cómo aprendimos a buscar cercanía de chicos se reactiva en la pareja cuando hay miedo. <b>Seguro:</b> cómodo con la cercanía y la distancia. <b>Ansioso:</b> busca y necesita confirmación. <b>Evitativo:</b> se protege tomando distancia. <b>Temeroso:</b> quiere cercanía y le da miedo. No son etiquetas fijas: con un vínculo seguro, el apego se vuelve más seguro.</div>`)}
            ${bloque('🕊️ Los cinco lenguajes de la disculpa', `<ol class="lab-lista"><li>Expresar arrepentimiento: "lo siento".</li><li>Aceptar la responsabilidad: "me equivoqué".</li><li>Reparar: "¿qué puedo hacer?".</li><li>Arrepentimiento genuino: "voy a cambiar esto".</li><li>Pedir perdón: "¿me perdonás?".</li></ol><div class="texto-tenue">A cada uno le llega más alguna. Pregúntense cuál.</div>`)}
            ${bloque('💚 Más de Gottman', `<ul class="lab-lista"><li><b>5 a 1:</b> cinco gestos positivos por cada roce.</li><li><b>Problemas perpetuos:</b> la mayoría de los conflictos no se resuelven; se aprenden a llevar con humor y cariño.</li>
                <li><b>Sueños dentro del conflicto:</b> detrás de una postura rígida suele haber una historia o un sueño.</li><li><b>Después de una pelea:</b> hablarlo en calma, aceptar que hay dos realidades y hacerse cargo de la parte propia.</li><li><b>La charla semanal:</b> mirar cómo están antes de que se acumule.</li></ul>`)}
            <div class="texto-tenue lab-ayuda">Esto no reemplaza una terapia de pareja: si un tema se repite y los desborda, buscar a alguien de afuera también es cuidarse.</div>`;
    }

    // ---------------- Acciones ----------------
    window.lab = {
        tab(t) { V.tab = t; if (t !== 'temas') V.tema = null; if (t === 'herramientas') V.herr = null; vib(8); render(); },
        filtro(f) { V.filtro = f; render(); },
        abrir(id) { V.tema = id; V.tab = 'temas'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
        paso(n) { V.paso = Math.max(0, Math.min(4, n)); render(); },
        campo(k, v) { const b = borrador(); b[k] = v; guardarBorrador(b); const pv = document.querySelector('.lab-preview'); if (pv) pv.innerHTML = `<span class="texto-tenue">Va quedando:</span> ${esc(mensajeCNV(b))}`; },
        alternar(k, v) { const b = borrador(); const s = new Set(b[k] || []); s.has(v) ? s.delete(v) : s.add(v); b[k] = [...s].slice(-3); guardarBorrador(b); vib(6); render(); },
        coachEn(idTexto, idCaja, paso) { const t = document.getElementById(idTexto)?.value || '', c = document.getElementById(idCaja); if (c) c.innerHTML = t.trim() ? htmlCoach(coach(t, paso)) : ''; },
        borrarBorrador() { if (confirm('¿Borrar el borrador?')) { localStorage.removeItem(BORRADOR); V.paso = 0; render(); } },
        async enviarTema() {
            const b = borrador(), msg = mensajeCNV(b);
            if (!msg || !b.obs) { alert('Completá al menos la observación (paso 1).'); V.paso = 0; render(); return; }
            const titulo = (b.titulo || '').trim() || b.obs.slice(0, 50);
            const partes = [['Cuando', b.obs], ['me siento', (b.sent || []).join(', ')], ['porque necesito', (b.nec || []).join(' y ')], ['Pedido:', b.pedido || '']].filter(([, v]) => v);
            const id = await abrirTema({ titulo, categoria: b.categoria, texto: msg, partes, termo: b.termo, tipo: 'plantea' });
            if (!id) return;
            localStorage.removeItem(BORRADOR); V.paso = 0;
        },
        // ----- Herramientas -----
        h(id, tema) {
            V.herr = id; V.tab = 'herramientas'; V.tema = null;
            if (tema !== undefined) { V.herrTema = tema; if (id) { const b = hb(id); b.tema = tema; hs(id, b); } }
            if (id === 'ciclo' && !Object.keys(hb('ciclo')).length && E.ciclo && E.ciclo[yo()]) hs('ciclo', E.ciclo[yo()]);
            vib(8); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        hc(h, k, v, paso) {
            const b = hb(h); b[k] = v; hs(h, b);
            if (paso !== undefined) { const c = document.getElementById(`lab-h-${k}-coach`); if (c) c.innerHTML = String(v).trim() ? htmlCoach(coach(v, paso)) : ''; }
            if (PREV[h]) { const p = document.getElementById('lab-h-prev'); if (p) p.textContent = PREV[h](b); }
            if (h === 'disculpa') { const d = document.getElementById('lab-disc-av'); if (d) d.innerHTML = avisosDisculpa(b); }
            if (h === 'pensamiento' && k === 'pens') { const s = document.getElementById('lab-h-sug'), sug = sugerirDist(v); if (s) s.innerHTML = sug.length ? `<div class="lab-aviso"><b>👀 Puede haber:</b> ${sug.join(', ')}</div>` : ''; }
        },
        ha(h, k, i, max) { const b = hb(h), v = OPC[h + '.' + k][i], s = new Set(b[k] || []); s.has(v) ? s.delete(v) : s.add(v); b[k] = [...s].slice(-max); hs(h, b); vib(6); render(); },
        hBorrar(h) { if (confirm('¿Borrar lo escrito?')) { localStorage.removeItem('labH_' + h); render(); } },
        guardarDiario(h) {
            const b = hb(h); delete b.tema;
            if (!Object.values(b).some((v) => (Array.isArray(v) ? v.length : String(v).trim()))) { alert('Todavía no escribiste nada.'); return; }
            const d = diario(); d.push({ tipo: h, ts: Date.now(), datos: b });
            localStorage.setItem('labDiario', JSON.stringify(d.slice(-60))); localStorage.removeItem('labH_' + h);
            if (window.sfx && window.sfx.acierto) window.sfx.acierto();
            lab.h('diario');
        },
        borrarDiario(i) { if (!confirm('¿Borrar esta entrada?')) return; const d = diario(); d.splice(i, 1); localStorage.setItem('labDiario', JSON.stringify(d)); render(); },
        aPreparar() {
            const g = hb('darse'), b = borrador();
            if (g.yo && !b.obs) b.obs = '';
            b.notaGestalt = g.yo || g.siento || '';
            guardarBorrador(b); V.paso = 0; lab.tab('preparar');
        },
        insertar(idTxt, i, lista) {
            const el = document.getElementById(idTxt); if (!el) return;
            const f = (lista === 'ap' ? APRECIO_INICIOS : VALIDAR)[i].replace(/…$/, ' ');
            el.value = (el.value.trim() ? el.value.trim() + ' ' : '') + f; el.focus(); el.setSelectionRange(el.value.length, el.value.length);
        },
        async enviarDM() {
            const b = hb('dearman'), msg = mensajeDM(b);
            if (!(b.D || '').trim() || !(b.A || '').trim()) { alert('Completá al menos la D (qué pasó) y la A (qué pedís).'); return; }
            const partes = [['Lo que pasó:', b.D], ['Lo que siento:', b.E], ['Lo que te pido:', b.A], ['Por qué nos haría bien:', b.R], ['Si no te sirve así:', b.N]].filter(([, v]) => (v || '').trim());
            const id = await abrirTema({ titulo: (b.titulo || '').trim() || b.D.slice(0, 50), categoria: b.categoria || 'otro', texto: msg, partes, tipo: 'plantea' });
            if (id) localStorage.removeItem('labH_dearman');
        },
        async hEnviar(h) {
            const b = hb(h), j = (x) => (x || []).join(', ');
            const partes = (h === 'disculpa'
                ? [['Lo lamento:', b.lamento], ['Me hago cargo:', b.cargo], ['Para reparar:', b.reparar], ['Voy a hacer distinto:', b.cambio], ['', b.pido]]
                : h === 'pelea'
                ? [['Lo que sentí:', j(b.sent)], ['Cómo lo viví:', b.real], ['Me tocó algo de antes:', b.gatillo], ['Me hago cargo de:', [j(b.cargo), b.cargoTxt].filter((x) => (x || '').trim()).join('. ')], ['Para la próxima yo puedo:', b.yoPuedo], ['Te pido:', b.pido]]
                : [['Para mí significa:', b.sig], ['La historia detrás:', b.hist], ['Mi sueño:', b.sueno], ['Mi miedo:', b.miedo], ['No puedo negociar:', b.nucleo], ['Puedo ser flexible en:', b.flex]]).filter(([, v]) => (v || '').trim());
            if (!partes.length) { alert('Completá al menos una parte.'); return; }
            const tipo = h === 'pelea' ? 'procesa' : h === 'disculpa' ? 'disculpa' : 'sueno', destino = b.tema || V.herrTema;
            if (destino && E.temas.some((t) => t.id === destino && t.estado !== 'guardado')) {
                const ok = await aTema(destino, { tipo, partes, texto: '' });
                if (!ok) return;
                V.tab = 'temas'; V.tema = destino; V.herr = null;
            } else {
                const id = await abrirTema({ titulo: (b.titulo || '').trim() || (h === 'pelea' ? 'Después de la pelea' : h === 'disculpa' ? 'Te pido perdón' : 'El sueño detrás'), categoria: 'comunicacion', partes, tipo, texto: '' });
                if (!id) return;
            }
            localStorage.removeItem('labH_' + h); V.herrTema = null; render();
        },
        apegoResp(i, n) { const b = hb('apego'); b.r = { ...(b.r || {}), [i]: n }; hs('apego', b); vib(5); render(); },
        async apegoGuardar() {
            const r = hb('apego').r || {};
            if (Object.keys(r).length < APEGO_ITEMS.length) { alert('Respondé todas las frases.'); return; }
            const prom = (eje) => { const v = APEGO_ITEMS.map((x, i) => [x[1], r[i]]).filter(([e]) => e === eje).map(([, n]) => n); return v.reduce((s, n) => s + n, 0) / v.length; };
            const a = +prom('A').toFixed(2), v = +prom('V').toFixed(2);
            const ok = await cambiar((d) => ({ apego: { ...d.apego, [yo()]: { a, v, estilo: estiloDe(a, v), ts: Date.now() } } }));
            if (ok) { localStorage.removeItem('labH_apego'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        },
        async manualGuardar() {
            const b = hb('manual'), m = {};
            MANUAL_PREG.forEach(([k]) => { if ((b[k] || '').trim()) m[k] = b[k].trim(); });
            if (b.disculpa && b.disculpa.length) m.disculpa = b.disculpa;
            if (!Object.keys(m).length) { alert('Completá al menos una parte.'); return; }
            const ok = await cambiar((d) => ({ manual: { ...d.manual, [yo()]: m } }));
            if (ok && window.sfx && window.sfx.acierto) window.sfx.acierto();
        },
        async cicloGuardar() {
            const b = hb('ciclo'), parte = { hace: b.hace || [], siente: b.siente || [], necesita: b.necesita || [] };
            if (!parte.hace.length || !parte.siente.length) { alert('Elegí al menos qué hacés y qué sentís.'); return; }
            const ok = await cambiar((d) => ({ ciclo: { ...d.ciclo, [yo()]: parte } }));
            if (ok && window.sfx && window.sfx.acierto) window.sfx.acierto();
        },
        async cicloNombre() {
            const n = (document.getElementById('lab-ciclo-nombre')?.value || '').trim(), s = (document.getElementById('lab-ciclo-salida')?.value || '').trim();
            await cambiar((d) => ({ ciclo: { ...d.ciclo, nombre: n, salida: s } }));
        },
        async aprecio() {
            const el = document.getElementById('lab-aprecio'), tx = (el?.value || '').trim();
            if (!tx) { el?.classList.add('falta'); return; }
            const ok = await cambiar((d) => ({ aprecios: [...d.aprecios, { id: nuevoId(), quien: yo(), texto: tx, ts: Date.now() }].slice(-150) }));
            if (ok) { if (typeof registrarEvento === 'function') registrarEvento('laboratorio', `${nombre(yo())} dejó un aprecio 💚`); if (window.fx && window.fx.confeti) window.fx.confeti(); }
        },
        async corazon(id) { vib(10); await cambiar((d) => ({ aprecios: d.aprecios.map((a) => a.id === id && a.quien !== yo() ? { ...a, corazon: !a.corazon } : a) })); },
        async semanal() {
            const b = hb('semanal'), r = {};
            ['funciono', 'aprecio', 'peso', 'necesito', 'plan'].forEach((k) => { if ((b[k] || '').trim()) r[k] = b[k].trim(); });
            if (!Object.keys(r).length) { alert('Completá al menos una pregunta.'); return; }
            const sem = semanaClave(), ahora = Date.now();
            const ok = await cambiar((d) => {
                const n = { semanas: [...d.semanas.filter((s) => !(s.semana === sem && s.quien === yo())), { semana: sem, quien: yo(), r, ts: ahora }].slice(-40) };
                if (r.aprecio) n.aprecios = [...d.aprecios, { id: nuevoId(), quien: yo(), texto: r.aprecio, ts: ahora }].slice(-150);
                return n;
            });
            if (ok) { localStorage.removeItem('labH_semanal'); if (typeof registrarEvento === 'function') registrarEvento('laboratorio', `${nombre(yo())} hizo la charla de la semana`); }
        },
        async reflejar(id) {
            const r = ['lab-r1', 'lab-r2', 'lab-r3'].map((k) => (document.getElementById(k)?.value || '').trim());
            if (!r[0]) { document.getElementById('lab-r1')?.classList.add('falta'); return; }
            const partes = [['Lo que te escuché decir es', r[0]], ['Tiene sentido porque', r[1]], ['Imagino que te sentís', r[2]]].filter(([, v]) => v);
            await conTema(id, (t) => t.fase !== 'escuchar' || t.escucha !== yo() ? null : { ...t, fase: 'confirmar', actualizado: Date.now(), mensajes: [...(t.mensajes || []), { quien: yo(), tipo: 'refleja', partes, ts: Date.now() }] });
        },
        async confirmar(id, si) {
            const ac = (document.getElementById('lab-aclara')?.value || '').trim();
            if (!si && !ac) { document.getElementById('lab-aclara')?.classList.add('falta'); return; }
            await conTema(id, (t) => t.fase !== 'confirmar' || t.habla !== yo() ? null : si
                ? { ...t, fase: 'libre', actualizado: Date.now(), mensajes: [...t.mensajes, { quien: yo(), tipo: 'confirma', texto: 'Sí, me sentí entendido/a. Gracias 💚', ts: Date.now() }] }
                : { ...t, fase: 'escuchar', actualizado: Date.now(), mensajes: [...t.mensajes, { quien: yo(), tipo: 'aclara', texto: ac, ts: Date.now() }] });
        },
        async responder(id) {
            const tx = (document.getElementById('lab-resp')?.value || '').trim();
            if (!tx) { document.getElementById('lab-resp')?.classList.add('falta'); return; }
            await conTema(id, (t) => t.fase !== 'libre' ? null : { ...t, fase: 'escuchar', habla: yo(), escucha: otro(), actualizado: Date.now(), mensajes: [...t.mensajes, { quien: yo(), tipo: 'responde', texto: tx, ts: Date.now() }] });
        },
        async reparar(id, i) { vib(10); await conTema(id, (t) => ({ ...t, actualizado: Date.now(), mensajes: [...(t.mensajes || []), { quien: yo(), tipo: 'repara', texto: REPARACION[i], ts: Date.now() }] })); },
        async termo(id, v) { await conTema(id, (t) => ({ ...t, termo: { ...(t.termo || {}), [yo()]: +v } })); },
        async estado(id, est) { await conTema(id, (t) => ({ ...t, estado: est, actualizado: Date.now() })); if (est === 'guardado') { V.tema = null; render(); } },
        async proponerAcuerdo(id) {
            const tx = (document.getElementById('lab-acuerdo')?.value || '').trim(), rev = document.getElementById('lab-revisar')?.value || '';
            if (!tx) { document.getElementById('lab-acuerdo')?.classList.add('falta'); return; }
            await conTema(id, (t) => ({ ...t, actualizado: Date.now(), propuestas: [...(t.propuestas || []), { id: nuevoId(), quien: yo(), texto: tx, revisar: rev }], mensajes: [...(t.mensajes || []), { quien: yo(), tipo: 'acuerdo', texto: tx, ts: Date.now() }] }));
        },
        async aceptar(idTema, idProp) {
            await cambiar((d) => {
                const i = d.temas.findIndex((t) => t.id === idTema); if (i < 0) return null;
                const t = { ...d.temas[i] }, p = (t.propuestas || []).find((x) => x.id === idProp);
                if (!p || p.aceptado || p.quien === yo()) return null;
                t.propuestas = t.propuestas.map((x) => x.id === idProp ? { ...x, aceptado: true } : x);
                t.estado = 'acuerdo'; t.actualizado = Date.now();
                t.mensajes = [...(t.mensajes || []), { quien: yo(), tipo: 'confirma', texto: `Acepto el acuerdo: ${p.texto}`, ts: Date.now() }];
                d.temas[i] = t;
                return { temas: d.temas, acuerdos: [...d.acuerdos, { id: p.id, tema: idTema, texto: p.texto, revisar: p.revisar, ts: Date.now() }] };
            });
            if (window.fx && window.fx.confeti) window.fx.confeti();
        },
        async revisado(id, como) {
            await cambiar((d) => ({ acuerdos: d.acuerdos.map((a) => { if (a.id !== id) return a; const r = { ...a, ultimaRevision: como }; if (a.revisar) { const f = new Date(); f.setDate(f.getDate() + 30); r.revisar = f.toISOString().slice(0, 10); } return r; }) }));
        },
        async pausa() { vib([20, 40, 20]); await cambiar(() => ({ pausa: { quien: yo(), desde: Date.now(), hasta: Date.now() + 20 * 60000 } })); },
        async finPausa() { await cambiar(() => ({ pausa: null })); },
    };

    function iniciar() {
        if (window._unsubLaboratorio) window._unsubLaboratorio();
        if (!document.getElementById('css-laboratorio')) {
            const l = document.createElement('link'); l.id = 'css-laboratorio'; l.rel = 'stylesheet'; l.href = 'css/laboratorio.css?v=3';
            document.head.appendChild(l);
        }
        const unsub = window.onSnapshot(ref(), (s) => {
            const d = s.exists() ? s.data() : {};
            E = norm(d);
            // No redibujar mientras se escribe en un campo largo (se perdería lo escrito).
            const a = document.activeElement;
            if (Date.now() - forzar > 3000 && a && cont() && cont().contains(a) && (a.tagName === 'TEXTAREA' || a.type === 'text') && a.value) return;
            render();
        }, (err) => { const c = cont(); if (c) c.innerHTML = `<div class="panel texto-centro texto-tenue">⚠️ No se pudo conectar (${err.code || 'error'}).</div>`; });
        const reloj = setInterval(() => { if (E.pausa && document.querySelector('.lab-pausa')) render(); }, 60000);
        window._unsubLaboratorio = () => { unsub(); clearInterval(reloj); };
        render();
    }
    window.INICIAR_JUEGO = window.INICIAR_JUEGO || {};
    window.INICIAR_JUEGO.laboratorio = iniciar;
    window._labCoach = coach;
})();

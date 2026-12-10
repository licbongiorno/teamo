// ============================================================
// juegos-data.js — catálogo único de TODOS los juegos (los que ya
// se pueden jugar y los que están planeados). Lo usan:
//  - juegos.html (para armar la grilla de categorías)
//  - categorias/*.html (para listar los juegos de cada categoría)
// "disponible:true" = tiene pantalla y lógica real en juegos.html.
// "disponible:false" = todavía no está construido ("Próximamente").
// Cuando se agregue un juego nuevo, alcanza con: 1) sumar su
// pantalla+lógica en juegos.html/js/juegos/<id>.js, y 2) poner
// disponible:true acá. Las páginas de categoría se actualizan solas.
// ============================================================
// iconoSvg: id de <symbol> en js/icon-sprite.js (ver renderMenuPrincipal
// en navegacion.js y categorias/*.html, que arman el <svg><use> con esto).
window.CATEGORIAS = [
    { id: 'duelos',       nombre: 'Duelos en Vivo', icono: '🎮', iconoSvg: 'icono-gamepad', color: '#ff9fb8', desc: 'Uno contra el otro y en vivo: fútbol, hockey, motos, autitos, tanques y más.' },
    { id: 'rapidos',      nombre: 'Rápidos',      icono: '⏱️', iconoSvg: 'icono-reloj',     color: '#ffd59a', desc: 'Rondas cortitas de reflejos y puntería: se juegan en un minuto.' },
    { id: 'clasicos',     nombre: 'Clásicos',     icono: '🃏', iconoSvg: 'icono-cartas',    color: '#a8d8ff', desc: 'Los juegos de mesa de toda la vida, para jugar en vivo entre los dos.' },
    { id: 'competencia',  nombre: 'Ingenio y Palabras', icono: '🧠', iconoSvg: 'icono-rayo-pregunta', color: '#ffb3c6', desc: 'Palabras, números, memoria y picardía: a ver quién piensa más rápido.' },
    { id: 'cooperativosvivo', nombre: 'Cooperativos en Vivo', icono: '🤝', iconoSvg: 'icono-personas', color: '#f5d9a0', desc: 'Cooperan en el momento: se entienden mejor si los dos están conectados a la vez.' },
    { id: 'conexion',     nombre: 'Conexión',     icono: '💬', iconoSvg: 'icono-chat',      color: '#c9b6ff', desc: 'Para conocerse mejor, preguntarse cosas y comparar qué tanto coinciden.' },
    { id: 'reflexion',    nombre: 'Reflexión',    icono: '🌙', iconoSvg: 'icono-luna',      color: '#a8edea', desc: 'Preguntas más profundas, para pensar y compartir lo que sienten.' },
    { id: 'oraculos',     nombre: 'Oráculos',     icono: '🔮', iconoSvg: 'icono-bola-cristal', color: '#e0b453', desc: 'Tarot, carta natal, astrología védica y china, calendario maya, biorritmos, signos, numerología, I Ching, runas, galletas y la bola mágica: pregúntenle al universo.' },
    { id: 'laboratorio', nombre: 'Laboratorio', icono: '🧪', iconoSvg: 'icono-chat', color: '#9fe3cf', desc: 'No es un juego: un espacio para hablar los temas difíciles con Comunicación No Violenta, escucharse de verdad y llegar a acuerdos.' },
    { id: 'cuidado',          nombre: 'Cuidado Compartido', icono: '🌱', iconoSvg: 'icono-brote',    color: '#b8e8c9', desc: 'Algo que van armando o cuidando de a poco, sin apuro: no hace falta estar los dos a la vez.' },
];

window.JUEGOS = [
    // ---- ORÁCULOS (js/juegos/oraculos.js) ----
    { id:'laboratorio', nombre:'Laboratorio de Conversaciones', icono:'🧪', iconoSvg:'icono-chat', categoria:'laboratorio', disponible:true, nuevo:true, descripcion:'Preparar lo que querés decir con CNV, hablar por turnos escuchándose de verdad, pausas y acuerdos.' },
    { id:'tarot', nombre:'Tarot', icono:'🔮', iconoSvg:'icono-bola-cristal', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Los 22 arcanos mayores: elegí del abanico y descubrí tu tirada (también de a dos).' },
    { id:'astrologia', nombre:'Carta Natal', icono:'🪐', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Las cartas natales de los dos, su sinastría y el cielo de hoy.' },
    { id:'chino', nombre:'Horóscopo Chino', icono:'🧧', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Su animal, sus cuatro pilares, el calendario chino de hoy y el año que viene.' },
    { id:'vedica', nombre:'Astrología Védica', icono:'🕉️', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Jyotish: sus cartas siderales, sus nakshatras y su compatibilidad.' },
    { id:'arcanos', nombre:'Arcanos de Nacimiento', icono:'🃏', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Las cartas del tarot de cada uno, la de la pareja y la del año.' },
    { id:'biorritmo', nombre:'Biorritmos', icono:'〰️', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Sus ciclos físico, emocional e intelectual, día a día y juntos.' },
    { id:'arboles', nombre:'Árbol y Tótem', icono:'🌳', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Su árbol celta, la luna y el ogham de los druidas, su tótem y clan de la rueda medicinal y la Rueda del Año.' },
    { id:'lenormand', nombre:'Lenormand', icono:'🍀', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Las 36 cartas que se leen como una frase: tirada de tres o de ustedes dos.' },
    { id:'fengshui', nombre:'Feng Shui', icono:'🧭', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Su número Kua, las direcciones que les hacen bien y el rincón del amor.' },
    { id:'maya', nombre:'Calendario Maya', icono:'🌀', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Sus kines, la energía del día, el Tzolkin y las 13 lunas.' },
    { id:'cartadeldia', nombre:'Carta del Día', icono:'🌅', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Una carta de tarot para cada uno, distinta cada día. ¿Qué le tocó al otro?' },
    { id:'signos', nombre:'Signos', icono:'♌', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Compatibilidad astral de los dos y el horóscopo de hoy.' },
    { id:'numerologia', nombre:'Numerología', icono:'🔢', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'El número de cada uno y el número de la pareja, según fechas y nombres.' },
    { id:'iching', nombre:'I Ching', icono:'☯️', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Tirá tres monedas seis veces y armá tu hexagrama del Libro de los Cambios.' },
    { id:'galleta', nombre:'Galleta de la Fortuna', icono:'🥠', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Partila y leé tu papelito, con números de la suerte y una palabra en chino.' },
    { id:'runas', nombre:'Runas', icono:'🪨', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Sacá runas nórdicas de la bolsita: una, o las tres Nornas.' },
    { id:'bolamagica', nombre:'Bola Mágica', icono:'🎱', categoria:'oraculos', disponible:true, nuevo:true, descripcion:'Preguntá algo de sí o no, agitala y mirá qué te dice.' },

    // ---- CLÁSICOS ----
    { id:'ahorcado',   nombre:'Ahorcado',            icono:'🔤', iconoSvg:'icono-horca', categoria:'clasicos',    disponible:true,  descripcion:'Uno propone una palabra secreta, el otro la adivina letra por letra.' },
    { id:'truco',      nombre:'Truco Argentino',     icono:'🃏', iconoSvg:'icono-cartas', categoria:'clasicos',    disponible:true,  descripcion:'El clásico de a dos, con envido y truco, reglas reales.' },
    { id:'damas',      nombre:'Damas',                icono:'⚫', iconoSvg:'icono-ficha-dama', categoria:'clasicos',    disponible:true,  descripcion:'El tablero de siempre, con damas voladoras al coronar.' },
    { id:'ajedrez',    nombre:'Ajedrez',              icono:'♟️', iconoSvg:'icono-peon', categoria:'clasicos',    disponible:true,  descripcion:'Partida completa: enroque, captura al paso, coronación, jaque mate y tablas.' },
    { id:'tateti',     nombre:'Ta-Te-Ti Infinito',   icono:'❌', iconoSvg:'icono-grilla-equis', categoria:'clasicos',    disponible:true, descripcion:'Tres en línea, pero cada jugador sólo tiene 3 marcas activas.' },
    { id:'conecta4',   nombre:'Conecta 4',            icono:'🔴', iconoSvg:'icono-cuatro-en-linea', categoria:'clasicos',    disponible:true, descripcion:'El clásico de las fichas que caen, a 4 en línea.' },
    { id:'escoba',     nombre:'Escoba de 15',        icono:'🧹', iconoSvg:'icono-escoba', categoria:'clasicos',    disponible:true, descripcion:'Cartas españolas: sumá 15 y levantá la mesa.' },
    { id:'tatetigigante', nombre:'Ta-Te-Ti Gigante', icono:'#️⃣', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Nueve ta-te-tis en uno: donde jugás decide dónde juega el otro.' },
    { id:'giro', nombre:'Giro', icono:'🌀', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Cinco en línea en un tablero cuyos cuadrantes giran después de cada jugada.' },
    { id:'palabrascruzadas', nombre:'Palabras Cruzadas', icono:'🔤', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Armá palabras con tus fichas de letras sobre un tablero con casillas de premio.' },
    { id:'rummyfichas', nombre:'Rummy de Fichas', icono:'🀄', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Escaleras y grupos de fichas numeradas: reacomodá la mesa y quedate sin fichas primero.' },
    { id:'gomoku', nombre:'Gomoku', icono:'⚫', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Cinco en línea en un tablero grande: armá 5 seguidas antes que el otro.' },
    { id:'mancala', nombre:'Mancala', icono:'🌰', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Sembrá semillas de pozo en pozo y llená tu granero.' },
    { id:'serpientes', nombre:'Serpientes y Escaleras', icono:'🐍', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Tirá el dado: las escaleras te suben, las serpientes te bajan. ¡A llegar al 100!' },
    { id:'parchis', nombre:'Parchís', icono:'🎲', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Sacá con 6, comé las fichas del otro y llevá las 4 a la meta.' },
    { id:'domino', nombre:'Dominó', icono:'🁫', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Doble seis de a dos: poné fichas que coincidan y quedate sin ninguna.' },
    { id:'backgammon', nombre:'Backgammon', icono:'⚪', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Dados y estrategia: llevá tus 15 fichas a casa y sacalas primero.' },
    { id:'guerra', nombre:"La Guerra", icono:'⚔️', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'El más simple: den vuelta a la vez, la más alta se lleva las dos. ¡Y si empatan, guerra!' },
    { id:'blackjack', nombre:"Blackjack", icono:'🂡', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Los dos contra la casa: acercate a 21 sin pasarte y terminá con más fichas.' },
    { id:'poker', nombre:"Póker Texas Hold'em", icono:'♠️', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Ciegas, apuestas y faroles de a dos: dejá al otro sin fichas.' },
    { id:'batallanaval', nombre:'Batalla Naval',      icono:'🚢', iconoSvg:'icono-barco', categoria:'clasicos',    disponible:true, descripcion:'Ubicá tu flota y hundí la del otro por turnos.' },

    // ---- PARA LOS DOS (herramientas compartidas) ----
    { id:'listas', nombre:'Listas y Ruleta', icono:'🎡', categoria:'cuidado', disponible:true, nuevo:true, descripcion:'Pelis, lugares, comidas y planes pendientes. Si no se deciden, que elija la ruleta.' },
    { id:'encuentro', nombre:'Próximo Encuentro', icono:'⏳', categoria:'cuidado', disponible:true, nuevo:true, descripcion:'La cuenta regresiva a la próxima vez que se ven, con el plan armado entre los dos.' },
    { id:'pizarra', nombre:'Pizarra en Vivo', icono:'🎨', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Dibujen juntos en la misma hoja, cada uno desde su celu, viendo lo que hace el otro.' },

    // ---- COMPETENCIA ----
    { id:'frutas',     nombre:'Atrapar Frutas',       icono:'🍓', iconoSvg:'icono-manzana', categoria:'rapidos', disponible:true,  descripcion:'30 segundos atrapando frutas. Se compara el mejor puntaje.' },
    { id:'reflejos',   nombre:'Duelo de Reflejos',    icono:'💥', iconoSvg:'icono-rayo', categoria:'rapidos', disponible:true, descripcion:'Esperá la señal y tocá lo más rápido posible.' },
    { id:'tiraafloja', nombre:'Tira y Afloja',        icono:'❤️', iconoSvg:'icono-soga', categoria:'rapidos', disponible:true, descripcion:'Toques rápidos para llevar el corazón a tu lado.' },
    { id:'palabraexplosiva', nombre:'Palabra Explosiva', icono:'💣', iconoSvg:'icono-bomba', categoria:'competencia', disponible:true, descripcion:'Una letra, una categoría, 30 segundos para anotar palabras.' },
    { id:'memoria',    nombre:'Memoria de Emojis',    icono:'🧠', iconoSvg:'icono-mosaico', categoria:'competencia', disponible:true, descripcion:'Memorizá la secuencia antes de que desaparezca.' },
    { id:'adivinaquien', nombre:'Adivina Quién',      icono:'❓', iconoSvg:'icono-rostro-interrogante', categoria:'competencia', disponible:true, descripcion:'Personaje secreto en emojis: preguntá y arriesgá.' },
    { id:'decisiones', nombre:'Duelo de Decisiones',  icono:'🎯', iconoSvg:'icono-cruce', categoria:'competencia', disponible:true, descripcion:'Situaciones con 4 opciones: ¿eligen lo mismo?' },
    { id:'quientienerazon', nombre:'¿Quién Tiene Razón?', icono:'⚖️', iconoSvg:'icono-balanza', categoria:'competencia', disponible:true, descripcion:'El marcador permanente de sus discusiones tontas. Nunca se cierra el debate.' },
    { id:'duelomemes', nombre:'Duelo de Memes', icono:'😂', iconoSvg:'icono-risa', categoria:'competencia', disponible:true, descripcion:'Escribí tu mejor meme, el otro lo califica con la escala de risa. ¿Quién hace reír más?' },

    // ---- CONEXIÓN ----
    { id:'indagacion', nombre:'Cartas de Indagación', icono:'🌙', iconoSvg:'icono-luna', categoria:'conexion',    disponible:true,  descripcion:'Preguntas profundas para antes de dormir: respondé y adiviná qué respondió el otro.' },
    { id:'verdadoreto', nombre:'Verdad o Reto',       icono:'🔥', iconoSvg:'icono-llama', categoria:'conexion',    disponible:true,  descripcion:'El clásico de siempre, con preguntas y retos pensados para nosotros.' },
    { id:'conoceme',   nombre:'¿Cuánto me conocés?',  icono:'🧩', iconoSvg:'icono-rompecabezas', categoria:'conexion',    disponible:true, descripcion:'Elegí qué haría el otro y comparen qué tanto se conocen.' },
    { id:'mentegemela', nombre:'Mente Gemela',        icono:'👯', iconoSvg:'icono-gemelos', categoria:'conexion',    disponible:true, descripcion:'5 preguntas de opción múltiple: ¿qué % de coincidencia tienen?' },
    { id:'adn',        nombre:'ADN de la Pareja',      icono:'🧬', iconoSvg:'icono-adn', categoria:'conexion',    disponible:true, descripcion:'20 preguntas que arman un perfil visual de la relación.' },
    { id:'mentiraverdad', nombre:'Mentira o Verdad',  icono:'🎭', iconoSvg:'icono-mascara', categoria:'conexion',    disponible:true, descripcion:'Tres afirmaciones, una es mentira. ¿La descubrís?' },
    { id:'detective',  nombre:'Detective de Nosotros', icono:'🔍', iconoSvg:'icono-lupa', categoria:'conexion',    disponible:true, descripcion:'Pistas sobre momentos que vivieron juntos, a adivinar entre los dos.' },
    { id:'nuncapregunte', nombre:'Lo que nunca te pregunté', icono:'💭', iconoSvg:'icono-globo-pensamiento', categoria:'conexion', disponible:true, descripcion:'Preguntas inesperadas para conversaciones profundas.' },
    { id:'serenata',   nombre:'Serenata a Ciegas',      icono:'🎤', iconoSvg:'icono-microfono', categoria:'conexion', disponible:true, descripcion:'Grabá tarareando una canción sin decir cuál es. El otro la escucha a ciegas y arriesga qué tema es.' },
    { id:'traductorenojos', nombre:'Traductor de Enojos', icono:'💬', iconoSvg:'icono-chat', categoria:'conexion', disponible:true, descripcion:'Escribí cómo te sentís con toda la bronca y mirá cómo suena una versión más calmada, antes de la charla de verdad.' },
    { id:'capsulavoz', nombre:'Cápsula de Voz Diaria', icono:'🎙️', iconoSvg:'icono-microfono', categoria:'conexion', disponible:true, descripcion:'Un mensajito de voz de hasta 10 segundos, una vez por día. Se autodestruye apenas el otro lo escucha.' },

    // ---- REFLEXIÓN ----
    { id:'espejo',     nombre:'El Espejo',             icono:'🪞', iconoSvg:'icono-espejo-mano', categoria:'reflexion',   disponible:true, descripcion:'Respondé y predecí qué respondió el otro. Sin diagnósticos, sólo curiosidad.' },
    { id:'dilema',     nombre:'El Dilema Imposible',   icono:'⚖️', iconoSvg:'icono-balanza', categoria:'reflexion',   disponible:true, descripcion:'Dos opciones igual de difíciles. No hay respuesta correcta.' },
    { id:'quehariassi', nombre:'¿Qué harías si...?',  icono:'🤯', iconoSvg:'icono-remolino', categoria:'reflexion',   disponible:true, descripcion:'Situaciones absurdas, románticas y filosóficas para responder.' },
    { id:'futuro',     nombre:'Nuestro Futuro',        icono:'🔮', iconoSvg:'icono-bola-cristal', categoria:'reflexion',   disponible:true, descripcion:'10 rondas imaginando cómo se ven juntos más adelante.' },
    { id:'maquinatiempo', nombre:'Máquina del Tiempo', icono:'⏳', iconoSvg:'icono-reloj-arena', categoria:'reflexion',   disponible:true, descripcion:'Recuerdos compartidos: ¿tienen la misma memoria de un momento?' },
    { id:'antesdedormir', nombre:'Antes de Dormir',    icono:'🌜', iconoSvg:'icono-luna-zzz', categoria:'reflexion',   disponible:true, descripcion:'Rutina nocturna de 5 preguntas: emoción, gratitud y algo divertido.' },
    { id:'album',      nombre:'Nuestro Álbum Invisible', icono:'📸', iconoSvg:'icono-camara', categoria:'reflexion', disponible:true, descripcion:'Describan escenas que guardarían para siempre, sin fotos de verdad.' },
    { id:'destino',    nombre:'El Destino Decide',     icono:'🎡', iconoSvg:'icono-ruleta', categoria:'reflexion',   disponible:true, descripcion:'Voten un plan; si no coinciden, decide la ruleta.' },
    { id:'nostalgia',  nombre:'Modo Nostalgia',        icono:'🎁', iconoSvg:'icono-regalo', categoria:'reflexion',   disponible:true, descripcion:'El resumen del mes que acaba de terminar: días jugados juntos, logros y momentos guardados.' },

    // ---- COOPERATIVOS ----
    { id:'letras',     nombre:'Letras Compartidas',    icono:'🪶', iconoSvg:'icono-pluma', categoria:'cooperativosvivo', disponible:true,  descripcion:'Cadáver exquisito: escriben una historia de a turnos, cada uno con su color.' },
    { id:'jardin',     nombre:'El Jardín Compartido',  icono:'🌱', iconoSvg:'icono-brote', categoria:'cuidado', disponible:true,  descripcion:'Riéguenlo y cuídenlo entre los dos para verlo florecer.' },
    { id:'ruleta',     nombre:'Ruleta de Citas',       icono:'🎡', iconoSvg:'icono-ruleta', categoria:'cooperativosvivo', disponible:true,  descripcion:'Giren juntos y dejen que el azar elija el plan de hoy.' },
    { id:'mascota',    nombre:'Mascota Virtual',       icono:'🐱', iconoSvg:'icono-pata', categoria:'cuidado', disponible:true, descripcion:'Cuiden a Chokurei entre los dos: comida, juego y mimos.' },
    { id:'arbol',      nombre:'Nuestro Árbol',         icono:'🌳', iconoSvg:'icono-arbol', categoria:'cuidado', disponible:true, descripcion:'Cada gesto lindo lo hace crecer, de semilla a árbol florecido.' },
    { id:'debeuna',    nombre:'Te Debo Una',           icono:'🎫', iconoSvg:'icono-ticket', categoria:'cuidado', disponible:true, descripcion:'Anotá los favores del otro para no olvidarlos — se cobran cuando quieran.' },
    { id:'barometro',  nombre:'El Barómetro de Discusión', icono:'🌡️', iconoSvg:'icono-barometro', categoria:'cuidado', disponible:true, descripcion:'Para cuando hace falta hablar en serio: reglas de discusión sana, turno para hablar y un timer de enfriamiento.' },
    { id:'refugio',    nombre:'El Refugio',            icono:'🏡', iconoSvg:'icono-casa', categoria:'cuidado', disponible:true, descripcion:'Diseñen juntos un patio virtual con lo que van ganando.' },
    { id:'puntoencuentro', nombre:'Punto de Encuentro', icono:'📍', iconoSvg:'icono-pin-mapa', categoria:'cuidado', disponible:true, descripcion:'La línea de tiempo viva de todo lo que construyeron acá.' },
    { id:'dibujayadivina', nombre:'Dibuja y Adivina',  icono:'🎨', iconoSvg:'icono-paleta', categoria:'cooperativosvivo', disponible:true, descripcion:'Uno dibuja con el dedo, el otro adivina la palabra.' },
    { id:'menumisterioso', nombre:'Menú Misterioso',  icono:'🍳', iconoSvg:'icono-olla', categoria:'cooperativosvivo', disponible:true, descripcion:'3 ingredientes al azar para cada uno: inventen un plato imaginario y revélenlo a la vez.' },
    { id:'semaforo',       nombre:'El Semáforo',       icono:'🚦', iconoSvg:'icono-semaforo', categoria:'rapidos', disponible:true, descripcion:'5 semáforos: esperen el verde y toquen. Al final vemos qué tan sincronizados están sus reflejos.' },
    { id:'cartas',     nombre:'Carta para abrir después', icono:'💌', iconoSvg:'icono-sobre', categoria:'cuidado', disponible:true, descripcion:'Escribí una carta que se abre recién en la fecha que elijas.' },
    { id:'capsula',    nombre:'Cápsula del Tiempo',    icono:'📦', iconoSvg:'icono-capsula', categoria:'cuidado', disponible:true, descripcion:'Vayan agregando notas y predicciones a una cápsula que se abre sola en la fecha que elijan.' },
    { id:'mapa',       nombre:'Mapa de Nuestros Lugares', icono:'🗺️', iconoSvg:'icono-mapa-doblado', categoria:'cuidado', disponible:true, descripcion:'Guarden lugares importantes: recuerdos, lugares para visitar y sitios clave.' },
    { id:'escaperoom', nombre:'Escape Room Virtual',   icono:'🔓', iconoSvg:'icono-candado', categoria:'cooperativosvivo', disponible:true, descripcion:'3 etapas de acertijos para resolver juntos y "escapar".' },
    { id:'ruedapremios', nombre:'Rueda de Premios',    icono:'🎡', iconoSvg:'icono-ruleta', categoria:'conexion',    disponible:true, descripcion:'Giren la rueda: mitad premios tiernos, mitad picantes.' },
    { id:'termometro', nombre:'Termómetro del Día',    icono:'🌡️', iconoSvg:'icono-termometro', categoria:'conexion',    disponible:true, descripcion:'Marquen del 1 al 10 cómo están hoy. Queda un historial de los últimos días.' },
    { id:'veinte',     nombre:'20 Preguntas',          icono:'❔', iconoSvg:'icono-signo-veinte', categoria:'clasicos',    disponible:true, descripcion:'Uno piensa algo, el otro pregunta sí/no hasta adivinar.' },
    { id:'trivianosotros', nombre:'Trivia de Nosotros', icono:'🧠', iconoSvg:'icono-pregunta', categoria:'conexion',   disponible:true, descripcion:'Preguntas sobre gustos y costumbres de cada uno.' },
    { id:'batallacanciones', nombre:'Batalla de Canciones', icono:'🎵', iconoSvg:'icono-nota-musical', categoria:'competencia', disponible:true, descripcion:'Sale un tema, cada uno propone una canción que le calce.' },
    { id:'sudoku',     nombre:'Sudoku de a Dos',       icono:'🧩', iconoSvg:'icono-sudoku', categoria:'cooperativosvivo', disponible:true, descripcion:'Sudoku colaborativo: los dos completan celdas a la vez, sin esperar turnos.' },
    { id:'uno',        nombre:'UNO',                   icono:'🎴', iconoSvg:'icono-piezas-uno', categoria:'clasicos',    disponible:true, descripcion:'El clásico juego de cartas, de a dos.' },
    { id:'chinchon',   nombre:'Chinchón',               icono:'🃑', iconoSvg:'icono-baraja-espanola', categoria:'clasicos',    disponible:true, descripcion:'El clásico juego de cartas español: armá grupos y escaleras para cerrar la mano.' },
    { id:'burbujas',   nombre:'Rompe Burbujas',        icono:'🫧', iconoSvg:'icono-burbujas', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: tocá las burbujas, evitá los pinches. Gana quien tenga más puntos en 30 segundos.' },
    { id:'bombas',     nombre:'Esquivá las Bombas',    icono:'💣', iconoSvg:'icono-bomba', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: atrapá corazones, evitá las bombas.' },
    { id:'pinatas',    nombre:'Derribá Piñatas',       icono:'🎯', iconoSvg:'icono-pinata', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: tocá las piñatas antes de que se vayan. Los combos multiplican los puntos.' },
    { id:'carreraglobos', nombre:'Carrera de Globos',  icono:'🎈', iconoSvg:'icono-globo-carrera', categoria:'rapidos', disponible:true, descripcion:'Tocá lo más rápido posible para inflar tu globo. El primero en llegar a la meta gana.' },
    { id:'ritmo',      nombre:'Ritmo a Dúo',           icono:'🥁', iconoSvg:'icono-tambor', categoria:'rapidos', disponible:true, descripcion:'Tocá al compás de un pulso que se repite. Gana quien tenga mejor puntería.' },
    { id:'bloques',    nombre:'Batalla de Bloques',    icono:'🧱', iconoSvg:'icono-bloques-tetris', categoria:'rapidos', disponible:true, descripcion:'Tipo Tetris de a dos: cada uno en su propia grilla, mandándose líneas de basura entre sí.' },
    { id:'cocodrilos', nombre:'Martillo de Cocodrilos', icono:'🐊', iconoSvg:'icono-cocodrilo', categoria:'cooperativosvivo', disponible:true, descripcion:'Cooperativo en vivo: los dos martillan el mismo tablero. ¿Llegan a la meta juntos?' },
    { id:'pesca',      nombre:'Pesca Cooperativa',     icono:'🎣', iconoSvg:'icono-anzuelo', categoria:'cooperativosvivo', disponible:true, descripcion:'Cooperativo en vivo: entre los dos, pesquen los peces que cruzan la pantalla.' },
    { id:'ladrillos',  nombre:'Rompe Ladrillos a Dúo', icono:'🧱', iconoSvg:'icono-ladrillos', categoria:'cooperativosvivo', disponible:true, descripcion:'Cooperativo: una pared compartida, ¿cuánto tardan los dos en dejarla limpia?' },

    // ---- DUELOS EN TIEMPO REAL (tanda 1) ----
    { id:'calculo',    nombre:'Cálculo Mental Rayo',   icono:'🧮', iconoSvg:'icono-calculadora', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: la misma cuenta para los dos, el primero en tocar la respuesta correcta suma el punto.' },
    { id:'stroop',     nombre:'Stroop a Dos',          icono:'🎨', iconoSvg:'icono-gotas-color', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: tocá el color de la tinta, no el que dice la palabra. Más difícil de lo que parece.' },
    { id:'anagramas',  nombre:'Carrera de Anagramas',  icono:'🔤', iconoSvg:'icono-letras-caoticas', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: letras desordenadas, el primero en escribir la palabra correcta gana la ronda.' },
    { id:'tipeo',      nombre:'Tipeo Relámpago',       icono:'⌨️', iconoSvg:'icono-teclado', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: la misma frase para los dos, el primero en escribirla igual suma el punto.' },

    // ---- DUELOS EN TIEMPO REAL (tanda 2) ----
    { id:'topo',        nombre:'Topo Veloz',           icono:'🐹', iconoSvg:'icono-topo', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: el topo aparece en un pozo al azar, tocalo antes de que se esconda.' },
    { id:'blancomovil', nombre:'Blanco Móvil',         icono:'🎯', iconoSvg:'icono-diana', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: un anillo se cierra sobre el blanco, tocalo lo más cerca posible del centro.' },
    { id:'buscaminas',  nombre:'Buscaminas Relámpago', icono:'💣', iconoSvg:'icono-mina', categoria:'rapidos', disponible:true, descripcion:'Mismo tablero para los dos: el primero que pisa una mina pierde la ronda.' },

    // ---- DUELOS EN TIEMPO REAL (tanda 3) ----
    { id:'ppt',              nombre:'Piedra, Papel o Tijera', icono:'✊', iconoSvg:'icono-puno', categoria:'rapidos', disponible:true, descripcion:'El clásico de toda la vida, pero llevando la cuenta. Mejor de 5.' },
    { id:'trivia',           nombre:'Trivia Relámpago',       icono:'🧠', iconoSvg:'icono-rayo-pregunta', categoria:'rapidos', disponible:true, descripcion:'Duelo en vivo: la misma pregunta para los dos, el primero en acertar suma el punto.' },
    { id:'simon',            nombre:'Simón Dice a Dos',       icono:'🔴', iconoSvg:'icono-cuatro-colores', categoria:'rapidos', disponible:true, descripcion:'Miren la secuencia de colores y repitanla cada uno en su pantalla. Crece un color por nivel.' },
    { id:'memoriarelampago', nombre:'Memoria Relámpago',      icono:'🍓', iconoSvg:'icono-cartas-rayo', categoria:'rapidos', disponible:true, descripcion:'Un mismo mazo para los dos: el que arma una pareja se la lleva. Gana quien junte más.' },
    // ---- JUEGOS DE PREGUNTAS (fase 2) ----
    { id:'queprefieres', nombre:'¿Qué Preferís?', icono:'🤔', iconoSvg:'icono-balanza', categoria:'conexion', disponible:true, descripcion:'Dos opciones, cada uno elige a solas. Lleva la cuenta de cuántas veces coinciden.' },
    { id:'masprobable', nombre:'¿Quién es más probable que…?', icono:'👉', iconoSvg:'icono-pregunta', categoria:'conexion', disponible:true, descripcion:'Voten a solas quién de los dos haría cada cosa. ¿Piensan lo mismo?' },
    { id:'completafrase', nombre:'Completá la Frase', icono:'✏️', iconoSvg:'icono-pluma', categoria:'conexion', disponible:true, descripcion:'Una frase empezada que cada uno completa a su manera. Se revelan juntas.' },
    { id:'preguntadia', nombre:'La Pregunta del Día', icono:'☀️', iconoSvg:'icono-sol', categoria:'conexion', disponible:true, descripcion:'Una pregunta nueva cada día, la misma para los dos. Se puede mandar por WhatsApp.' },
    { id:'dosverdades', nombre:'Dos Verdades y una Mentira', icono:'🤥', iconoSvg:'icono-pregunta', categoria:'conexion', disponible:true, descripcion:'Escribí tres cosas sobre vos, una inventada. ¿El otro descubre cuál es? Se puede mandar por WhatsApp.' },
    { id:'pingpong', nombre:'Ping Pong de Preguntas', icono:'🏓', iconoSvg:'icono-chat', categoria:'conexion', disponible:true, descripcion:'Más de 1600 preguntas reflexivas que nunca se repiten. Uno pregunta, el otro responde y la devuelve, todo por WhatsApp.' },
    { id:'tepreguntoyo', nombre:'Te Pregunto Yo', icono:'✍️', iconoSvg:'icono-chat', categoria:'conexion', disponible:true, descripcion:'Escribí tu propia pregunta, mandásela por WhatsApp y revelen las respuestas juntos.' },
    // ---- COMPETENCIA (fase 3) ----
    { id:'reversi', nombre:'Reversi', icono:'⚪', iconoSvg:'icono-ficha-dama', categoria:'clasicos', disponible:true, descripcion:'Encerrá las fichas del otro para darlas vuelta. Gana quien tenga más al final.' },
    { id:'cajitas', nombre:'Puntos y Cajitas', icono:'✏️', iconoSvg:'icono-grilla-equis', categoria:'clasicos', disponible:true, descripcion:'Trazá líneas por turno: el que cierra una cajita se la queda y vuelve a jugar.' },
    { id:'mentiroso', nombre:'Mentiroso', icono:'🎲', iconoSvg:'icono-dado', categoria:'competencia', disponible:true, descripcion:'Dados escondidos y apuestas: subí la apuesta o decí ¡Dudo! Quien se equivoca pierde un dado.' },
    { id:'generala', nombre:'Generala', icono:'🎲', iconoSvg:'icono-dado', categoria:'competencia', disponible:true, descripcion:'Los dados de siempre: escalera, full, póker y generala, con planilla para los dos.' },
    { id:'palabras', nombre:'Batalla de Palabras', icono:'🔠', iconoSvg:'icono-letras-caoticas', categoria:'competencia', disponible:true, descripcion:'Misma grilla de letras, 90 segundos para armar palabras. Después se revisan entre ustedes.' },
    { id:'tuttifrutti', nombre:'Tutti Frutti en vivo', icono:'🔤', iconoSvg:'icono-letras-caoticas', categoria:'competencia', disponible:true, descripcion:'Misma letra, mismas categorías. El primero que completa canta ¡BASTA! y se corrigen entre ustedes.' },
    // ---- NUEVOS: PAREJA Y PALABRAS ----
    { id:'onda', nombre:'La Onda', icono:'📡', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Uno da una pista, el otro mueve el dial: ¿qué tan en sintonía están?' },
    { id:'codigo', nombre:'Código Secreto en Pareja', icono:'🕵️', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Pistas de una palabra para encontrar juntos a los 15 agentes sin tocar a los asesinos.' },
    { id:'mente', nombre:'Mente Sincronizada', icono:'🧠', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Tiren los números de menor a mayor sin hablar, sólo sintiendo el momento.' },
    { id:'palabradia', nombre:'Palabra del Día', icono:'🟩', categoria:'competencia', disponible:true, nuevo:true, descripcion:'La misma palabra de 5 letras para los dos: ¿quién la saca en menos intentos?' },
    { id:'rosco', nombre:'El Rosco', icono:'🅰️', categoria:'competencia', disponible:true, nuevo:true, descripcion:'Una palabra por cada letra del abecedario, contra reloj. ¡Pasapalabra!' },
    // ---- CONOCERSE ----
    { id:'treintayseis', nombre:'36 Preguntas para Enamorarse', icono:'💞', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Las 36 preguntas del famoso estudio de Arthur Aron, en orden y con el cierre de los 4 minutos.' },
    { id:'mapaamor', nombre:'Mapa del Amor', icono:'🗺️', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Uno cuenta la verdad sobre sí mismo y el otro adivina: ¿cuánto conocés su mundo?' },
    { id:'lenguajes', nombre:'Lenguajes del Amor', icono:'💌', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Un test cortito para cada uno y los resultados comparados, con consejos para cuidarse mejor.' },
    { id:'momentos', nombre:'Álbum de Momentos', icono:'📸', categoria:'cuidado', disponible:true, nuevo:true, descripcion:'Los momentos épicos que se guardan solos: hazañas, campeonatos, apuestas, misiones cumplidas…' },
    { id:'suenos', nombre:'Lista de Sueños', icono:'🌠', categoria:'cuidado', disponible:true, nuevo:true, descripcion:'La bucket list de los dos: quién se anima, sueños cumplidos con fecha y fotito.' },
    // ---- COOPERATIVOS ----
    // ---- MESA RÁPIDA ----
    { id:'mastermind', nombre:'Descifrá el Código', icono:'🎯', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Mastermind en duelo: cada uno esconde 4 colores y gana quien descifra antes el del otro.' },
    { id:'hex', nombre:'Hex', icono:'⬡', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Uní tus dos bordes con un camino de fichas. Nunca hay empate.' },
    { id:'fosforos', nombre:'El Último Fósforo', icono:'🔥', categoria:'competencia', disponible:true, nuevo:true, descripcion:'Sacá fósforos de una fila por turno. El que se lleva el último, pierde.' },
    { id:'chancho', nombre:'El Chancho', icono:'🐷', categoria:'competencia', disponible:true, nuevo:true, descripcion:'Tirá el dado y sumá… hasta que sale el 1. ¿Te plantás o seguís? Primero a 100.' },
    // ---- CARTAS ESPAÑOLAS ----
    { id:'sieteymedio', nombre:'Siete y Medio', icono:'🃏', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Acercate a 7½ sin pasarte. Se turnan la banca y gana quien se lleva 5 manos.' },
    { id:'pescar', nombre:'¿Tenés…?', icono:'🎣', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Pedile cartas al otro o ¡pescá! Juntá las cuatro de cada número para armar juegos.' },
    // ---- EN VIVO, EN EL MISMO NIVEL ----
    { id:'aventura', nombre:'Aventura de a Dos', icono:'🍄', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Un plataformas como los de antes, de a dos y en vivo: saltá, subite a la cabeza del otro y lleguen juntos a la bandera.' },
    { id:'pongcoop', nombre:'Rompeladrillos de a Dos', icono:'🧱', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Una paleta para cada uno y los ladrillos arriba. 3 vidas compartidas, 5 niveles y mejoras.' },
    { id:'pescavivo', nombre:'Pesca en Vivo', icono:'🎣', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Un lago para los dos: tiren la caña, saquen peces sin que se corte la línea y superen su récord.' },
    { id:'fuegoagua', nombre:'Fuego y Agua', icono:'🔥', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Puzzles de plataformas en vivo: Nico es fuego, Carito es agua. Placas, palancas y cajas para que lleguen los dos.' },
    { id:'hockey', nombre:'Hockey de Aire', icono:'🏒', categoria:'duelos', disponible:true, nuevo:true, descripcion:'La mesa del bar en el celu: mové tu mazo con el dedo y meté el disco. Primero a 7.' },
    { id:'motos', nombre:'Motos de Luz', icono:'🏍️', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Tu moto deja una estela de luz: encerrá al otro y no choques. Al mejor de 5.' },
    { id:'autitos', nombre:'Carrera de Autitos', icono:'🏎️', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Carreras vistas de arriba, en vivo: 3 vueltas, semáforo de largada y 4 circuitos. Con botones o inclinando el celu.' },
    { id:'voley', nombre:'Vóley de Playa', icono:'🏐', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Dos gotitas, una red y la pelota en el aire, en vivo. A 11 con 2 de diferencia.' },
    { id:'snake2', nombre:'Viborita de a Dos', icono:'🐍', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Las dos víboras en la misma grilla, en vivo: comé las manzanas antes que el otro. 2 minutos, gana la más larga.' },
    { id:'pacman', nombre:'Pac-Neón de a Dos', icono:'🟡', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Un Pac-Man para los dos al mismo tiempo, cada uno desde su celu, con laberintos nuevos cada nivel. Si atrapan a uno, el otro tiene 10 segundos para rescatarlo.' },
    { id:'multiverso', nombre:'Multiverso Arcade', icono:'🌌', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Cuatro minijuegos espaciales para dos en la misma pantalla: aliens, asteroides, carrera unidos por un rayo y defensa de un planeta. Power-ups compartidos y ranking de parejas.' },
    { id:'astrofutbol', nombre:'Astro Fútbol', icono:'⚽', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Duelo de naves en la misma pantalla: empujá la pelota de plasma al arco del otro. Supertiro, power-ups y modo contra la compu.' },
    { id:'futbolcabezas', nombre:'Fútbol de Cabezas', icono:'⚽', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Dos cabezones, una pelota y dos arcos, en vivo: corré, saltá, cabeceá y pateá. A 5 goles o 2 minutos.' },
    { id:'pingpongvivo', nombre:'Ping-Pong en Vivo', icono:'🏓', categoria:'duelos', disponible:true, nuevo:true, descripcion:'La mesa desde arriba, en vivo: mové la paleta con el dedo y meté efecto. A 11 con 2 de diferencia.' },
    { id:'natacion', nombre:'Carrera de Natación', icono:'🏊', categoria:'duelos', disponible:true, nuevo:true, descripcion:'50 m ida y vuelta, en vivo: brazadas alternadas con ritmo y la vuelta justo en la pared.' },
    { id:'tanques', nombre:'Tanques', icono:'🎯', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Un laberinto, dos tanques y balas que rebotan, en vivo. ¡Cuidado con las tuyas! Al mejor de 5.' },
    { id:'obstaculos', nombre:'Carrera de Obstáculos', icono:'🏃', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Estilo Fall Guys, de costado y en vivo: martillos, plataformas que se caen y puertas falsas. Cada pista es distinta.' },
    { id:'bombitas', nombre:'Bombitas', icono:'💣', categoria:'duelos', disponible:true, nuevo:true, descripcion:'Laberinto, bombas y mejoras escondidas, en vivo. Encerrá al otro sin volarte vos.' },
    // ---- CREATIVOS Y EN PERSONA ----
    { id:'historia', nombre:'Historia a Dos Voces', icono:'📖', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Escriban un cuento entre los dos, una frase cada uno, con palabras sorpresa.' },
    { id:'emojipelis', nombre:'Pelis en Emojis', icono:'🎬', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Contá una peli, serie o canción sólo con emojis. ¿La adivina?' },
    { id:'tabu', nombre:'Tabú y Mímica', icono:'🗣️', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Para cuando están juntos: explicá sin decir las palabras prohibidas, o actuala sin hablar.' },
    // ---- DUELOS Y CREATIVOS ----
    { id:'damaschinas', nombre:'Damas Chinas', icono:'⭐', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Tablero estrella: llevá tus 10 fichas a la punta de enfrente saltando en cadena.' },
    { id:'quoridor', nombre:'Quoridor', icono:'🧱', categoria:'clasicos', disponible:true, nuevo:true, descripcion:'Mové tu peón o poné paredes para trabar al otro. Gana quien cruza primero.' },
    { id:'cifras', nombre:'Cifras', icono:'🔢', categoria:'competencia', disponible:true, nuevo:true, descripcion:'Mismos 6 números y una meta: ¿quién se acerca más en 60 segundos?' },
    { id:'encadenadas', nombre:'Palabras Encadenadas', icono:'🔗', categoria:'competencia', disponible:true, nuevo:true, descripcion:'Cada palabra empieza con la última sílaba de la anterior, contra reloj.' },
    { id:'exquisito', nombre:'Dibujo Exquisito', icono:'🖍️', categoria:'conexion', disponible:true, nuevo:true, descripcion:'Dibujen un monstruo en tres partes sin ver lo del otro… y revélenlo juntos.' },
    { id:'laberinto', nombre:'Laberinto a Ciegas', icono:'🧭', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Uno ve las paredes, el otro mueve la ficha a ciegas. Guíense para salir juntos.' },
    { id:'cocina', nombre:'Cocina de a Dos', icono:'👩‍🍳', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Cada uno tiene la mitad de los ingredientes: armen los pedidos juntos antes de que se vayan los clientes.' },
    { id:'faros', nombre:'Faros', icono:'🗼', categoria:'cooperativosvivo', disponible:true, nuevo:true, descripcion:'Ven las cartas del otro pero no las propias. Con pistas, enciendan los faros en orden (tipo Hanabi).' },
    { id:'dosmil', nombre:'2048 a Dúo', icono:'🔢', categoria:'competencia', disponible:true, nuevo:true, descripcion:'Un mismo tablero de 2048 por turnos: los puntos de cada unión son de quien la hizo.' },
    { id:'rompecabezas', nombre:'Rompecabezas Carrera', icono:'🧩', categoria:'competencia', disponible:true, nuevo:true, descripcion:'El mismo rompecabezas deslizante para los dos: gana quien lo arma primero.' },
    { id:'sopa', nombre:'Sopa de Letras en Duelo', icono:'🔎', categoria:'competencia', disponible:true, nuevo:true, descripcion:'La misma sopa para los dos: el primero en encontrar las 8 palabras gana.' },
];

window.obtenerJuegosDeCategoria = function(categoriaId){
    return window.JUEGOS.filter(j => j.categoria === categoriaId);
};
window.obtenerCategoria = function(categoriaId){
    return window.CATEGORIAS.find(c => c.id === categoriaId);
};

// ---------- Etiquetas de cada juego ----------
// Una sola fuente para los filtros rápidos, las tarjetas y el recomendador
// (antes cada archivo tenía su propia lista de ids).
(function(){
    const L = (t) => t.split(' ');
    const FIJAS = {
        vivo: L('pacman futbolcabezas pingpongvivo natacion aventura fuegoagua autitos voley snake2 pongcoop tanques pescavivo obstaculos hockey motos bombitas cocina cifras sopa tabu reflejos tuttifrutti palabras dibujayadivina mente rosco palabradia multiverso astrofutbol truco uno onda codigo generala'),
        mismaPantalla: L('multiverso astrofutbol'),
        equipo: L('pacman aventura laberinto cocina faros mente codigo onda emojipelis tabu historia exquisito pesca escaperoom sudoku multiverso'),
        corto: L('natacion futbolcabezas obstaculos fosforos chancho tateti ppt reflejos calculo trivia sopa palabradia cifras hockey motos mastermind astrofutbol'),
        // Los que tienen el botón 🤖 (js/compu.js: CEREBROS + CON_CEREBRO_DIFERIDO, más los que traen su propia compu).
        compu: L('rummyfichas tatetigigante giro dosmil truco escoba chinchon uno ajedrez damas conecta4 tateti reversi generala mentiroso gomoku mancala serpientes parchis domino backgammon guerra blackjack poker damaschinas quoridor cifras mastermind hex fosforos chancho sieteymedio pescar voley hockey pongcoop snake2 futbolcabezas pingpongvivo natacion motos bombitas tanques autitos trivia astrofutbol multiverso'),
    };
    const POR_CATEGORIA = { duelos: ['vivo'], rapidos: ['vivo', 'corto'], cooperativosvivo: ['equipo'], clasicos: ['turnos'], reflexion: ['charla'], conexion: ['charla'] };
    const cache = {};
    window.etiquetasJuego = function(id){
        if (cache[id]) return cache[id];
        const j = window.JUEGOS.find(x => x.id === id), t = new Set(POR_CATEGORIA[j && j.categoria] || []);
        Object.entries(FIJAS).forEach(([k, ids]) => { if (ids.includes(id)) t.add(k); });
        return (cache[id] = t);
    };
    window.ETIQUETAS_JUEGO = {
        vivo: { t: '⚡ En vivo', corto: '⚡' }, compu: { t: '🤖 Contra la compu', corto: '🤖' }, mismaPantalla: { t: '📱 Misma pantalla', corto: '📱' },
        equipo: { t: '🤝 En equipo', corto: '🤝' }, corto: { t: '⏱️ Cortitos', corto: '⏱️' }, turnos: { t: '🎲 Por turnos', corto: '🎲' }, charla: { t: '💬 Para charlar', corto: '💬' },
    };
    window.juegosConEtiqueta = (k) => window.JUEGOS.filter(j => j.disponible && window.etiquetasJuego(j.id).has(k));

    // Cuándo lo abrieron por última vez en este celu (lo anota js/recomendador.js).
    window.juegosAbiertosEn = function(){ try { return JSON.parse(localStorage.getItem('juegosAbiertosEn') || '{}'); } catch (e) { return {}; } };
    const hace = (ts) => {
        const d = Math.floor((Date.now() - ts) / 86400000);
        return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : d < 30 ? `hace ${d} días` : d < 60 ? 'hace un mes' : `hace ${Math.floor(d / 30)} meses`;
    };
    // El sello ✨ Nuevo sólo para lo último que se sumó (y hasta que lo abran):
    // "nuevo:true" lo tienen muchos y lo usa el recomendador, pero en todas las tarjetas se pierde.
    window.NOVEDADES_JUEGOS = L('pacman astrofutbol multiverso futbolcabezas pingpongvivo natacion tanques pescavivo obstaculos');
    const icono = (j) => j.iconoSvg ? `<svg class="icono-svg"><use href="#${j.iconoSvg}"></use></svg>` : j.icono;
    // La tarjeta de un juego, igual en el menú, el buscador, el recomendador y las categorías.
    //   opciones: { href, destacado, sinEtiquetas }
    window.tarjetaJuegoHTML = function(j, o = {}){
        if (!j) return '';
        const ab = window.juegosAbiertosEn()[j.id], tags = window.etiquetasJuego(j.id);
        const etiquetas = o.sinEtiquetas ? '' : ['compu', 'mismaPantalla', 'vivo', 'equipo'].filter(k => tags.has(k)).slice(0, 3).map(k => `<span>${window.ETIQUETAS_JUEGO[k].t}</span>`).join('')
            + (ab ? `<span class="tenue">🕘 ${hace(ab)}</span>` : '');
        const nuevo = window.NOVEDADES_JUEGOS.includes(j.id) && !ab ? '<span class="sello-nuevo">✨ Nuevo</span>' : '';
        const cuerpo = `<div class="icono-juego">${icono(j)}</div>
            <div class="info-juego"><h3>${j.nombre}${nuevo}</h3><p>${j.descripcion}</p>${etiquetas ? `<div class="etiquetas-juego">${etiquetas}</div>` : ''}</div>
            <span class="badge-disponible">Jugar</span>`;
        const clase = `tarjeta-juego-cat disponible${o.destacado ? ' destacado' : ''}`;
        return o.href ? `<a class="${clase}" href="${o.href}${j.id}" data-id="${j.id}">${cuerpo}</a>`
            : `<div class="${clase}" role="button" tabindex="0" data-id="${j.id}" onclick="abrirJuego('${j.id}')">${cuerpo}</div>`;
    };
    window.iconoJuegoHTML = icono;
})();

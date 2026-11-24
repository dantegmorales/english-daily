// Pronunciation content for Spanish-speaking developers.
export interface PronWord {
  id: string;
  word: string; // e.g. "cache"
  soundsLike: string; // simple respelling, e.g. "kash"
  ipa: string; // US IPA, e.g. "/kæʃ/"
  tipEs: string; // Spanish tip: common mistake and how to fix it
  example: string; // sentence using the word
  group: 'tech' | 'general';
}

export interface MinimalPair {
  id: string;
  a: string; // e.g. "ship"
  b: string; // e.g. "sheep"
  sound: string; // e.g. "/ɪ/ vs /iː/"
  tipEs: string;
  sentence: string; // a sentence that contains one of them
}

export interface SoundTip {
  id: string;
  title: string; // e.g. "-ed endings"
  es: string; // explanation in Spanish
  examples: string[]; // words or short phrases to repeat
}

export const PRON_WORDS: PronWord[] = [
  // ---------- tech ----------
  { id: "pw-cache", word: "cache", soundsLike: "KASH", ipa: "/kæʃ/", tipEs: "No digas 'ca-CHÉ'. Suena exactamente igual que 'cash' (dinero), una sola sílaba con 'a' abierta.", example: "We cache the API responses in Redis for five minutes.", group: "tech" },
  { id: "pw-queue", word: "queue", soundsLike: "KYOO", ipa: "/kjuː/", tipEs: "Las letras 'ueue' no suenan por separado. Se dice 'kiú', igual que la letra Q.", example: "The jobs wait in a queue until a worker is free.", group: "tech" },
  { id: "pw-suite", word: "suite", soundsLike: "SWEET", ipa: "/swiːt/", tipEs: "No es 'suit' (traje). Suena igual que 'sweet': 'suít', con i larga.", example: "The test suite runs on every pull request.", group: "tech" },
  { id: "pw-route", word: "route", soundsLike: "ROOT / ROWT", ipa: "/ruːt/ or /raʊt/", tipEs: "En EE. UU. se oyen 'rut' y 'ráut'; ambas son correctas. Elige una y úsala siempre igual.", example: "Add a new route for the user profile page.", group: "tech" },
  { id: "pw-gui", word: "GUI", soundsLike: "GOO-ee", ipa: "/ˈɡuːi/", tipEs: "Se dice 'GÚ-i', como 'gooey'. También se oye deletreado 'yi-iu-ái', pero nunca 'gui' en español.", example: "The tool has a simple GUI for non-technical users.", group: "tech" },
  { id: "pw-sql", word: "SQL", soundsLike: "SEE-kwul / es-kyoo-EL", ipa: "/ˈsiːkwəl/ or /ˌɛs kjuː ˈɛl/", tipEs: "Ambas formas son correctas: 'SÍ-kuel' o 'es-kiu-ÉL'. Evita deletrearlo en español: 'ese-cu-ele'.", example: "I wrote a SQL query to find duplicate users.", group: "tech" },
  { id: "pw-linux", word: "Linux", soundsLike: "LIN-uks", ipa: "/ˈlɪnəks/", tipEs: "No digas 'LÁI-nux'. La primera i es corta: 'LÍ-nəks', acento en la primera sílaba.", example: "Our servers run Linux in the cloud.", group: "tech" },
  { id: "pw-nginx", word: "nginx", soundsLike: "EN-jin-EKS", ipa: "/ˌɛndʒɪn ˈɛks/", tipEs: "Se lee 'engine X': 'ÉN-yin-ÉKS'. No lo deletrees ni digas 'en-gin-ex' en español.", example: "We use nginx as a reverse proxy in front of the API.", group: "tech" },
  { id: "pw-kubernetes", word: "Kubernetes", soundsLike: "koo-ber-NET-eez", ipa: "/ˌkuːbərˈnɛtiːz/", tipEs: "Acento en 'NE' y final '-tiz', no '-tes': 'ku-ber-NÉ-tiz'. Muchos dicen solo 'K8s' ('kates').", example: "We deploy our microservices to a Kubernetes cluster.", group: "tech" },
  { id: "pw-sudo", word: "sudo", soundsLike: "SOO-doo", ipa: "/ˈsuːduː/", tipEs: "Se dice 'SÚ-du' (también se oye 'SÚ-dou'). Acento en la primera, u larga.", example: "You need sudo to install that package.", group: "tech" },
  { id: "pw-char", word: "char", soundsLike: "CHAR", ipa: "/tʃɑːr/", tipEs: "Lo más común es 'char', como 'charcoal'; también se oye 'kar' ('car'). Ambas se entienden.", example: "The column stores a single char for the status code.", group: "tech" },
  { id: "pw-enum", word: "enum", soundsLike: "EE-num", ipa: "/ˈiːnʌm/", tipEs: "Viene de 'enumeration': 'Í-nam', con i larga y acento al inicio. También se oye 'Í-num'.", example: "We use an enum for the order status.", group: "tech" },
  { id: "pw-height", word: "height", soundsLike: "HITE", ipa: "/haɪt/", tipEs: "No termina en 'th'. Rima con 'light': 'jáit', con h suave de aire.", example: "Set the height of the modal to auto.", group: "tech" },
  { id: "pw-width", word: "width", soundsLike: "WIDTH", ipa: "/wɪdθ/", tipEs: "I corta y final 'dth': toca la d y saca la lengua entre los dientes. No 'uid' ni 'uaid'.", example: "The sidebar has a fixed width on desktop.", group: "tech" },
  { id: "pw-data", word: "data", soundsLike: "DAY-tuh", ipa: "/ˈdeɪtə/", tipEs: "En EE. UU. es 'DÉI-ta' y la t suena casi como r suave: 'DÉI-ra'. También se oye 'DA-ta'.", example: "We migrated all the data to the new database.", group: "tech" },
  { id: "pw-debug", word: "debug", soundsLike: "dee-BUG", ipa: "/diːˈbʌɡ/", tipEs: "Acento en 'BUG' y la u suena como 'a' corta: 'di-BAG'. No 'de-BUG' con u española.", example: "I spent the morning trying to debug a memory leak.", group: "tech" },
  { id: "pw-deploy", word: "deploy", soundsLike: "dih-PLOY", ipa: "/dɪˈplɔɪ/", tipEs: "Acento en la segunda sílaba: 'di-PLÓI'. No digas 'DE-ploi'.", example: "We deploy to production twice a week.", group: "tech" },
  { id: "pw-develop", word: "develop", soundsLike: "dih-VEL-up", ipa: "/dɪˈvɛləp/", tipEs: "Acento en 'VEL', no al final: 'di-VÉ-lap'. La v se hace con dientes sobre el labio.", example: "I develop APIs with NestJS and PostgreSQL.", group: "tech" },
  { id: "pw-variable", word: "variable", soundsLike: "VAIR-ee-uh-bul", ipa: "/ˈvɛriəbəl/", tipEs: "Acento en la primera: 'VÉ-ri-a-bol'. No 'va-ri-A-ble' como en español.", example: "Store the API key in an environment variable.", group: "tech" },
  { id: "pw-component", word: "component", soundsLike: "kum-POH-nent", ipa: "/kəmˈpoʊnənt/", tipEs: "Acento en 'PO' con diptongo 'ou': 'kam-PÓU-nent'. No 'com-po-NENT'.", example: "I split the form into smaller React components.", group: "tech" },
  { id: "pw-architecture", word: "architecture", soundsLike: "AR-kih-tek-cher", ipa: "/ˈɑːrkɪtɛktʃər/", tipEs: "'Archi' suena 'arki' y el final es 'cher': 'ÁR-ki-tek-cher', acento en la primera.", example: "Can you describe the architecture of your last project?", group: "tech" },
  { id: "pw-async", word: "async", soundsLike: "AY-sink", ipa: "/ˈeɪsɪŋk/", tipEs: "La a suena 'ei': 'ÉI-sink'. No digas 'a-SINC' como en español.", example: "Make the function async and await the database call.", group: "tech" },
  { id: "pw-null", word: "null", soundsLike: "NULL", ipa: "/nʌl/", tipEs: "No es 'nul' con u española. La vocal es /ʌ/, una 'a' corta y relajada: 'nal'.", example: "The function returns null if the user is not found.", group: "tech" },
  { id: "pw-query", word: "query", soundsLike: "KWEER-ee", ipa: "/ˈkwɪri/", tipEs: "Se dice 'KUÍ-ri' (también 'KUÉ-ri'), acento en la primera. Nunca 'ke-ri'.", example: "This query takes too long without an index.", group: "tech" },
  { id: "pw-schema", word: "schema", soundsLike: "SKEE-muh", ipa: "/ˈskiːmə/", tipEs: "'Sch' suena 'sk' y sin 'e' al inicio: 'SKÍ-ma'. No 'es-que-ma'.", example: "We updated the database schema to add a new table.", group: "tech" },
  { id: "pw-integer", word: "integer", soundsLike: "IN-tih-jer", ipa: "/ˈɪntɪdʒər/", tipEs: "La g suena como 'y' fuerte (/dʒ/) y el acento va al inicio: 'ÍN-ti-yer'. No 'in-te-GUER'.", example: "The user ID is stored as an integer.", group: "tech" },
  { id: "pw-boolean", word: "boolean", soundsLike: "BOO-lee-un", ipa: "/ˈbuːliən/", tipEs: "Acento en la primera, u larga: 'BÚ-li-an'. No 'bo-o-le-AN'.", example: "Add a boolean flag to mark inactive accounts.", group: "tech" },
  { id: "pw-array", word: "array", soundsLike: "uh-RAY", ipa: "/əˈreɪ/", tipEs: "Acento al final: 'a-RÉI'. La primera a es débil (schwa), casi no se oye.", example: "The endpoint returns an array of products.", group: "tech" },
  { id: "pw-method", word: "method", soundsLike: "METH-ud", ipa: "/ˈmɛθəd/", tipEs: "La 'th' se hace con la lengua entre los dientes: 'MÉ-θad'. No 'MÉ-tod'.", example: "This method validates the input before saving it.", group: "tech" },
  { id: "pw-library", word: "library", soundsLike: "LY-brer-ee", ipa: "/ˈlaɪbrɛri/", tipEs: "La i suena 'ai': 'LÁI-bre-ri'. No 'li-BRA-ri' y no te comas la primera r.", example: "We use a library to handle date formatting.", group: "tech" },
  { id: "pw-framework", word: "framework", soundsLike: "FRAYM-wurk", ipa: "/ˈfreɪmwɜːrk/", tipEs: "Acento en 'FRAME' ('fréim'). 'Work' tiene vocal neutra con r, no 'uork': 'FRÉIM-uərk'.", example: "NestJS is a framework for building Node.js servers.", group: "tech" },
  { id: "pw-azure", word: "Azure", soundsLike: "AZH-er", ipa: "/ˈæʒər/", tipEs: "Acento en la primera y 'zh' como 'll' argentina: 'Á-zher'. No 'a-SÚR'.", example: "The company hosts its databases on Azure.", group: "tech" },
  { id: "pw-vue", word: "Vue", soundsLike: "VYOO", ipa: "/vjuː/", tipEs: "Suena igual que 'view': 'viú', con v de dientes sobre el labio. No 'vue' en español.", example: "I have used React more than Vue.", group: "tech" },
  { id: "pw-yaml", word: "YAML", soundsLike: "YAM-ul", ipa: "/ˈjæməl/", tipEs: "Rima con 'camel': 'YÁ-mal'. No se deletrea.", example: "The pipeline is configured in a YAML file.", group: "tech" },
  { id: "pw-json", word: "JSON", soundsLike: "JAY-sun", ipa: "/ˈdʒeɪsən/", tipEs: "Igual que el nombre 'Jason': 'YÉI-san', acento en la primera. No 'yei-SON' ni 'jota-son'.", example: "The API sends the response as JSON.", group: "tech" },
  { id: "pw-oauth", word: "OAuth", soundsLike: "OH-awth", ipa: "/ˈoʊɔːθ/", tipEs: "Es 'O' + 'auth': 'ÓU-oθ', con 'th' final entre dientes. No 'o-aut'.", example: "Users log in with Google through OAuth.", group: "tech" },
  { id: "pw-postgresql", word: "PostgreSQL", soundsLike: "POHST-gres-kyoo-EL", ipa: "/ˈpoʊstɡrɛs ˌkjuː ˈɛl/", tipEs: "Se dice 'PÓUST-gres-kiu-ÉL' o simplemente 'Postgres'. Nunca 'post-gre-ese-cu-ele'.", example: "Our main database is PostgreSQL.", group: "tech" },
  { id: "pw-middleware", word: "middleware", soundsLike: "MID-ul-wair", ipa: "/ˈmɪdəlwɛr/", tipEs: "Acento en 'MID' con i corta; 'ware' suena 'uer': 'MÍ-dol-uer'.", example: "We added a middleware to log every request.", group: "tech" },
  { id: "pw-environment", word: "environment", soundsLike: "en-VY-run-ment", ipa: "/ɪnˈvaɪrənmənt/", tipEs: "Acento en 'VAI': 'en-VÁI-ron-ment'. No 'en-vi-ro-MENT'.", example: "The bug only happens in the staging environment.", group: "tech" },
  { id: "pw-iterate", word: "iterate", soundsLike: "IT-er-ayt", ipa: "/ˈɪtəreɪt/", tipEs: "Acento en la primera: 'Í-ta-reit', con la t casi como r suave. No 'i-te-RATE'.", example: "We iterate on the design after each user test.", group: "tech" },
  // ---------- general ----------
  { id: "pw-comfortable", word: "comfortable", soundsLike: "KUMF-ter-bul", ipa: "/ˈkʌmftərbəl/", tipEs: "Solo tres sílabas: 'KÁMF-ter-bol'. No 'com-for-TA-ble'; la 'or' casi desaparece.", example: "I feel comfortable working on both frontend and backend.", group: "general" },
  { id: "pw-colleague", word: "colleague", soundsLike: "KAH-leeg", ipa: "/ˈkɑːliːɡ/", tipEs: "Dos sílabas, acento en la primera: 'KÁ-lig'. La terminación '-ague' no suena 'gue'.", example: "A colleague and I rebuilt the payment service together.", group: "general" },
  { id: "pw-schedule", word: "schedule", soundsLike: "SKEJ-ool", ipa: "/ˈskɛdʒuːl/", tipEs: "En EE. UU. empieza con 'sk' y sin 'e': 'SKÉ-yul'. No 'es-ke-dul'.", example: "Can we schedule the technical interview for Thursday?", group: "general" },
  { id: "pw-salary", word: "salary", soundsLike: "SAL-uh-ree", ipa: "/ˈsæləri/", tipEs: "Acento en la primera, con 'a' abierta: 'SÁ-la-ri'. No 'sa-LA-ri'.", example: "What is the salary range for this position?", group: "general" },
  { id: "pw-career", word: "career", soundsLike: "kuh-REER", ipa: "/kəˈrɪr/", tipEs: "Acento al final: 'ka-RÍR'. No digas 'CA-rrer' ni lo confundas con 'Korea'.", example: "I started my career as a junior frontend developer.", group: "general" },
  { id: "pw-months", word: "months", soundsLike: "MUNTHS", ipa: "/mʌnθs/", tipEs: "Final difícil: 'th' + 's'. Di 'manθs'; si cuesta, 'mants' se entiende mejor que 'mons'.", example: "I have been learning NestJS for the last six months.", group: "general" },
  { id: "pw-clothes", word: "clothes", soundsLike: "KLOHZ", ipa: "/kloʊðz/", tipEs: "Una sola sílaba: 'klóuðz' (o simplemente 'klóuz'). No 'clo-tes' con dos sílabas.", example: "Do I need to wear formal clothes for the video call?", group: "general" },
  { id: "pw-thought", word: "thought", soundsLike: "THAWT", ipa: "/θɔːt/", tipEs: "Lengua entre dientes para 'th'; 'ough' suena 'o' abierta: 'θot'. No 'tot' ni 'fot'.", example: "I thought about the trade-offs before choosing PostgreSQL.", group: "general" },
  { id: "pw-through", word: "through", soundsLike: "THROO", ipa: "/θruː/", tipEs: "Th + r + u larga: 'θru'. La 'gh' no suena. No lo confundas con 'true'.", example: "Let me walk you through the architecture of the project.", group: "general" },
  { id: "pw-though", word: "though", soundsLike: "THOH", ipa: "/ðoʊ/", tipEs: "'Th' sonora (vibra) + 'ou': 'ðou'. La 'gh' no suena; no la confundas con 'through'.", example: "The project was hard; I learned a lot, though.", group: "general" },
  { id: "pw-specific", word: "specific", soundsLike: "spuh-SIF-ik", ipa: "/spəˈsɪfɪk/", tipEs: "Sin 'e' inicial y acento en 'SI': 'spa-SÍ-fik'. No 'es-pe-CÍ-fic'.", example: "Can you give me a specific example of a difficult bug?", group: "general" },
  { id: "pw-opportunity", word: "opportunity", soundsLike: "ah-per-TOO-nuh-tee", ipa: "/ˌɑːpərˈtuːnəti/", tipEs: "Acento fuerte en 'TU': 'a-per-TÚ-na-ri'. La última t suena como r suave.", example: "Thank you for the opportunity to interview with your team.", group: "general" },
  { id: "pw-available", word: "available", soundsLike: "uh-VAY-luh-bul", ipa: "/əˈveɪləbəl/", tipEs: "Acento en 'VEI': 'a-VÉI-la-bol'. No 'a-va-I-la-ble'.", example: "I am available to start in two weeks.", group: "general" },
  { id: "pw-analysis", word: "analysis", soundsLike: "uh-NAL-uh-sis", ipa: "/əˈnæləsɪs/", tipEs: "Acento en 'NA': 'a-NÁ-la-sis'. En español va en 'li'; en inglés no.", example: "I did an analysis of the slowest queries in production.", group: "general" },
  { id: "pw-focus", word: "focus", soundsLike: "FOH-kus", ipa: "/ˈfoʊkəs/", tipEs: "La o es diptongo 'ou' y la u es débil: 'FÓU-kas'. Cuida bien esa 'ou'.", example: "Right now my focus is on backend performance.", group: "general" },
  { id: "pw-determine", word: "determine", soundsLike: "dih-TER-min", ipa: "/dɪˈtɜːrmɪn/", tipEs: "Termina en 'min', no 'main': 'di-TÉR-min'. Acento en 'TER'.", example: "We use metrics to determine which endpoints need caching.", group: "general" },
  { id: "pw-island", word: "island", soundsLike: "EYE-lund", ipa: "/ˈaɪlənd/", tipEs: "La s es muda: 'ÁI-land'. No 'is-land'.", example: "Our tech lead works remotely from an island in the Caribbean.", group: "general" },
  { id: "pw-wednesday", word: "Wednesday", soundsLike: "WENZ-day", ipa: "/ˈwɛnzdeɪ/", tipEs: "Solo dos sílabas y la primera d es muda: 'UÉNZ-dei'. No 'ued-nes-dei'.", example: "The second interview is on Wednesday at ten.", group: "general" },
  { id: "pw-receipt", word: "receipt", soundsLike: "rih-SEET", ipa: "/rɪˈsiːt/", tipEs: "La p es muda: 'ri-SÍT', acento al final con i larga.", example: "Keep the receipt so the company can pay you back.", group: "general" },
  { id: "pw-experience", word: "experience", soundsLike: "ik-SPEER-ee-uns", ipa: "/ɪkˈspɪriəns/", tipEs: "Acento en 'SPI': 'ik-SPÍ-ri-ens'. No 'ex-pe-RIEN-ce' como en español.", example: "I have three years of experience with React and TypeScript.", group: "general" },
];

export const MINIMAL_PAIRS: MinimalPair[] = [
  { id: "mp-ship-sheep", a: "ship", b: "sheep", sound: "/ɪ/ vs /iː/", tipEs: "/ɪ/ es corta y relajada, entre 'i' y 'e'. /iː/ es larga y tensa: sonríe y estira 'shiiip'.", sentence: "We plan to ship the new feature on Friday." },
  { id: "mp-live-leave", a: "live", b: "leave", sound: "/ɪ/ vs /iː/", tipEs: "En 'live' la i es corta y floja; en 'leave' estira la i y sonríe un poco.", sentence: "I need to leave the meeting at three." },
  { id: "mp-bit-beat", a: "bit", b: "beat", sound: "/ɪ/ vs /iː/", tipEs: "'Bit' es corto y relajado, casi 'bet'. 'Beat' alarga la i con labios estirados: 'biiit'.", sentence: "The app is a bit slow on older phones." },
  { id: "mp-fill-feel", a: "fill", b: "feel", sound: "/ɪ/ vs /iː/", tipEs: "En 'fill' la boca está relajada, casi 'fel'. En 'feel' estira los labios: 'fiiil'.", sentence: "Please fill out the form before the interview." },
  { id: "mp-cat-cut", a: "cat", b: "cut", sound: "/æ/ vs /ʌ/", tipEs: "/æ/: abre mucho la boca, entre 'a' y 'e'. /ʌ/: 'a' corta y relajada, boca casi cerrada.", sentence: "We need to cut the scope to meet the deadline." },
  { id: "mp-bag-bug", a: "bag", b: "bug", sound: "/æ/ vs /ʌ/", tipEs: "'Bag' con boca muy abierta, casi 'beag'. 'Bug' con una 'a' corta y floja, sin abrir mucho.", sentence: "I found a bug in the login flow." },
  { id: "mp-lack-lock", a: "lack", b: "lock", sound: "/æ/ vs /ɑː/", tipEs: "/æ/ lleva labios estirados, entre 'a' y 'e'. /ɑː/ es una 'a' larga y profunda, mandíbula abajo.", sentence: "A table lock blocked other queries for a minute." },
  { id: "mp-berry-very", a: "berry", b: "very", sound: "/b/ vs /v/", tipEs: "B: junta los dos labios. V: apoya los dientes de arriba en el labio inferior y deja vibrar.", sentence: "I am very interested in this position." },
  { id: "mp-best-vest", a: "best", b: "vest", sound: "/b/ vs /v/", tipEs: "Para 'vest', dientes sobre el labio inferior con zumbido. Para 'best', cierra los labios y suelta.", sentence: "What are the best practices for code reviews on your team?" },
  { id: "mp-price-prize", a: "price", b: "prize", sound: "/s/ vs /z/", tipEs: "/s/ es un siseo sin voz; /z/ vibra como abeja 'zzz'. La vocal antes de /z/ es más larga.", sentence: "Our team won a prize at the company hackathon." },
  { id: "mp-sip-zip", a: "sip", b: "zip", sound: "/s/ vs /z/", tipEs: "Toca tu garganta: con /z/ debe vibrar, con /s/ no. 'Zip' empieza zumbando.", sentence: "Zip the log files and attach them to the ticket." },
  { id: "mp-share-chair", a: "share", b: "chair", sound: "/ʃ/ vs /tʃ/", tipEs: "/ʃ/ es continuo, como pedir silencio 'shhh'. /tʃ/ es explosivo y corto, como la 'ch' de 'chile'.", sentence: "Can you share your screen, please?" },
  { id: "mp-wash-watch", a: "wash", b: "watch", sound: "/ʃ/ vs /tʃ/", tipEs: "'Wash' termina con un 'shhh' suave y largo; 'watch' termina con una 'ch' corta y explosiva.", sentence: "I watch the logs closely after every deploy." },
  { id: "mp-jet-yet", a: "jet", b: "yet", sound: "/dʒ/ vs /j/", tipEs: "/dʒ/: la lengua golpea el paladar, como 'ch' con voz. /j/: 'i' rápida y suave, como en 'tiene'.", sentence: "The pull request is not merged yet." },
  { id: "mp-jam-yam", a: "jam", b: "yam", sound: "/dʒ/ vs /j/", tipEs: "En 'jam' la lengua toca el paladar y explota con voz. 'Yam' empieza con una 'i' suave, sin contacto.", sentence: "A traffic jam made me late for the daily standup." },
  { id: "mp-thank-tank", a: "thank", b: "tank", sound: "/θ/ vs /t/", tipEs: "Para /θ/ saca la punta de la lengua entre los dientes y sopla. Para /t/ toca detrás de los dientes.", sentence: "Thank you for your time today." },
  { id: "mp-three-tree", a: "three", b: "tree", sound: "/θ/ vs /t/", tipEs: "'Three': lengua entre los dientes, sopla y luego r. 'Tree': lengua detrás de los dientes, sin aire.", sentence: "I have three years of experience with NestJS." },
  { id: "mp-they-day", a: "they", b: "day", sound: "/ð/ vs /d/", tipEs: "/ð/: lengua entre los dientes con vibración, como la 'd' suave de 'nada'. /d/ golpea detrás de los dientes.", sentence: "They asked me about my last project." },
  { id: "mp-code-coat", a: "code", b: "coat", sound: "final /d/ vs /t/", tipEs: "Pronuncia la consonante final. Antes de /d/ la vocal es más larga: 'kóuud' frente a 'kout' corto.", sentence: "Please review my code before lunch." },
  { id: "mp-test-tests", a: "test", b: "tests", sound: "final -s (singular vs plural)", tipEs: "No te comas la s final: 'tests' termina en 'sts'. Sin ella, cambias plural por singular.", sentence: "All the tests passed in the pipeline." },
  { id: "mp-pull-pool", a: "pull", b: "pool", sound: "/ʊ/ vs /uː/", tipEs: "/ʊ/ es una 'u' corta y relajada, casi entre 'u' y 'o'. /uː/ es larga, con labios redondos.", sentence: "I opened a pull request with the fix." },
  { id: "mp-full-fool", a: "full", b: "fool", sound: "/ʊ/ vs /uː/", tipEs: "'Full' es corta y floja. 'Fool' estira la u con labios en círculo: 'fuuul'.", sentence: "I am looking for a full-time remote position." },
  { id: "mp-work-walk", a: "work", b: "walk", sound: "/ɜːr/ vs /ɔː/", tipEs: "'Work': vocal neutra con r, boca casi cerrada. 'Walk': 'o' abierta y la l es muda.", sentence: "I work with React, NestJS and PostgreSQL every day." },
  { id: "mp-state-estate", a: "state", b: "estate", sound: "/st/ vs /ɪst/ (no extra 'e')", tipEs: "No agregues 'e' antes de s + consonante: empieza siseando 'sss-teit'. Si no, dices 'estate'.", sentence: "We keep the app state in a Redux store." },
];

export const SOUND_TIPS: SoundTip[] = [
  {
    id: "st-ed-endings",
    title: "Past tense -ed endings",
    es: "La terminación -ed tiene tres sonidos: /t/ después de sonidos sordos (p, k, s, sh, ch, f), /d/ después de sonidos sonoros y vocales, e /ɪd/ solo después de t o d. Solo en ese último caso se agrega una sílaba; 'fixed' es una sílaba, no 'fix-ed'.",
    examples: ["fixed → /t/", "pushed → /t/", "checked → /t/", "deployed → /d/", "logged → /d/", "merged → /d/", "needed → /ɪd/", "tested → /ɪd/", "updated → /ɪd/"],
  },
  {
    id: "st-s-endings",
    title: "Plural and third-person -s endings",
    es: "La -s final suena /s/ después de sonidos sordos (t, p, k, f), /z/ después de sonidos sonoros y vocales, e /ɪz/ después de s, z, sh, ch o j, donde agrega una sílaba. No la omitas: en inglés cambia el plural y la tercera persona ('she works').",
    examples: ["tests → /s/", "commits → /s/", "tasks → /s/", "bugs → /z/", "deploys → /z/", "files → /z/", "classes → /ɪz/", "pushes → /ɪz/", "branches → /ɪz/", "she fixes it → /ɪz/"],
  },
  {
    id: "st-schwa",
    title: "The schwa and weak forms",
    es: "La vocal más común del inglés es la schwa /ə/, una 'a' muy corta y relajada que aparece en sílabas sin acento. Palabras pequeñas como to, for, can, and y of se debilitan dentro de la frase: 'to' suena 'tə', 'for' suena 'fər' y 'can' suena 'kən'. Usar formas débiles te hace sonar más natural y fluido.",
    examples: ["I need to deploy (tə)", "This is for the client (fər)", "I can help with that (kən)", "React and Node (ən)", "a lot of tests (əv)", "about (əˈbaʊt)", "component (kəm-)", "What do you think? (də-yə)"],
  },
  {
    id: "st-word-stress",
    title: "Word stress in tech words",
    es: "En inglés la sílaba acentuada es más larga, fuerte y aguda, y las demás se debilitan. Muchas palabras técnicas llevan el acento en otra sílaba que su equivalente en español, y un acento mal puesto confunde más que una vocal imperfecta. Exagera la sílaba en mayúsculas.",
    examples: ["deVELop", "deVELoper", "comPOnent", "ARchitecture", "VARiable", "DAtabase", "enVIronment", "perFORmance", "INterface", "ALgorithm"],
  },
  {
    id: "st-initial-s",
    title: "Initial s + consonant",
    es: "En español ninguna palabra empieza con s + consonante, por eso tendemos a decir 'e-stack' o 'e-Spanish'. Empieza directamente con un siseo y luego la consonante, sin vocal antes. Practica alargando la s: 'ssstack'.",
    examples: ["stack", "string", "script", "Spanish", "sprint", "schema", "standup", "staging", "scale", "Slack"],
  },
  {
    id: "st-th",
    title: "The two th sounds",
    es: "'Th' tiene dos sonidos: /θ/ sordo (think, method) y /ð/ sonoro (the, this). En ambos, saca un poco la punta de la lengua entre los dientes y deja salir el aire; en /ð/ además vibran las cuerdas vocales. No lo cambies por t, d, f o s.",
    examples: ["think", "thanks", "method", "both", "authentication", "the", "this", "other", "together"],
  },
  {
    id: "st-american-t",
    title: "The American flap t",
    es: "En inglés americano, una t o tt entre vocales, cuando la sílaba siguiente no lleva acento, suena como la 'r' suave de 'pero'. Por eso 'water' suena casi 'UÁ-rer' y 'data' 'DÉI-ra'. No pasa cuando la t inicia una sílaba acentuada, como en 'atTACK'.",
    examples: ["water", "better", "data", "matter", "computer", "getter", "setter", "get it", "a lot of", "write it"],
  },
  {
    id: "st-linking",
    title: "Linking words in connected speech",
    es: "En el habla natural, cuando una palabra termina en consonante y la siguiente empieza con vocal, se unen como si fueran una sola: 'check it out' suena 'che-ki-táut'. Practica las frases completas sin pausas entre palabras.",
    examples: ["check it out", "set up", "log in", "clean up", "pick it up", "run it again", "look at it", "turn it off", "an API"],
  },
];

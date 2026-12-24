// Pronunciation content for Spanish-speaking developers.
export interface PronWord {
  id: string;
  word: string; // e.g. "cache"
  soundsLike: string; // simple respelling, e.g. "kash"
  ipa: string; // US IPA, e.g. "/kæʃ/"
  tip: string; // basic English tip: common mistake and how to fix it
  example: string; // sentence using the word
  group: 'tech' | 'general';
  heardAs?: string[]; // homophones speech recognition may write instead
}

export interface MinimalPair {
  id: string;
  a: string; // e.g. "ship"
  b: string; // e.g. "sheep"
  sound: string; // e.g. "/ɪ/ vs /iː/"
  tip: string;
  sentence: string; // a sentence that contains one of them
  heardAs?: Partial<Record<'a' | 'b', string[]>>; // homophones for a or b
}

export interface SoundTip {
  id: string;
  title: string; // e.g. "-ed endings"
  explain: string; // explanation in basic English
  examples: string[]; // words or short phrases to repeat
}

export const PRON_WORDS: PronWord[] = [
  // ---------- tech ----------
  { id: "pw-cache", word: "cache", soundsLike: "KASH", ipa: "/kæʃ/", tip: "Do not say 'ca-CHAY'. It sounds exactly like 'cash' (money): one syllable with an open 'a'.", example: "We cache the API responses in Redis for five minutes.", group: "tech", heardAs: ["cash"] },
  { id: "pw-queue", word: "queue", soundsLike: "KYOO", ipa: "/kjuː/", tip: "Do not say the letters 'ueue'. Say 'kyoo', like the letter Q.", example: "The jobs wait in a queue until a worker is free.", group: "tech", heardAs: ["q", "cue"] },
  { id: "pw-suite", word: "suite", soundsLike: "SWEET", ipa: "/swiːt/", tip: "It is not 'suit' (clothes). It sounds like 'sweet', with a long 'ee'.", example: "The test suite runs on every pull request.", group: "tech", heardAs: ["sweet"] },
  { id: "pw-route", word: "route", soundsLike: "ROOT / ROWT", ipa: "/ruːt/ or /raʊt/", tip: "In the US you hear 'root' and 'rowt'. Both are correct. Pick one and always use it.", example: "Add a new route for the user profile page.", group: "tech", heardAs: ["root"] },
  { id: "pw-gui", word: "GUI", soundsLike: "GOO-ee", ipa: "/ˈɡuːi/", tip: "Say 'GOO-ee', like 'gooey'. Some people spell it: 'G-U-I'. Never say 'gui' like in Spanish.", example: "The tool has a simple GUI for non-technical users.", group: "tech", heardAs: ["gooey"] },
  { id: "pw-sql", word: "SQL", soundsLike: "SEE-kwul / es-kyoo-EL", ipa: "/ˈsiːkwəl/ or /ˌɛs kjuː ˈɛl/", tip: "Both are correct: 'SEE-kwul' or 'es-kyoo-EL'. Do not spell it with Spanish letter names ('ese-cu-ele').", example: "I wrote a SQL query to find duplicate users.", group: "tech", heardAs: ["sequel"] },
  { id: "pw-linux", word: "Linux", soundsLike: "LIN-uks", ipa: "/ˈlɪnəks/", tip: "Do not say 'LIE-nux'. The first i is short: 'LIN-uks'. Stress the first syllable.", example: "Our servers run Linux in the cloud.", group: "tech" },
  { id: "pw-nginx", word: "nginx", soundsLike: "EN-jin-EKS", ipa: "/ˌɛndʒɪn ˈɛks/", tip: "Read it as 'engine X': 'EN-jin-EKS'. Do not spell it, and do not say 'en-gin-ex' like in Spanish.", example: "We use nginx as a reverse proxy in front of the API.", group: "tech", heardAs: ["engine x"] },
  { id: "pw-kubernetes", word: "Kubernetes", soundsLike: "koo-ber-NET-eez", ipa: "/ˌkuːbərˈnɛtiːz/", tip: "Stress 'NET' and end with '-eez', not '-tes': 'koo-ber-NET-eez'. Many people just say 'K8s' ('kates').", example: "We deploy our microservices to a Kubernetes cluster.", group: "tech" },
  { id: "pw-sudo", word: "sudo", soundsLike: "SOO-doo", ipa: "/ˈsuːduː/", tip: "Say 'SOO-doo' (some people say 'SOO-doh'). Stress the first syllable. Use a long u.", example: "You need sudo to install that package.", group: "tech", heardAs: ["pseudo"] },
  { id: "pw-char", word: "char", soundsLike: "CHAR", ipa: "/tʃɑːr/", tip: "The most common is 'char', like 'charcoal'. Some people say 'kar' ('car'). People understand both.", example: "The column stores a single char for the status code.", group: "tech", heardAs: ["car"] },
  { id: "pw-enum", word: "enum", soundsLike: "EE-num", ipa: "/ˈiːnʌm/", tip: "It comes from 'enumeration': 'EE-num', with a long 'ee' and stress at the start. Some people say 'EE-noom'.", example: "We use an enum for the order status.", group: "tech" },
  { id: "pw-height", word: "height", soundsLike: "HITE", ipa: "/haɪt/", tip: "It does not end in 'th'. It rhymes with 'light': 'HITE'. The h is soft, just air.", example: "Set the height of the modal to auto.", group: "tech" },
  { id: "pw-width", word: "width", soundsLike: "WIDTH", ipa: "/wɪdθ/", tip: "Short i and 'dth' at the end: touch the d, then put your tongue between your teeth. Do not say 'weed' or 'wide'.", example: "The sidebar has a fixed width on desktop.", group: "tech" },
  { id: "pw-data", word: "data", soundsLike: "DAY-tuh", ipa: "/ˈdeɪtə/", tip: "In the US it is 'DAY-tuh', and the t sounds almost like a soft Spanish r: 'DAY-ruh'. Some people say 'DAH-tuh'.", example: "We migrated all the data to the new database.", group: "tech" },
  { id: "pw-debug", word: "debug", soundsLike: "dee-BUG", ipa: "/diːˈbʌɡ/", tip: "Stress 'BUG'. The vowel is /ʌ/, a short, relaxed sound, not the open 'a' of 'bag': 'dee-BUG'. Do not use a Spanish u.", example: "I spent the morning trying to debug a memory leak.", group: "tech" },
  { id: "pw-deploy", word: "deploy", soundsLike: "dih-PLOY", ipa: "/dɪˈplɔɪ/", tip: "Stress the second syllable: 'dih-PLOY'. Do not say 'DE-ploy'.", example: "We deploy to production twice a week.", group: "tech" },
  { id: "pw-develop", word: "develop", soundsLike: "dih-VEL-up", ipa: "/dɪˈvɛləp/", tip: "Stress 'VEL', not the end: 'dih-VEL-up'. Make the v with your top teeth on your lower lip.", example: "I develop APIs with NestJS and PostgreSQL.", group: "tech" },
  { id: "pw-variable", word: "variable", soundsLike: "VAIR-ee-uh-bul", ipa: "/ˈvɛriəbəl/", tip: "Stress the first syllable: 'VAIR-ee-uh-bul'. Do not say 'va-ri-A-ble' like in Spanish.", example: "Store the API key in an environment variable.", group: "tech" },
  { id: "pw-component", word: "component", soundsLike: "kum-POH-nent", ipa: "/kəmˈpoʊnənt/", tip: "Stress 'PO', with an 'oh' sound: 'kum-POH-nent'. Do not say 'com-po-NENT'.", example: "I split the form into smaller React components.", group: "tech" },
  { id: "pw-architecture", word: "architecture", soundsLike: "AR-kih-tek-cher", ipa: "/ˈɑːrkɪtɛktʃər/", tip: "'Archi' sounds like 'arki', and the end is 'cher': 'AR-kih-tek-cher'. Stress the first syllable.", example: "Can you describe the architecture of your last project?", group: "tech" },
  { id: "pw-async", word: "async", soundsLike: "AY-sink", ipa: "/ˈeɪsɪŋk/", tip: "The a sounds like 'ay': 'AY-sink'. Do not say 'a-SINC' like in Spanish.", example: "Make the function async and await the database call.", group: "tech" },
  { id: "pw-null", word: "null", soundsLike: "NULL", ipa: "/nʌl/", tip: "Do not use a Spanish u. The vowel is /ʌ/, a short, relaxed 'a': 'nal'.", example: "The function returns null if the user is not found.", group: "tech" },
  { id: "pw-query", word: "query", soundsLike: "KWEER-ee", ipa: "/ˈkwɪri/", tip: "Say 'KWEER-ee' (or 'KWAIR-ee'). Stress the first syllable. Never say 'ke-ri'.", example: "This query takes too long without an index.", group: "tech" },
  { id: "pw-schema", word: "schema", soundsLike: "SKEE-muh", ipa: "/ˈskiːmə/", tip: "'Sch' sounds like 'sk', with no 'e' at the start: 'SKEE-muh'. Do not say 'es-que-ma'.", example: "We updated the database schema to add a new table.", group: "tech" },
  { id: "pw-integer", word: "integer", soundsLike: "IN-tih-jer", ipa: "/ˈɪntɪdʒər/", tip: "The g sounds like the 'j' in 'job' (/dʒ/). Stress the start: 'IN-tih-jer'. Do not say 'in-te-GUER'.", example: "The user ID is stored as an integer.", group: "tech" },
  { id: "pw-boolean", word: "boolean", soundsLike: "BOO-lee-un", ipa: "/ˈbuːliən/", tip: "Stress the first syllable, with a long u: 'BOO-lee-un'. Do not say 'bo-o-le-AN'.", example: "Add a boolean flag to mark inactive accounts.", group: "tech" },
  { id: "pw-array", word: "array", soundsLike: "uh-RAY", ipa: "/əˈreɪ/", tip: "Stress the end: 'uh-RAY'. The first a is weak (schwa). You almost do not hear it.", example: "The endpoint returns an array of products.", group: "tech", heardAs: ["a ray"] },
  { id: "pw-method", word: "method", soundsLike: "METH-ud", ipa: "/ˈmɛθəd/", tip: "Make the 'th' with your tongue between your teeth: 'METH-ud'. Do not say 'MEH-tod'.", example: "This method validates the input before saving it.", group: "tech" },
  { id: "pw-library", word: "library", soundsLike: "LY-brer-ee", ipa: "/ˈlaɪbrɛri/", tip: "The i sounds like 'eye': 'LY-brer-ee'. Do not say 'li-BRA-ri', and do not drop the first r.", example: "We use a library to handle date formatting.", group: "tech" },
  { id: "pw-framework", word: "framework", soundsLike: "FRAYM-wurk", ipa: "/ˈfreɪmwɜːrk/", tip: "Stress 'FRAME' ('fraym'). 'Work' has a neutral vowel with r, not 'uork': 'FRAYM-wurk'.", example: "NestJS is a framework for building Node.js servers.", group: "tech" },
  { id: "pw-azure", word: "Azure", soundsLike: "AZH-er", ipa: "/ˈæʒər/", tip: "Stress the first syllable. 'Zh' sounds like the Argentinian 'll': 'AZH-er'. Do not say 'a-SUR'.", example: "The company hosts its databases on Azure.", group: "tech" },
  { id: "pw-vue", word: "Vue", soundsLike: "VYOO", ipa: "/vjuː/", tip: "It sounds like 'view': 'VYOO'. Make the v with your teeth on your lip. Do not say 'vue' like in Spanish.", example: "I have used React more than Vue.", group: "tech", heardAs: ["view"] },
  { id: "pw-yaml", word: "YAML", soundsLike: "YAM-ul", ipa: "/ˈjæməl/", tip: "It rhymes with 'camel': 'YAM-ul'. Do not spell it.", example: "The pipeline is configured in a YAML file.", group: "tech" },
  { id: "pw-json", word: "JSON", soundsLike: "JAY-sun", ipa: "/ˈdʒeɪsən/", tip: "Same as the name 'Jason': 'JAY-sun'. Stress the first syllable. Do not say 'jay-SON', and do not spell it with Spanish letters.", example: "The API sends the response as JSON.", group: "tech", heardAs: ["jason"] },
  { id: "pw-oauth", word: "OAuth", soundsLike: "OH-awth", ipa: "/ˈoʊɔːθ/", tip: "It is 'O' + 'auth': 'OH-awth'. Put your tongue between your teeth for the 'th' at the end. Do not say 'o-aut'.", example: "Users log in with Google through OAuth.", group: "tech" },
  { id: "pw-postgresql", word: "PostgreSQL", soundsLike: "POHST-gres-kyoo-EL", ipa: "/ˈpoʊstɡrɛs ˌkjuː ˈɛl/", tip: "Say 'POHST-gres-kyoo-EL', or just 'Postgres'. Never say 'post-gre-ese-cu-ele'.", example: "Our main database is PostgreSQL.", group: "tech", heardAs: ["postgres sql"] },
  { id: "pw-middleware", word: "middleware", soundsLike: "MID-ul-wair", ipa: "/ˈmɪdəlwɛr/", tip: "Stress 'MID', with a short i. 'Ware' sounds like 'wair': 'MID-ul-wair'.", example: "We added a middleware to log every request.", group: "tech" },
  { id: "pw-environment", word: "environment", soundsLike: "en-VY-run-ment", ipa: "/ɪnˈvaɪrənmənt/", tip: "Stress 'VY': 'en-VY-run-ment'. Do not say 'en-vi-ro-MENT'.", example: "The bug only happens in the staging environment.", group: "tech" },
  { id: "pw-iterate", word: "iterate", soundsLike: "IT-er-ayt", ipa: "/ˈɪtəreɪt/", tip: "Stress the first syllable: 'IT-er-ayt'. The t sounds almost like a soft r. Do not say 'i-te-RATE'.", example: "We iterate on the design after each user test.", group: "tech" },
  // ---------- general ----------
  { id: "pw-comfortable", word: "comfortable", soundsLike: "KUMF-ter-bul", ipa: "/ˈkʌmftərbəl/", tip: "Only three syllables: 'KUMF-ter-bul'. Do not say 'com-for-TA-ble'. The 'or' almost disappears.", example: "I feel comfortable working on both frontend and backend.", group: "general" },
  { id: "pw-colleague", word: "colleague", soundsLike: "KAH-leeg", ipa: "/ˈkɑːliːɡ/", tip: "Two syllables, with stress on the first: 'KAH-leeg'. The ending '-ague' does not sound like 'gue'.", example: "A colleague and I rebuilt the payment service together.", group: "general" },
  { id: "pw-schedule", word: "schedule", soundsLike: "SKEJ-ool", ipa: "/ˈskɛdʒuːl/", tip: "In the US it starts with 'sk', with no 'e' before it: 'SKEJ-ool'. Do not say 'es-ke-dul'.", example: "Can we schedule the technical interview for Thursday?", group: "general" },
  { id: "pw-salary", word: "salary", soundsLike: "SAL-uh-ree", ipa: "/ˈsæləri/", tip: "Stress the first syllable, with an open 'a': 'SAL-uh-ree'. Do not say 'sa-LA-ri'.", example: "What is the salary range for this position?", group: "general" },
  { id: "pw-career", word: "career", soundsLike: "kuh-REER", ipa: "/kəˈrɪr/", tip: "Stress the end: 'kuh-REER'. Do not say 'CA-rrer', and do not mix it up with 'Korea'.", example: "I started my career as a junior frontend developer.", group: "general" },
  { id: "pw-months", word: "months", soundsLike: "MUNTHS", ipa: "/mʌnθs/", tip: "The end is hard: 'th' + 's'. Say 'munths'. If that is hard, 'munts' is clearer than 'mons'.", example: "I have been learning NestJS for the last six months.", group: "general" },
  { id: "pw-clothes", word: "clothes", soundsLike: "KLOHZ", ipa: "/kloʊðz/", tip: "One syllable: 'KLOHZ' (with or without the soft 'th'). Do not say 'clo-tes' with two syllables.", example: "Do I need to wear formal clothes for the video call?", group: "general", heardAs: ["close"] },
  { id: "pw-thought", word: "thought", soundsLike: "THAWT", ipa: "/θɔːt/", tip: "Put your tongue between your teeth for 'th'. 'Ough' sounds like an open 'o': 'thawt'. Do not say 'tot' or 'fot'.", example: "I thought about the trade-offs before choosing PostgreSQL.", group: "general" },
  { id: "pw-through", word: "through", soundsLike: "THROO", ipa: "/θruː/", tip: "Th + r + long u: 'throo'. The 'gh' is silent. Do not mix it up with 'true'.", example: "Let me walk you through the architecture of the project.", group: "general", heardAs: ["threw", "thru"] },
  { id: "pw-though", word: "though", soundsLike: "THOH", ipa: "/ðoʊ/", tip: "Voiced 'th' (it vibrates) + 'oh': 'thoh'. The 'gh' is silent. Do not mix it up with 'through'.", example: "The project was hard; I learned a lot, though.", group: "general" },
  { id: "pw-specific", word: "specific", soundsLike: "spuh-SIF-ik", ipa: "/spəˈsɪfɪk/", tip: "No 'e' at the start, and stress 'SIF': 'spuh-SIF-ik'. Do not say 'es-pe-CI-fic'.", example: "Can you give me a specific example of a difficult bug?", group: "general" },
  { id: "pw-opportunity", word: "opportunity", soundsLike: "ah-per-TOO-nuh-tee", ipa: "/ˌɑːpərˈtuːnəti/", tip: "Put strong stress on 'TOO': 'ah-per-TOO-nuh-tee'. The last t sounds like a soft r.", example: "Thank you for the opportunity to interview with your team.", group: "general" },
  { id: "pw-available", word: "available", soundsLike: "uh-VAY-luh-bul", ipa: "/əˈveɪləbəl/", tip: "Stress 'VAY': 'uh-VAY-luh-bul'. Do not say 'a-va-I-la-ble'.", example: "I am available to start in two weeks.", group: "general" },
  { id: "pw-analysis", word: "analysis", soundsLike: "uh-NAL-uh-sis", ipa: "/əˈnæləsɪs/", tip: "Stress 'NAL', the same syllable as in Spanish 'análisis': 'uh-NAL-uh-sis'. The other vowels are weak.", example: "I did an analysis of the slowest queries in production.", group: "general" },
  { id: "pw-focus", word: "focus", soundsLike: "FOH-kus", ipa: "/ˈfoʊkəs/", tip: "The o is 'oh', and the u is weak: 'FOH-kus'. Be careful with that 'oh'.", example: "Right now my focus is on backend performance.", group: "general" },
  { id: "pw-determine", word: "determine", soundsLike: "dih-TER-min", ipa: "/dɪˈtɜːrmɪn/", tip: "It ends in 'min', not 'mine': 'dih-TER-min'. Stress 'TER'.", example: "We use metrics to determine which endpoints need caching.", group: "general" },
  { id: "pw-island", word: "island", soundsLike: "EYE-lund", ipa: "/ˈaɪlənd/", tip: "The s is silent: 'EYE-lund'. Do not say 'is-land'.", example: "Our tech lead works remotely from an island in the Caribbean.", group: "general" },
  { id: "pw-wednesday", word: "Wednesday", soundsLike: "WENZ-day", ipa: "/ˈwɛnzdeɪ/", tip: "Only two syllables, and the first d is silent: 'WENZ-day'. Do not say 'wed-nes-day'.", example: "The second interview is on Wednesday at ten.", group: "general" },
  { id: "pw-receipt", word: "receipt", soundsLike: "rih-SEET", ipa: "/rɪˈsiːt/", tip: "The p is silent: 'rih-SEET'. Stress the end, with a long 'ee'.", example: "Keep the receipt so the company can pay you back.", group: "general" },
  { id: "pw-experience", word: "experience", soundsLike: "ik-SPEER-ee-uns", ipa: "/ɪkˈspɪriəns/", tip: "Stress 'SPEER': 'ik-SPEER-ee-uns'. Do not say 'ex-pe-RIEN-ce' like in Spanish.", example: "I have three years of experience with React and TypeScript.", group: "general" },
];

export const MINIMAL_PAIRS: MinimalPair[] = [
  { id: "mp-ship-sheep", a: "ship", b: "sheep", sound: "/ɪ/ vs /iː/", tip: "/ɪ/ is short and relaxed, between 'i' and 'e'. /iː/ is long and tense: smile and stretch it, 'sheeep'.", sentence: "We plan to ship the new feature on Friday." },
  { id: "mp-live-leave", a: "live", b: "leave", sound: "/ɪ/ vs /iː/", tip: "In 'live' the i is short and loose. In 'leave', make the i long and smile a little.", sentence: "I need to leave the meeting at three." },
  { id: "mp-bit-beat", a: "bit", b: "beat", sound: "/ɪ/ vs /iː/", tip: "'Bit' is short and relaxed, almost 'bet'. 'Beat' has a long i with stretched lips: 'beeet'.", sentence: "The app is a bit slow on older phones.", heardAs: { b: ["beet"] } },
  { id: "mp-fill-feel", a: "fill", b: "feel", sound: "/ɪ/ vs /iː/", tip: "In 'fill' your mouth is relaxed, almost 'fel'. In 'feel', stretch your lips: 'feeel'.", sentence: "Please fill out the form before the interview.", heardAs: { a: ["phil"] } },
  { id: "mp-cat-cut", a: "cat", b: "cut", sound: "/æ/ vs /ʌ/", tip: "/æ/: open your mouth wide, between 'a' and 'e'. /ʌ/: a short, relaxed 'a', with your mouth almost closed.", sentence: "We need to cut the scope to meet the deadline." },
  { id: "mp-bag-bug", a: "bag", b: "bug", sound: "/æ/ vs /ʌ/", tip: "Say 'bag' with your mouth very open, almost 'beag'. Say 'bug' with a short, loose 'a', and do not open much.", sentence: "I found a bug in the login flow." },
  { id: "mp-lack-lock", a: "lack", b: "lock", sound: "/æ/ vs /ɑː/", tip: "For /æ/, stretch your lips, between 'a' and 'e'. /ɑː/ is a long, deep 'a', with your jaw down.", sentence: "A table lock blocked other queries for a minute." },
  { id: "mp-berry-very", a: "berry", b: "very", sound: "/b/ vs /v/", tip: "B: put your two lips together. V: put your top teeth on your lower lip and let it vibrate.", sentence: "I am very interested in this position.", heardAs: { a: ["bury"] } },
  { id: "mp-best-vest", a: "best", b: "vest", sound: "/b/ vs /v/", tip: "For 'vest', put your teeth on your lower lip and buzz. For 'best', close your lips and open them fast.", sentence: "What are the best practices for code reviews on your team?" },
  { id: "mp-price-prize", a: "price", b: "prize", sound: "/s/ vs /z/", tip: "/s/ is a hiss with no voice. /z/ vibrates like a bee: 'zzz'. The vowel before /z/ is longer.", sentence: "Our team won a prize at the company hackathon.", heardAs: { b: ["pries"] } },
  { id: "mp-sip-zip", a: "sip", b: "zip", sound: "/s/ vs /z/", tip: "Touch your throat: with /z/ it vibrates, with /s/ it does not. 'Zip' starts with a buzz.", sentence: "Zip the log files and attach them to the ticket." },
  { id: "mp-share-chair", a: "share", b: "chair", sound: "/ʃ/ vs /tʃ/", tip: "/ʃ/ is long, like 'shhh' when you ask for silence. /tʃ/ is short and strong, like the 'ch' in 'chile'.", sentence: "Can you share your screen, please?" },
  { id: "mp-wash-watch", a: "wash", b: "watch", sound: "/ʃ/ vs /tʃ/", tip: "'Wash' ends with a soft, long 'shhh'. 'Watch' ends with a short, strong 'ch'.", sentence: "I watch the logs closely after every deploy." },
  { id: "mp-jet-yet", a: "jet", b: "yet", sound: "/dʒ/ vs /j/", tip: "/dʒ/: your tongue hits the roof of your mouth, like 'ch' with voice. /j/: a fast, soft 'i', like in Spanish 'tiene'.", sentence: "The pull request is not merged yet." },
  { id: "mp-jam-yam", a: "jam", b: "yam", sound: "/dʒ/ vs /j/", tip: "In 'jam', your tongue touches the roof of your mouth and releases with voice. 'Yam' starts with a soft 'i', with no contact.", sentence: "A traffic jam made me late for the daily standup." },
  { id: "mp-thank-tank", a: "thank", b: "tank", sound: "/θ/ vs /t/", tip: "For /θ/, put the tip of your tongue between your teeth and blow. For /t/, touch behind your teeth.", sentence: "Thank you for your time today." },
  { id: "mp-three-tree", a: "three", b: "tree", sound: "/θ/ vs /t/", tip: "'Three': tongue between your teeth, blow, then r. 'Tree': tongue behind your teeth, no air.", sentence: "I have three years of experience with NestJS.", heardAs: { a: ["3"] } },
  { id: "mp-they-day", a: "they", b: "day", sound: "/ð/ vs /d/", tip: "/ð/: tongue between your teeth, with vibration, like the soft 'd' in Spanish 'nada'. /d/ hits behind your teeth.", sentence: "They asked me about my last project." },
  { id: "mp-code-coat", a: "code", b: "coat", sound: "final /d/ vs /t/", tip: "Say the last consonant. Before /d/ the vowel is longer: a long 'kohd' vs. a short 'koht'.", sentence: "Please review my code before lunch." },
  { id: "mp-test-tests", a: "test", b: "tests", sound: "final -s (singular vs plural)", tip: "Do not drop the final s: 'tests' ends in 'sts'. Without it, the plural becomes singular.", sentence: "All the tests passed in the pipeline." },
  { id: "mp-pull-pool", a: "pull", b: "pool", sound: "/ʊ/ vs /uː/", tip: "/ʊ/ is a short, relaxed 'u', almost between 'u' and 'o'. /uː/ is long, with round lips.", sentence: "I opened a pull request with the fix." },
  { id: "mp-full-fool", a: "full", b: "fool", sound: "/ʊ/ vs /uː/", tip: "'Full' is short and loose. 'Fool' has a long u with round lips: 'fooool'.", sentence: "I am looking for a full-time remote position." },
  { id: "mp-work-walk", a: "work", b: "walk", sound: "/ɜːr/ vs /ɔː/", tip: "'Work': a neutral vowel with r, with your mouth almost closed. 'Walk': an open 'o', and the l is silent.", sentence: "I work with React, NestJS and PostgreSQL every day." },
  { id: "mp-state-estate", a: "state", b: "estate", sound: "/st/ vs /ɪst/ (no extra 'e')", tip: "Do not add 'e' before s + consonant. Start with a hiss: 'sss-tayt'. If you add 'e', you say 'estate'.", sentence: "We keep the app state in a Redux store." },
];

export const SOUND_TIPS: SoundTip[] = [
  {
    id: "st-ed-endings",
    title: "Past tense -ed endings",
    explain: "The -ed ending has three sounds. It is /t/ after voiceless sounds (p, k, s, sh, ch, f). It is /d/ after voiced sounds and vowels. It is /ɪd/ only after t or d. Only /ɪd/ adds a syllable: 'fixed' is one syllable, not 'fix-ed'.",
    examples: ["fixed → /t/", "pushed → /t/", "checked → /t/", "deployed → /d/", "logged → /d/", "merged → /d/", "needed → /ɪd/", "tested → /ɪd/", "updated → /ɪd/"],
  },
  {
    id: "st-s-endings",
    title: "Plural and third-person -s endings",
    explain: "The final -s sounds like /s/ after voiceless sounds (t, p, k, f). It sounds like /z/ after voiced sounds and vowels. It sounds like /ɪz/ after s, z, sh, ch or j, and then it adds a syllable. Do not drop it: it marks the plural and the third person ('she works').",
    examples: ["tests → /s/", "commits → /s/", "tasks → /s/", "bugs → /z/", "deploys → /z/", "files → /z/", "classes → /ɪz/", "pushes → /ɪz/", "branches → /ɪz/", "she fixes it → /ɪz/"],
  },
  {
    id: "st-schwa",
    title: "The schwa and weak forms",
    explain: "The most common English vowel is the schwa /ə/. It is a very short, relaxed 'a' in syllables with no stress. Small words like to, for, can, and and of become weak in a sentence: 'to' sounds like 'tə', 'for' like 'fər' and 'can' like 'kən'. Weak forms make you sound more natural and fluent.",
    examples: ["I need to deploy (tə)", "This is for the client (fər)", "I can help with that (kən)", "React and Node (ən)", "a lot of tests (əv)", "about (əˈbaʊt)", "component (kəm-)", "What do you think? (də-yə)"],
  },
  {
    id: "st-word-stress",
    title: "Word stress in tech words",
    explain: "In English, the stressed syllable is longer, louder and higher. The other syllables become weak. Many tech words have the stress on a different syllable than in Spanish. Wrong stress is more confusing than an imperfect vowel. Say the syllable in capital letters very strongly.",
    examples: ["deVELop", "deVELoper", "comPOnent", "ARchitecture", "VARiable", "DAtabase", "enVIronment", "perFORmance", "INterface", "ALgorithm"],
  },
  {
    id: "st-initial-s",
    title: "Initial s + consonant",
    explain: "In Spanish, no word starts with s + consonant. So Spanish speakers often say 'e-stack' or 'e-Spanish'. Start directly with a hiss, then the consonant, with no vowel before it. Practice with a long s: 'ssstack'.",
    examples: ["stack", "string", "script", "Spanish", "sprint", "schema", "standup", "staging", "scale", "Slack"],
  },
  {
    id: "st-th",
    title: "The two th sounds",
    explain: "'Th' has two sounds: voiceless /θ/ (think, method) and voiced /ð/ (the, this). For both, put the tip of your tongue a little between your teeth and let the air out. For /ð/, your vocal cords also vibrate. Do not change it to t, d, f or s.",
    examples: ["think", "thanks", "method", "both", "authentication", "the", "this", "other", "together"],
  },
  {
    id: "st-american-t",
    title: "The American flap t",
    explain: "In American English, a t or tt between vowels can sound like the soft Spanish 'r' in 'pero'. This happens when the next syllable has no stress. So 'water' sounds almost like 'WAH-rer', and 'data' like 'DAY-ruh'. It does not happen when the t starts a stressed syllable, like in 'atTACK'.",
    examples: ["water", "better", "data", "matter", "computer", "getter", "setter", "get it", "a lot of", "write it"],
  },
  {
    id: "st-linking",
    title: "Linking words in connected speech",
    explain: "In natural speech, a word that ends in a consonant joins the next word if it starts with a vowel. They sound like one word: 'check it out' sounds like 'che-ki-TOUT'. Practice the full phrases with no pauses between words.",
    examples: ["check it out", "set up", "log in", "clean up", "pick it up", "run it again", "look at it", "turn it off", "an API"],
  },
];

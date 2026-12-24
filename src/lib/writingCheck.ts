// A quick check of a text in English, without AI and without internet. It knows only typical mistakes of Spanish
// speakers, and it stays silent when it is not sure: a wrong note teaches a wrong rule.

export interface WritingNote {
  at: number; // where it is in the text
  wrong: string;
  right: string; // '' when there is no short correction to show
  why: string; // basic English
}

interface Rule {
  find: RegExp; // always with the flag g
  right: string | ((...match: string[]) => string | null); // like the second argument of String.replace(); null means no note
  why: string;
  unless?: RegExp; // the rule sleeps when the whole text has this (without the flag g)
}

const AM = "(?:am|is|are|['’]m|['’]s|['’]re)";
const TIME = '(?:minutes?|hours?|days?|weeks?|months?|years?)';
const NUMBER = '(?:\\d+|two|three|four|five|six|seven|eight|nine|ten|a few|some|many|several)';
const DAY = '(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)';
const MONTH = '(?:january|february|march|april|may|june|july|august|september|october|november|december)';

/** Words that start a clause after a noun: "a feedback about…" is a mistake, "a feedback form" is not. */
const AFTER_NOUN = '(?=\\s*[.,;:!?]|\\s*$|\\s+(?:about|because|but|by|for|from|if|in|is|of|on|so|that|to|was|when|which|with)\\b)';

const NO_PLURAL: Record<string, string> = {
  informations: 'information', advices: 'advice', softwares: 'software', hardwares: 'hardware', feedbacks: 'feedback', homeworks: 'homework',
  equipments: 'equipment', furnitures: 'furniture', knowledges: 'knowledge', datas: 'data', documentations: 'documentation', luggages: 'luggage',
};
const IRREGULAR_PAST: Record<string, string> = {
  writed: 'wrote', goed: 'went', runned: 'ran', buyed: 'bought', catched: 'caught', teached: 'taught', thinked: 'thought', maked: 'made', taked: 'took',
  finded: 'found', sended: 'sent', telled: 'told', sayed: 'said', payed: 'paid', knowed: 'knew', breaked: 'broke', choosed: 'chose', eated: 'ate',
  sleeped: 'slept', feeled: 'felt', cutted: 'cut', readed: 'read', builded: 'built', losed: 'lost', meeted: 'met', speaked: 'spoke', understanded: 'understood',
  forgetted: 'forgot', begined: 'began', becomed: 'became', bringed: 'brought', comed: 'came', drived: 'drove', gived: 'gave', holded: 'held', keeped: 'kept',
  setted: 'set', putted: 'put', hided: 'hid', drawed: 'drew', growed: 'grew', throwed: 'threw', winned: 'won', falled: 'fell', leaved: 'left',
};
const SPELLING: Record<string, string> = {
  adress: 'address', althought: 'although', aplication: 'application', authentification: 'authentication', beacause: 'because', becouse: 'because', becuase: 'because',
  begining: 'beginning', beleive: 'believe', carefull: 'careful', childrens: 'children', comming: 'coming', comunicate: 'communicate', comunication: 'communication', dependancy: 'dependency',
  developement: 'development', diferent: 'different', enought: 'enough', enviroment: 'environment', exelent: 'excellent', freind: 'friend', goverment: 'government',
  inteligent: 'intelligent', lenght: 'length', mesage: 'message', necesary: 'necessary', occured: 'occurred', oportunity: 'opportunity', paramater: 'parameter',
  performace: 'performance', posible: 'possible', profesional: 'professional', proyect: 'project', recieve: 'receive', recomend: 'recommend', responsable: 'responsible',
  stoped: 'stopped', strenght: 'strength', succesful: 'successful', succesfull: 'successful', tomorow: 'tomorrow', trought: 'through', untill: 'until',
  usefull: 'useful', wich: 'which', writting: 'writing', yestarday: 'yesterday',
  dont: "don't", doesnt: "doesn't", didnt: "didn't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", hasnt: "hasn't", havent: "haven't",
  couldnt: "couldn't", shouldnt: "shouldn't", wouldnt: "wouldn't", im: "I'm", ive: "I've", youre: "you're", theyre: "they're", thats: "that's", whats: "what's",
};
const COMPARATIVES = 'easier|better|faster|bigger|smaller|cheaper|slower|simpler|cleaner|safer|harder|higher|lower|older|newer|shorter|longer|larger|stronger|weaker|clearer|worse|quicker|nicer|lighter|heavier';
const SUPERLATIVES = 'easiest|best|fastest|biggest|smallest|cheapest|slowest|simplest|cleanest|safest|hardest|highest|lowest|oldest|newest|shortest|longest|largest|strongest|weakest|clearest|worst|quickest|nicest';
const LONGER: Record<string, string> = {
  easy: 'easier', fast: 'faster', cheap: 'cheaper', slow: 'slower', big: 'bigger', small: 'smaller', hard: 'harder', old: 'older', short: 'shorter',
  long: 'longer', strong: 'stronger', clean: 'cleaner', safe: 'safer', good: 'better', bad: 'worse',
};
/** Base verbs that a learner often writes after he, she or it, with their right form. */
const WITH_S: Record<string, string> = {
  work: 'works', need: 'needs', want: 'wants', use: 'uses', make: 'makes', go: 'goes', do: 'does', have: 'has', say: 'says', think: 'thinks', know: 'knows',
  like: 'likes', depend: 'depends', return: 'returns', run: 'runs', take: 'takes', give: 'gives', help: 'helps', show: 'shows', start: 'starts', stop: 'stops',
  mean: 'means', look: 'looks', seem: 'seems', live: 'lives', play: 'plays', write: 'writes', get: 'gets', come: 'comes', create: 'creates',
  send: 'sends', save: 'saves', allow: 'allows', fail: 'fails', happen: 'happens', "don't": "doesn't", 'don’t': 'doesn’t', 'do not': 'does not', "haven't": "hasn't",
};
const BASE: Record<string, string> = {
  went: 'go', saw: 'see', came: 'come', took: 'take', made: 'make', had: 'have', wrote: 'write', knew: 'know', found: 'find', got: 'get', gave: 'give', said: 'say',
  told: 'tell', thought: 'think', sent: 'send', ran: 'run', broke: 'break', forgot: 'forget', understood: 'understand', left: 'leave', paid: 'pay', bought: 'buy',
  worked: 'work', wanted: 'want', needed: 'need', used: 'use', finished: 'finish', started: 'start', fixed: 'fix', tested: 'test', deployed: 'deploy',
  changed: 'change', asked: 'ask', called: 'call', checked: 'check', helped: 'help', opened: 'open', closed: 'close', failed: 'fail', happened: 'happen', arrived: 'arrive',
};
const PARTICIPLE = '(?:\\w+ed|been|done|gone|seen|written|taken|made|found|sent|told|had|got|gotten|read|put|run|built|left|met|lost|kept|begun|broken|chosen|come|become|given|known|shown|spoken|thought|bought|brought|taught|felt|forgotten|understood|won|held|paid|spent|heard|slept|sold|led)';
/** "They are closing tickets opened since Monday": the time goes with the participle. In "I am feeling (very) tired since Monday" it goes with the verb. */
const NOUN_AND_PARTICIPLE = new RegExp(`\\w(?<!\\b(?:very|so|really|too|quite|bit|more|and|in))\\s+(?!(?:bed|red|led|feed|speed|run)$)(?=[a-z])(?:${PARTICIPLE}|rewritten|present|open|live|active|down|pending|missing)$`);
/** A time that is finished. It does not go with the present perfect. */
const FINISHED = `(?:yesterday(?!['’])|(?<!\\bthe )last\\s+(?:night|week|month|year|${DAY})(?!['’])|(?:${NUMBER}|an?)\\s+${TIME}\\s+ago)`;
const COUNTABLE = 'errors|bugs|people|users|things|problems|tests|files|times|days|weeks|months|years|hours|questions|words|changes|features|companies|developers|projects|meetings|ideas|options|mistakes|tasks';

const any = (words: Record<string, string>) => Object.keys(words).sort((a, b) => b.length - a.length).join('|');
/** The same word in another form, with the same first letter: Informations → Information. */
const change = (words: Record<string, string>) => (word: string) => {
  const right = words[word.toLowerCase()];
  return word[0] !== word[0].toLowerCase() ? right[0].toUpperCase() + right.slice(1) : right;
};

/** The participle, where it is not the past form: have written, was taken. */
const PARTICIPLE_OF: Record<string, string> = {
  ate: 'eaten', became: 'become', began: 'begun', broke: 'broken', came: 'come', chose: 'chosen', drew: 'drawn', drove: 'driven', fell: 'fallen', forgot: 'forgotten',
  gave: 'given', grew: 'grown', hid: 'hidden', knew: 'known', ran: 'run', spoke: 'spoken', threw: 'thrown', took: 'taken', went: 'gone', wrote: 'written',
};
const participle = (wrong: string) => {
  const past = change(IRREGULAR_PAST)(wrong);
  return PARTICIPLE_OF[past.toLowerCase()] ?? past;
};
/** The words between a helping verb and its verb: have never written, did not really go. */
const ADVERBS = `(?:(?:not|never|already|just|also|always|ever|still|really)\\s+){0,2}`;
/** Just before a participle: "have" or "be", also in the short form. */
const HAVE_OR_BE = `(?:\\b(?:have|has|had|having|be|been|being|am|is|are|was|were)(?:n['’]t)?|['’](?:ve|s|d|re|m))\\s+${ADVERBS}`;
/** Just before a base verb: did not go, to go, will go. There the past form is wrong too, so the check says nothing. */
const BASE_BEFORE = `\\b(?:did|didn['’]t|does|doesn['’]t|do|don['’]t|to|will|won['’]t|would|wouldn['’]t|can|can['’]t|cannot|could|couldn['’]t|should|shouldn['’]t|must|might|may)\\s+${ADVERBS}`;

/** The -ing form of the few verbs that the rules correct: fix → fixing, receive → receiving, get → getting. */
const ing = (verb: string) => (/^(?:get|let)$/i.test(verb) ? `${verb}ting` : `${verb.replace(/([^e])e$/i, '$1')}ing`);

/** Regular verbs that developers use. The rule for "did" needs the base of a past form, and only a list knows it. */
const REGULAR = ('accept add agree allow answer apply approve arrive ask assign attach attend avoid call cancel cause change check clean click close collect commit '
  + 'compare compile complete configure confirm connect consider contain continue copy correct count cover crash create decide declare define delete deliver deploy '
  + 'describe design detect develop disable discuss download drop edit enable end enjoy enter execute exist expect explain export fail fetch fill finish fix follow '
  + 'format generate handle happen help ignore implement import improve include increase install invite join jump kill launch learn like link list listen live load '
  + 'lock log look love manage mark match merge miss move name note notice open order pass paste pause pick plan play post prefer prepare press print process '
  + 'promise provide publish pull push raise reach receive record reduce refactor refresh reject release remember remove rename render repeat replace reply report '
  + 'request require resolve restart return review save scroll search select share ship show sign skip solve sort start stay stop store study submit suggest support '
  + 'switch talk test thank track translate travel try turn type update upgrade upload use validate visit wait walk want warn watch work worry').split(' ');
const DOUBLES = /^(?:stop|drop|plan|ship|skip|log|commit|submit|prefer|format|cancel|travel)$/;
/** The past of a regular verb: change → changed, try → tried, stop → stopped. "canceled" and "cancelled" are both in use. */
const pastForms = (verb: string) => {
  if (verb.endsWith('e')) return [`${verb}d`];
  if (/[^aeiou]y$/.test(verb)) return [`${verb.slice(0, -1)}ied`];
  if (/^(?:cancel|travel)$/.test(verb)) return [`${verb}ed`, `${verb}led`];
  return [DOUBLES.test(verb) ? `${verb}${verb.at(-1)}ed` : `${verb}ed`];
};
/** After "did not", a word in -ed is a past form, but these are base verbs. */
const BASE_IN_ED = 'reseed|need|feed|seed|heed|weed|speed|bleed|breed|proceed|exceed|succeed|embed|shed|shred|wed|sled|indeed';
for (const verb of REGULAR) for (const past of pastForms(verb)) BASE[past] ??= verb;
/**
 * A past form after "did": one of the list, or any other word in -ed. "Left join" and "to found a company" have a base
 * verb that looks like a past form.
 */
const PAST_AFTER_DID = `(?!(?:${BASE_IN_ED})\\b)(${any(BASE)}|\\w{2,}ed)\\b(?!-)(?!(?<=used)\\s+to\\b)(?!(?<=left)\\s+(?:join|outer|inner|align)\\b)(?!(?<=found)\\s+(?:(?:the|a|an|his|her|their|my|our|this|that)\\s+)?(?:\\w+\\s+)?(?:company|startup|business|firm|organization|foundation|club|school|bank|party)\\b)`;

/** "a feedback", "an informations", "a good advice". The article rule leaves these to this rule. */
const KIND = '(?:good|great|useful|important|new|bad|valuable|helpful|interesting|nice|clear|quick|short|detailed|positive|negative|honest)';
const UNCOUNTABLE = new RegExp(`\\ban?\\s+(${KIND}\\s+)?(${any(NO_PLURAL)}|(?:information|advice|feedback|software|news|homework|hardware|equipment|furniture|evidence)${AFTER_NOUN})`, 'gi');
/** After these words, "for" takes a verb in -ing: thanks for fixing it. In other places, "for fix it" means "to fix it". */
const THANKS = "(?<=\\b(?:thanks?|sorry|responsible|apologi[sz]e[sd]?|grateful)(?:\\s+(?:you|a lot|so much|very much|again|everyone|all|team))*,?\\s+)";
const NOT_THANKS = "(?<!\\b(?:thanks?|sorry|responsible|apologi[sz]e[sd]?|grateful)(?:\\s+(?:you|a lot|so much|very much|again|everyone|all|team))*,?\\s+)";
const PURPOSE = 'fix|make|solve|improve|create|avoid|learn|know|see|get|find|send|explain|understand|save|add|check|test';
/** A text about code can use i as a name: "the value of i", "i < 10", "when i reaches 10". */
const I_IS_A_NAME = /\b(?:variable|index|counter|position|same|value of|values of|let|var) i\b(?!['’])|(?<![\p{L}\p{N}'’._-])i\s*(?:[=<>]|\+\+|--|\+=|-=)|(?<![\p{L}\p{N}'’._-])i (?:equals|reaches|goes from|starts at|is (?:less|greater|equal|zero|\d))/u;
const AGE = '(\\d+|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)';
/** "is" for the age, in the form of the subject: I am, she is, they are. Without a clear subject, the app shows no correction. */
const beForAge = (who: string | undefined, verb: string) => {
  const past = /had/i.test(verb);
  const subject = who?.toLowerCase();
  if (subject === 'i') return past ? 'was' : 'am';
  if (subject && /^(?:he|she|it)$/.test(subject)) return past ? 'was' : 'is';
  if (subject) return past ? 'were' : 'are';
  return /has/i.test(verb) ? 'is' : '';
};

const RULES: Rule[] = [
  { find: /(?<![\p{L}\p{N}'’._-])(?<!\b(?:variable|index|counter|letter|let|const|for|called|named) )i(?=['’](?:m|ve|ll|d)\b|\s+(?!in\b|of\b|is\b)\p{L})/gu, right: 'I', why: 'The word “I” is always a capital letter.', unless: I_IS_A_NAME },
  // "IM" in capitals is instant messaging.
  { find: new RegExp(`\\b(${any(SPELLING)})\\b(?!['’])`, 'gi'), right: (word) => (word === 'IM' ? null : change(SPELLING)(word)), why: 'Check the spelling.' },
  { find: /\bwomans\b/gi, right: '', why: 'One woman, two women. For a thing of one woman, write “woman’s”.' },
  { find: new RegExp(`(?<=${HAVE_OR_BE})\\b(${any(IRREGULAR_PAST)})\\b`, 'gi'), right: (_, verb) => participle(verb), why: 'After “have” or “be”, use the participle: have written, was taken.' },
  { find: new RegExp(`(?<!${HAVE_OR_BE})(?<!${BASE_BEFORE})\\b(${any(IRREGULAR_PAST)})\\b`, 'gi'), right: change(IRREGULAR_PAST), why: 'This verb is irregular in the past.' },
  { find: /\b(advices)(?=\s+(?:me|us|him|her|them|you)\b)/gi, right: (word) => `${word.slice(0, 4)}ses`, why: 'The verb is “advise”, with the letter s. “Advice” is the noun.' },
  { find: new RegExp(`(?<!\\ban? (?:${KIND} )?)\\b(${any(NO_PLURAL)})\\b(?!(?<=advices)\\s+(?:me|us|him|her|them|you)\\b)`, 'gi'), right: change(NO_PLURAL), why: 'This word has no plural in English.' },
  { find: UNCOUNTABLE, right: (_, kind = '', noun) => `some ${kind}${NO_PLURAL[noun.toLowerCase()] ?? noun}`, why: 'You cannot count this word, so it does not take “a” or “an”.' },
  { find: /(?<=(?:^|[.!?,;:]\s+|\n|\b(?:that|because|but|if|when|where|so|think)\s+)(?:(?:a lot of|lots of|most of the|the|these|those|many|some|most|few|more|other|all)\s+)?)\bpeople\s+(is|was|has|does|isn['’]t|wasn['’]t|hasn['’]t|doesn['’]t)\b/gi, right: (all, verb) => all.replace(verb, change({ is: 'are', was: 'were', has: 'have', does: 'do', "isn't": "aren't", 'isn’t': 'aren’t', "wasn't": "weren't", 'wasn’t': 'weren’t', "hasn't": "haven't", 'hasn’t': 'haven’t', "doesn't": "don't", 'doesn’t': 'don’t' })(verb)), why: '“People” is plural in English.' },
  { find: /\b(I|we|you|they)\s*(?:am|are|['’]m|['’]re)\s+(not\s+)?((?:totally|completely|really|fully|also)\s+)?agree\b/gi, right: (_, who, not, how = '') => `${who} ${not ? "don't " : ''}${how}agree`, why: '“Agree” is a verb, so it does not need “be”.' },
  { find: /\b(he|she)\s*(?:is|['’]s)\s+(not\s+)?((?:totally|completely|really|fully|also)\s+)?agree\b/gi, right: (_, who, not, how = '') => `${who} ${not ? `doesn't ${how}agree` : `${how}agrees`}`, why: '“Agree” is a verb, so it does not need “be”.' },
  { find: /\b(I|we|you|they|he|she)\s+(?:was|were)\s+(not\s+)?((?:totally|completely|really|fully|also)\s+)?agree\b/gi, right: (_, who, not, how = '') => `${who} ${not ? `didn't ${how}agree` : `${how}agreed`}`, why: '“Agree” is a verb, so it does not need “be”.' },
  { find: /\b(depend(?:s|ed|ing)?)\s+of\b(?!\s+course\b)/gi, right: '$1 on', why: 'We say “depend on”.' },
  // "With a cup in one hand and a pen in the other hand" is right, so the rule reads only the start of a sentence.
  { find: /(?<=^|\n\s*|[.!?;:]\s+|\b(?:but|and|so)\s+)in the other hand\b/gi, right: 'on the other hand', why: 'The phrase starts with “on”.', unless: /\bin (?:one|his|her|my|your|their|the left|the right) hand\b/i },
  { find: /\b(explain|explained|explains|explaining)\s+(me|us)\b/gi, right: '$1 to $2', why: 'We explain something to a person.' },
  { find: /\b(say|says|said)\s+(me|us|him)\b(?!-)/gi, right: (_, verb, who) => `${change({ say: 'tell', says: 'tells', said: 'told' })(verb)} ${who}`, why: 'With a person, use “tell”: she told me.' },
  { find: /\b(make|makes|made|making)\s+(a|some|two|three|many)\s+(questions?)\b(?!\s+(?:easier|harder|simpler|clearer|shorter|longer|optional|required|mandatory|disappear|go away|for|marks?)\b)/gi, right: (_, verb, many, noun) => `${change({ make: 'ask', makes: 'asks', made: 'asked', making: 'asking' })(verb)} ${many} ${noun}`, why: 'We ask questions.' },
  { find: new RegExp(`(?:(?<=\\b(I|you|we|they|he|she|it)\\s*)|(?<!\\b(?:will|would|to|can|could|may|might|must|should|not|n['’]t)\\s+))(have|has|had|['’]ve)\\s+${AGE}\\s+years\\s+old\\b`, 'gi'), right: (_, who, verb, age) => { const be = beForAge(who, verb); return be ? `${be} ${age} years old` : ''; }, why: 'For the age, use the verb “be”: I am 30 years old.' },
  { find: new RegExp(`\\bsince\\s+(${NUMBER}\\s+${TIME})\\b(?!\\s+(?:ago|before|after|is|are|was|were|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|have|has|had|will|would|won['’]t)\\b)`, 'gi'), right: 'for $1', why: 'Use “for” with a length of time, and “since” with the start: since 2022.' },
  { find: new RegExp(`\\b(I|we|you|they|he|she|it)(?:\\s*${AM})\\s+(?!(?:interesting|amazing|exciting|surprising|nothing|something)\\b)(\\w+ing)\\b((?:(?!\\b(?:has|have|had|was|were|that|which|who|what|all|the|every|each|everything|any)\\b)[^.!?;,]){0,40}?)\\s+since\\s+(\\d{4}|last\\s+(?:night|week|month|year|${DAY})|yesterday|${DAY}|${MONTH})\\b(?!['’]s|\\s+(?:is|are|was|were|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|will|won['’]t|would|has|have|had|can|could|works?|looks?|seems?|feels?|i|we|you|they|he|she|it)\\b|\\s+(?!(?:and|but|so|or|because|when|while|if|then|now|here|there|still|too|already|in|on|at|to|for|with|from|by|of|as|about|into|over|under|after|before|until|during|without|only|just|almost|even|not|no|i|we|you|they|he|she|it)\\b)\\w+\\s+(?:(?!(?:and|but|so|or|because|when|while|if)\\b)\\w+\\s+)?(?:is|are|was|were|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|will|won['’]t|would|has|have|had|can|could|do(?:es)?|don['’]t|doesn['’]t|did(?:n['’]t)?|works?|looks?|seems?|feels?|gets?|takes?|starts?|ends?|runs?|causes?|tends?|costs?|fails?|breaks?|makes?|brings?|lasts?|moves?|keeps?|leaves?|means?|needs?|gives?|helps?|shows?|usually|often|always|never)\\b)`, 'gi'), right: (_, who, verb, middle, time) => (NOUN_AND_PARTICIPLE.test(middle) ? null : `${who} ${/^(he|she|it)$/i.test(who) ? 'has' : 'have'} been ${verb}${middle} since ${time}`), why: 'It started in the past and continues now: use the present perfect.' },
  // "I have noticed that last week…" is right, so with "that" the time must end the sentence.
  // "Should I have told her yesterday?" is a question with a modal: its "have" is not the present perfect.
  { find: new RegExp(`(?<!\\b(?:should|could|would|might|may|must|can|will|shall)(?:n['’]t)?\\s+)\\b(I|we|you|they|he|she|it)(?:\\s+have|\\s+has|['’]ve)\\s+(?:already\\s+|just\\s+|also\\s+)?${PARTICIPLE}(?:\\s+(?:(?:it|them|this|him|her|you|us|me|that(?=\\s+${FINISHED}\\s*(?:[.!?\\n]|$)))|(?:the|an?|my|our|your|his|her|their|this|(?<!\\b(?:noticed|learned|reali[sz]ed|discovered|decided)\\s+)that|these|those|${NUMBER})\\s+(?:(?!(?:${PARTICIPLE}|the|an?|my|our|your|his|her|their|this|that|these|those)\\b)[\\w-]+\\s+)?(?!(?:${PARTICIPLE}|since|from|of|for|before|after|until|till|through|by|during|about|that|and|or|but|so|because|when|while|where|who|which|if|as|than)\\b)[\\w-]+))?(?:\\s+(?:in|at|on|to|with)\\s+(?:(?:the|my|our|a)\\s+)?(?!(?:since|from|for|after|before|until|by|about|because|and|but|so)\\b)\\w+)?\\s+${FINISHED}\\b`, 'gi'), right: '', why: 'The time is finished, so use the past simple, without “have” or “has”: I fixed it yesterday.' },
  { find: new RegExp(`\\bmore\\s+(${COMPARATIVES})(?=\\s+(?:than|to|for|and|but|because|when|if|now)\\b|\\s*[.;!?]|\\s*$)`, 'gi'), right: '$1', why: 'This form already means “more”.' },
  { find: new RegExp(`(?<!\\b(?:do|does|did|doing|done)\\s+)\\bmore\\s+(${any(LONGER)})(?!\\s+than\\s+(?:harm|good|bad)\\b)(?=\\s+(?:than|to|for|but|because|when|if|now)\\b|\\s*[.;!?]|\\s*$)`, 'gi'), right: (_, word) => LONGER[word.toLowerCase()], why: 'Short adjectives take -er, and good and bad are irregular.' },
  { find: new RegExp(`(?<!-)\\bmost\\s+(${SUPERLATIVES})\\b(?!-|\\s+practices?\\b)`, 'gi'), right: '$1', why: 'This form already means “the most”.' },
  { find: new RegExp(`((?:^|[.!?]\\s+|\\n|\\b(?:because|when|if|but|so|although|while)\\s+)(?:he|she|it))\\s+(${any(WITH_S)})\\b(?!['’]|(?<=need)\\s+not\\b)`, 'gi'), right: (_, start, verb) => /\bIT$/.test(start) ? null : `${start.replace(/^[.!?\s]+/, '')} ${WITH_S[verb.toLowerCase()]}`, why: 'With he, she and it, the present simple takes -s.' },
  { find: new RegExp(`\\b(didn['’]t|did not)\\s+${PAST_AFTER_DID}`, 'gi'), right: (_, did, verb) => (BASE[verb.toLowerCase()] ? `${did} ${BASE[verb.toLowerCase()]}` : ''), why: 'After “did”, use the base verb: I did not go.' },
  { find: new RegExp(`(?<!\\b(?:I|we|you|they|he|she|it)\\s+)\\b(did)\\s+(you|he|she|they|we)\\s+${PAST_AFTER_DID}`, 'gi'), right: (_, did, who, verb) => (BASE[verb.toLowerCase()] ? `${did} ${who} ${BASE[verb.toLowerCase()]}` : ''), why: 'After “did”, use the base verb: Did you go?' },
  // "The script that did it worked" is right, so with "it" and "I" the rule reads only a question.
  { find: new RegExp(`(?<=^|\\n\\s*|[.!?]\\s+|\\b(?:what|why|when|where|how)\\s+)(did)\\s+(it|I)\\s+${PAST_AFTER_DID}`, 'gi'), right: (_, did, who, verb) => (BASE[verb.toLowerCase()] ? `${did} ${who} ${BASE[verb.toLowerCase()]}` : ''), why: 'After “did”, use the base verb: Did you go?' },
  { find: /(?<!\ba )\b([Mm]ust|[Ss]hould|may|[Mm]ight|[Cc]an['’]t|[Cc]annot|[Ww]on['’]t|[Mm]ustn['’]t|[Ss]houldn['’]t)\s+to\s+(?=[a-z])/g, right: '$1 ', why: 'After this verb, use the base verb without “to”.' },
  { find: new RegExp(`(?<!\\bhow\\s)\\bmuch\\s+(?!(?<=(?:\\bnot|n['’]t|\\b(?:is|was|there)|['’]s|\\bthere(?:\\s+(?:is|was)|['’]s)\\s+so)\\s+much\\s+)\\w+\\s+(?:can|could)\\b)(?!(?<=\\b(?:not|so|nothing)\\smuch\\s)changes)(${COUNTABLE})\\b|(?<=\\bhow\\s)much\\s+(${COUNTABLE})(?=\\s+(?:do|does|did|are|were)\\b)`, 'gi'), right: (_, a, b) => `many ${a ?? b}`, why: 'Use “many” with things that you can count.' },
  { find: /\b(every|each)\s+(days|weeks|months|years|times|developers|teams|users|files|sprints|projects)\b(?!\s+out\b)/gi, right: (_, every, noun) => `${every} ${noun.slice(0, -1)}`, why: 'After “every” and “each”, use the singular.' },
  { find: /(?<!\b(?:the|this|that|first|second|third|last|next|inner|outer|nested|extra|another|one|each)\s)\b(because|if)\s+(is|was)\s+(?=(?:a|an|the|not|very|too|more|important|necessary|possible|better|easy|easier|difficult|hard|good|bad|useful|clear|true|safe)\b)/gi, right: '$1 it $2 ', why: 'The verb needs a subject in English: it, he, she…' },
  { find: new RegExp(`${THANKS}\\bfor\\s+(${PURPOSE}|use|review|share|invite|join|answer|take|give|let|tell|show|write|call)\\s+(?=(?:the|a|an|my|our|your|this|that|these|it|them|me|us)\\b)`, 'gi'), right: (_, verb) => `for ${ing(verb)} `, why: 'After “for”, the verb takes -ing.' },
  { find: new RegExp(`${THANKS}\\bfor\\s+(come|reply|wait)\\s+(?=(?:to|for|with)\\b)`, 'gi'), right: (_, verb) => `for ${ing(verb)} `, why: 'After “for”, the verb takes -ing.' },
  { find: new RegExp(`${NOT_THANKS}\\bfor\\s+(${PURPOSE})\\s+(?=(?:the|a|an|my|our|your|this|that|these|it|them)\\b)`, 'gi'), right: 'to $1 ', why: 'To say why you do something, use “to” and the verb.' },
  { find: new RegExp(`${THANKS}\\bfor\\s+help\\s+(me|us|him|them)\\b`, 'gi'), right: 'for helping $1', why: 'After “for”, the verb takes -ing.' },
  { find: new RegExp(`${NOT_THANKS}\\bfor\\s+help\\s+(me|us|him|them)\\b`, 'gi'), right: 'to help $1', why: 'To say why you do something, use “to” and the verb.' },
  { find: /\b(look(?:ing|s)?\s+forward\s+to)\s+(hear|meet|see|talk|speak|join|learn|receive|discuss|work)\b(?=\s+(?:from|with|you|your|the|about|more|it|this|a|an)\b)/gi, right: (_, look, verb) => `${look} ${ing(verb)}`, why: 'After “look forward to”, the verb takes -ing.' },
  { find: /\b(I\s+am|I['’]m|I\s+was|we\s+are|we['’]re|we\s+were|you\s+are|he\s+is|he['’]s|he\s+was|she\s+is|she['’]s|she\s+was)\s+((?:very|really|not|also)\s+)?interesting\s+in\b(?!\s+(?:(?:many|different|some|several|other|various|two|three|all|certain|his|her|its|their|my|your|our|a|this|that|every)\s+(?:\w+\s+)?(?:ways?|respects?|aspects?|senses?)|theory|practice|person|general|itself|principle|part|real life|terms of|comparison|context|contrast|the sense|the context|the way|isolation|hindsight|that\s+(?:he|she|it|they|we|you|I|the|there)\b)\b)/gi, right: (_, be, extra = '') => `${be} ${extra}interested in`, why: 'You are interested. The topic is interesting.' },
  { find: /\b(I|we|they|you)\s+very\s+(like|love|want|need)\b/gi, right: '$1 really $2', why: 'Before a verb, use “really”, not “very”.' },
  { find: /\b(assist|assisted|assists|assisting)\s+to\s+(?=(?:the|a|an|my|our|this|that)\s+(?:\w+\s+)?(?:meeting|class|conference|course|event|call|interview|party|talk|workshop)s?\b)/gi, right: (_, verb) => `${change({ assist: 'attend', assisted: 'attended', assists: 'attends', assisting: 'attending' })(verb)} `, why: 'For a meeting or a class, use “attend” or “go to”.' },
  { find: /\b(actuali[sz])(e|ed|es|ing)\b/gi, right: (_, stem, end) => change({ actualize: 'update', actualized: 'updated', actualizes: 'updates', actualizing: 'updating' })(`${stem.slice(0, -1)}z${end}`), why: 'In software, the word is “update”.' },
  { find: /\b((?:work|works|worked|working)\s+as)\s+((?:(?:software|frontend|backend|fullstack|full-stack|senior|junior|web|mobile)\s+)*(?:developer|engineer|teacher|designer|manager|student|programmer|freelancer|consultant|tester|architect|intern))\b(?!\s+(?:of\b|(?:advocate|trainee|assistant|volunteer)s))/gi, right: (_, work, job) => `${work} ${/^[aeiou]/i.test(job) ? 'an' : 'a'} ${job}`, why: 'A job needs “a” or “an”.' },
  // No \b here: after a name such as "Sofía", it would read the last letter as the word "a" and miss a real "a a" after it.
  { find: /(?<![\p{L}\p{N}])(the|a|an|to|of|and|are|we|i|with|my|he|she|by|from|or|but|not)\s+\1(?![\p{L}\p{N}-])/giu, right: '$1', why: 'This word is here two times.' },
  // "?fields=name,email" and "name,email,date" are code, so the rule leaves a list without any space.
  { find: /(?<![=,][\p{L}\p{N}_-]*)(\p{L}{2,}),(\p{L}{2,})(?![\p{L}\p{N}_-]*,\S)/gu, right: '$1, $2', why: 'Put a space after a comma.' },
];

/* ---------- a or an ---------- */
// Words after a letter that is a name: "option a and option b".
const NOT_A_NOUN = /^(?:and|or|is|are|in|if|as|at|on|of|equals|also|instead|already|into|it|else|than|always|i|e|o|u|us)$/;
const SAYS_YOU = /^(?:uni(?!n|m|dent|diom|ron|sol|ssu|ll)|una(?:ry|nim)|ukrain|urugu|umask|us(?:e|a|u)|ut(?:i|e)|ubiq|uranium|eu|one$|one-|once|ewe|uku|ugand|utah|uto)/;
const SILENT_H = /^(?:hour|honest|honor|honour|heir)/;
const SAYS_LETTERS_VOWEL = /^(?:API|HTTP|HTTPS|HTML|LLM|ORM|ID|IDE|MVP|SSL|SSH|XML|IP|AI|MCP|RSS|SDK|OS|SLA|ETL|AWS|npm|FAQ|RSA|HMAC|href|nvidia(?:-.+)?)$/i;
const SAYS_LETTERS_CONSONANT = /^(?:URL|URI|UID|UDP|UI|UX|UUID|USB|CPU|GPU|PR|JWT|DTO|CLI|CSS|CSV|PDF|DB|VPN|TV)$/i;

function articleNotes(text: string): WritingNote[] {
  const notes: WritingNote[] = [];
  for (const match of text.matchAll(/(?<![\p{L}\p{N}'’._-])(an?)\s+(\p{L}[\p{L}\p{N}-]*)/giu)) {
    const [wrong, article, word] = match;
    if (article === 'A' && match.index > 0 && !/[.!?\n]\s*["“(]?$/.test(text.slice(0, match.index))) continue; // the letter A in a name: Plan A
    const lower = word.toLowerCase();
    if (text.slice(match.index).search(UNCOUNTABLE) === 0) continue;
    let needsAn: boolean | undefined;
    if (SAYS_LETTERS_VOWEL.test(word)) needsAn = true;
    else if (SAYS_LETTERS_CONSONANT.test(word)) needsAn = false;
    else if (word.length < 3 || /\p{Lu}/u.test(word.slice(1)) || /\p{N}/u.test(word) || !/[aeiou]/.test(lower) || NOT_A_NOUN.test(lower) || /^(?:x|\p{L}-|[^aeiou-]+-)/u.test(lower)) continue;
    else if (/^[aeiou]/.test(lower)) needsAn = !SAYS_YOU.test(lower);
    else if (/^h/.test(lower)) needsAn = SILENT_H.test(lower) ? true : /^h(?:istor|erb)/.test(lower) ? undefined : false;
    else if (/^(?:nginx|ngrok|mri|sms|xml|svg)/.test(lower)) continue;
    else if (/^[a-z]/.test(lower)) needsAn = false;
    if (needsAn === undefined || needsAn === (lower !== '' && article.toLowerCase() === 'an')) continue;
    const right = needsAn ? `${article}n` : article[0];
    if (lower === 'other') { notes.push({ at: match.index, wrong, right: `${article}nother`, why: '“Another” is one word.' }); continue; }
    notes.push({ at: match.index, wrong, right: `${right} ${word}`, why: needsAn ? 'Use “an” before a vowel sound.' : 'Use “a” before a consonant sound.' });
  }
  return notes;
}

/* ---------- Sentences ---------- */
/** Words that start many sentences, and that are never the name of a tool. */
const STARTERS = new Set(('the a an i it he she we they you this that these those there my your his her our their in on at for with when if but and so because after '
  + 'before first then finally also however now today yesterday last please can could would do does did is are was were have has what why how who where hi hello '
  + 'thanks thank yes no to as since while until all some most many every by from').split(' '));
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|w\.r\.t|etc|vs|approx|a\.m|p\.m|dr|mr|mrs|ms|no|v|inc|corp|ltd|jr|sr|mon|tues?|wed|thu(?:rs)?|fri|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec|mins?|secs?|hrs?|a\.k\.a)|\.\.|(?:^|\n)\s*\d+)\.$|\s[.!?]+$|^[.!?]+$|\bYahoo!$/i;
/** With a small letter, these are words: we sat, in the sun. */
const WEEKEND = /\b(?:Sat|Sun)\.$/;
const INITIAL = /(?<!\p{L})\p{Lu}\.$/u;
/** The end of a message is a name, so it has no period: "I miss you! Love, Lucía". */
const SIGNATURE = /(?:[.!?]\s+|\b(?:[Ll]ove|[Bb]est|[Ww]ishes|[Rr]egards|[Tt]hanks|[Yy]ou|[Cc]heers|[Ss]incerely|[Yy]ours|[Ss]oon),?\s+)\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*)?$/u;
const WITHOUT_SUBJECT = /^(Is|Was)\s+(?:important|necessary|possible|better|easy|easier|difficult|hard|good|bad|very|useful|clear|true|like|more|also|really|too|because)\b/;

function sentenceNotes(text: string): WritingNote[] {
  const notes: WritingNote[] = [];
  // A sentence starts at the start of the text, after an empty line, or after a final mark. After a quote it can go on:
  // “Is it ready?” is a question.
  for (const match of text.matchAll(/(^\s*|\n\s*\n\s*|[.!?]\s+)(["“(]?)(\p{L}+)/gu)) {
    const at = match.index + match[1].length + match[2].length;
    const word = match[3];
    const before = text.slice(0, match.index + match[1].trimEnd().length);
    if (/^[.!?]/.test(match[1]) && (ABBREVIATION.test(before) || WEEKEND.test(before) || INITIAL.test(before))) continue;
    if (STARTERS.has(word) && word !== 'i') {
      notes.push({ at, wrong: word, right: word[0].toUpperCase() + word.slice(1), why: 'Start a sentence with a capital letter.' });
    }
    const sentence = /^(?:[^.!?\n]|[.!?](?=\S))*[.!?\n]?/.exec(text.slice(at))![0];
    // A question in quotes can end before the sentence: “Is better testing possible?” my boss asked.
    const missing = WITHOUT_SUBJECT.exec(sentence);
    if (missing && !sentence.endsWith('?') && !/^[^?"“”(]*\?["”)]/.test(sentence)) {
      notes.push({ at, wrong: missing[0], right: `It ${missing[0][0].toLowerCase()}${missing[0].slice(1)}`, why: 'The verb needs a subject in English: it, he, she…' });
    }
  }
  // The last line can be a name ("Thanks,\nAna"), an item of a list, a link or a commit message. These have no period.
  const lines = text.trim().split('\n').map((line) => line.trim()).filter(Boolean);
  const lastLine = lines.at(-1) ?? '';
  const open = (line: string) => line.split(/\s+/).length > 5 && /[\p{L}\p{N}]$/u.test(line);
  const afterComma = lines.length > 1 && lines.at(-2)!.endsWith(',');
  const isList = lines.slice(0, -1).some(open); // a changelog: no line has a period
  const isLink = /(?:https?:\/\/|www\.)\S+$/i.test(lastLine);
  const isCommit = /^(?:fix|feat|chore|docs|refactor|test|style|perf|build|ci|revert)(?:\([^)]*\))?!?:\s/.test(lastLine);
  if (open(lastLine) && !afterComma && !isList && !isLink && !isCommit && !/^\s*(?:[-*•]|\d+[.)])\s/.test(lastLine) && !SIGNATURE.test(lastLine)) {
    const end = lastLine.split(/\s+/).slice(-2).join(' ');
    notes.push({ at: text.trimEnd().length - end.length, wrong: end, right: `${end}.`, why: 'Put a period at the end of the last sentence.' });
  }
  return notes;
}

/** The rules use \b, which does not know accents: for it, "Lucía a" has the word "a" two times. */
const startsOrEndsInAWord = (text: string, from: number, to: number) =>
  [from, to].some((edge) => edge > 0 && /^\p{L}{2}$/u.test(text.slice(edge - 1, edge + 1)));

/** The typical mistakes in a text, in order. Each mistake appears once. */
export function checkWriting(text: string): WritingNote[] {
  const notes = [...articleNotes(text), ...sentenceNotes(text)];
  for (const { find, right, why, unless } of RULES) {
    if (unless?.test(text)) continue;
    for (const match of text.matchAll(find)) {
      if (startsOrEndsInAWord(text, match.index, match.index + match[0].length)) continue;
      const fixed = typeof right === 'string' ? right.replace(/\$(\d)/g, (_, i: string) => match[Number(i)] ?? '') : right(...(match as string[]));
      if (fixed === null) continue;
      const from = match[0].length - match[0].replace(/^[.!?\s]+/, '').length;
      const wrong = match[0].slice(from).trim();
      const capital = /^\p{Lu}/u.test(wrong);
      notes.push({ at: match.index + from, wrong, right: capital ? fixed.trim().replace(/^\p{L}/u, (letter) => letter.toUpperCase()) : fixed.trim(), why });
    }
  }
  const seen = new Set<string>();
  return notes.sort((a, b) => a.at - b.at).filter((note) => {
    const key = `${note.wrong.toLowerCase()}|${note.why}`;
    return !seen.has(key) && !!seen.add(key);
  });
}

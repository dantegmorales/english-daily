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
  right: string | ((...match: string[]) => string); // like the second argument of String.replace()
  why: string;
}

const AM = "(?:am|is|are|['’]m|['’]s|['’]re)";
const TIME = '(?:minutes?|hours?|days?|weeks?|months?|years?)';
const NUMBER = '(?:\\d+|two|three|four|five|six|seven|eight|nine|ten|a few|some|many|several)';
const DAY = '(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)';
const MONTH = '(?:january|february|march|april|may|june|july|august|september|october|november|december)';

/** Words that start a clause after a noun: "a feedback about…" is a mistake, "a feedback form" is not. */
const AFTER_NOUN = '(?=\\s*[.,;:!?]|\\s*$|\\s+(?:about|and|because|but|by|for|from|if|in|is|of|on|or|so|that|to|was|when|which|with)\\b)';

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
  usefull: 'useful', wich: 'which', womans: 'women', writting: 'writing', yestarday: 'yesterday',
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
  mean: 'means', look: 'looks', seem: 'seems', live: 'lives', play: 'plays', write: 'writes', read: 'reads', get: 'gets', come: 'comes', create: 'creates',
  send: 'sends', save: 'saves', allow: 'allows', fail: 'fails', happen: 'happens', "don't": "doesn't", 'don’t': 'doesn’t', 'do not': 'does not', "haven't": "hasn't",
};
const BASE: Record<string, string> = {
  went: 'go', saw: 'see', came: 'come', took: 'take', made: 'make', had: 'have', wrote: 'write', knew: 'know', found: 'find', got: 'get', gave: 'give', said: 'say',
  told: 'tell', thought: 'think', sent: 'send', ran: 'run', broke: 'break', forgot: 'forget', understood: 'understand', left: 'leave', paid: 'pay', bought: 'buy',
  worked: 'work', wanted: 'want', needed: 'need', used: 'use', finished: 'finish', started: 'start', fixed: 'fix', tested: 'test', deployed: 'deploy',
  changed: 'change', asked: 'ask', called: 'call', checked: 'check', helped: 'help', opened: 'open', closed: 'close', failed: 'fail', happened: 'happen', arrived: 'arrive',
};
const PARTICIPLE = '(?:\\w+ed|been|done|gone|seen|written|taken|made|found|sent|told|had|got|gotten|read|put|run|built|left|met|lost|kept|begun|broken|chosen|come|become|given|known|shown|spoken|thought|bought|brought|taught|felt|forgotten|understood|won)';
const COUNTABLE = 'errors|bugs|people|users|things|problems|tests|files|times|days|weeks|months|years|hours|questions|words|changes|features|companies|developers|projects|meetings|ideas|options|mistakes|tasks';

const any = (words: Record<string, string>) => Object.keys(words).sort((a, b) => b.length - a.length).join('|');
/** The same word in another form, with the same first letter: Informations → Information. */
const change = (words: Record<string, string>) => (word: string) => {
  const right = words[word.toLowerCase()];
  return word[0] !== word[0].toLowerCase() ? right[0].toUpperCase() + right.slice(1) : right;
};

/** "a feedback", "an informations". The article rule leaves these to this rule. */
const UNCOUNTABLE = new RegExp(`\\ban?\\s+(${any(NO_PLURAL)}|(?:information|advice|feedback|software|news|homework|hardware|equipment|furniture|evidence)${AFTER_NOUN})`, 'gi');

const RULES: Rule[] = [
  { find: /(?<![\p{L}\p{N}'’._-])(?<!\b(?:variable|index|counter|letter|let|const|for|called|named) )i(?=['’](?:m|ve|ll|d)\b|\s+(?!in\b|of\b|is\b)\p{L})/gu, right: 'I', why: 'The word “I” is always a capital letter.' },
  { find: new RegExp(`\\b(${any(SPELLING)})\\b(?!['’])`, 'gi'), right: change(SPELLING), why: 'Check the spelling.' },
  { find: new RegExp(`\\b(${any(IRREGULAR_PAST)})\\b`, 'gi'), right: change(IRREGULAR_PAST), why: 'This verb is irregular in the past.' },
  { find: new RegExp(`(?<!\\ban? )\\b(${any(NO_PLURAL)})\\b`, 'gi'), right: change(NO_PLURAL), why: 'This word has no plural in English.' },
  { find: UNCOUNTABLE, right: (_, noun) => `some ${NO_PLURAL[noun.toLowerCase()] ?? noun}`, why: 'You cannot count this word, so it does not take “a” or “an”.' },
  { find: /(?<!\b(?:of|for|to|with|about|among|from|by|between|in|on|helping|help) (?:\w+ ){0,2})\bpeople\s+(is|was|has|does|isn['’]t|wasn['’]t|hasn['’]t|doesn['’]t)\b/gi, right: (all, verb) => all.replace(verb, change({ is: 'are', was: 'were', has: 'have', does: 'do', "isn't": "aren't", 'isn’t': 'aren’t', "wasn't": "weren't", 'wasn’t': 'weren’t', "hasn't": "haven't", 'hasn’t': 'haven’t', "doesn't": "don't", 'doesn’t': 'don’t' })(verb)), why: '“People” is plural in English.' },
  { find: /\b(I|we|you|they)\s*(?:am|are|['’]m|['’]re)\s+(not\s+)?agree\b/gi, right: (_, who, not) => `${who} ${not ? "don't " : ''}agree`, why: '“Agree” is a verb, so it does not need “be”.' },
  { find: /\b(depend(?:s|ed|ing)?)\s+of\b/gi, right: '$1 on', why: 'We say “depend on”.' },
  { find: /\bin the other hand\b/gi, right: 'on the other hand', why: 'The phrase starts with “on”.' },
  { find: /\b(explain|explained|explains|explaining)\s+(me|us)\b/gi, right: '$1 to $2', why: 'We explain something to a person.' },
  { find: /\b(say|says|said)\s+(me|us|him)\b/gi, right: (_, verb, who) => `${change({ say: 'tell', says: 'tells', said: 'told' })(verb)} ${who}`, why: 'With a person, use “tell”: she told me.' },
  { find: /\b(make|makes|made|making)\s+(a|some|two|three|many)\s+(questions?)\b/gi, right: (_, verb, many, noun) => `${change({ make: 'ask', makes: 'asks', made: 'asked', making: 'asking' })(verb)} ${many} ${noun}`, why: 'We ask questions.' },
  { find: /\b(have|has|had|['’]ve)\s+(\d+)\s+years\s+old\b/gi, right: (_, verb, age) => `${/had/i.test(verb) ? 'was' : /has/i.test(verb) ? 'is' : 'am'} ${age} years old`, why: 'For the age, use the verb “be”.' },
  { find: new RegExp(`\\bsince\\s+(${NUMBER}\\s+${TIME})\\b(?!\\s+(?:ago|before))`, 'gi'), right: 'for $1', why: 'Use “for” with a length of time, and “since” with the start: since 2022.' },
  { find: new RegExp(`\\b(I|we|you|they|he|she|it)(?:\\s*${AM})\\s+(\\w+ing)\\b((?:(?!\\b(?:has|have|had|was|were|that|which|who|what)\\b)[^.!?;,]){0,40}?)\\s+since\\s+(\\d{4}|last|yesterday|${DAY}|${MONTH})\\b`, 'gi'), right: (_, who, verb, middle, time) => `${who} ${/^(he|she|it)$/i.test(who) ? 'has' : 'have'} been ${verb}${middle} since ${time}`, why: 'It started in the past and continues now: use the present perfect.' },
  { find: new RegExp(`\\b(I|we|you|they|he|she|it)(?:\\s+have|\\s+has|['’]ve)\\s+(?:already\\s+|just\\s+|also\\s+)?${PARTICIPLE}\\b(?:(?!\\b(?:that|which|who|where|when|since|from|for|until|to|of|and|but|because|than|the|i|we|you|they|he|she)\\s+(?:last|yesterday|${NUMBER}|an?|i|we|you|they|he|she|it)\\b|\\b(?:that|which|who|where|when|since|from|until|because)\\b)[^.!?;,]){0,60}?\\s(?:yesterday(?!['’])|(?<!\\bthe )last\\s+(?:night|week|month|year|${DAY})(?!['’])|(?:${NUMBER}|an?)\\s+${TIME}\\s+ago)\\b`, 'gi'), right: '', why: 'The time is finished, so use the past simple, without “have” or “has”: I fixed it yesterday.' },
  { find: new RegExp(`\\bmore\\s+(${COMPARATIVES})\\b`, 'gi'), right: '$1', why: 'This form already means “more”.' },
  { find: new RegExp(`\\bmore\\s+(${any(LONGER)})(?=\\s+(?:than|to|for|and|but|because|when|if|now)\\b|\\s*[.,;!?]|\\s*$)`, 'gi'), right: (_, word) => LONGER[word.toLowerCase()], why: 'Short adjectives take -er, and good and bad are irregular.' },
  { find: new RegExp(`\\bmost\\s+(${SUPERLATIVES})\\b`, 'gi'), right: '$1', why: 'This form already means “the most”.' },
  { find: new RegExp(`((?:^|[.!?]\\s+|\\n|\\b(?:because|when|if|but|so|although|while)\\s+)(?:he|she|it))\\s+(${any(WITH_S)})\\b(?!['’])`, 'gi'), right: (_, start, verb) => `${start.replace(/^[.!?\s]+/, '')} ${WITH_S[verb.toLowerCase()]}`, why: 'With he, she and it, the present simple takes -s.' },
  { find: new RegExp(`\\b(didn['’]t|did not)\\s+(${any(BASE)})\\b`, 'gi'), right: (_, did, verb) => `${did} ${BASE[verb.toLowerCase()]}`, why: 'After “did”, use the base verb.' },
  { find: new RegExp(`\\b(did)\\s+(you|he|she|they|we)\\s+(${any(BASE)})\\b`, 'gi'), right: (_, did, who, verb) => `${did} ${who} ${BASE[verb.toLowerCase()]}`, why: 'After “did”, use the base verb.' },
  { find: /\b(must|should|may|might|can['’]t|cannot|won['’]t|mustn['’]t|shouldn['’]t)\s+to\s+(?=[a-z])/gi, right: '$1 ', why: 'After this verb, use the base verb without “to”.' },
  { find: new RegExp(`\\bmuch\\s+(${COUNTABLE})\\b`, 'gi'), right: 'many $1', why: 'Use “many” with things that you can count.' },
  { find: /\b(every|each)\s+(days|weeks|months|years|times|developers|teams|users|files|sprints|projects)\b/gi, right: (_, every, noun) => `${every} ${noun.slice(0, -1)}`, why: 'After “every” and “each”, use the singular.' },
  { find: /\b(because|if)\s+(is|was)\s+(?=(?:a|an|the|not|very|too|more|important|necessary|possible|better|easy|easier|difficult|hard|good|bad|useful|clear|true|safe)\b)/gi, right: '$1 it $2 ', why: 'The verb needs a subject in English: it, he, she…' },
  { find: /\bfor\s+(fix|make|solve|improve|create|avoid|learn|know|see|get|find|send|explain|understand|save|add|check|test|use)\s+(?=(?:the|a|an|my|our|your|this|that|these|it|them)\b)/gi, right: 'to $1 ', why: 'To say why you do something, use “to” and the verb.' },
  { find: /\bfor\s+help\s+(me|us|him|them)\b/gi, right: 'for helping $1', why: 'After “for”, the verb takes -ing.' },
  { find: /\b(look(?:ing|s)?\s+forward\s+to)\s+(hear|meet|see|talk|speak|join|learn|receive|discuss|work)\b(?=\s+(?:from|with|you|your|the|about|more|it|this|a|an)\b)/gi, right: '$1 $2ing', why: 'After “look forward to”, the verb takes -ing.' },
  { find: /\b(I\s+am|I['’]m|we\s+are|we['’]re|you\s+are|they\s+are)\s+((?:very|really|not|also)\s+)?interesting\s+in\b/gi, right: (_, be, extra = '') => `${be} ${extra}interested in`, why: 'You are interested. The topic is interesting.' },
  { find: /\b(I|we|they|you)\s+very\s+(like|love|want|need)\b/gi, right: '$1 really $2', why: 'Before a verb, use “really”, not “very”.' },
  { find: /\b(assist|assisted|assists|assisting)\s+to\s+(?=(?:the|a|an|my|our|this|that)\s+(?:\w+\s+)?(?:meeting|class|conference|course|event|call|interview|party|talk|workshop)s?\b)/gi, right: (_, verb) => `${change({ assist: 'attend', assisted: 'attended', assists: 'attends', assisting: 'attending' })(verb)} `, why: 'For a meeting or a class, use “attend” or “go to”.' },
  { find: /\b(actuali[sz])(e|ed|es|ing)\b/gi, right: (_, stem, end) => change({ actualize: 'update', actualized: 'updated', actualizes: 'updates', actualizing: 'updating' })(`${stem.slice(0, -1)}z${end}`), why: 'In software, the word is “update”.' },
  { find: /\b((?:work|works|worked|working)\s+as)\s+((?:(?:software|frontend|backend|fullstack|full-stack|senior|junior|web|mobile)\s+)*(?:developer|engineer|teacher|designer|manager|student|programmer|freelancer|consultant|tester|architect|intern))\b/gi, right: '$1 a $2', why: 'A job needs “a” or “an”.' },
  { find: /\b(the|a|an|to|of|in|and|is|are|we|i|it|for|with|was|be|have|my|this|you|they|he|she|at|by|from|or|but|will|can|not)\s+\1\b/gi, right: '$1', why: 'This word is here two times.' },
  { find: /(\p{L}{2,}),(\p{L}{2,})/gu, right: '$1, $2', why: 'Put a space after a comma.' },
];

/* ---------- a or an ---------- */
// Words after a letter that is a name: "option a and option b".
const NOT_A_NOUN = /^(?:and|or|is|are|in|if|as|at|on|of|equals|also|instead|already|into|it|else|than|always|i|e|o|u|us)$/;
const SAYS_YOU = /^(?:uni(?!n|m)|us(?:e|a|u)|ut(?:i|e)|ubiq|uranium|eu|one$|one-|once|ewe)/;
const SILENT_H = /^(?:hour|honest|honor|honour|heir)/;
const SAYS_LETTERS_VOWEL = /^(?:API|HTTP|HTTPS|HTML|LLM|ORM|ID|IDE|MVP|SSL|SSH|XML|IP|AI|MCP|RSS|SDK|OS|SLA|ETL|AWS|npm)$/;
const SAYS_LETTERS_CONSONANT = /^(?:URL|UI|UX|UUID|USB|CPU|GPU|PR|JWT|DTO|CLI|CSS|CSV|PDF|DB|VPN|TV)$/;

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
    else if (word.length < 3 || /\p{Lu}/u.test(word.slice(1)) || /\p{N}/u.test(word) || !/[aeiou]/.test(lower) || NOT_A_NOUN.test(lower)) continue;
    else if (/^[aeiou]/.test(lower)) needsAn = !SAYS_YOU.test(lower);
    else if (/^h/.test(lower)) needsAn = SILENT_H.test(lower) ? true : /^h(?:istor|erb)/.test(lower) ? undefined : false;
    else if (/^(?:nginx|ngrok|mri|sms|xml|svg)/.test(lower)) continue;
    else if (/^[a-z]/.test(lower)) needsAn = false;
    if (needsAn === undefined || needsAn === (lower !== '' && article.toLowerCase() === 'an')) continue;
    const right = needsAn ? `${article}n` : article[0];
    notes.push({ at: match.index, wrong, right: `${right} ${word}`, why: needsAn ? 'Use “an” before a vowel sound.' : 'Use “a” before a consonant sound.' });
  }
  return notes;
}

/* ---------- Sentences ---------- */
/** Words that start many sentences, and that are never the name of a tool. */
const STARTERS = new Set(('the a an i it he she we they you this that these those there my your his her our their in on at for with when if but and so because after '
  + 'before first then finally also however now today yesterday last please can could would do does did is are was were have has what why how who where hi hello '
  + 'thanks thank yes no to as since while until all some most many every by from').split(' '));
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|etc|vs|approx|a\.m|p\.m|dr|mr|mrs|ms|no|v)|\.\.)\.$/i;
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
    if (/^[.!?]/.test(match[1]) && ABBREVIATION.test(before)) continue;
    if (STARTERS.has(word) && word !== 'i') {
      notes.push({ at, wrong: word, right: word[0].toUpperCase() + word.slice(1), why: 'Start a sentence with a capital letter.' });
    }
    const sentence = /^[^.!?\n]*[.!?\n]?/.exec(text.slice(at))![0];
    const missing = WITHOUT_SUBJECT.exec(sentence);
    if (missing && !sentence.endsWith('?')) {
      notes.push({ at, wrong: missing[0], right: `It ${missing[0][0].toLowerCase()}${missing[0].slice(1)}`, why: 'The verb needs a subject in English: it, he, she…' });
    }
  }
  // The last line can be a name ("Thanks,\nAna") or an item of a list.
  const lastLine = text.trim().split('\n').at(-1) ?? '';
  if (lastLine.split(/\s+/).length > 5 && /[\p{L}\p{N}]$/u.test(lastLine) && !/^\s*(?:[-*•]|\d+[.)])\s/.test(lastLine) && !SIGNATURE.test(lastLine)) {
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
  for (const { find, right, why } of RULES) {
    for (const match of text.matchAll(find)) {
      if (startsOrEndsInAWord(text, match.index, match.index + match[0].length)) continue;
      const fixed = typeof right === 'string' ? right.replace(/\$(\d)/g, (_, i: string) => match[Number(i)] ?? '') : right(...(match as string[]));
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

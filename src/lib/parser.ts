import type { SessionContent, Question, SpeakKind } from '../content/types';

const TAGS = [
  'READ:', 'READ-CHECK:', 'REFERENCE:', 'Q:', 'OPEN:', 'V:', 'ERR:', 'GAP:', 'SPEAK:', 'SPEAK-READ:', 'WRITE:', 'WRITE-READ:', 'TALK:', 'MOCK:',
  // Library only (see library.ts).
  'CODE:', 'WORDS:', 'GRAMMAR:', 'TIP:', 'FORM:', 'EXAMPLE:', 'WATCH:', 'SIGNALS:',
];

const startsWithTag = (line: string) => TAGS.find((t) => line.startsWith(t));

/** Parses the compact content DSL used in src/content/weekNN.ts and src/content/library/*.ts. */
export function parseContent(src: string): SessionContent[] {
  const blocks = src.split(/^## /m).map((b) => b.trim()).filter(Boolean);
  return blocks.map(parseBlock);
}

function parseBlock(block: string): SessionContent {
  const lines = block.split('\n');
  const header = lines.shift()!.split('|').map((s) => s.trim());
  const n = Number(header[0].replace(/^S/, ''));
  if (!Number.isFinite(n)) throw new Error(`Bad session header: ${header.join(' | ')}`);
  const s: SessionContent = {
    n,
    title: header[1],
    tag: (header[2] || 'tech') as SessionContent['tag'],
    reading: [],
    questions: [],
    vocab: [],
    errors: [],
    gaps: [],
  };
  // The place in the library: "javascript/basic".
  if (header[3]) [s.topic, s.unit] = header[3].split('/') as [SessionContent['topic'], string];
  // The own grammar note of a lesson: GRAMMAR has its name, and the other tags fill it.
  const note = () => (s.grammar ??= { grammar: '', tip: '', examples: [], watchOut: '' });

  let inCode = false;
  let paragraphs: string[] | undefined;
  let para: string[] = [];
  const flush = () => {
    if (para.length) paragraphs?.push(para.join(' '));
    para = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    const tag = startsWithTag(line);
    if (!tag) {
      if (inCode) s.code!.code += `${raw}\n`; // code keeps its line breaks and its indentation
      else if (paragraphs) {
        if (!line) flush();
        else para.push(line);
      }
      continue;
    }
    inCode = false;
    if (paragraphs) {
      flush();
      paragraphs = undefined;
    }
    const body = line.slice(tag.length).trim();
    const id = (k: string, list: unknown[]) => `s${n}-${k}${list.length + 1}`;
    switch (tag) {
      case 'READ:':
        paragraphs = s.reading;
        if (body) para.push(body);
        break;
      case 'REFERENCE:':
        s.reference = { title: body, paragraphs: [] };
        paragraphs = s.reference.paragraphs;
        break;
      case 'READ-CHECK:': {
        const [after, prompt, answer] = body.split('|').map((part) => part.trim());
        s.readCheck = { after: Number(after), prompt, answer };
        break;
      }
      case 'Q:': {
        const parts = body.split('|').map((p) => p.trim());
        const prompt = parts.shift()!;
        const answer = parts.findIndex((p) => p.startsWith('*'));
        const options = parts.map((p) => p.replace(/^\*/, '').trim());
        s.questions.push({ id: id('q', s.questions), kind: 'mc', prompt, options, answer } as Question);
        break;
      }
      case 'OPEN:': {
        const [prompt, model] = body.split('=>').map((p) => p.trim());
        s.questions.push({ id: id('q', s.questions), kind: 'open', prompt, model: model || '' });
        break;
      }
      case 'V:': {
        const [term, es, def, example] = body.split('|').map((p) => p.trim());
        s.vocab.push({ id: `v:${term.toLowerCase()}`, term, es, def, example });
        break;
      }
      case 'ERR:': {
        const [sentence, why = ''] = body.split('//').map((p) => p.trim());
        const m = sentence.match(/^(.*?)\{(.+?)\|(.+?)\}(.*)$/);
        if (!m) throw new Error(`S${n}: bad ERR "${sentence}"`);
        s.errors.push({ id: id('e', s.errors), before: m[1], wrong: m[2], right: m[3], after: m[4], why });
        break;
      }
      case 'GAP:': {
        const [left, hint = ''] = body.split(/\s\|\s/).map((p) => p.trim());
        const eq = left.lastIndexOf(' = ');
        const sentence = left.slice(0, eq).trim();
        const answers = left.slice(eq + 3).split(',').map((a) => a.trim()).filter(Boolean);
        const parts = sentence.split('___');
        const [before, after] = parts;
        if (parts.length !== 2 || after === undefined || !answers.length) throw new Error(`S${n}: bad GAP "${body}"`);
        s.gaps.push({ id: id('g', s.gaps), before, after, answers, hint });
        break;
      }
      case 'SPEAK:':
      case 'SPEAK-READ:': {
        const [kind, aiRole, userRole, situation, goal] = body.split('|').map((p) => p.trim());
        s.speak = { kind: kind as SpeakKind, aiRole, userRole, situation, goal, usesReading: tag === 'SPEAK-READ:' };
        break;
      }
      case 'WRITE:':
      case 'WRITE-READ:': {
        const [prompt, model] = body.split('=>').map((p) => p.trim());
        s.write = { prompt, model: model || '', usesReading: tag === 'WRITE-READ:' };
        break;
      }
      case 'TALK:':
        s.talk = body;
        break;
      case 'CODE:':
        s.code = { title: body, code: '' };
        inCode = true;
        break;
      case 'WORDS:':
        s.reuse = body.split(';').map((term) => term.trim()).filter(Boolean);
        break;
      case 'GRAMMAR:': {
        // The grammar of a week ("week 4"), of another library lesson ("S151"), or the name of its own.
        const [, week, lesson] = body.match(/^(?:week (\d+)|S(\d+))$/) ?? [];
        if (week) s.grammarWeek = Number(week);
        else if (lesson) s.grammarLesson = Number(lesson);
        else note().grammar = body;
        break;
      }
      case 'TIP:':
        note().tip = body;
        break;
      case 'EXAMPLE:':
        note().examples.push(body);
        break;
      case 'WATCH:':
        note().watchOut = body;
        break;
      case 'SIGNALS:':
        note().signals = body;
        break;
      case 'FORM:': {
        const [name, yes, no, question] = body.split('|').map((p) => p.trim());
        if (!question) throw new Error(`S${n}: bad FORM "${body}"`);
        (note().forms ??= []).push({ name, yes, no, question });
        break;
      }
      case 'MOCK:': {
        const [kind, interviewer, qs] = body.split('|').map((p) => p.trim());
        s.mock = { kind, interviewer, questions: qs.split(';;').map((q) => q.trim()).filter(Boolean) };
        break;
      }
    }
  }
  flush();
  if (s.code) s.code.code = s.code.code.trim();
  return s;
}

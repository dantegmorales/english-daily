import { blocksFor, STRAND_LABEL, type Strand } from '../lib/plan';
import { motion } from 'motion/react';
import { Track } from '../components/Track';
import { fadeUp } from '../lib/motion';

const STRANDS: Strand[] = ['input', 'language', 'fluency', 'output', 'setup'];

const PRINCIPLES: { title: string; body: string; source: string; href: string }[] = [
  {
    title: 'One part at a time',
    body: 'In Read, you go one paragraph at a time. In New words, you see one word per screen. You choose the speed. Mayer and Chandler tested this idea with multimedia lessons. People did better when they used the new ideas.',
    source: 'Mayer and Chandler (2001)',
    href: 'https://tecfa.unige.ch/tecfa/teaching/methodo/Mayer_Chandler01.pdf',
  },
  {
    title: 'Recall while you read',
    body: 'In the middle of the reading, Quick recall asks you to remember an idea. Then it shows the answer. This comes from two studies. Memory questions in video classes helped people stay focused.',
    source: 'Szpunar, Khan and Schacter (2013)',
    href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3631699/',
  },
  {
    title: 'Four balanced strands',
    body: 'A good course splits time into four parts: input (reading and listening), language focus (words and grammar), fluency, and output (speak and write). That is why each session has these four types of block.',
    source: 'Nation, The Four Strands',
    href: 'https://core.ac.uk/download/357330216.pdf',
  },
  {
    title: 'Spaced repetition',
    body: 'Review with growing gaps of time. It works better than reviewing everything at once. The Recall block brings back each word and each mistake after 1, 3, 7, 14, 30 and 60 days. Breaks uses the same idea in short, optional practice.',
    source: 'Kim & Webb (2022), meta-analysis',
    href: 'https://peeref.com/works/24199363',
  },
  {
    title: 'Interleaving',
    body: 'Mixing topics in practice feels harder, but you remember more. In each weekly review session, the Mixed practice block mixes this week with older weeks.',
    source: 'Pan et al. (2024)',
    href: 'https://sc-pan.github.io/pdf/PRKL_2024.pdf',
  },
  {
    title: 'Fluency through repetition',
    body: 'You tell the same story three times, with less time in each round. This makes you speak faster with words you already know. This is the 4/3/2 technique. The Retell block uses it as a warm-up for the call.',
    source: 'Nation, 4/3/2 technique',
    href: 'https://englishonline.tki.org.nz/content/download/7184/40816/file/Paul+Nation%5C%27s+4-3-2.doc',
  },
  {
    title: 'Task first, then language',
    body: 'First you read and understand. Then you do a real task, like a role play or an interview. At the end, you check your language with feedback from ChatGPT.',
    source: 'Willis, Task-Based Learning',
    href: 'https://jalt-publications.org/tlt/articles/2333-task-based-learning-what-kind-adventure',
  },
  {
    title: 'When–then plans',
    body: 'Decide when and where you will do something ("when I finish dinner, I open the app"). This makes you much more likely to do it. You set your plan on day 1. You check it in each review session.',
    source: 'Implementation intentions',
    href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5730820',
  },
  {
    title: 'Park the thought',
    body: 'An unfinished task stays in your head until you make a plan for it. That is why the Park button asks for the idea and when you will do it.',
    source: 'Masicampo & Baumeister (2011)',
    href: 'https://pubmed.ncbi.nlm.nih.gov/21688924/',
  },
  {
    title: 'Fixed timed blocks',
    body: 'Timed blocks with set breaks make you less tired than deciding as you go. You do not choose what comes next. The app guides you.',
    source: 'Pomodoro research summary',
    href: 'https://en.wikipedia.org/wiki/Pomodoro_Technique',
  },
  {
    title: 'Phrases you can reuse',
    body: 'Fluent speakers use many ready-made phrases ("Let me walk you through…", "The trade-off here is…"). Intermediate students who studied these phrases used them more and spoke more fluently. That is why Phrases has 150 phrases by situation. Today shows a phrase of the day, and phrase cards come back in Recall.',
    source: 'Orang et al., formulaic sequences and oral fluency',
    href: 'https://katalog.lib.cas.cz/KNAV/EdsRecord/edo,181215431',
  },
  {
    title: 'Feedback on your pronunciation',
    body: 'A meta-analysis found that speech recognition helps intermediate adults improve their pronunciation. It helps more with single sounds than with rhythm. In Pronunciation, you say words and phrases. Chrome writes what it understood and marks what it did not understand. Use it for practice, not as a grade.',
    source: 'Ngo, Chen & Lai (2024), ReCALL',
    href: 'https://scholar.lib.ntnu.edu.tw/en/publications/the-effectiveness-of-automatic-speech-recognition-in-eslefl-pronu/',
  },
];

const HABITS: { title: string; body: string }[] = [
  {
    title: 'Writing about your day',
    body: 'Write a short paragraph every day about how you felt and how your day was. This builds the habit of using English about your own life. You need this for small talk and interviews. The Journal is a habit tool, not a graded exercise. Write honestly and without pressure. Correction with ChatGPT is optional.',
  },
];

export function Method() {
  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Why it works</h1>
        <p className="help">This routine is based on research about language learning, memory and attention.</p>
      </div>

      <div className="panel stack-lg">
        <p className="help">Each session has two parts: Part 1 · Desk (keyboard, at your desk) and Part 2 · Call (voice with ChatGPT). Do both in one day or on different days.</p>
        <div className="stack">
          <h3>A weekday session</h3>
          <Track blocks={blocksFor(2)} current={blocksFor(2).length} variant="big" animateIn />
        </div>
        <div className="stack">
          <h3>A review session</h3>
          <Track blocks={blocksFor(7)} current={blocksFor(7).length} variant="big" animateIn />
        </div>
        <div className="legend">
          {STRANDS.map((k) => (
            <span key={k}>
              <span className="dot" style={{ background: `var(--${k})` }} />
              {STRAND_LABEL[k]}
            </span>
          ))}
        </div>
      </div>

      <div className="list">
        {PRINCIPLES.map((p) => (
          <motion.div
            className="list-row"
            key={p.title}
            style={{ display: 'block', padding: '16px 4px' }}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.08 }}
          >
            <h3>{p.title}</h3>
            <p style={{ marginTop: 4 }}>{p.body}</p>
            <a className="small" href={p.href} target="_blank" rel="noreferrer">
              {p.source}
            </a>
          </motion.div>
        ))}
        {HABITS.map((p) => (
          <motion.div
            className="list-row"
            key={p.title}
            style={{ display: 'block', padding: '16px 4px' }}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.08 }}
          >
            <h3>{p.title}</h3>
            <p style={{ marginTop: 4 }}>{p.body}</p>
            <span className="small faint">Habit tool. No research source.</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

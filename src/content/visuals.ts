// The drawings of the grammar explanations. The key is a library lesson (313) or a week of the plan (w1).
import type { Visual } from './types';

export const VISUALS: Record<string, Visual[]> = {
  151: [
    {
      kind: 'timeline', title: 'It happened, and it is finished',
      marks: [
        { text: 'My laptop *stopped* working.', at: 12, pose: 'sad', label: 'last week' },
        { text: 'I *took* it to a shop.', at: 30, pose: 'walk', label: 'two days ago' },
        { text: 'They *fixed* it in an hour.', at: 42, pose: 'happy', label: 'yesterday' },
      ],
    },
    {
      kind: 'order', title: '“Did” takes the past',
      rows: [
        { name: '+', words: [{ text: 'She', role: 'subject', key: 'she' }, { text: 'went', role: 'verb', key: 'go' }, { text: 'home', role: 'other', key: 'home' }] },
        { name: '−', words: [{ text: 'She', role: 'subject', key: 'she' }, { text: 'did not', role: 'helper', key: 'did' }, { text: 'go', role: 'verb', key: 'go' }, { text: 'home', role: 'other', key: 'home' }] },
        { name: '?', words: [{ text: 'Did', role: 'helper', key: 'did' }, { text: 'she', role: 'subject', key: 'she' }, { text: 'go', role: 'verb', key: 'go' }, { text: 'home?', role: 'other', key: 'home' }] },
      ],
    },
  ],
  152: [
    {
      kind: 'timeline', title: 'During the action, or after it?',
      marks: [
        { text: 'I *was reading* on the bus.', from: 8, to: 32, pose: 'read', label: 'the long action' },
        { text: 'The bus *passed* my stop.', at: 20, label: 'in the middle' },
        { text: 'I *got* off and *walked* back.', at: 38, pose: 'walk', label: 'after it' },
      ],
    },
  ],
  153: [
    {
      kind: 'timeline', title: 'The story goes back in time',
      marks: [
        { text: 'At home, I *opened* my suitcase.', at: 40, pose: 'sad', label: 'the story is here' },
        { text: 'I *had taken* the wrong one!', at: 16, label: 'earlier' },
        { text: 'Its owner *had been calling* for hours.', from: 20, to: 40, pose: 'phone', label: 'until that moment' },
      ],
    },
  ],
  154: [
    {
      kind: 'scale', title: 'From never to always', low: 'no days', high: 'every day',
      items: [
        { word: 'never', value: 0, text: 'I *never* eat meat.' },
        { word: 'hardly ever', value: 6, text: 'I *hardly ever* watch TV.' },
        { word: 'sometimes', value: 40, text: 'I *sometimes* work at night.' },
        { word: 'often', value: 65, text: 'I *often* walk to work.' },
        { word: 'usually', value: 85, text: 'I *usually* cook dinner.' },
        { word: 'always', value: 100, text: 'I *always* lock the door.' },
      ],
    },
    {
      kind: 'order', title: 'Before the verb, but after “be”',
      rows: [
        { name: 'Main verb', words: [{ text: 'I', role: 'subject', key: 'i' }, { text: 'always', role: 'other', key: 'always' }, { text: 'arrive', role: 'verb', key: 'verb' }, { text: 'early', role: 'other', key: 'early' }] },
        { name: 'Verb be', words: [{ text: 'I', role: 'subject', key: 'i' }, { text: 'am', role: 'verb', key: 'verb' }, { text: 'always', role: 'other', key: 'always' }, { text: 'early', role: 'other', key: 'early' }] },
      ],
    },
  ],
  155: [
    {
      kind: 'timeline', title: 'My old life, my normal life',
      marks: [
        { text: 'I *used to live* near the ocean.', from: 5, to: 32, pose: 'happy', label: 'not true now' },
        { text: 'I *would swim* every morning.', from: 5, to: 32, repeat: true, label: 'an old habit' },
        { text: 'Now I *am used to living* downtown.', from: 42, to: 60, open: true, pose: 'walk', label: 'normal for me now' },
      ],
    },
  ],
  156: [
    {
      kind: 'timeline', title: 'Every night, or right now?',
      marks: [
        { text: 'I *cook* every night.', from: 8, to: 92, repeat: true, pose: 'cook', label: 'a habit' },
        { text: 'Right now, I *am ordering* pizza.', from: 46, to: 54, pose: 'phone', label: 'in progress' },
        { text: 'I *want* extra cheese.', at: 50, pose: 'think', label: 'not an action' },
      ],
    },
  ],
  157: [
    {
      kind: 'timeline', title: 'It started then. It continues now.',
      marks: [
        { text: 'I *bought* this bike two years ago.', at: 18, pose: 'happy', label: 'finished time' },
        { text: 'I *have had* it for two years.', from: 18, to: 50, open: true, label: 'still my bike' },
        { text: 'I *have just washed* it.', at: 48, pose: 'work', label: 'a moment ago' },
      ],
    },
  ],
  158: [
    {
      kind: 'timeline', title: 'How long? How many?',
      marks: [
        { text: 'We *are painting* the house.', from: 47, to: 53, pose: 'work', label: 'only now' },
        { text: 'We *have been painting* since nine.', from: 24, to: 50, open: true, pose: 'work', label: 'how long: since nine' },
        { text: 'We *have painted* three rooms.', at: 47, pose: 'happy', label: 'how many: three' },
      ],
    },
  ],
  159: [
    {
      kind: 'scale', title: 'How fixed is the plan?', low: 'I decide now', high: 'on a timetable',
      items: [
        { word: 'will', value: 5, text: 'The doorbell! *I\'ll get* it.' },
        { word: 'going to', value: 45, text: '*I\'m going to learn* to drive.' },
        { word: 'am / is / are + -ing', value: 70, text: '*I\'m having* lunch with Ana on Friday.' },
        { word: 'present simple', value: 100, text: 'The train *leaves* at 6:15.' },
      ],
    },
  ],
  160: [
    {
      kind: 'timeline', title: 'In progress first, finished later',
      marks: [
        { text: 'At five, I *will be cleaning*.', from: 60, to: 76, pose: 'work', label: 'in progress at five' },
        { text: 'By six, I *will have finished*.', at: 78, pose: 'happy', label: 'done before six' },
        { text: 'When my parents *arrive*, we *will eat*.', at: 90, pose: 'talk', label: 'when + present' },
      ],
    },
  ],
  161: [
    {
      kind: 'timeline', title: 'One story, from past to now',
      marks: [
        { text: 'Nora *had sold* her car.', at: 8, label: 'before the past event' },
        { text: 'Then she *opened* a café.', at: 20, pose: 'happy', label: 'a finished event' },
        { text: 'She *was cooking* when we met.', from: 28, to: 38, pose: 'cook', label: 'in progress then' },
        { text: 'She *has had* the café since 2020.', from: 20, to: 50, open: true, label: 'until now' },
      ],
    },
    {
      kind: 'timeline', title: 'The same story, now and later',
      marks: [
        { text: 'Nora *opens* at seven every day.', from: 30, to: 70, repeat: true, label: 'a habit' },
        { text: 'She *is making* soup right now.', from: 46, to: 54, pose: 'cook', label: 'at this moment' },
        { text: 'She *is going to hire* a cook.', at: 70, pose: 'think', label: 'a plan' },
        { text: 'By summer, she *will have opened* another café.', at: 88, pose: 'happy', label: 'finished by summer' },
      ],
    },
  ],
  162: [
    {
      kind: 'timeline', title: 'Each question points to a time',
      marks: [
        { text: 'What *did* you *study*? I *studied* music.', at: 15, pose: 'read', label: 'a finished time' },
        { text: '*Have* you *taught*? Yes, I *have taught* math.', from: 15, to: 50, label: 'your life until now' },
        { text: 'What *do* you *do*? I *test* games.', from: 34, to: 66, repeat: true, pose: 'work', label: 'your normal work' },
        { text: '*Are* you *going to move*? *I\'m going to stay*.', at: 78, pose: 'think', label: 'your plan' },
      ],
    },
    {
      kind: 'order', title: 'The answer copies the verb',
      rows: [
        { name: 'Question', words: [{ text: 'How long', role: 'question', key: 'time' }, { text: 'have', role: 'helper', key: 'have' }, { text: 'you', role: 'subject', key: 'you' }, { text: 'lived', role: 'verb', key: 'live' }, { text: 'here?', role: 'other', key: 'here' }] },
        { name: 'Answer', words: [{ text: 'I', role: 'subject', key: 'you' }, { text: 'have', role: 'helper', key: 'have' }, { text: 'lived', role: 'verb', key: 'live' }, { text: 'here', role: 'other', key: 'here' }, { text: 'since May', role: 'other', key: 'time' }] },
      ],
    },
  ],
  301: [
    {
      kind: 'flow', title: 'Who does it? Who receives it?',
      steps: [
        { from: 'Ana', icon: 'person', action: 'calls', to: 'Leo', toIcon: 'person', text: '*She* calls *him*.', focus: 'from' },
        { from: 'Leo', icon: 'person', action: 'calls', to: 'Ana', toIcon: 'person', text: '*He* calls *her*.', focus: 'from' },
        { from: 'Leo', icon: 'person', action: 'sees', to: 'Leo', toIcon: 'person', text: '*He* sees *himself* in the mirror.', focus: 'from' },
      ],
    },
    {
      kind: 'scene', title: 'Look at the owner',
      items: [
        { picture: 'woman-dog', text: 'Ana walks *her* dog.' },
        { picture: 'man-dog', text: 'Leo walks *his* dog.' },
        { picture: 'dog-bowl', text: 'The dog eats *its* food.' },
      ],
    },
  ],
  302: [
    {
      kind: 'scene', title: 'English says be, not have',
      items: [
        { picture: 'person-hungry', text: 'Leo *is* hungry.' },
        { picture: 'person-cold', text: 'Ana *is* cold.' },
        { picture: 'birthday-one', text: 'The baby *is* one year old.' },
        { picture: 'person-right', text: 'She *is* right.' },
      ],
    },
    {
      kind: 'scene', title: 'What can you find there?',
      items: [
        { picture: 'room-one-chair', text: '*There is* one chair.' },
        { picture: 'room-three-chairs', text: '*There are* three chairs.' },
      ],
    },
  ],
  303: [
    {
      kind: 'scene', title: 'A new one, that one, all',
      items: [
        { picture: 'dog-new', text: '*A* dog is at the door.' },
        { picture: 'dog-known', text: '*The* dog has my shoe!' },
        { picture: 'dogs-all', text: '*Dogs* sleep a lot.' },
      ],
    },
  ],
  304: [
    {
      kind: 'scene', title: 'Can you count it in English?',
      items: [
        { picture: 'eggs-numbered', text: 'How *many* eggs do we need?' },
        { picture: 'milk-jug', text: 'How *much* milk do we need?' },
        { picture: 'chairs-numbered', text: 'We bought three *chairs*.' },
        { picture: 'furniture-group', text: 'We bought *some furniture*.' },
      ],
    },
  ],
  305: [
    {
      kind: 'timeline', title: 'Every day, or in progress now',
      marks: [
        { text: 'I *cook* every night.', from: 8, to: 92, repeat: true, label: 'every night' },
        { text: 'I *am cooking* right now.', from: 46, to: 54, pose: 'cook', label: 'right now' },
        { text: 'I *am reading* a long book.', from: 34, to: 66, pose: 'read', label: 'these days' },
      ],
    },
  ],
  306: [
    {
      kind: 'timeline', title: 'The old habit stopped',
      marks: [
        { text: 'I *used to run* every morning.', from: 4, to: 28, repeat: true, pose: 'run', label: 'not now' },
        { text: 'One day, I *hurt* my knee.', at: 32, pose: 'sad', label: 'one event, finished' },
        { text: 'Now I *usually walk*.', from: 40, to: 88, repeat: true, pose: 'walk', label: 'a habit today' },
      ],
    },
  ],
  307: [
    {
      kind: 'scene', title: 'New idea, or already coming?',
      items: [
        { picture: 'phone-rings', text: '*I\'ll answer* it!' },
        { picture: 'paint-plan', text: '*I\'m going to paint* on Saturday.' },
        { picture: 'think-win', text: 'I think *we\'ll win*.' },
        { picture: 'glass-edge', text: 'Look! That glass *is going to break*.' },
      ],
    },
  ],
  308: [
    {
      kind: 'scale', title: 'Which one is faster?', low: 'slow', high: 'fast',
      items: [
        { word: 'walking', value: 5, text: 'Walking is *not as fast as* a bike.' },
        { word: 'a bike', value: 22, text: 'A bike is *faster than* walking.' },
        { word: 'a car', value: 50, text: 'A car is *much faster than* a bike.' },
        { word: 'a plane', value: 97, text: 'A plane is *the fastest* of all.' },
      ],
    },
  ],
  309: [
    {
      kind: 'order', title: 'First describe it, then name it',
      rows: [
        { name: 'Spanish', words: [{ text: 'un', role: 'other', key: 'a' }, { text: 'gato', role: 'object', key: 'cat' }, { text: 'negro', role: 'other', key: 'black' }, { text: 'enorme', role: 'other', key: 'huge' }] },
        { name: 'English', words: [{ text: 'a', role: 'other', key: 'a' }, { text: 'huge', role: 'other', key: 'huge' }, { text: 'black', role: 'other', key: 'black' }, { text: 'cat', role: 'object', key: 'cat' }] },
      ],
    },
    {
      kind: 'order', title: 'Always: before verbs, but after be',
      rows: [
        { name: 'Most verbs', words: [{ text: 'She', role: 'subject', key: 'she' }, { text: 'always', role: 'other', key: 'always' }, { text: 'drinks', role: 'verb', key: 'verb' }, { text: 'tea.', role: 'object' }] },
        { name: 'Be', words: [{ text: 'She', role: 'subject', key: 'she' }, { text: 'is', role: 'verb', key: 'verb' }, { text: 'always', role: 'other', key: 'always' }, { text: 'busy.', role: 'object' }] },
      ],
    },
  ],
  310: [
    {
      kind: 'scene', title: 'One cat, six small words',
      items: [
        { picture: 'cat-in', text: 'The cat is *in* the bag.' },
        { picture: 'cat-on', text: 'The cat is *on* the sofa.' },
        { picture: 'cat-at', text: 'The cat is *at* the door.' },
        { picture: 'cat-into', text: 'It walks *into* the house.' },
        { picture: 'cat-through', text: 'It jumps *through* the window.' },
        { picture: 'cat-across', text: 'It runs *across* the street.' },
      ],
    },
    {
      kind: 'scale', title: 'From an hour to a month', low: 'short', high: 'long',
      items: [
        { word: 'at + hour', value: 5, text: 'Dinner is *at* eight.' },
        { word: 'on + day', value: 40, text: 'The party is *on* Friday.' },
        { word: 'in + month', value: 95, text: 'My birthday is *in* June.' },
      ],
    },
  ],
  311: [
    {
      kind: 'scene', title: 'Forbidden, or your choice?',
      items: [
        { picture: 'pool-forbidden', text: 'You *must not swim* here.' },
        { picture: 'pool-choice', text: 'You *don\'t have to swim*. Just relax!' },
      ],
    },
    {
      kind: 'scale', title: 'How necessary is it?', low: 'not necessary', high: 'necessary',
      items: [
        { word: 'don\'t have to', value: 3, text: 'You *don\'t have to cook*. We have pizza.' },
        { word: 'should', value: 55, text: 'You *should sleep* more.' },
        { word: 'have to', value: 97, text: 'I *have to pay* the rent today.' },
      ],
    },
  ],
  312: [
    {
      kind: 'order', title: 'Be goes before the subject',
      rows: [
        { name: 'Sentence', words: [{ text: 'The bus', role: 'subject', key: 'bus' }, { text: 'is', role: 'verb', key: 'is' }, { text: 'late.', role: 'other', key: 'late' }] },
        { name: 'Yes or no?', words: [{ text: 'Is', role: 'verb', key: 'is' }, { text: 'the bus', role: 'subject', key: 'bus' }, { text: 'late?', role: 'other', key: 'late' }] },
        { name: 'Why?', words: [{ text: 'Why', role: 'question' }, { text: 'is', role: 'verb', key: 'is' }, { text: 'the bus', role: 'subject', key: 'bus' }, { text: 'late?', role: 'other', key: 'late' }] },
      ],
    },
    {
      kind: 'order', title: 'Other verbs need do',
      rows: [
        { name: 'Sentence', words: [{ text: 'They', role: 'subject', key: 'they' }, { text: 'eat', role: 'verb', key: 'eat' }, { text: 'at noon.', role: 'other', key: 'time' }] },
        { name: 'Yes or no?', words: [{ text: 'Do', role: 'helper', key: 'do' }, { text: 'they', role: 'subject', key: 'they' }, { text: 'eat', role: 'verb', key: 'eat' }, { text: 'at noon?', role: 'other', key: 'time' }] },
        { name: 'When?', words: [{ text: 'When', role: 'question', key: 'time' }, { text: 'do', role: 'helper', key: 'do' }, { text: 'they', role: 'subject', key: 'they' }, { text: 'eat?', role: 'verb', key: 'eat' }] },
      ],
    },
  ],
  313: [
    {
      kind: 'timeline', title: 'A short event in the middle',
      marks: [
        { text: 'We *were talking* in the garden.', from: 10, to: 38, pose: 'talk', label: 'in progress' },
        { text: 'Suddenly, it *started* to rain.', at: 26, label: 'one short event' },
      ],
    },
    {
      kind: 'timeline', title: 'A habit is not “in progress”',
      marks: [
        { text: 'As a child, I *played* chess every Sunday.', from: 5, to: 30, repeat: true, pose: 'happy', label: 'again and again' },
        { text: 'At noon yesterday, I *was playing* chess.', from: 39, to: 46, pose: 'think', label: 'in progress at noon' },
      ],
    },
  ],
  314: [
    {
      kind: 'timeline', title: 'Then and now are connected',
      marks: [
        { text: 'I *met* Sara in college.', at: 15, pose: 'talk', label: 'finished time' },
        { text: 'I *have known* her since then.', from: 15, to: 50, open: true, pose: 'happy', label: 'still true now' },
        { text: 'We *have been running* together since May.', from: 34, to: 50, open: true, pose: 'run', label: 'since May' },
        { text: 'We *have run* two races.', at: 46, label: 'result: two races' },
      ],
    },
  ],
  315: [
    {
      kind: 'timeline', title: 'What happened before I woke up',
      marks: [
        { text: 'I *woke up* very late.', at: 40, pose: 'sad', label: 'the story is here' },
        { text: 'My brother *had eaten* my breakfast.', at: 28, label: 'before that' },
        { text: 'My alarm *had been ringing* for an hour.', from: 18, to: 40, label: 'until that moment' },
      ],
    },
  ],
  316: [
    {
      kind: 'timeline', title: 'Still busy, or already finished?',
      marks: [
        { text: 'At noon, we *will be packing* boxes.', from: 60, to: 78, pose: 'work', label: 'in progress at noon' },
        { text: 'By three, we *will have filled* the truck.', at: 84, pose: 'happy', label: 'finished before three' },
      ],
    },
    {
      kind: 'timeline', title: '“Until” continues. “By” is a limit.',
      marks: [
        { text: 'I *will be* in Lima *until Friday*.', from: 50, to: 85, pose: 'stand', label: 'every day to Friday' },
        { text: 'I *will send* the photos *by Friday*.', at: 78, pose: 'phone', label: 'Friday or before' },
      ],
    },
  ],
  317: [
    {
      kind: 'timeline', title: 'Always true, or maybe tomorrow?',
      marks: [
        { text: 'If I *skip* breakfast, I *get* angry.', from: 8, to: 92, repeat: true, pose: 'sad', label: 'every time' },
        { text: 'If I *miss* the bus, I *will walk*.', at: 72, pose: 'walk', label: 'maybe tomorrow' },
      ],
    },
    {
      kind: 'order', title: '“Will” stays away from “if”',
      rows: [
        { name: '“If” first: comma', words: [{ text: 'If', role: 'other', key: 'if' }, { text: 'it rains,', role: 'verb', key: 'r' }, { text: 'we', role: 'subject', key: 'we' }, { text: 'will', role: 'helper', key: 'will' }, { text: 'stay home', role: 'verb', key: 's' }] },
        { name: '“If” second: no comma', words: [{ text: 'We', role: 'subject', key: 'we' }, { text: 'will', role: 'helper', key: 'will' }, { text: 'stay home', role: 'verb', key: 's' }, { text: 'if', role: 'other', key: 'if' }, { text: 'it rains', role: 'verb', key: 'r' }] },
      ],
    },
  ],
  318: [
    {
      kind: 'timeline', title: 'Imagine another today, another past',
      marks: [
        { text: 'I live in a small apartment.', at: 50, pose: 'stand', label: 'real, now' },
        { text: 'If I *had* a garden, I *would grow* tomatoes.', at: 50, unreal: true, pose: 'happy', label: 'imagined, now' },
        { text: 'I did not study, and I failed.', at: 20, pose: 'sad', label: 'real, last year' },
        { text: 'If I *had studied*, I *would have passed*.', at: 20, unreal: true, pose: 'happy', label: 'imagined, last year' },
      ],
    },
  ],
  319: [
    {
      kind: 'flow', title: 'The sentence starts with the thing',
      steps: [
        { from: 'Mia', icon: 'person', action: 'baked', to: 'this cake', toIcon: 'thing', text: 'Mia *baked* this cake.', focus: 'from' },
        { from: 'Mia', icon: 'person', action: 'baked', to: 'this cake', toIcon: 'thing', text: 'This cake *was baked by* Mia.', focus: 'to' },
        { from: 'somebody', icon: 'unknown', action: 'baked', to: 'this cake', toIcon: 'thing', text: 'This cake *was baked* this morning.', focus: 'to' },
      ],
    },
  ],
  320: [
    {
      kind: 'order', title: 'The words change when you report',
      rows: [
        { name: 'Her words', words: [{ text: 'I', role: 'subject', key: 'i' }, { text: 'will', role: 'helper', key: 'will' }, { text: 'leave', role: 'verb', key: 'l' }, { text: 'tomorrow', role: 'other', key: 't' }] },
        { name: 'You report them', words: [{ text: 'She said', role: 'other' }, { text: 'she', role: 'subject', key: 'i' }, { text: 'would', role: 'helper', key: 'will' }, { text: 'leave', role: 'verb', key: 'l' }, { text: 'the next day', role: 'other', key: 't' }] },
      ],
    },
    {
      kind: 'order', title: 'A reported question loses “do”',
      rows: [
        { name: 'His question', words: [{ text: 'Where', role: 'question', key: 'where' }, { text: 'do', role: 'helper' }, { text: 'you', role: 'subject', key: 'you' }, { text: 'work?', role: 'verb', key: 'work' }] },
        { name: 'You report it', words: [{ text: 'He asked me', role: 'other' }, { text: 'where', role: 'question', key: 'where' }, { text: 'I', role: 'subject', key: 'you' }, { text: 'worked', role: 'verb', key: 'work' }] },
      ],
    },
  ],
  321: [
    {
      kind: 'timeline', title: 'Stop an action, or start one?',
      marks: [
        { text: 'Leo *stopped buying* coffee. Now he makes it.', from: 5, to: 30, repeat: true, label: 'no more buying' },
        { text: 'On her way, Ana *stopped to buy* coffee.', at: 42, pose: 'happy', label: 'first stop, then buy' },
      ],
    },
    {
      kind: 'flow', title: 'Who wants it? Who does it?',
      steps: [
        { from: 'Mom', icon: 'person', action: 'wants to cook', to: 'dinner', toIcon: 'thing', text: 'Mom *wants to cook*. Mom cooks.', focus: 'from' },
        { from: 'Mom', icon: 'person', action: 'wants … to cook', to: 'me', toIcon: 'person', text: 'Mom *wants me to cook*. I cook.', focus: 'from' },
      ],
    },
  ],
  322: [
    {
      kind: 'order', title: '“That” takes the place of “it”',
      rows: [
        { name: 'Two sentences', words: [{ text: 'The lamp', role: 'subject', key: 'lamp' }, { text: 'broke.', role: 'verb', key: 'broke' }, { text: 'I', role: 'subject', key: 'i' }, { text: 'bought', role: 'verb', key: 'bought' }, { text: 'it.', role: 'object', key: 'it' }] },
        { name: 'One sentence', words: [{ text: 'The lamp', role: 'subject', key: 'lamp' }, { text: 'that', role: 'object', key: 'it' }, { text: 'I', role: 'subject', key: 'i' }, { text: 'bought', role: 'verb', key: 'bought' }, { text: 'broke', role: 'verb', key: 'broke' }] },
      ],
    },
    {
      kind: 'scene', title: 'Which brother, or my only brother?',
      items: [
        { picture: 'three-brothers-one-cooks', text: 'My brother *who cooks* is Leo.' },
        { picture: 'only-brother-cooks', text: 'My brother, *who cooks*, is Leo.' },
      ],
    },
  ],
  323: [
    {
      kind: 'order', title: 'With “pick up,” “them” goes inside',
      rows: [
        { name: 'Right', words: [{ text: 'Pick', role: 'verb', key: 'pick' }, { text: 'up', role: 'verb', key: 'up' }, { text: 'your toys', role: 'object', key: 'toys' }] },
        { name: 'Right too', words: [{ text: 'Pick', role: 'verb', key: 'pick' }, { text: 'your toys', role: 'object', key: 'toys' }, { text: 'up', role: 'verb', key: 'up' }] },
        { name: 'With “them”: only this', words: [{ text: 'Pick', role: 'verb', key: 'pick' }, { text: 'them', role: 'object', key: 'toys' }, { text: 'up', role: 'verb', key: 'up' }] },
      ],
    },
    {
      kind: 'scene', title: 'The small word changes the meaning',
      items: [
        { picture: 'look-for-shoe', text: 'I am *looking for* my shoe.' },
        { picture: 'look-after-baby', text: 'I am *looking after* my niece.' },
        { picture: 'look-up-word', text: 'I am *looking up* a word.' },
      ],
    },
  ],
  324: [
    {
      kind: 'scale', title: 'Who is at the door?', low: 'not possible', high: 'completely sure',
      items: [
        { word: 'can\'t be', value: 5, text: 'It *can\'t be* Dad. He has a key.' },
        { word: 'might be', value: 50, text: 'It *might be* a neighbor.' },
        { word: 'must be', value: 95, text: 'It *must be* Ana. I hear her laugh.' },
        { word: 'is', value: 100, text: 'It *is* Ana. I can see her!' },
      ],
    },
  ],
  325: [
    {
      kind: 'timeline', title: 'Good ideas that did not happen',
      marks: [
        { text: 'I *should have charged* my phone.', at: 14, unreal: true, pose: 'phone', label: 'but I didn\'t' },
        { text: 'I *could have borrowed* a charger.', at: 25, unreal: true, pose: 'talk', label: 'but I didn\'t' },
        { text: 'My phone died during the call.', at: 38, pose: 'sad', label: 'this really happened' },
      ],
    },
    {
      kind: 'scale', title: 'The fish disappeared. Who ate it?', low: 'not possible', high: 'completely sure',
      items: [
        { word: 'couldn\'t have', value: 5, text: 'The baby *couldn\'t have eaten* it.' },
        { word: 'might have', value: 50, text: 'The dog *might have eaten* it.' },
        { word: 'must have', value: 95, text: 'The cat *must have eaten* it.' },
      ],
    },
  ],
  326: [
    {
      kind: 'order', title: 'Inside another question, normal order',
      rows: [
        { name: 'Direct', words: [{ text: 'Where', role: 'question', key: 'where' }, { text: 'is', role: 'verb', key: 'is' }, { text: 'the pharmacy?', role: 'subject', key: 'pharmacy' }] },
        { name: 'Indirect', words: [{ text: 'Do you know', role: 'other' }, { text: 'where', role: 'question', key: 'where' }, { text: 'the pharmacy', role: 'subject', key: 'pharmacy' }, { text: 'is?', role: 'verb', key: 'is' }] },
      ],
    },
    {
      kind: 'flow', title: 'Who helped? Who got help?',
      steps: [
        { from: 'who?', icon: 'unknown', action: 'helped', to: 'you', toIcon: 'person', text: '*Who helped* you?', focus: 'from' },
        { from: 'you', icon: 'person', action: 'helped', to: 'who?', toIcon: 'unknown', text: '*Who did you help*?', focus: 'to' },
      ],
    },
  ],
  327: [
    {
      kind: 'timeline', title: 'Imagined past, imagined now',
      marks: [
        { text: 'I *left* my umbrella at home.', at: 22, pose: 'walk', label: 'real, this morning' },
        { text: 'If I *had brought* it,', at: 22, unreal: true, pose: 'happy', label: 'imagined, this morning' },
        { text: 'I *would be* dry now.', at: 50, unreal: true, pose: 'happy', label: 'imagined, now' },
      ],
    },
    {
      kind: 'timeline', title: 'Imagined always, imagined past',
      marks: [
        { text: 'Sam *is not* careful.', from: 5, to: 85, open: true, pose: 'stand', label: 'real, always' },
        { text: 'If he *were* careful,', from: 5, to: 85, open: true, unreal: true, pose: 'think', label: 'imagined, always' },
        { text: 'he *would have locked* the door.', at: 30, unreal: true, pose: 'stand', label: 'imagined, last night' },
      ],
    },
  ],
  328: [
    {
      kind: 'order', title: '“If” leaves, “had” goes first',
      rows: [
        { name: 'With “if”', words: [{ text: 'If', role: 'other' }, { text: 'I', role: 'subject', key: 'i' }, { text: 'had', role: 'helper', key: 'h' }, { text: 'seen it,', role: 'verb', key: 's' }, { text: 'I\'d have called.', role: 'other', key: 'c' }] },
        { name: 'Formal, no “if”', words: [{ text: 'Had', role: 'helper', key: 'h' }, { text: 'I', role: 'subject', key: 'i' }, { text: 'seen it,', role: 'verb', key: 's' }, { text: 'I\'d have called.', role: 'other', key: 'c' }] },
      ],
    },
  ],
  329: [
    {
      kind: 'order', title: '“Never” pulls the helper forward',
      rows: [
        { name: 'Normal', words: [{ text: 'I', role: 'subject', key: 'i' }, { text: 'have', role: 'helper', key: 'have' }, { text: 'never', role: 'other', key: 'never' }, { text: 'eaten', role: 'verb', key: 'eaten' }, { text: 'better soup.', role: 'object', key: 'soup' }] },
        { name: 'Dramatic', words: [{ text: 'Never', role: 'other', key: 'never' }, { text: 'have', role: 'helper', key: 'have' }, { text: 'I', role: 'subject', key: 'i' }, { text: 'eaten', role: 'verb', key: 'eaten' }, { text: 'better soup.', role: 'object', key: 'soup' }] },
      ],
    },
    {
      kind: 'order', title: 'No helper? Add do, does or did',
      rows: [
        { name: 'Normal', words: [{ text: 'She', role: 'subject', key: 'she' }, { text: 'rarely', role: 'other', key: 'rarely' }, { text: 'takes', role: 'verb', key: 'take' }, { text: 'a day off.', role: 'object', key: 'day' }] },
        { name: 'Dramatic', words: [{ text: 'Rarely', role: 'other', key: 'rarely' }, { text: 'does', role: 'helper' }, { text: 'she', role: 'subject', key: 'she' }, { text: 'take', role: 'verb', key: 'take' }, { text: 'a day off.', role: 'object', key: 'day' }] },
      ],
    },
  ],
  330: [
    {
      kind: 'order', title: 'Cut the sentence, choose the focus',
      rows: [
        { name: 'No focus', words: [{ text: 'The dog', role: 'subject', key: 'dog' }, { text: 'broke', role: 'verb', key: 'broke' }, { text: 'the lamp.', role: 'object', key: 'lamp' }] },
        { name: 'Focus: the dog', words: [{ text: 'It was', role: 'other' }, { text: 'the dog', role: 'subject', key: 'dog' }, { text: 'that', role: 'other' }, { text: 'broke', role: 'verb', key: 'broke' }, { text: 'the lamp.', role: 'object', key: 'lamp' }] },
        { name: 'Focus: the lamp', words: [{ text: 'What', role: 'other' }, { text: 'the dog', role: 'subject', key: 'dog' }, { text: 'broke', role: 'verb', key: 'broke' }, { text: 'was', role: 'other' }, { text: 'the lamp.', role: 'object', key: 'lamp' }] },
      ],
    },
  ],
  331: [
    {
      kind: 'timeline', title: 'Same time, or one first',
      marks: [
        { text: '*Cooking* dinner,', from: 26, to: 44, pose: 'cook', label: 'same time' },
        { text: 'I burned my hand.', at: 35, pose: 'sad', label: 'same time' },
        { text: '*Having washed* the dishes,', at: 18, pose: 'work', label: 'first' },
        { text: 'we watched a movie.', at: 38, pose: 'happy', label: 'then' },
      ],
    },
    {
      kind: 'scene', title: 'Who is walking home?',
      items: [
        { picture: 'person-walking-rain', text: '*Walking* home, *I* got wet. ✓' },
        { picture: 'cloud-walking-home', text: 'Walking home, *the rain* started. ✗' },
      ],
    },
  ],
  332: [
    {
      kind: 'flow', title: 'Who really does the job?',
      steps: [
        { from: 'I', icon: 'person', action: 'cleaned', to: 'the windows', toIcon: 'thing', text: 'I *cleaned* the windows.', focus: 'from' },
        { from: 'I', icon: 'person', action: 'asked or paid', to: 'Rosa', toIcon: 'person', text: 'I *had Rosa clean* the windows.', focus: 'from' },
        { from: 'Another person', icon: 'unknown', action: 'cleaned', to: 'the windows', toIcon: 'thing', text: 'I *had* the windows *cleaned*.' },
      ],
    },
    {
      kind: 'scale', title: 'Can the other person say no?', low: 'No choice', high: 'Free to choose',
      items: [
        { word: 'make', value: 5, text: 'My mom *made me clean* my room.' },
        { word: 'have', value: 40, text: 'I *had the plumber check* the sink.' },
        { word: 'get … to', value: 65, text: 'I *got my friend to drive*.' },
        { word: 'let', value: 95, text: 'She *let me pick* the movie.' },
      ],
    },
  ],
  333: [
    {
      kind: 'timeline', title: 'Real life, and the wish',
      marks: [
        { text: 'I *live* far from the beach.', at: 50, pose: 'sad', label: 'real, now' },
        { text: 'I *wish I lived* near it.', at: 50, unreal: true, pose: 'happy', label: 'imagined, now' },
        { text: 'I *forgot* her birthday.', at: 22, pose: 'sad', label: 'real, last week' },
        { text: 'I *wish I had remembered* it.', at: 22, unreal: true, pose: 'happy', label: 'imagined, last week' },
      ],
    },
  ],
  334: [
    {
      kind: 'order', title: 'After “suggest that,” no “-s”',
      rows: [
        { name: 'A fact', words: [{ text: 'Leo', role: 'subject', key: 'leo' }, { text: 'takes', role: 'verb', key: 'take' }, { text: 'the bus.', role: 'object', key: 'bus' }] },
        { name: 'A request today', words: [{ text: 'I suggest that', role: 'other', key: 'suggest' }, { text: 'Leo', role: 'subject', key: 'leo' }, { text: 'take', role: 'verb', key: 'take' }, { text: 'the bus.', role: 'object', key: 'bus' }] },
        { name: 'A request yesterday', words: [{ text: 'I suggested that', role: 'other', key: 'suggest' }, { text: 'Leo', role: 'subject', key: 'leo' }, { text: 'take', role: 'verb', key: 'take' }, { text: 'the bus.', role: 'object', key: 'bus' }] },
      ],
    },
  ],
  335: [
    {
      kind: 'order', title: 'Take the helper from the question',
      rows: [
        { name: 'Ana says', words: [{ text: 'I', role: 'subject', key: 'ana' }, { text: 'went', role: 'verb', key: 'go' }, { text: 'home early.', role: 'other', key: 'home' }] },
        { name: 'The question', words: [{ text: 'Did', role: 'helper', key: 'did' }, { text: 'you', role: 'subject', key: 'ana' }, { text: 'go', role: 'verb', key: 'go' }, { text: 'home early?', role: 'other', key: 'home' }] },
        { name: 'You did it too', words: [{ text: 'So', role: 'other' }, { text: 'did', role: 'helper', key: 'did' }, { text: 'I.', role: 'subject' }] },
      ],
    },
    {
      kind: 'scale', title: 'Between “no” and “yes”', low: 'No', high: 'Yes',
      items: [
        { word: 'No', value: 0, text: '“Is the bank open?” “*No*.”' },
        { word: 'I don\'t think so', value: 25, text: '“Is the bank open?” “*I don\'t think so*.”' },
        { word: 'I think so', value: 75, text: '“Is the bank open?” “*I think so*.”' },
        { word: 'Yes', value: 100, text: '“Is the bank open?” “*Yes*.”' },
      ],
    },
  ],
  336: [
    {
      kind: 'scene', title: 'How do the two ideas connect?',
      items: [
        { picture: 'cold-city-hot-city', text: 'My city is cold, *whereas* yours is hot.' },
        { picture: 'tiny-nice-room', text: 'My apartment is nice, *albeit* tiny.' },
        { picture: 'store-open-snow', text: '*Notwithstanding* the snow, the store opened.' },
        { picture: 'keys-with-condition', text: 'Take the car, *provided that* you drive slowly.' },
        { picture: 'sleeping-phone-exception', text: 'I will stay in bed *unless* you call.' },
      ],
    },
  ],
  337: [
    {
      kind: 'order', title: 'Place first, person last',
      rows: [
        { name: 'Normal', words: [{ text: 'An old man', role: 'subject', key: 'man' }, { text: 'sat', role: 'verb', key: 'sat' }, { text: 'by the door.', role: 'other', key: 'door' }] },
        { name: 'In a story', words: [{ text: 'By the door', role: 'other', key: 'door' }, { text: 'sat', role: 'verb', key: 'sat' }, { text: 'an old man.', role: 'subject', key: 'man' }] },
      ],
    },
    {
      kind: 'order', title: '“It” goes before the verb',
      rows: [
        { name: 'With a noun', words: [{ text: 'Here', role: 'other', key: 'here' }, { text: 'comes', role: 'verb', key: 'comes' }, { text: 'the pizza!', role: 'subject', key: 'pizza' }] },
        { name: 'With a pronoun', words: [{ text: 'Here', role: 'other', key: 'here' }, { text: 'it', role: 'subject', key: 'pizza' }, { text: 'comes!', role: 'verb', key: 'comes' }] },
      ],
    },
  ],
  341: [
    {
      kind: 'timeline', title: 'Usually, or right now?',
      marks: [
        { text: 'What *do* you *cook* on Sundays?', from: 8, to: 92, repeat: true, label: 'every Sunday' },
        { text: 'What *are* you *cooking*? It smells good!', from: 45, to: 55, pose: 'cook', label: 'right now' },
      ],
    },
    {
      kind: 'order', title: 'The -s moves to “does”',
      rows: [
        { name: 'Sentence', words: [{ text: 'Ana', role: 'subject', key: 'ana' }, { text: 'work', role: 'verb', key: 'work' }, { text: '-s', role: 'helper', key: 's' }, { text: 'at night', role: 'other', key: 'night' }] },
        { name: 'Question', words: [{ text: 'Does', role: 'helper', key: 's' }, { text: 'Ana', role: 'subject', key: 'ana' }, { text: 'work', role: 'verb', key: 'work' }, { text: 'at night?', role: 'other', key: 'night' }] },
      ],
    },
  ],
  342: [
    {
      kind: 'timeline', title: 'Old habit, long action, or event?',
      marks: [
        { text: '*Did* you *use to walk* to school?', from: 2, to: 16, repeat: true, pose: 'walk', label: 'an old habit' },
        { text: 'What *were* you *doing* when it rang?', from: 24, to: 38, pose: 'read', label: 'in progress' },
        { text: '*Did* you *answer* the phone?', at: 40, pose: 'phone', label: 'one finished event' },
      ],
    },
    {
      kind: 'order', title: '“Did” takes the past',
      rows: [
        { name: 'Sentence', words: [{ text: 'You', role: 'subject', key: 'you' }, { text: 'call', role: 'verb', key: 'call' }, { text: '-ed', role: 'helper', key: 'past' }, { text: 'the bank', role: 'object', key: 'bank' }] },
        { name: 'Question', words: [{ text: 'Did', role: 'helper', key: 'past' }, { text: 'you', role: 'subject', key: 'you' }, { text: 'call', role: 'verb', key: 'call' }, { text: 'the bank?', role: 'object', key: 'bank' }] },
      ],
    },
  ],
  343: [
    {
      kind: 'timeline', title: 'Before, on that day, until now',
      marks: [
        { text: '*Had* you *lived* alone before that?', from: 4, to: 22, label: 'before you moved' },
        { text: '*When did* you *move* to this street?', at: 22, pose: 'walk', label: 'the day you moved' },
        { text: '*How long have* you *lived* on this street?', from: 22, to: 50, open: true, pose: 'stand', label: 'until now' },
      ],
    },
  ],
  344: [
    {
      kind: 'scale', title: 'How decided is it already?', low: 'Still open', high: 'Already fixed',
      items: [
        { word: 'should I', value: 5, text: '*Should I* cook tonight?' },
        { word: 'will you', value: 20, text: '*Will you* carry this for me?' },
        { word: 'are you going to', value: 65, text: '*Are you going to* paint the kitchen?' },
        { word: 'are you + -ing', value: 85, text: '*Are you having* lunch with Leo today?' },
        { word: 'does it', value: 100, text: 'What time *does* the museum *open* tomorrow?' },
      ],
    },
  ],
  345: [
    {
      kind: 'timeline', title: 'Count the time until which moment?',
      marks: [
        { text: 'How long *had* you *been waiting* when she came?', from: 8, to: 25, pose: 'wait', label: 'until she came' },
        { text: 'How long *have* you *been reading*?', from: 32, to: 50, open: true, pose: 'read', label: 'until now' },
        { text: 'How long *will* you *have been working* by six?', from: 40, to: 78, pose: 'work', label: 'until six' },
      ],
    },
  ],
  346: [
    {
      kind: 'timeline', title: 'By Friday: done before that day',
      marks: [
        { text: '*Will* you *have painted* the room *by* Friday?', from: 54, to: 70, pose: 'work', label: 'done before Friday' },
        { text: '*Will* you *be* busy *until* Friday?', from: 50, to: 80, label: 'continues to Friday' },
        { text: 'The guests arrive on *Friday*.', at: 80, pose: 'happy', label: 'Friday' },
      ],
    },
  ],
  347: [
    {
      kind: 'flow', title: 'Which person is missing?',
      steps: [
        { from: 'Who?', icon: 'unknown', action: 'helped', to: 'Ana', toIcon: 'person', text: '*Who helped* Ana?', focus: 'from' },
        { from: 'Ana', icon: 'person', action: 'helped', to: 'Who?', toIcon: 'unknown', text: '*Who did* Ana *help*?', focus: 'to' },
      ],
    },
  ],
  348: [
    {
      kind: 'order', title: 'The small word stays behind',
      rows: [
        { name: 'Sentence', words: [{ text: 'You', role: 'subject', key: 'you' }, { text: 'are', role: 'helper', key: 'are' }, { text: 'playing', role: 'verb', key: 'play' }, { text: 'with', role: 'other', key: 'with' }, { text: 'Leo', role: 'object', key: 'who' }] },
        { name: 'Question', words: [{ text: 'Who', role: 'question', key: 'who' }, { text: 'are', role: 'helper', key: 'are' }, { text: 'you', role: 'subject', key: 'you' }, { text: 'playing', role: 'verb', key: 'play' }, { text: 'with?', role: 'other', key: 'with' }] },
      ],
    },
  ],
  349: [
    {
      kind: 'order', title: 'The subject goes first again',
      rows: [
        { name: 'Direct', words: [{ text: 'Where', role: 'question', key: 'where' }, { text: 'is', role: 'verb', key: 'is' }, { text: 'the elevator?', role: 'subject', key: 'sub' }] },
        { name: 'Indirect', words: [{ text: 'Do you know', role: 'other' }, { text: 'where', role: 'question', key: 'where' }, { text: 'the elevator', role: 'subject', key: 'sub' }, { text: 'is?', role: 'verb', key: 'is' }] },
      ],
    },
    {
      kind: 'order', title: '“Does” leaves, and -s comes back',
      rows: [
        { name: 'Direct', words: [{ text: 'When', role: 'question', key: 'when' }, { text: 'does', role: 'helper', key: 's' }, { text: 'the pool', role: 'subject', key: 'sub' }, { text: 'open?', role: 'verb', key: 'open' }] },
        { name: 'Indirect', words: [{ text: 'Do you know', role: 'other' }, { text: 'when', role: 'question', key: 'when' }, { text: 'the pool', role: 'subject', key: 'sub' }, { text: 'open', role: 'verb', key: 'open' }, { text: '-s?', role: 'helper', key: 's' }] },
      ],
    },
  ],
  350: [
    {
      kind: 'scene', title: 'You expected yes. Now you doubt.',
      items: [
        { picture: 'expect-likes-fish', text: 'You think: Ana likes fish.' },
        { picture: 'fish-not-touched', text: 'You ask: “*Don\'t you like* fish?”' },
        { picture: 'pushes-fish-away', text: 'She doesn\'t like it: “*No, I don\'t*.”' },
        { picture: 'fish-too-hot', text: 'It\'s only hot: “*Yes, I do*.”' },
      ],
    },
  ],
  351: [
    {
      kind: 'order', title: 'Only the first helper moves',
      rows: [
        { name: 'Sentence', words: [{ text: 'The kitchen', role: 'subject', key: 'sub' }, { text: 'has', role: 'helper', key: 'has' }, { text: 'been', role: 'helper', key: 'been' }, { text: 'cleaned', role: 'verb', key: 'verb' }] },
        { name: 'Question', words: [{ text: 'Has', role: 'helper', key: 'has' }, { text: 'the kitchen', role: 'subject', key: 'sub' }, { text: 'been', role: 'helper', key: 'been' }, { text: 'cleaned?', role: 'verb', key: 'verb' }] },
      ],
    },
  ],
  352: [
    {
      kind: 'order', title: 'Positive sentence, negative tag',
      rows: [
        { name: 'Sentence (+)', words: [{ text: 'Ana', role: 'subject', key: 'sub' }, { text: 'can', role: 'helper', key: 'help' }, { text: 'swim,', role: 'verb' }] },
        { name: 'Tag (−)', words: [{ text: 'can\'t', role: 'helper', key: 'help' }, { text: 'she?', role: 'subject', key: 'sub' }] },
      ],
    },
    {
      kind: 'order', title: 'Negative sentence, positive tag',
      rows: [
        { name: 'Sentence (−)', words: [{ text: 'The kids', role: 'subject', key: 'sub' }, { text: 'haven\'t', role: 'helper', key: 'help' }, { text: 'eaten,', role: 'verb' }] },
        { name: 'Tag (+)', words: [{ text: 'have', role: 'helper', key: 'help' }, { text: 'they?', role: 'subject', key: 'sub' }] },
      ],
    },
  ],
  353: [
    {
      kind: 'flow', title: 'News comes in, a question returns',
      steps: [
        { from: 'Leo', icon: 'person', action: 'tells news', to: 'You', toIcon: 'person', text: '“My sister *is* on TV!”' },
        { from: 'You', icon: 'person', action: 'show surprise', to: 'Leo', toIcon: 'person', text: '“*Is she?* Which channel?”' },
        { from: 'Leo', icon: 'person', action: 'tells more', to: 'You', toIcon: 'person', text: '“Channel six. She\'s singing!”' },
      ],
    },
  ],
  354: [
    {
      kind: 'scale', title: 'What do you believe already?', low: 'I have no idea', high: 'I think I know',
      items: [
        { word: 'new question', value: 5, text: 'Where *are you* going now?' },
        { word: 'yes or no?', value: 45, text: '*Are you* going home?' },
        { word: 'normal order', value: 90, text: '*You\'re* going home?' },
      ],
    },
    {
      kind: 'order', title: 'Put “what” where you got lost',
      rows: [
        { name: 'You hear', words: [{ text: 'The baby', role: 'subject', key: 'sub' }, { text: 'ate', role: 'verb', key: 'verb' }, { text: 'a button', role: 'object', key: 'lost' }] },
        { name: 'You ask', words: [{ text: 'The baby', role: 'subject', key: 'sub' }, { text: 'ate', role: 'verb', key: 'verb' }, { text: 'a what?', role: 'question', key: 'lost' }] },
      ],
    },
  ],
  355: [
    {
      kind: 'order', title: 'Cut words only from the beginning',
      rows: [
        { name: 'Complete', words: [{ text: 'Are', role: 'helper' }, { text: 'you', role: 'subject', key: 'you' }, { text: 'going', role: 'verb', key: 'verb' }, { text: 'home?', role: 'other', key: 'home' }] },
        { name: 'Short', words: [{ text: 'You', role: 'subject', key: 'you' }, { text: 'going', role: 'verb', key: 'verb' }, { text: 'home?', role: 'other', key: 'home' }] },
        { name: 'Shorter', words: [{ text: 'Going', role: 'verb', key: 'verb' }, { text: 'home?', role: 'other', key: 'home' }] },
      ],
    },
  ],
  356: [
    {
      kind: 'scene', title: 'You already know the answer',
      items: [
        { picture: 'no-hands-up', text: '“*Who wants* more homework?” = Nobody.' },
        { picture: 'all-hands-up', text: '“*Who doesn\'t love* pizza?” = Everybody.' },
        { picture: 'easy-shelf', text: '“*How hard can it be?*” = It\'s easy.' },
        { picture: 'mud-on-clean-floor', text: '“*What\'s the point of* cleaning?” = It\'s useless.' },
      ],
    },
  ],
  357: [
    {
      kind: 'timeline', title: 'Look back at another choice',
      marks: [
        { text: 'I *wore* jeans to the wedding.', at: 22, pose: 'sad', label: 'it happened' },
        { text: '*Should* I *have worn* a suit?', at: 22, unreal: true, label: 'the other choice' },
        { text: 'I\'m thinking about it now.', at: 50, pose: 'think', label: 'today' },
      ],
    },
    {
      kind: 'order', title: '“Have” stays with the verb',
      rows: [
        { name: 'Sentence', words: [{ text: 'We', role: 'subject', key: 'sub' }, { text: 'should', role: 'helper', key: 'should' }, { text: 'have', role: 'helper', key: 'have' }, { text: 'waited', role: 'verb', key: 'verb' }] },
        { name: 'Question', words: [{ text: 'Should', role: 'helper', key: 'should' }, { text: 'we', role: 'subject', key: 'sub' }, { text: 'have', role: 'helper', key: 'have' }, { text: 'waited?', role: 'verb', key: 'verb' }] },
      ],
    },
  ],
  358: [
    {
      kind: 'timeline', title: 'Imagine another past or another now',
      marks: [
        { text: 'We *didn\'t call* you yesterday.', at: 28, label: 'what really happened' },
        { text: '*Would* you *have answered if* we *had called*?', at: 28, unreal: true, pose: 'phone', label: 'another yesterday' },
        { text: '*Would* you *answer if* we *called* now?', at: 50, unreal: true, pose: 'phone', label: 'another now' },
      ],
    },
  ],
  359: [
    {
      kind: 'order', title: '“Do you think” goes in second',
      rows: [
        { name: 'Direct', words: [{ text: 'Where', role: 'question', key: 'where' }, { text: 'is', role: 'verb', key: 'is' }, { text: 'my phone?', role: 'subject', key: 'sub' }] },
        { name: 'Opinion', words: [{ text: 'Where', role: 'question', key: 'where' }, { text: 'do you think', role: 'other' }, { text: 'my phone', role: 'subject', key: 'sub' }, { text: 'is?', role: 'verb', key: 'is' }] },
      ],
    },
    {
      kind: 'flow', title: 'Two things missing, one question',
      steps: [
        { from: 'Ana', icon: 'person', action: 'made', to: 'the soup', toIcon: 'thing', text: 'Ana made the soup.' },
        { from: 'Leo', icon: 'person', action: 'made', to: 'the salad', toIcon: 'thing', text: 'Leo made the salad.' },
        { from: 'Who?', icon: 'unknown', action: 'made', to: 'What?', toIcon: 'unknown', text: '*Who made what*?', focus: 'from' },
      ],
    },
  ],
  360: [
    {
      kind: 'scene', title: 'Four questions about your aunt',
      items: [
        { picture: 'aunt-health', text: '“*How is* your aunt?” “Much better.”' },
        { picture: 'aunt-character', text: '“*What\'s* your aunt *like*?” “Funny and kind.”' },
        { picture: 'aunt-appearance', text: '“*What does* she *look like*?” “Curly hair, glasses.”' },
        { picture: 'aunt-tastes', text: '“*What does* she *like*?” “Loud music.”' },
      ],
    },
  ],
  361: [
    {
      kind: 'order', title: 'After “how come”, a normal sentence',
      rows: [
        { name: 'Why', words: [{ text: 'Why', role: 'question', key: 'why' }, { text: 'did', role: 'helper', key: 'past' }, { text: 'Leo', role: 'subject', key: 'sub' }, { text: 'walk', role: 'verb', key: 'verb' }, { text: 'home?', role: 'other', key: 'home' }] },
        { name: 'How come', words: [{ text: 'How come', role: 'question', key: 'why' }, { text: 'Leo', role: 'subject', key: 'sub' }, { text: 'walk', role: 'verb', key: 'verb' }, { text: '-ed', role: 'helper', key: 'past' }, { text: 'home?', role: 'other', key: 'home' }] },
      ],
    },
    {
      kind: 'scale', title: 'What if: possible, or only imagined?', low: 'Only imagined', high: 'Really possible',
      items: [
        { word: 'what if + past', value: 5, text: '*What if* we *lived* on the moon?' },
        { word: 'what if + present', value: 75, text: '*What if* the train *is* late?' },
      ],
    },
  ],
  362: [
    {
      kind: 'flow', title: 'Who is going to do it?',
      steps: [
        { from: 'You', icon: 'person', action: 'close (a favor)', to: 'the door', toIcon: 'thing', text: '*Would you mind closing* the door?' },
        { from: 'I', icon: 'person', action: 'close (with permission)', to: 'the door', toIcon: 'thing', text: '*Would you mind if I closed* the door?' },
        { from: 'I', icon: 'person', action: 'close (an offer)', to: 'the door', toIcon: 'thing', text: '*Would you like me to close* the door?' },
      ],
    },
    {
      kind: 'scale', title: 'More words, more polite', low: 'Polite', high: 'Very polite',
      items: [
        { word: 'could you', value: 25, text: '*Could you feed* the cat?' },
        { word: 'would you mind', value: 60, text: '*Would you mind feeding* the cat?' },
        { word: 'I was wondering', value: 95, text: '*I was wondering if you could feed* the cat.' },
      ],
    },
  ],
  w1: [
    {
      kind: 'timeline', title: 'Every time, or only now',
      marks: [
        { text: 'The app *sends* a report every night.', from: 5, to: 95, repeat: true, label: 'every night' },
        { text: 'I *am testing* the app this week.', from: 42, to: 60, pose: 'work', label: 'this week' },
        { text: 'The baby *is sleeping* right now.', from: 47, to: 53, pose: 'sleep', label: 'right now' },
      ],
    },
  ],
  w2: [
    {
      kind: 'scale', title: 'How strong is the instruction?', low: 'You choose', high: 'No choice',
      items: [
        { word: 'can', value: 10, text: 'You *can skip* this step.' },
        { word: 'should', value: 60, text: 'You *should save* a copy first.' },
        { word: 'need to', value: 90, text: 'You *need to charge* your phone.' },
        { word: 'must', value: 100, text: 'You *must wear* a seat belt.' },
      ],
    },
  ],
  w3: [
    {
      kind: 'timeline', title: 'Finished then, or important now',
      marks: [
        { text: 'I *closed* the ticket on Monday.', at: 22, pose: 'work', label: 'on Monday: finished' },
        { text: 'I *have made* coffee. Do you want some?', at: 44, pose: 'happy', label: 'ready now' },
        { text: 'We *have lived* here since 2022.', from: 15, to: 50, open: true, pose: 'stand', label: 'since 2022' },
      ],
    },
  ],
  w4: [
    {
      kind: 'flow', title: 'Same action, different start',
      steps: [
        { from: 'The server', icon: 'thing', action: 'checks', to: 'the password', toIcon: 'thing', text: 'The server *checks* the password.', focus: 'from' },
        { from: 'the server', icon: 'thing', action: 'checks', to: 'The password', toIcon: 'thing', text: 'The password *is checked* by the server.', focus: 'to' },
        { from: 'Who?', icon: 'unknown', action: 'stole', to: 'My bike', toIcon: 'thing', text: 'My bike *was stolen* last night.', focus: 'to' },
      ],
    },
  ],
  w5: [
    {
      kind: 'timeline', title: 'Every time, or one future day',
      marks: [
        { text: 'If the battery *dies*, the screen *goes* black.', from: 5, to: 95, repeat: true, label: 'every time' },
        { text: 'If it *rains* tomorrow,', at: 66, pose: 'wait', label: 'maybe tomorrow' },
        { text: 'we *will eat* inside.', at: 76, pose: 'happy', label: 'the result' },
      ],
    },
  ],
  w6: [
    {
      kind: 'scale', title: 'Fast, faster, the fastest', low: 'Slow', high: 'Fast',
      items: [
        { word: 'fast', value: 55, text: 'The bus is *fast*.' },
        { word: 'faster', value: 75, text: 'The train is *faster than* the bus.' },
        { word: 'the fastest', value: 100, text: 'The plane is *the fastest*.' },
      ],
    },
    {
      kind: 'scene', title: 'Count it, or measure it?',
      items: [
        { picture: 'fewer-cookies', text: 'There are *fewer cookies* today.' },
        { picture: 'less-coffee', text: 'There is *less coffee* today.' },
      ],
    },
  ],
  w7: [
    {
      kind: 'order', title: '“That” takes the place of “it”',
      rows: [
        { name: 'Two sentences', words: [{ text: 'This is', role: 'other', key: 'this' }, { text: 'an app.', role: 'object', key: 'app' }, { text: 'It', role: 'subject', key: 'it' }, { text: 'counts', role: 'verb', key: 'counts' }, { text: 'my steps.', role: 'object', key: 'steps' }] },
        { name: 'One sentence', words: [{ text: 'This is', role: 'other', key: 'this' }, { text: 'an app', role: 'object', key: 'app' }, { text: 'that', role: 'subject', key: 'it' }, { text: 'counts', role: 'verb', key: 'counts' }, { text: 'my steps.', role: 'object', key: 'steps' }] },
      ],
    },
    {
      kind: 'scene', title: 'Person, thing or place?',
      items: [
        { picture: 'doctor-with-patient', text: 'She is the doctor *who* helped Dad.' },
        { picture: 'kitchen-timer', text: 'A timer is a tool *that* counts minutes.' },
        { picture: 'cafe-couple', text: 'This is the café *where* we met.' },
      ],
    },
  ],
  w8: [
    {
      kind: 'timeline', title: 'A decision, a date, a plan',
      marks: [
        { text: 'The phone! I *will answer* it.', at: 53, pose: 'phone', label: 'I decide now' },
        { text: 'I *am seeing* the dentist on Friday.', at: 68, pose: 'wait', label: 'date and time' },
        { text: 'We *are going to redesign* the app.', at: 85, pose: 'think', label: 'our plan' },
      ],
    },
  ],
  w9: [
    {
      kind: 'scene', title: 'Can you count it?',
      items: [
        { picture: 'three-keys', text: 'I have *three keys*.' },
        { picture: 'information-cloud', text: 'I need *some information*.' },
        { picture: 'one-piece-of-advice', text: 'She gave me *a piece of advice*.' },
        { picture: 'many-children-dogs', text: '*Children* love dogs.' },
      ],
    },
  ],
  w10: [
    {
      kind: 'timeline', title: '“To” often looks forward',
      marks: [
        { text: 'I *enjoy walking* to work.', from: 8, to: 92, repeat: true, pose: 'walk', label: 'I know this activity' },
        { text: 'I *want to learn* French.', at: 72, pose: 'read', label: 'not yet' },
        { text: 'We *plan to hire* a tester.', at: 82, pose: 'talk', label: 'not yet' },
      ],
    },
    {
      kind: 'order', title: 'Two different kinds of “to”',
      rows: [
        { name: '“to” + verb', words: [{ text: 'I', role: 'subject', key: 'i' }, { text: 'want', role: 'verb' }, { text: 'to', role: 'other', key: 'to' }, { text: 'work', role: 'verb', key: 'work' }, { text: 'at night.', role: 'other', key: 'night' }] },
        { name: 'Preposition + -ing', words: [{ text: 'I', role: 'subject', key: 'i' }, { text: 'am used', role: 'verb' }, { text: 'to', role: 'other', key: 'to' }, { text: 'working', role: 'verb', key: 'work' }, { text: 'at night.', role: 'other', key: 'night' }] },
      ],
    },
  ],
  w11: [
    {
      kind: 'timeline', title: 'A past verb, but not past',
      marks: [
        { text: 'I *do not have* a garden.', at: 50, pose: 'sad', label: 'real, now' },
        { text: 'If I *had* one, I *would grow* tomatoes.', at: 50, unreal: true, pose: 'happy', label: 'imagined, now' },
      ],
    },
    {
      kind: 'scale', title: 'Same request, more polite', low: 'Direct', high: 'Very polite',
      items: [
        { word: 'Open…', value: 10, text: '*Open* the window.' },
        { word: 'Can you…?', value: 45, text: '*Can you* open the window?' },
        { word: 'Could you…?', value: 70, text: '*Could you* open the window?' },
        { word: 'Would it be possible to…?', value: 95, text: '*Would it be possible to* open the window?' },
      ],
    },
  ],
  w12: [
    {
      kind: 'timeline', title: 'Before, during and the big moment',
      marks: [
        { text: 'I *had bought* candles that morning.', at: 10, pose: 'walk', label: 'before the story' },
        { text: 'We *were having* dinner', from: 24, to: 42, pose: 'talk', label: 'in progress' },
        { text: 'when the lights *went* out.', at: 33, label: 'the big moment' },
      ],
    },
  ],
  w13: [
    {
      kind: 'timeline', title: 'Tell it later, step back',
      marks: [
        { text: 'Tom: “I *need* a day off.”', at: 25, pose: 'talk', label: 'Tom speaks' },
        { text: 'Tom said he *needed* a day off.', at: 50, pose: 'phone', label: 'you report it' },
      ],
    },
    {
      kind: 'order', title: 'The question loses its question order',
      rows: [
        { name: 'Her question', words: [{ text: 'Can', role: 'helper', key: 'can' }, { text: 'we', role: 'subject', key: 'we' }, { text: 'start', role: 'verb', key: 'start' }, { text: 'early?', role: 'other', key: 'early' }] },
        { name: 'You report it', words: [{ text: 'She asked if', role: 'other' }, { text: 'we', role: 'subject', key: 'we' }, { text: 'could', role: 'helper', key: 'can' }, { text: 'start', role: 'verb', key: 'start' }, { text: 'early.', role: 'other', key: 'early' }] },
      ],
    },
  ],
};

export default String.raw`
## S57 | Data modeling basics | tech
READ:
Before you write a single migration, it is worth spending an hour on the data model. A good model makes features easy to build; a bad one creates problems that last for years.

Data modeling starts with the entities, the main "things" in the business. In an online course platform, for example, the entities might be students, courses, lessons and payments. Each entity becomes a table, and each piece of information about it becomes a column.

Then you define the relationships. A course has many lessons, but a lesson belongs to one course: that is a one-to-many relationship, and it is implemented with a foreign key in the lessons table. A student can enroll in many courses, and a course has many students: that is a many-to-many relationship, which needs a join table, for example enrollments. The join table is also a good place for extra information, such as the enrollment date or the progress.

A common piece of advice is to normalize your data: store each fact in only one place. If the course title is stored in five tables, sooner or later the copies will disagree.

However, normalization is not a religion. Sometimes you will duplicate data on purpose to make an important query faster. The key is to make that decision consciously and to document it.
Q: How is a one-to-many relationship usually implemented? | With a join table between the two tables | *With a foreign key in the "many" table | With a foreign key in the "one" table
Q: Why does the text recommend storing each fact in only one place? | Because important queries become faster | *Because copies will disagree sooner or later | Because duplicated data is never useful
OPEN: Describe the relationship between students and courses, and how you would implement it. => It is a many-to-many relationship: a student can enroll in many courses, and a course has many students. I would implement it with a join table called enrollments, which can also store the date and the progress.
V: entity | entidad | a main "thing" in the business that you store data about | Student and Course are entities.
V: relationship | relación | how two entities are connected | A course has a one-to-many relationship with lessons.
V: to belong to | pertenecer a | to be part of or owned by something | Each lesson belongs to one course.
V: to enroll | inscribirse | to officially join a course | She enrolled in three courses.
V: join table | tabla intermedia | a table that connects two tables in a many-to-many relationship | Enrollments is a join table.
V: on purpose | a propósito | intentionally, not by accident | We duplicated that column on purpose.
ERR: Can you give me {an advice|some advice} about the data model? // You cannot count advice. Say "some advice".
ERR: We store the {informations|information} about payments in a separate table. // Information has no plural. No -s.
ERR: {Most of students|Most students} prefer short lessons. // For people in general: "most students" (no "of")
ERR: A course has {much|many} lessons. // You can count lessons → many
GAP: Each lesson belongs to ___ course, but a course can have many lessons. = one, a, only one, just one, a single, exactly one | number or article (singular)
GAP: All the ___ about payments is stored in one table. = information, data, info | uncountable noun: facts about something
GAP: Every enrollment has ___ ID, for example E-4521. = an, its own, a unique, one | article (before vowel sounds)
GAP: How ___ data do we store per student? = much | quantity word (uncountable)
SPEAK: roleplay | Ingrid, a backend developer, designing a database on a whiteboard with you | a developer modeling a new feature | You are building a small app for a gym: members, classes, instructors and bookings. A member can book many classes, and a class has one instructor. Design the tables and relationships with Ingrid. | Use articles and countable/uncountable nouns correctly (a member, an instructor, the data, some information) and justify your decisions.
WRITE: Describe the data model of a small app you know (4–5 sentences): entities, relationships and one design decision. => The app has three main entities: users, projects and tasks. A user can have many projects, and each project belongs to one user. A project has many tasks, which are stored in a separate table with a foreign key. We duplicated the project name in an audit table on purpose, because the information must not change after an audit.

## S58 | Logging and monitoring | tech
READ:
When something breaks in production at 2 a.m., logs and metrics are the only witnesses: they show you what happened. Good observability doesn't stop incidents from happening, but it makes the difference between a ten-minute fix and a three-hour investigation.

Logs are records of events. A good log line has a timestamp, a level (debug, info, warn or error), a clear message and some context, such as the user ID or the request ID. Structured logs, written in JSON, are much easier to search than plain text. And there is one important rule: never log passwords, tokens or personal data.

Metrics are numbers measured over time: the number of requests per second, the error rate, the response time or the memory usage. They are collected by tools like Prometheus and shown on dashboards in Grafana or Datadog. Metrics tell you that something is wrong; logs help you understand why.

Then there is alerting. An alert should wake someone up only when users are affected and a human needs to act. If the on-call engineer receives fifty alerts a night, they will start ignoring them, which is dangerous.

Finally, many teams add tracing. A trace follows a single request through all the services it touches, so you can see exactly where the time was spent.
Q: What is the difference between metrics and logs, according to the text? | Logs show a problem; metrics help you understand why | *Metrics show a problem; logs help you understand why | Metrics are records of events; logs are numbers
Q: Why is it dangerous to send too many alerts? | Because every alert wakes up the affected users | *Because the engineer will start to ignore them | Because alerts often contain passwords or tokens
OPEN: What information should a good log line include, and what should it never include? => A good log line includes a timestamp, a level, a clear message and some context, like the request ID. It should never include passwords, tokens or personal data.
V: observability | observabilidad | how well you can understand what a system is doing from its outputs | We invested in observability this year.
V: timestamp | marca de tiempo | the date and time when something happened | Every log line has a timestamp.
V: metric | métrica | a number that is measured over time | The error rate is our most important metric.
V: dashboard | tablero, panel | a screen that shows important information and charts | Check the dashboard before you deploy.
V: on-call | de guardia | responsible for handling problems outside normal hours | I'm on call this weekend.
V: trace | traza | the path of one request through all the services | The trace shows that the database was slow.
ERR: Never log {a personal data|personal data}. // Here you cannot count data. No "a".
ERR: I received {an useful|a useful} alert this morning. // "Useful" starts with a "you" sound → a
ERR: We need {a more information|more information} about this error. // You cannot count information. No "a".
ERR: The engineer on call received fifty {alert|alerts} last night. // More than one → add -s: alerts
GAP: A good log line has ___ timestamp and a clear message. = a, one | article (before consonant sounds)
GAP: We need help: there is ___ error in the payments service. = an, another, one | article (before vowel sounds)
GAP: How ___ alerts did you receive last night? = many | quantity word (countable)
GAP: Add one more piece of ___ to the log line: the user ID. = information, data, info, context, metadata | uncountable noun: facts about something
SPEAK: roleplay | Bruno, the engineer who is taking over the on-call shift from you | the engineer finishing the on-call shift | It's Monday morning. During your shift, there was an incident with the payments service (high error rate for 20 minutes) and a lot of noisy disk alerts. Hand over to Bruno: what happened, what you did, what is still open and what he should watch. | Give a clear handover with correct articles and countable/uncountable nouns (an incident, the errors, some information, a few alerts).
WRITE: Write an on-call handover note (4–5 sentences). => On-call handover: on Saturday at 9 p.m. there was an incident in the payments service. The dashboard showed an error rate of 12% for about 20 minutes. The traces show that the bank API was slow, so I opened a ticket with the bank, and it is still open. The disk alerts are too noisy, and we need to adjust them. Please watch the response time, which is the most important metric today.

## S59 | Giving and receiving feedback | soft
READ:
For many developers, code reviews are easy, but feedback about people is hard. Yet good feedback is one of the most valuable gifts a colleague can give you.

When you give feedback, be specific. "Your presentation was confusing" doesn't help much. "In the demo, you showed the code before you explained the problem, so the client got lost" gives the person something to work with. A popular structure is SBI: describe the Situation, the Behavior and the Impact. Talk about actions, not personality. "You interrupted Ana three times in the meeting" is fair; "You are rude" is not.

Timing matters too. Positive feedback can be public, but negative feedback should usually be private and quick, ideally within a day or two, while everyone remembers the details.

Receiving feedback is a skill as well. The first reaction is often to defend yourself. Instead, listen, ask questions to understand ("Can you give me an example?"), and thank the person, even if you don't agree. You can decide later what to do with the information.

Finally, ask for feedback regularly. A simple question at the end of a one-on-one, like "What is one thing I could do better?", shows maturity and helps you grow faster than any course.
Q: What does SBI stand for? | Skills, Behavior, Impact | *Situation, Behavior, Impact | Situation, Behavior, Improvement
Q: According to the text, what should you do when you receive feedback? | Explain the reasons for your actions immediately | *Listen, ask questions and thank the person | Thank the person only if you agree
OPEN: Rewrite this feedback to make it specific and fair: "You are always late." => Situation: in the last three daily meetings. Behavior: you joined about ten minutes late. Impact: we had to repeat the updates, and the meeting took longer for everyone.
V: valuable | valioso | very useful or important | Your feedback was really valuable.
V: specific | específico, concreto | clear and detailed, not general | Please be more specific.
V: behavior | comportamiento | the way someone acts | Talk about behavior, not personality.
V: rude | grosero, maleducado | not polite | It was rude to interrupt her.
V: one-on-one | reunión uno a uno | a private meeting between a manager and one person | We have a one-on-one every two weeks.
V: maturity | madurez | the quality of behaving like a responsible adult | Asking for feedback shows maturity.
ERR: Can you give me {a feedback|some feedback} on my presentation? // You cannot count feedback. Say "some feedback".
ERR: She gave me {an advice|a piece of advice} that really helped me. // You cannot count advice. Say "a piece of advice".
ERR: Negative feedback should be given in {the private|private}. // Fixed phrase: "in private". No "the".
ERR: I have {an one-on-one|a one-on-one} with my manager tomorrow. // "One" starts with a "w" sound → a
GAP: Can you give me ___ example? = an, another, one | article (before vowel sounds)
GAP: Thank you for ___ feedback that you gave me yesterday. = the, all the | article (specific)
GAP: Positive feedback can be public, but negative feedback should be ___. = private, in private, given in private, kept private, given privately | the opposite of "public"
GAP: Can I give you a ___ of advice? = piece, bit, word, little bit | noun that helps you count "advice"
SPEAK: roleplay | Michelle, your manager, in your monthly one-on-one | a developer receiving feedback | Michelle tells you that your technical work is excellent, but in meetings you rarely speak and your written updates are too short, so stakeholders don't know your progress. Receive the feedback well, ask for examples, and agree on two actions. | Listen, ask clarifying questions, thank her, and use articles and uncountable nouns correctly (some feedback, an example, the information).
WRITE: Write a short piece of specific, fair feedback for a teammate using SBI (Situation, Behavior, Impact). => In yesterday's sprint review (situation), you explained the new search feature with a live demo and three specific examples (behavior). The client understood the feature immediately and approved the next phase in the meeting (impact). Your demo was really valuable for the whole team. Thank you!

## S60 | Food traditions | general
READ:
Food is one of the best topics for small talk (light, friendly conversation) with colleagues from other countries. Everyone eats, and everyone has an opinion.

In Mexico, food is a big part of every celebration. On the Day of the Dead, families prepare pan de muerto, a sweet bread, and put it on the altar together with the favorite food of the people they remember. At Christmas, many families cook tamales or bacalao, and in September, for Independence Day, chiles en nogada are the star of the table.

In the United States, Thanksgiving is probably the most important food tradition. Families eat turkey with stuffing, potatoes and pumpkin pie. In the UK, a "Sunday roast" with meat, vegetables and gravy is still common, and tea is almost a ritual.

In Japan, people say "itadakimasu" before a meal to show gratitude, and in Spain lunch is often the biggest meal of the day, usually eaten at around two or three in the afternoon.

When you talk about food in English, remember that some words are uncountable. You eat bread, rice and meat, not "breads" or "rices". If you need to count them, use a piece of bread, a bowl of rice, a slice of pizza or a cup of coffee. And if someone offers you something you don't eat, a polite "No, thank you, but it looks delicious" always works.
Q: When do people in Japan say "itadakimasu"? | After a meal, to say that it was delicious | *Before a meal, to show gratitude | When someone offers them food that they don't eat
Q: How can you count uncountable food nouns in English? | With a number and an -s, as in "two breads" | *With a short phrase, as in "a piece of bread" | With the word "many", as in "many bread"
OPEN: Describe a food tradition from your family or your region. => In my family, we make tamales every Christmas Eve. My grandmother prepares the dough, and everyone helps to fill and wrap them. We eat them with hot chocolate at midnight.
V: celebration | celebración | a special event to celebrate something | Food is part of every celebration.
V: altar | altar | a table with objects to remember or honor someone | We put flowers on the altar.
V: stuffing | relleno | a mixture of bread and herbs cooked inside a turkey | I love the stuffing more than the turkey.
V: gratitude | gratitud | the feeling of being thankful | They say "itadakimasu" to show gratitude.
V: slice | rebanada | a thin, flat piece cut from something | Would you like a slice of pizza?
V: delicious | delicioso | with a very good taste | The mole was delicious.
ERR: I would like {a bread|a piece of bread}, please. // You cannot count bread. Say "a piece of bread".
ERR: In Mexico we eat {the tortillas|tortillas} almost every day. // Talking in general → no "the"
ERR: Can I have {an information|some information} about the menu? // You cannot count information. Say "some information".
ERR: We serve mole with a lot of {rices|rice}. // You cannot count rice. No -s.
GAP: Would you like ___ cup of coffee? = a, another, one more | article (before consonant sounds)
GAP: In Spain, lunch is usually ___ biggest meal of the day. = the | article (with biggest, best, most important)
GAP: There is too much ___ on the table: tamales, bacalao, romeritos and more. = food, stuff | uncountable noun: what you eat
GAP: Can you pass me a ___ of cake, please? = slice, piece, bit, little bit | a thin part that you cut from something
SPEAK: conversation | Tom and Yuki, two colleagues from the US and Japan, having dinner with you during a company trip | yourself, the local host | You are in a restaurant in your city with two foreign colleagues. They ask about the dishes on the menu, Mexican food traditions and what you recommend. Ask them about food in their countries too. | Describe dishes and traditions, recommend food, and use countable/uncountable nouns correctly (some rice, a piece of…, a lot of…).
WRITE: Write a short message to foreign colleagues recommending 3 local dishes they must try (4–5 sentences). => If you visit Puebla, you must try three dishes. Mole poblano is a rich sauce with chocolate and chiles, usually served with chicken and rice. Chiles en nogada are part of the Independence Day celebration, so you can only find them from July to September. For breakfast, try a cemita, a big sandwich with meat, cheese and slices of avocado. Everything is delicious!

## S61 | Web accessibility | tech
READ:
More than a billion people in the world live with some form of disability. Web accessibility, often shortened to a11y, means building websites that everyone can use, including people who are blind, who can't use a mouse, or who have low vision.

The main reference is the WCAG, the Web Content Accessibility Guidelines. Many companies aim for level AA, and in many countries accessibility is a legal requirement for public services. In the European Union, the law also covers private services, like online stores and banks.

The most common accessibility problems are simple to fix. Images need alternative text, so screen readers can describe them. Buttons should be real button elements, not divs with an onClick function, because a div can't get focus: you can't reach it with the keyboard. Every input needs a label, and text needs enough contrast with the background: at least 4.5 to 1 for normal text.

Keyboard navigation is a great quick test. Put your mouse away and try to use your app with the Tab, Enter and Escape keys. Can you see where the focus is? Can you open and close every modal? Many developers are surprised by how much breaks.

Accessibility is not only for people with disabilities. Captions help someone who watches a video on the bus, and good contrast helps everyone who uses a phone in the sun. That is why many designers say: "Accessibility is just good design."
Q: Why should buttons be real button elements and not divs? | Because a div can't run code when you click it | *Because you can't reach a div with the keyboard | Because a div doesn't have enough contrast
Q: What is a great quick accessibility test, according to the text? | Using the app on a phone in the sun | *Using the app without a mouse | Using the app with the captions on
OPEN: Give two examples from the text of accessibility features that help everyone, not only people with disabilities. => Captions help someone who watches a video on the bus without sound. Good contrast helps everyone who uses a phone in the sun.
V: disability | discapacidad | a condition that makes some activities difficult | Design for people with disabilities.
V: screen reader | lector de pantalla | software that reads the screen aloud for blind users | VoiceOver is the screen reader on Mac.
V: guidelines | pautas, lineamientos | rules or advice about how to do something | We follow the WCAG guidelines.
V: label | etiqueta | the text that describes a form field | Every input needs a label.
V: contrast | contraste | the difference between the colors of text and background | The gray text has low contrast.
V: focus | foco (de teclado) | the element that receives keyboard input | I can't see where the focus is.
ERR: There are many free accessibility {softwares|tools}, like axe and Lighthouse. // Software has no plural. Say "tools" or "programs".
ERR: A div is not focusable with {keyboard|the keyboard}. // You can count keyboards, so one keyboard needs an article: "the" or "a"
ERR: For many designers, {the accessibility|accessibility} is just good design. // Talking in general → no "the"
ERR: This modal has a lot of {bug|bugs}. // You can count bugs → add -s
GAP: Every input needs ___ label. = a, its own, one | article (before consonant sounds)
GAP: Screen readers read ___ text of the page aloud. = the, all the, the whole | article (specific)
GAP: There isn't enough ___ between the light gray text and the white background. = contrast, difference | uncountable noun: black text on a white background has a lot of it
GAP: There is ___ accessibility issue in the modal: the Escape key doesn't close it. = an, another, one | article (before vowel sounds)
SPEAK: roleplay | Julia, a designer who created a beautiful login page with light gray text on a white background and icon-only buttons | a developer explaining accessibility issues | Before you build Julia's design, explain the problems you see: low contrast, buttons without labels, and a modal that can't be closed with the keyboard. Suggest solutions without criticizing her work. | Explain issues diplomatically with correct articles and nouns (the contrast, a label, an icon) and suggest concrete fixes.
WRITE: Write a short accessibility checklist (5 items) for your team's pull requests. => 1. Every image has alternative text. 2. Every input has a label. 3. All buttons are real button elements. 4. Text has a contrast ratio of at least 4.5:1. 5. The feature works with the keyboard only, and the focus is always visible.

## S62 | Context is everything | ai
READ:
A model has no memory between requests. Everything it knows about your task must be inside the context: the text that is sent to the model with each request. The context usually includes a system prompt, the conversation history, documents and the results of tools.

This has an important consequence. If a chatbot "remembers" what you said ten messages ago, it is because the app sends the whole conversation again every time. When the conversation becomes too long, the app has to truncate it or summarize the oldest messages.

More information is not always better. A context full of noise, such as long logs or documents that are not relevant, can confuse the model and make the answer worse. Good context is like good advice: short, specific and useful.

This is why many teams talk about context engineering. It is the work of choosing what goes into the context, in which order and in what format. A good engineer gives the model the right data, a few examples and clear instructions, and leaves out everything else.

Some apps also add a kind of long-term memory. They save important facts about the user, for example "prefers TypeScript", in a database and add them to the context when they are useful. Memory is helpful, but it needs care: users should be able to see and delete it.
READ-CHECK: 2 | Why does a chatbot "remember" earlier messages? | Because the app sends the whole conversation again with every request.
Q: Why can more information make an answer worse? | *Because noise can confuse the model | Because the app deletes the newest messages | Because the model reads only ten messages
Q: What is context engineering? | Making the context as long as possible | *Choosing what goes into the context, and how | Saving the whole context in a database
OPEN: What do you include in the context for a model that writes release notes, and what do you leave out? => I include the list of merged pull requests, the version number and two examples of good release notes. I leave out the logs and the code diffs, because they add noise.
V: context | contexto | all the text that is sent to a model with a request | The error message was not in the context, so the model made up an answer.
V: conversation history | historial de la conversación | the previous messages in a chat, sent again with each request | The conversation history is getting too long.
V: to truncate | truncar, recortar | to cut the end or the beginning of something to make it shorter | The app truncates old messages after 50 turns.
V: noise | ruido | information that is not useful and makes the important part harder to find | The full logs added too much noise.
V: context engineering | ingeniería de contexto | the work of choosing what information goes into a model's context and how | Good context engineering improved our answers more than a new model.
V: memory | memoria | information that an app saves and gives back to a model in later conversations | The assistant's memory says that I prefer TypeScript.
ERR: The model needs more {informations|information}. // Information has no plural. No -s.
ERR: Can you give me {an advice|some advice} about prompts? // You cannot count advice. Say "some advice".
ERR: I sent {a|an} LLM request with the full history. // "LLM" starts with a vowel sound → an
ERR: In general, {the AI models|AI models} have no memory between requests. // Talking in general → no "the"
GAP: Information that is not useful and confuses the model is called ___. = noise, clutter | uncountable noun: also the word for loud sounds
GAP: How ___ information does the model need? = much | quantity word (uncountable)
GAP: The app sends ___ whole conversation again every time. = the, your, my, our, this | article (specific)
GAP: She gave me ___ good piece of advice about context. = a, another, one | article (before consonant sounds)
SPEAK: explain | a frustrated user who says "Your chatbot forgot my name! Is AI stupid?" | a support engineer at an AI startup | A user complains that the assistant forgot information from yesterday's conversation. Explain how context and memory work, without technical jargon, and what the user can do. | Use articles and uncountable nouns correctly (information, advice, data, some, a piece of), and explain context with a simple analogy.
WRITE: Write 4–5 sentences of advice for a teammate whose prompts include too much information. => Your prompts include a lot of information that the model does not need. Long logs add noise, so paste only the error and the relevant lines. Do not include the whole conversation history; a short summary is enough. Add some examples of the output you want. A short context with the right data usually gives a better answer.

## S63 | Checkpoint 2: month two review | checkpoint
TALK: Month two: compare your English now with one month ago. What is easier, what is still difficult, and what are you going to do next month?
MOCK: Month 2 speaking checkpoint | an experienced English examiner who also knows software development | Compare two technologies you have used and explain which one you prefer. ;; Explain three technical terms using relative clauses. ;; What will happen if your team stops writing tests? ;; Describe your plans for the next three months. ;; Tell me about some feedback you received and what you did with it.
`;

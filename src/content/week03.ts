export default String.raw`
## S15 | Changelogs and release notes | tech
READ:
Every time a team releases a new version of a product, users want to know what changed. That is the job of a changelog: a file, usually called CHANGELOG.md, that lists the changes in each version, with the newest version at the top.

A good changelog groups changes into categories such as Added, Changed, Fixed and Removed. For example: "Fixed: the login page crashed when the password field was empty." Each line is short and focuses on the impact for the user, not on the internal details.

Many projects follow semantic versioning, or SemVer. A version number like 2.4.1 has three parts: major, minor and patch. You increase the patch number when you fix bugs, the minor number when you add features that don't break anything, and the major number when you introduce breaking changes.

Release notes are similar, but they are written for a wider audience. They often start with a summary: "We have improved search and fixed several bugs since the last release." Notice the tenses: the present perfect connects the past with now ("We have improved"), and the past simple describes a specific moment ("In version 2.3 we removed the old API").

Last month our team released version 3.0. It was a big release, because we removed support for Node 16.
Q: In a changelog, where is the newest version? | At the bottom of the file | *At the top of the file | At the end of each category
Q: When do you increase the major version number? | When you fix one or more bugs | When you add a feature that breaks nothing | *When you introduce breaking changes
OPEN: Why did the team in the text release version 3.0 instead of 2.something? => Because it was a big release with a breaking change: they removed support for Node 16. In semantic versioning, breaking changes increase the major number.
V: changelog | registro de cambios | a file that lists the changes in each version | Check the changelog before you upgrade.
V: release | lanzamiento, versión publicada | a version of a product that is made available to users | The next release is planned for Friday.
V: to crash | fallar, caerse (una app) | to stop working suddenly | The app crashed when I clicked "Save".
V: breaking change | cambio incompatible | a change that forces users to update their code | Removing the old endpoint is a breaking change.
V: patch | parche, corrección menor | a small update that fixes bugs | Version 2.4.1 is a patch release.
V: audience | público, audiencia | the people who read or watch something | Release notes are written for a wider audience.
ERR: Last month we {have released|released} version 3.0. // "Last month" is a finished time → use the past: released
ERR: We {improved|have improved} search since the last release. // "Since" → use have/has + past participle
ERR: The login page {crashs|crashed} yesterday. // Past of crash: crashed
ERR: A changelog {group|groups} changes into categories. // He, she, it: add -s → groups
GAP: In version 2.3 we ___ the old API, so nobody can use it now. = removed, deleted, dropped, eliminated, disabled, turned off, retired, shut down, discontinued, replaced, got rid of | remove / eliminate
GAP: The app is more stable now: we ___ several bugs since the last release. = have fixed, have resolved, have corrected, have solved, have removed, have addressed, have patched, have eliminated | fix / resolve
GAP: ___ you seen the release notes yet? = Have, Haven't | helper verb of the present perfect
GAP: Version 3.0 is already available: the team ___ it last month. = released, published, launched, shipped, deployed, finished, announced, delivered, completed | release
SPEAK: roleplay | Laura, the team lead, running the daily standup | a developer reporting on yesterday's work | Laura asks what you did yesterday, what you have finished this week and what you will do today. Yesterday you fixed a bug in the checkout page and reviewed two pull requests. This week you have also updated the changelog. | Use the past simple for yesterday and the present perfect for this week's results; answer Laura's follow-up questions with details.
WRITE: Write 4–5 lines of a changelog for a new version of an app you know. Use the categories Added, Changed and Fixed. => Release 1.3.0 (no breaking changes). Added: users can now export their tasks as a CSV file. Added: dark mode. Changed: the dashboard loads faster because we added pagination. Fixed: the app crashed when the task title was empty.

## S16 | React hooks: useState and useEffect | tech
READ:
Before 2019, if a React component needed state, you had to write it as a class. Then React 16.8 introduced hooks, and since then most developers have written components as functions.

The most common hook is useState. It gives you a value and a function to update it: const [count, setCount] = useState(0). When you call setCount, React renders the component again with the new value.

The second most common hook is useEffect. It runs code after the component renders, and it is useful for side effects: fetching data, subscribing to events or changing the page title. The second argument is the dependency array. If you leave it empty, the effect runs only once, after the first render. If you include values, the effect runs again when those values change.

Many bugs come from the dependency array. Last week I found a classic one: a component fetched the user profile, but it showed the wrong profile when you changed the user. The effect used userId, but userId was not in the dependency array, so the effect never ran again. I added it to the array, and the bug disappeared.

Since then, I have always kept the ESLint rule for hooks enabled. ESLint is a tool that checks your code, and this rule warns you about missing dependencies.
Q: What did developers have to do before hooks to use state? | Write the component as a function | *Write the component as a class | Write an empty dependency array
Q: Why did the profile component show the wrong user? | Because the effect ran again after every render | *Because userId was missing from the dependency array | Because the component never fetched the profile
OPEN: What happens if you leave the dependency array of useEffect empty? => If you leave the dependency array empty, the effect runs only once, after the first render. It does not run again when values change.
V: to call (a function) | llamar (una función) | to make a function run | When you call setCount, React renders again.
V: to introduce | introducir, presentar (algo nuevo) | to bring something new for the first time | React 16.8 introduced hooks.
V: side effect | efecto secundario | an action that affects something outside the component, like an API call | Fetching data is a side effect.
V: to fetch | obtener, traer (datos) | to get data, usually from an API | The effect fetches the user profile.
V: dependency array | arreglo de dependencias | the list of values that decides when an effect runs again | Add userId to the dependency array.
V: to disappear | desaparecer | to stop being visible or present | After the fix, the error message disappeared.
ERR: React 16.8 {has introduced|introduced} hooks in 2019. // A date (in 2019) → use the past: introduced
ERR: Since then, most developers {wrote|have written} components as functions. // "Since then" → use have/has + past participle
ERR: Last week I {find|found} a bug in the profile page. // Past of find: found
ERR: The effect {didn't ran|didn't run} again. // After didn't, use the base verb: run
GAP: I ___ userId to the dependency array, and the bug disappeared. = added | add
GAP: ___ you ever used useReducer? = Have, Haven't | helper verb for questions about your experience
GAP: The component ___ the wrong profile on the screen when we changed the user. = showed, displayed, rendered, loaded, kept, was showing, was displaying, was rendering | show
GAP: Last year this ESLint rule found a serious bug. Since then, I ___ it enabled in every project. = have kept, have always kept, have had, have left, have always had, have always left | keep
SPEAK: explain | Priya, a product manager who wants to understand why a bug happened | the developer who fixed the bug | Yesterday users saw the wrong profile when they switched accounts. You found the cause (a missing dependency in useEffect) and fixed it. Priya is not technical; explain what happened, what you did and what you have done to avoid it in the future. | Tell the story in order with the past simple, use the present perfect for the current result, and avoid heavy jargon.
WRITE: Describe a bug you fixed recently (real or invented) in 4–5 sentences: what happened, the cause, the fix and the current situation. => Last week the orders page showed old data when users changed the date. I found the cause in a useEffect: it fetched the orders, but the date was missing from the dependency array. I added the date, and the problem disappeared. Since then, we have not received any new reports.

## S17 | A debugging story | tech
READ:
On Monday morning our monitoring tool sent an alert: the orders page was taking more than ten seconds to load. Nothing had changed in the frontend, so I started with the backend.

First, I checked the logs. There were no errors, but one request to /orders took almost nine seconds. Then I reproduced the problem locally with a copy of the production data, and I saw the same delay.

Next, I enabled query logging in our ORM, the library that writes our SQL queries. The problem became clear immediately: the endpoint ran one query to get the orders and then one extra query for each order to get the customer. With 500 orders, that meant 501 queries. This is the famous N+1 problem.

I rewrote the query with a join, so the database returned the orders and the customers together. The response time dropped from nine seconds to 200 milliseconds. I opened a pull request, a teammate reviewed it, and we deployed the fix the same afternoon.

Since that day, I have added a performance test for this endpoint, and we have found two more N+1 problems in other modules. Debugging is not magic: it is a method. Observe, reproduce, form a hypothesis, test it and fix it.
Q: Why did the author start with the backend? | Because the logs showed an error in the backend | *Because nothing had changed in the frontend | Because the alert came from the backend server
Q: What was the cause of the slow page? | One join between the orders and the customers | *One extra query to the database for each order | One very slow query for all the orders
OPEN: What steps did the author follow, in order? => First the author checked the logs. Then they reproduced the problem locally and enabled query logging. After that they found the N+1 problem, rewrote the query with a join and deployed the fix.
V: alert | alerta | an automatic message that warns you about a problem | We received an alert at 3 a.m.
V: to reproduce | reproducir | to make a problem happen again so you can study it | I can't reproduce the bug on my laptop.
V: delay | retraso | extra time before something happens | There is a delay of nine seconds.
V: hypothesis | hipótesis | a possible explanation that you need to test | My hypothesis is that the cache is empty.
V: to drop | bajar, caer | to become lower or smaller | The response time dropped to 200 ms.
V: to deploy | desplegar, publicar | to put new code on a server so users can use it | We deployed the fix on Monday.
ERR: On Monday our monitoring tool {has sent|sent} an alert. // "On Monday" is a finished time → use the past: sent
ERR: Since that day we {found|have found} two more N+1 problems. // "Since" → use have/has + past participle
ERR: The response time {droped|dropped} to 200 milliseconds. // Drop → dropped (two p's)
ERR: I {didn't saw|didn't see} any errors in the logs. // After didn't, use the base verb: see
GAP: First, I ___ at the logs, but there were no errors. = looked, took a look, had a look | look
GAP: We ___ the fix to production the same afternoon. = deployed, released, shipped, pushed, sent, moved | deploy
GAP: We fixed the query on Monday. Since then, the orders page ___ fast: it loads in 200 milliseconds. = has been, has stayed, has remained, has become | be / remain
GAP: "Have you deployed the fix?" "Not ___. We are still testing it." = yet | adverb: it has not happened, but you expect it
SPEAK: roleplay | Mr. Collins, your manager, who heard that the orders page was very slow this morning | the developer handling the incident | Mr. Collins calls you. He wants a quick status update: what happened, what you have done so far, what the cause was and if users are still affected. | Give a clear, calm update in chronological order (first, then, after that) and finish with the current status and next steps.
WRITE: Write a short incident update for a Slack channel (4–5 sentences): what happened, the cause, the fix and the current status. => Update on the slow orders page: this morning we received an alert because the page took more than ten seconds to load. We reproduced the problem locally and found one extra query for each order. We rewrote the query with a join and deployed the fix at 3 p.m. Since then, the response time has dropped to 200 ms. We have also added a performance test.

## S18 | A short history of JavaScript | tech
READ:
In 1995, Brendan Eich created the first version of JavaScript at Netscape. He wrote it in only ten days. The goal was simple: to add small interactions to web pages, like checking a form before sending it.

For many years, JavaScript was not taken seriously. Each browser implemented it in a different way, and code that worked in one browser often failed in another. In 2006, jQuery solved part of this problem and became extremely popular.

Then, in 2009, two big things happened. Ryan Dahl presented Node.js, which allowed developers to run JavaScript on the server, and the language got a new standard, ES5. A few years later, in 2015, ES6 (also called ES2015) introduced classes, arrow functions, promises and modules.

Since then, the language has received new features every year. Frameworks such as Angular, React and Vue have changed the way we build interfaces, and TypeScript has added static types on top of JavaScript.

Today JavaScript runs almost everywhere: in browsers, on servers, in mobile apps and even on small devices. It has become one of the most widely used programming languages in the world, and developers have built entire careers on it.
Q: Why did developers have problems with JavaScript in the early years? | Because it only worked on the server | *Because each browser implemented it differently | Because the language got new features every year
Q: What did Node.js allow developers to do? | Write classes and arrow functions | *Run JavaScript on the server | Add types to JavaScript
OPEN: Which change in the history of JavaScript was the most important for your career, and why? => For me, the most important change was Node.js, because it allowed me to use JavaScript on the server. Thanks to that, I have worked as a fullstack developer with one language.
V: to take seriously | tomar en serio | to consider something important | At first, nobody took JavaScript seriously.
V: to implement | implementar | to put a plan or a standard into practice, for example in code | Each browser implemented the standard differently.
V: standard | estándar, norma | an official set of rules that everyone agrees to follow | ES6 is a JavaScript standard.
V: to allow | permitir | to make something possible | Node.js allowed developers to use JavaScript on the server.
V: on top of | encima de, sobre | added over something that already exists | TypeScript adds types on top of JavaScript.
V: career | carrera profesional | the jobs and progress in your professional life | I have built my career on JavaScript.
ERR: Brendan Eich {has created|created} JavaScript in 1995. // A year (1995) → use the past: created
ERR: Since 2015 the language {received|has received} new features every year. // "Since" → use have/has + past participle
ERR: Node.js allowed developers {run|to run} JavaScript on the server. // Allow + person + to + verb
ERR: I {work|have worked} with JavaScript for six years. // From the past until now (for…) → have worked
GAP: It ___ Brendan Eich only ten days to write the first version. = took | take
GAP: TypeScript appeared in 2012. Since then, it ___ a standard tool for web developers. = has become, has been, has turned into, has grown into, has evolved into, has developed into | become
GAP: In 2006, jQuery ___ extremely popular. = became, was, got | become
GAP: I love React: I have used it ___ 2021 for all my personal projects. = since | preposition: it started then and it continues now
SPEAK: interview | Rachel, a technical recruiter, in a relaxed first call | a fullstack developer talking about your career | Rachel asks you to tell the story of your career: when and how you started programming, which technologies you learned first, your previous jobs and what you have learned so far. | Tell your career story in order (In 20XX I…, then…, since then I have…), mixing the past simple and the present perfect correctly.
WRITE: Write a short "career story" paragraph (4–5 sentences) for your LinkedIn "About" section. => I started my career in 2018, when I built my first website for a local business. In 2020 I got my first job as a frontend developer, and it allowed me to learn React. Since then, I have implemented features for web apps with React, NestJS and PostgreSQL. I have also led small projects and mentored junior developers.

## S19 | A trip that went wrong | general
READ:
Last summer I traveled to Vancouver for a tech conference. I had planned everything carefully, but the trip didn't start well.

First, my flight from Mexico City was delayed for three hours, so I missed my connection in Los Angeles. I went to the airline counter and explained the situation. The agent was very kind: she booked me on the next flight and gave me a voucher for dinner.

I arrived in Vancouver at midnight, and when I got to the hotel, the receptionist couldn't find my reservation. I showed her the confirmation email on my phone, and after ten minutes she found the problem: they had written my last name incorrectly. Finally, I got my room, but it was next to the elevator and it was very noisy. I asked for a different room, and they moved me the next morning.

In the end, the conference was fantastic. I met developers from many countries, and I practiced my English every day. I have traveled a lot since then, and I have learned two lessons: always keep your documents on your phone, and be polite but clear when you need help.
Q: Why did the author miss the connection in Los Angeles? | The agent booked the wrong flight | *The first flight was three hours late | The author waited three hours at the counter
Q: Why couldn't the receptionist find the reservation? | The author did not have the confirmation email | *The hotel had written the last name incorrectly | The reservation was for the next morning
OPEN: What two lessons did the author learn? => The author learned to always keep documents on the phone and to be polite but clear when they need help.
V: delayed | retrasado | later than planned | Our flight was delayed for two hours.
V: to miss (a flight) | perder (un vuelo) | to arrive too late to take it | I missed my connection in Los Angeles.
V: connection | conexión, escala | a second flight you take to continue your trip | My connection was in Dallas.
V: voucher | vale, cupón | a paper or code you can use instead of money | They gave me a voucher for dinner.
V: reservation | reservación | an arrangement to have a room or a table for you | I have a reservation for three nights.
V: noisy | ruidoso | full of noise | The room next to the elevator was noisy.
ERR: Last summer I {have traveled|traveled} to Vancouver. // "Last summer" → use the past: traveled
ERR: The receptionist {didn't found|didn't find} my reservation. // After didn't, use the base verb: find
ERR: I {lost|missed} my flight because I arrived late. // Miss a flight = not get on it. Lose = can't find it
ERR: I {have met|met} many developers at the conference last year. // "Last year" → use the past: met
GAP: The agent ___ me on the next flight. = booked, put, rebooked, got, placed | book
GAP: My flight was delayed, so I ___ in Vancouver at midnight. = arrived, landed | arrive
GAP: I still love to travel. I ___ to six countries since that trip. = have been, have traveled, have gone, have flown | be / travel
GAP: What is your worst travel story? Have you ___ missed a flight? = ever | adverb: at any time in your life
SPEAK: roleplay | a hotel receptionist in Vancouver at midnight | a tired traveler | You arrive at the hotel at midnight. The receptionist can't find your reservation. You have the confirmation email. Later, you also want a quieter room and to know the breakfast time. | Explain the problem politely but clearly, describe what happened on your trip (past simple) and get what you need.
WRITE: Write a short email to a hotel (4–5 sentences) about a problem you had during your stay and what you want them to do. => Dear Hotel Team, I stayed in room 412 from May 3 to May 5. My flight was delayed, so I arrived at midnight, and the receptionist couldn't find my reservation because my name was written incorrectly. Also, the room was very noisy because it was next to the elevator. Could you please correct my name in your system and review my bill? Best regards, Dante.

## S20 | How AI changed my workflow | ai
READ:
I wrote my first line of code with an AI assistant in 2022. At first, I used a simple autocomplete tool: it suggested the end of a line, and I pressed Tab. It felt like magic, but it also made silly mistakes.

A few months later, chatbots became popular, and everything changed quickly. I started to ask them for regular expressions, SQL queries and explanations of errors. One night, a chatbot explained a strange TypeScript error in seconds, and I went to bed early for once.

Since then, AI tools have become part of my daily work. I have used them to generate tests, write documentation and translate messages for clients. My productivity has improved, especially on boring tasks.

However, I have also learned some hard lessons. Last year, I accepted a suggestion without reading it carefully, and it deleted the wrong rows in a staging database. Since that day, I have never merged AI code without a review.

Today I rely on AI for the first draft, but I still make the final decisions. Have I become a worse programmer? I don't think so. I have just changed the way I spend my time.
Q: What was the first AI tool the writer used? | A chatbot that explained TypeScript errors | *A simple tool that suggested the end of a line | A tool that generated tests and documentation
Q: What rule did the writer start following after the problem in staging? | *Never merge AI code without a review | Never run AI code on a staging database | Never ask a chatbot for SQL queries again
OPEN: How has your work changed since you started using AI tools? If you have never used them, how could they help you? => Since I started using AI tools, I have written tests faster and I have spent less time on documentation. Last month I used a chatbot to understand an old SQL query. I have also learned to review everything it generates.
V: AI assistant | asistente de IA | a tool that uses AI to help you write, search or answer questions | My AI assistant writes the first version of my tests.
V: autocomplete | autocompletado | a feature that suggests the rest of a word or line while you type | The autocomplete suggested the whole function.
V: chatbot | chatbot, asistente conversacional | a program that you can talk to in a chat | I asked the chatbot to explain the error.
V: to generate | generar | to create something automatically | The tool generated ten unit tests in a minute.
V: productivity | productividad | how much useful work you can do in a period of time | My productivity has improved on repetitive tasks.
V: to rely on | depender de, confiar en | to need or trust someone or something to do a job | I rely on AI for first drafts, not for final decisions.
ERR: I {have used|used} my first AI tool in 2022. // A date (in 2022) → use the past: used
ERR: Since then, AI tools {became|have become} part of my daily work. // "Since then" → use have/has + past participle
ERR: {Did you ever used|Have you ever used} an AI code assistant? // "Ever" with no date → Have you ever used
ERR: Last year I {have accepted|accepted} a bad suggestion. // "Last year" → use the past: accepted
GAP: My productivity ___ a lot since I started using AI: I finish tasks faster now. = has improved, has increased, has grown, has gone up, has risen, has changed | improve
GAP: Yesterday the chatbot ___ me a very clear explanation. = gave, sent, wrote, offered, showed | give
GAP: Since that day, I have never ___ AI code into the main branch without a review. = merged, integrated, put, pushed, accepted, incorporated, introduced | merge / integrate (participle)
GAP: ___ you tried the new code assistant yet? = Have, Haven't | helper verb of the present perfect (not "did")
SPEAK: conversation | Priya, a product manager at a tech meetup who is curious about how developers use AI | yourself, a fullstack developer | At a tech meetup, Priya asks how AI tools have changed your work: what you used at first, what has improved, and if anything went wrong. | Contrast the past simple (in 2023, last month) with the present perfect (since then, so far, never), and tell one concrete story.
WRITE: Write 4–5 sentences about your experience with AI tools: when you started, what has changed and one lesson you have learned. => I started using an AI code assistant last year. At first, I only used it for autocomplete. Since then, I have used it to generate tests and explain errors. My productivity has improved, but I have learned to review every suggestion. Last month a generated query was wrong, and a test caught it.

## S21 | Review & mock: A project you are proud of | review
TALK: A bug or a problem you solved this month: what happened, what you did and the result.
MOCK: Experience interview | Tom, a senior engineer at a product company, in a technical-behavioral interview | Tell me about a project you are proud of. ;; What was your role in that project? ;; What was the most difficult problem you solved, and how did you solve it? ;; What have you learned since then? ;; If you could start that project again, what would you change?
`;

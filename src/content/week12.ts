export default String.raw`
## S78 | The STAR method | soft
READ:
"Tell me about a time when…" Behavioral questions are a big part of most interviews, especially at international companies. Interviewers believe that the way you acted in the past is the best predictor of how you will act in the future. The STAR method helps you answer these questions with a clear structure.

S is for Situation. Give a little context: where you were working, what the project was and what was happening. For example: "Last year I was working at a fintech startup, and we were preparing a big release."

T is for Task. Explain your responsibility: "I was responsible for the payments integration, which had to be ready in two weeks."

A is for Action, and it is the most important part. Describe what you did, step by step, and use "I", not only "we". The interviewer wants to know your contribution. "First, I listed the risks. Then I suggested splitting the integration into two phases, and I organized daily check-ins with the bank's team."

R is for Result. Finish with a concrete outcome, ideally with numbers, and what you learned. "As a result, we delivered on time, and payment errors dropped by 30%. I learned that early communication with external teams saves a lot of time."

A good STAR answer takes about two minutes. Prepare five or six stories before the interview: a conflict, a mistake, a success, a tight deadline and a time you helped someone. With small changes, they can answer most questions.
Q: Why do interviewers ask behavioral questions? | To check that the dates on your CV are correct | *To predict your future actions from your past ones | To see if you can tell a story under pressure
Q: Which part of STAR is the most important, according to the text? | Situation | Task | *Action
OPEN: Why should you use "I" and not only "we" in the Action part? => Because the interviewer wants to know your personal contribution. If you only say "we", they don't know what you did yourself.
V: behavioral question | pregunta de comportamiento | an interview question about how you acted in a real situation | "Tell me about a conflict" is a behavioral question.
V: predictor | indicador, predictor | something that shows what will probably happen | Past behavior is a good predictor.
V: responsible for | responsable de | having the duty to do or take care of something | I was responsible for the payments module.
V: contribution | aportación, contribución | what you personally added to a result | What was your contribution?
V: outcome | resultado | the final result of something | The outcome was a faster release.
V: tight deadline | fecha límite muy ajustada | a deadline with very little time | We had a tight deadline.
ERR: Last year I {was work|was working} at a fintech startup. // Action in progress in the past: was + -ing
ERR: {As result,|As a result,} we delivered on time. // Fixed phrase: "as a result"
ERR: I was responsible {of|for} the payments integration. // Responsible for
ERR: We were preparing a release; {however we|however, we} didn't have enough testers. // Put a comma after however
GAP: While we ___ preparing the release, the bank changed its API. = were | be
GAP: ___ of all, I listed the risks. Then I suggested two phases. = First | the word for number 1 in a list of steps
GAP: ___ a result, payment errors dropped by 30%. = As | short word in a phrase that means "because of this"
GAP: ___ we had only two weeks, we delivered on time. = Although, Even though, Though, While | linker for a contrast, before a full sentence
SPEAK: interview | Megan, a recruiter at a US software company, in a behavioral interview | a candidate practicing STAR answers | Megan asks one behavioral question at a time: a time you had a tight deadline, a time you made a mistake, and a time you disagreed with a decision. After each answer, she asks one follow-up question. | Answer with the STAR structure, use narrative tenses (was working, had already…, then I…) and linkers (first, then, however, as a result).
WRITE: Write a STAR answer (5–6 sentences) to "Tell me about a time you had a tight deadline." => Situation: last year I was working on an e-commerce app, and we had a tight deadline, because Black Friday was two weeks away. Task: I was responsible for the new checkout. Action: first, I listed the risks with the team. Then I suggested releasing the most important part first and moving the coupons feature to a later version. Result: we released it on time. As a result, sales were 20% higher than the previous year, which was a great outcome for the team.

## S79 | A production outage | tech
READ:
On a Tuesday afternoon, about thirty minutes after a routine deployment, our support team started receiving messages: customers couldn't log in. Within ten minutes, the error rate on the authentication service had gone from almost zero to 40%.

The on-call engineer, Daniela, rolled back the deployment immediately (she returned to the previous version), but the errors didn't stop. That was the first surprise: the problem wasn't the new code. While she was checking the logs, she noticed that the database connection pool was full. The pool is a group of open connections that all the requests share. Many requests were waiting for a connection, and eventually they timed out.

After some investigation, the team found the root cause. The day before, a teammate had added a reporting job that ran a heavy query every hour. On Tuesday, the job ran at the same time as a marketing email campaign, so traffic was three times higher than usual. The heavy query kept connections busy, and the pool ran out of connections.

Daniela stopped the reporting job, and the service recovered in two minutes. In total, the outage lasted 38 minutes.

In the postmortem, the review after an incident, the team didn't blame anyone. Instead, they agreed on three actions: move reporting queries to a read replica (a copy of the database only for reads), add an alert when the pool is 80% full, and check the marketing calendar before scheduling heavy jobs. As Daniela said, "We hadn't imagined that two normal things could break the system together."
Q: Why didn't the rollback fix the problem? | Because the rollback didn't reach all the servers | *Because the new code wasn't the cause | Because Daniela rolled back the wrong service
Q: What was the root cause of the outage? | A login bug in the new version of the app | *A heavy reporting job that ran during high traffic | A marketing email with broken links to the login page
OPEN: What three actions did the team agree on in the postmortem? => They agreed to move reporting queries to a read replica, add an alert when the connection pool is 80% full, and check the marketing calendar before scheduling heavy jobs.
V: outage | caída del servicio, interrupción | a period when a service is not working | The outage lasted 38 minutes.
V: routine | rutinario | normal and regular | It was a routine deployment.
V: to time out | agotar el tiempo de espera | to fail because something takes too long | The requests timed out after 30 seconds.
V: root cause | causa raíz | the main, original cause of a problem | We found the root cause.
V: to run out of | quedarse sin | to use all of something | The pool ran out of connections.
V: to blame | culpar | to say that someone is responsible for something bad | A good postmortem doesn't blame anyone.
ERR: While Daniela {checking|was checking} the logs, she noticed the problem. // Action in progress in the past: was + -ing. Do not forget "was".
ERR: When Daniela rolled back the deployment, the error rate {has|had} already reached 40%. // Earlier than another past action → had + past participle
ERR: The outage {was happened|happened} thirty minutes after a routine deployment. // Happen has no passive form. Do not use was.
ERR: The rollback didn't fix the errors, {although|so} the team looked for another cause. // For a result, use so. Although = contrast.
GAP: At 3:15 p.m., the pool finally ___ out of connections. = ran | run
GAP: When traffic went up, the heavy query ___ already running. = was | be
GAP: A teammate ___ added a heavy job the day before. = had | have
GAP: ___ of blaming a person, the team agreed on three actions. = Instead | linker: not this action, but the other one
SPEAK-READ: roleplay | the engineering team and a director, in a postmortem meeting | the engineer presenting the postmortem | Present the outage from the session reading (or a real one) to the team: timeline, impact, root cause and actions. The director asks follow-up questions, like "Why didn't the rollback work?" and "How will we stop this from happening again?" | Tell the story in order with narrative tenses and linkers, don't blame anyone and finish with clear action items.
WRITE-READ: Write the "Summary" of the postmortem from the reading below (4–5 sentences). Include what happened, why, how the service recovered and one action to stop it from happening again. => Summary: on Tuesday afternoon, an outage stopped users from logging in for 38 minutes. The root cause was a reporting job that had started a heavy query while traffic was three times higher than usual because of an email campaign. As a result, the connection pool ran out of connections, and many requests timed out. We stopped the job, and the service recovered within two minutes. To stop this from happening again, we are moving reports to a read replica.

## S80 | Writing good PR descriptions and tickets | tech
READ:
Developers often spend hours on the code and two minutes on the description. However, a pull request description is the first thing a reviewer reads, and a clear one can save the whole team a lot of time.

A good description answers four questions. What does this change do? Why is it needed? How did you implement it? How can the reviewer test it? It also links to the ticket and includes screenshots when the change affects the UI.

Compare these two descriptions. The first says only "Fix bug". The second says: "Fixes the duplicate orders problem (#482). When users double-clicked the Pay button, two requests were sent, so two orders were created. I disabled the button while the request is pending and added an idempotency key that the backend checks, so even if two requests arrive, only one order is saved. To test it, double-click Pay on staging and check that only one order appears." The second one takes three minutes to write, but the reviewer doesn't need to guess anything.

Tickets follow similar principles. A good bug ticket includes the steps to reproduce, the expected result, the actual result and the environment. A good feature ticket explains the user problem, not only the solution, and lists clear acceptance criteria.

Writing clearly is a skill that becomes even more important in remote teams, where your text often speaks for you before you do.
Q: What four questions should a good PR description answer? | Who wrote it, when, in which branch and for which client | *What it does, why, how it works and how to test it | What the bug is, who found it, where and on what date
Q: How did the developer fix the duplicate orders problem? | With a job that deletes the duplicate orders at night | *With a disabled button and an idempotency key | With a message that tells users to click once
OPEN: What should a good bug ticket include? => A good bug ticket includes the steps to reproduce, the expected result, the actual result and the environment, for example the browser and the version.
V: description | descripción | a text that explains what something is or does | Please add a description to your PR.
V: to guess | adivinar | to try to give an answer without being sure | The reviewer shouldn't need to guess.
V: pending | pendiente, en curso | waiting to be finished | The button is disabled while the request is pending.
V: idempotency key | clave de idempotencia | a unique key that makes repeated requests have only one effect | We added an idempotency key to the payments API.
V: acceptance criteria | criterios de aceptación | conditions a feature must meet to be considered done | The ticket has three acceptance criteria.
V: actual result | resultado real | what really happens (not what you expected) | Actual result: the page shows a 500 error.
ERR: The description is short; {however it|however, it} explains everything. // Put a comma after however
ERR: When users double-clicked, two orders {was|were} created. // "Two orders" is plural → were
ERR: The {actual|current} version of the app is 2.3, and the next one will be 2.4. // Now = current. Actual = real.
ERR: I disabled the button {for prevent|to prevent} duplicate requests. // To say why you do an action, use to + verb: to prevent
GAP: Two requests were sent, ___ two orders were created. = so, and, and so, and therefore, and as a result, which is why, and that is why, thus, hence | short linker for a result, after a comma
GAP: Only one order is saved, even ___ two requests arrive. = if, when, though | small word after "even", for a condition
GAP: Expected result: one order. ___ result: two orders. = Actual | adjective for what really happened
GAP: The PR has no screenshots ___ it doesn't change the UI. = because, since, as | linker that gives a reason
SPEAK: roleplay | Grace, a reviewer who is reading your pull request on a call | the author explaining the PR | Your PR fixes the duplicate orders problem. Grace asks: what caused the bug, why you chose an idempotency key, how you tested it, and what would happen if the network failed after the order was saved. | Explain the change clearly with linkers (because, so, however, as a result) and tell the "story" of the bug in order.
WRITE: Write a complete PR description (5–6 sentences) for a bug fix you made or can imagine. => Fixes the missing emails problem (#215). Expected result: every customer gets a confirmation email. Actual result: no email arrived when the provider was slow, because the request timed out after five seconds. I moved the email to a background queue, so the checkout no longer waits for it. I also added an idempotency key, so a retry never sends the same email twice. To test it, create an order on staging and check that the email goes from "pending" to "sent" in the queue dashboard.

## S81 | A memorable experience | general
READ:
Everyone has a story they love telling at dinners. Here is my favorite one.

A few years ago, I was working at my first job, and my boss asked me to present our new app to a group of investors from Canada. It was my first presentation in English, and I was terrified. I had practiced for a whole week, and I had memorized every word.

On the day of the presentation, everything started well. I was showing the login screen when, suddenly, the Wi-Fi in the meeting room stopped working. The app showed a big error message: "Network request failed." Everybody was looking at me. For a moment I couldn't remember a single word of English.

Then something unexpected happened. One of the investors laughed and said, "Don't worry, this happens to us every week." Everybody laughed, and I relaxed. While my colleague was trying to fix the Wi-Fi, I stopped following my script and simply talked about the problem the app solved, why we had built it and what users had told us.

Although the demo never worked that day, the investors liked the conversation, and they asked for a second meeting. Two months later, they invested in the company.

I learned two lessons. First, always have a backup video of your demo. Second, people remember stories, not slides.
Q: Why was the author terrified before the presentation? | Because it was the first day of a new job | *Because it was their first presentation in English | Because the boss asked them to memorize every word
Q: What happened after the Wi-Fi stopped working? | The author finished the demo with a backup video | *An investor made a joke, and the author relaxed | A colleague fixed it, and the demo continued as planned
OPEN: What two lessons did the author learn, and do you agree with them? => The author learned to always have a backup video of the demo and that people remember stories, not slides. I agree, because stories are easier to remember and they connect with people.
V: terrified | aterrado, muy asustado | extremely afraid | I was terrified before my first talk.
V: to memorize | memorizar | to learn something so you can remember it exactly | I had memorized every word.
V: suddenly | de repente | quickly and unexpectedly | Suddenly, the Wi-Fi stopped working.
V: unexpected | inesperado | not expected; surprising | Something unexpected happened.
V: script | guion | the written text of what someone will say | I stopped following my script.
V: to invest | invertir | to put money into something to get a profit | They invested in the company.
ERR: I {was show|was showing} the login screen when the Wi-Fi stopped. // Action in progress in the past: was + -ing
ERR: I had practiced for a week, {but|so} I knew every word. // For a result, use so
ERR: {Despite|Although} the demo never worked, they liked the conversation. // Although + full sentence. Despite + noun or -ing.
ERR: Two months later, they invested {on|in} the company. // Invest in
GAP: I ___ practiced for a whole week before the presentation. = had | have
GAP: While my colleague was fixing the Wi-Fi, I ___ to the investors about the problem. = talked, spoke, was talking, was speaking | talk
GAP: ___ I had memorized every word, I couldn't remember a single one. = Although, Even though, Though, While | linker for a contrast, before a full sentence
GAP: I was showing the login screen when, ___, the Wi-Fi stopped working. = suddenly, all of a sudden, unexpectedly, unfortunately, out of nowhere, out of the blue, without warning | adverb: fast, when you don't expect it
SPEAK: conversation | Liam and Sophie, two international friends you meet at a conference dinner | yourself, telling a story | At dinner, everybody tells a funny or memorable story. Tell yours (real or invented): a trip, a first day at work, a presentation that went wrong… Then listen to theirs and react. | Tell your story with narrative tenses (was doing, had done, did) and linkers (suddenly, then, although, in the end), and react naturally to their stories (No way! That's hilarious!).
WRITE: Write a short story (5–6 sentences) about a memorable day in your life. Use the past continuous, the past perfect and at least two linkers. => It was my first day at my first job, and I was terrified. I had prepared my clothes and memorized the address the night before, but I had forgotten to charge my phone. While I was looking for the office, my phone suddenly died. I was completely lost, so I asked a woman for directions, and luckily she was going to the same building. Then something unexpected happened: she was my new manager! In the end, we laughed about it for years.

## S82 | Case study: a slow dashboard | tech
READ:
"Tell me about a performance problem you solved" is a very common interview question. Here is a realistic case study. You can use it as a model.

Situation: our analytics dashboard, built with React and a NestJS API on PostgreSQL, was taking twelve seconds to load for large customers. Customers were complaining, and one of them had threatened to cancel their contract.

First, I measured where the time went, instead of guessing (deciding without data). The browser's network tab showed that the main API call took nine seconds, so the backend was the biggest problem. However, the React Profiler, a tool that counts the renders of each component, also showed that the charts rendered six times during the first load.

On the backend, I ran EXPLAIN ANALYZE on the main query. It was scanning a table with 40 million events, because the filter on customer_id and date had no index. I added a composite index on those two columns, and the query went from eight seconds to 300 milliseconds. Then, since the old data in the dashboard never changed, I created a daily summary table, which made the most common query even faster.

On the frontend, I moved the date filter state into the filter component and saved the chart data with useMemo, so React didn't calculate it again. As a result, the charts rendered only once.

In the end, the dashboard loaded in under two seconds. The customer renewed their contract, and the summary-table approach became a pattern that we later reused in three other reports.
Q: What did the author do first? | Added an index to the main table | *Measured where the time went | Moved the date filter in the frontend
Q: Why did the author create a daily summary table? | Because the new index made the main query slower | *Because the old data in the dashboard never changed | Because the customer wanted a report every day
OPEN: Summarize the result of the case study in two sentences, with numbers. => The dashboard went from twelve seconds to under two seconds. The main query went from eight seconds to 300 milliseconds, and the customer renewed their contract.
V: case study | caso de estudio | a detailed description of a real situation | This case study is a good model for interviews.
V: to complain | quejarse | to say that you are not happy with something | Customers were complaining about speed.
V: to threaten | amenazar | to say you will do something bad if something doesn't change | They threatened to cancel the contract.
V: composite index | índice compuesto | an index on two or more columns | We added a composite index on customer_id and date.
V: summary table | tabla de resumen | a table that stores pre-calculated results | The summary table is updated every night.
V: to renew | renovar | to continue a contract for another period | The customer renewed their contract.
ERR: Before the fix, the main API call {take|took} nine seconds. // Past of take → took
ERR: First, I measured the load time {instead to guess|instead of guessing} the cause. // Instead of + -ing → instead of guessing
ERR: One customer {has threatened|had threatened} to cancel before I started. // Earlier than another past action → had + past participle
ERR: The customer {renovated|renewed} their contract. // A contract → renew. Renovate = fix up a house.
GAP: Customers ___ still complaining about the dashboard when I joined the team. = were | be (past continuous)
GAP: The main query was fast now; ___, the charts still rendered six times. = however, nevertheless, nonetheless, even so, unfortunately, sadly, on the other hand, despite that, despite this, in spite of that, in spite of this, that said | linker for a contrast, with a comma after it
GAP: As a ___, the charts rendered only once. = result, consequence | noun: what happens because of an action
GAP: ___ the end, the dashboard loaded in under two seconds. = In, By | preposition: the phrase means "finally"
SPEAK: interview | Daniel, a senior engineer in a technical-behavioral interview | a candidate telling a performance story | Daniel asks: "Tell me about a performance problem you solved." Then he asks follow-ups: How did you find the cause? What alternatives did you consider? How did you measure the result? What would you do differently? | Tell a clear STAR story with numbers, narrative tenses and linkers (first, then, however, as a result, in the end).
WRITE: Write your own performance story (5–6 sentences), real or realistic, following STAR. => Situation: customers were complaining because our product list took five seconds to load on mobile. Task: I was responsible for improving it before a sales campaign. Action: first, I measured and found that the API returned 2,000 products at once and that the main query had no index. Then I added pagination and a composite index on category and price. Result: the page loaded in under one second, and our biggest customer renewed their contract.

## S83 | The day an agent broke staging | ai
READ:
Last spring, our team was testing a new coding agent. We had given it a simple task: clean up old test data in the staging database. It was a Friday afternoon, and most of us were preparing for the weekend.

The agent worked fast. First, it read the schema and wrote a script. Then it ran the script. Unfortunately, nobody had limited its permissions, so it was using the same credentials as an admin. While we were chatting about weekend plans, it deleted every table with the word "test" in its name, including "test_results", which the QA team needed for a release on Monday.

We noticed the problem when the QA lead sent a message: "Where did my data go?" Luckily, we had made a backup the night before, so we restored most of the data in two hours. However, the QA team lost a full day of work.

In the retrospective, we checked the audit log and realized that the agent had done exactly what we had asked. The real problem was our setup. As a result, we introduced three safeguards: agents now run in a sandbox with limited permissions, every destructive command needs human approval, and the agent must show a dry run before it changes any data.

Although the day was stressful, it taught us an important lesson: an agent is only as safe as the environment you give it.
READ-CHECK: 2 | What was the team doing while the agent deleted the tables? | They were chatting about their weekend plans.
Q: Why could the agent delete the tables? | Because the QA lead gave it the wrong task | *Because nobody had limited its permissions | Because the team had turned off the audit log
Q: Which safeguard did the team introduce? | An admin now runs every script for the agents | *A human now approves every destructive command | The agents now ask the QA team for a backup
OPEN: Retell the incident in 3–4 sentences using first, then, however and as a result. => First, we gave the agent a task to clean up test data. Then it ran a script with admin permissions and deleted important tables. However, we had a backup, so we restored most of the data. As a result, we now run agents in a sandbox.
V: permission | permiso | the right to do an action in a system | The agent only has read permission on production.
V: destructive | destructivo | that deletes or damages data or things | DROP TABLE is a destructive command.
V: audit log | registro de auditoría | a record of who did what in a system, and when | The audit log showed every command the agent ran.
V: safeguard | salvaguarda, medida de protección | something that protects against damage or mistakes | Human approval is our main safeguard.
V: sandbox | entorno aislado (sandbox) | an isolated environment where code can run without affecting real systems | The agent runs in a sandbox with fake data.
V: dry run | simulacro, ejecución de prueba | running a process to see what it would do, without making real changes | The dry run showed that 40 tables would be deleted.
ERR: That Friday, while we {are chatting,|were chatting,} the agent deleted the tables. // Action in progress in the past → were + -ing, not are + -ing
ERR: Luckily, we {have made|had made} a backup the night before. // Earlier than another past moment → had made, not have made
ERR: {Despite|Although} the day was stressful, it taught us a lesson. // Although + full sentence. Despite + noun.
ERR: We {were noticing|noticed} the problem when the QA lead sent a message. // Short, single action → simple past: noticed
GAP: We ___ for the weekend when the agent started. = were preparing, were getting ready, were leaving, were planning, were packing, were waiting | prepare (past continuous)
GAP: When the agent started, nobody ___ its permissions to the test data. = had limited, had restricted | limit (past perfect)
GAP: The agent had admin permissions. ___ of this, it could delete every table. = Because, As a result, As a consequence | linker (cause)
GAP: ___ we had a backup, the QA team lost a full day of work. = Although, Even though, Though, While | linker (contrast)
SPEAK: interview | Nina, a hiring manager who asks behavioral questions | a candidate with experience using AI tools | Nina asks: "Tell me about a time when something went wrong with a new tool or process. What happened, and what did you learn?" Use the agent story from the reading or a real story. | Tell a clear STAR story with the past continuous for the background, the past simple for actions, the past perfect for earlier events, and linkers (first, however, as a result).
WRITE: Write a short incident summary (4–5 sentences) about the agent that deleted data. => On Friday, a coding agent deleted several tables in staging. We were testing it, and nobody had limited its permissions. We restored most of the data from a backup, although the QA team lost a day of work. As a result, agents now run in a sandbox, and destructive commands need human approval.

## S84 | Review & mock: Full interview | review
TALK: Tell the story of your best project as a STAR answer: situation, task, action and result.
MOCK: Full interview (technical + behavioral) | Rachel, an engineering manager, in a final-round interview | Tell me about yourself in two minutes. ;; Tell me about a time something went wrong in production. ;; How would you design the backend for a simple booking app? ;; Tell me about a performance problem you solved. ;; Why should we hire you? ;; Do you have any questions for me?
`;

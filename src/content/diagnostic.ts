// Placement test used on Session 1 and repeated on the final session (same items, so
// you can compare). Items go roughly from A2 to B2.
export default String.raw`
## S1 | Diagnostic: where you start | diagnostic
READ:
Our team builds a booking app for small clinics. Last year the app was slow, and many patients complained because the calendar took several seconds to load. We have improved it a lot since then.

First, we measured everything. The problem was not the frontend, as we had thought, but a query that was run for every appointment on the screen. After we rewrote it, the calendar loaded in less than a second.

Next month we are going to add online payments. If the integration works well, clinics will be able to charge patients before their visit. However, some clinics told us that they preferred to keep taking payments at the front desk, so online payments will be optional.
Q: The app ___ appointments for small clinics. | manage | *manages | managing | is manage
Q: Please wait, I ___ the tests right now. | run | *am running | runs | have run
Q: Yesterday we ___ a bug in the login page. | find | have found | *found | finded
Q: We ___ React since 2021. | use | used | *have used | are using
Q: Passwords ___ in plain text. | should never store | *should never be stored | never should storing | should never stored
Q: If the API ___ an error, the app shows a message. | will return | *returns | returned | return
Q: PostgreSQL is ___ than many NoSQL databases for reports. | more better | gooder | *better | more good
Q: A middleware is a function ___ runs before the handler. | what | who | *that | where
Q: Don't worry, I ___ the pull request after lunch. | review | *will review | am reviewing to | reviewed
Q: Can you give me ___ about my code? | a feedback | feedbacks | *some feedback | an feedback
Q: I'm used to ___ remotely. | work | *working | worked | to work
Q: If I ___ more time, I would write more tests. | have | will have | *had | would have
Q: Last week she told me that the release ___ delayed, but now it's back on schedule. | is | *was | has | will
Q: I need to ___ how this endpoint works. | explain you | *explain to you | explain to you it | explaining you
Q: "Deprecated" means: | *still available but not recommended, because it may be removed in the future | brand new and experimental | deleted and no longer available
Q: A "bottleneck" is: | a type of database | *the part of a system that limits its performance | a tool for testing
Q: "To roll back" a deployment means: | *to go back to the previous version | to deploy it to more servers | to delete the repository
Q: "I'm afraid that won't be possible" is: | rude | *a polite way to give bad news | a question
Q: A "tight deadline" is: | *a deadline with very little time | a deadline that was cancelled | a very flexible deadline
Q: (Text) What was the real cause of the slow calendar? | The frontend | *A query that was run for every appointment | The online payments
Q: (Text) What did the team do first? | Added payments | *Measured everything | Rewrote the frontend
Q: (Text) What is the team going to add next month? | A new calendar | *Online payments | A new front desk
Q: (Text) Why will online payments be optional? | Because the integration is not ready | *Because some clinics prefer to keep taking payments at the front desk | Because patients don't trust online payments
Q: (Text) "We have improved it a lot since then" means: | They will improve it in the future | *They improved it after last year, and the result is visible now | They improved it only last year
WRITE: In 80–120 words, introduce yourself professionally: your current job, the technologies you use, one project or problem you worked on, and your goals for the next year. => I'm a fullstack developer with five years of experience. I work with React on the frontend and NestJS with PostgreSQL on the backend. Recently, I worked on a booking system for gyms, where I improved the performance of the main calendar: it used to take four seconds to load, and now it takes less than one. Over the next year, I want to work in an international team, improve my English for meetings and interviews, and learn more about system design.
TALK: Introduce yourself: who you are, what you do and why you want to improve your English.
MOCK: Diagnostic speaking assessment | an experienced English examiner who also knows software development | Tell me about yourself and your job. ;; Describe your typical workday. ;; Tell me about a problem you solved at work. ;; Explain one technology you use to someone who isn't a developer. ;; What are your plans for the next year?
`;

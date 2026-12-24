export default String.raw`
## S50 | Sprint planning | tech
READ:
In Scrum, work is organized in sprints, which usually last two weeks. Every sprint starts with a planning meeting where the team decides what it is going to deliver.

Before the meeting, the product owner (the person who decides what to build first) prioritizes the backlog, the list of everything the product might need. The most important items are at the top, and many of them are user stories. A good user story describes a need from the user's point of view: "As a customer, I want to save my card, so that I can pay faster next time."

During planning, the team discusses each story and estimates it. Many teams use story points instead of hours, because they measure complexity and uncertainty, not time. A popular technique is planning poker: everyone chooses a card at the same time, and if the numbers are very different, the people with the highest and lowest estimates explain their reasons.

Then the team looks at its velocity, the number of points it usually completes in a sprint, and commits to a realistic amount of work. If the team usually completes 30 points, it is not going to promise 50.

At the end of the meeting, everyone knows the sprint goal. For example: "This sprint we are going to release saved cards to 10% of users." Two weeks later, in the sprint review, the team will show what it has built.
Q: Why do many teams use story points instead of hours? | Because points measure time better than hours | *Because points measure complexity, not time | Because points show who works faster on the team
Q: What happens in planning poker if the estimates are very different? | The team calculates the average of all the numbers | *The people with the highest and lowest numbers explain why | The product owner chooses the number that the team uses
OPEN: What is velocity, and how does the team use it in planning? => Velocity is the number of points the team usually completes in a sprint. The team uses it to commit to a realistic amount of work, so they don't promise more than they can deliver.
V: sprint | sprint (iteración) | a short, fixed period of work, usually two weeks | This sprint we are going to finish the checkout.
V: backlog | backlog (lista de pendientes) | the ordered list of work the product might need | The bug is in the backlog.
V: user story | historia de usuario | a short description of a need from the user's point of view | This user story says what the customer needs and why.
V: to estimate | estimar | to say how much time, money or work something will probably need | We estimated the story at 5 points.
V: velocity | velocidad (del equipo) | how much work a team usually completes in a sprint | Our velocity is about 30 points.
V: to commit to | comprometerse a | to promise to do something | We committed to 28 points.
ERR: This sprint we {will going to|are going to} release saved cards. // Do not mix two future forms. Say "are going to release" or "will release".
ERR: The team is not going to {promising|promise} 50 points. // After going to, use the base verb: promise
ERR: Don't worry, I {check|will check} it right now. // Deciding or offering now → use will: "I will check"
ERR: The team committed {with|to} 28 points this sprint. // Say "commit to", not "commit with"
GAP: What ___ we going to build next sprint? = are | be (question)
GAP: Who can write the tests for that story? OK, I ___ do it. = will, can, could | modal verb (offer)
GAP: When are you having the sprint review? We ___ it on Friday at 10. = are having, are going to have, will have, have, will be having, are doing | the verb of the question: be + -ing (plan with a date)
GAP: How many points does your team complete per sprint? My team usually ___ about 30. = completes, finishes, does, delivers | complete (he / she / it form)
SPEAK: roleplay | Natalia, the product owner, running sprint planning | a developer on the team | Natalia wants to include three big stories in the next sprint: saved cards, an export to Excel and a new onboarding screen. The team's velocity is 30 points, and the three stories add up to 45. Estimate, ask questions, and help decide what the team is going to commit to. | Use going to for plans, will for quick decisions and offers, and negotiate a realistic sprint goal.
WRITE: Write a sprint goal and two user stories for an app you know. Use going to in the goal. => Sprint goal: this sprint we are going to build the report export, the top item in our backlog. User story 1: As a manager, I want to export a report to Excel, so that I can share it with my boss. User story 2: As a user, I want to receive an email when the export is ready, so that I don't have to wait on the page.

## S51 | Presenting a product roadmap | tech
READ:
A roadmap shows where a product is going over the next few months. It is not a promise with exact dates; it is a plan that will change as the team learns more.

Many teams organize their roadmap in three columns: Now, Next and Later. "Now" contains the work that is happening this quarter, so it is detailed and quite certain. "Next" contains the work that the team is going to start soon, and "Later" contains ideas that are still uncertain. This format is honest, because it shows that confidence goes down the further you look into the future.

When you present a roadmap to stakeholders, start with the why. Explain the business goals first, for example "We are going to reduce churn by 15%", and then show how each initiative supports those goals. People accept changes more easily when they understand the reasons.

Be careful with the language you use. "We will launch the mobile app in March" sounds like a promise that every customer will be able to use it that month. "We are planning to launch it in Q1" or "We expect to start beta testing in March" is more accurate.

Finally, invite questions and expect pushback. A sales director will probably ask why their favorite feature is in "Later". Listen, explain the trade-offs, and remember that the roadmap is a conversation, not a contract.
Q: Why is the Now / Next / Later format considered honest? | Because it gives an exact date for each feature | *Because it shows that later plans are less certain | Because it hides the ideas that are still uncertain
Q: What should you explain first when you present a roadmap? | The date of each feature | *The business goals | The trade-offs of each feature
OPEN: Why is "We are planning to launch it in Q1" better than "We will launch it in March"? => Because "We will launch it in March" sounds like a promise with an exact date. "We are planning to launch it in Q1" is more accurate, because plans can change.
V: roadmap | hoja de ruta | a plan that shows where a product is going | The roadmap has three columns.
V: quarter | trimestre | a period of three months | We are going to release it next quarter.
V: stakeholder | parte interesada | a person who is affected by or interested in a project | The stakeholders want a demo.
V: churn | tasa de abandono | the number of customers who stop using a product | Our goal is to reduce churn.
V: accurate | preciso, exacto | correct and true in every detail | Give an accurate estimate.
V: pushback | resistencia, objeciones | disagreement or opposition to an idea | Expect some pushback from sales.
ERR: Next quarter we {will to start|are going to start} the mobile app. // Say "are going to start" or "will start". No "to" after will.
ERR: We are planning {launching|to launch} the app in Q1. // Plan + to + verb → plan to launch
ERR: The roadmap is going to {changes|change} as we learn. // After going to, use the base verb: change
ERR: We expect {starting|to start} beta testing in March. // Expect + to + verb → expect to start
GAP: The app is too slow, so in Q2 we ___ going to focus on performance. = are | be
GAP: When are you presenting the new dashboard? We ___ it to the stakeholders next Monday. = are presenting, are going to present, will present, present, will be presenting, are showing | the verb of the question: be + -ing (plan with a date)
GAP: Our team expects ___ start the beta in March. = to | the word that goes between "expect" and a verb
GAP: I'm sure that the roadmap ___ change as we learn more. = will, is going to | modal verb (prediction)
SPEAK: roleplay | Mr. Harris, the sales director, in a roadmap presentation | a developer presenting the engineering part of the roadmap | You are presenting the roadmap for the next two quarters. Mr. Harris is unhappy because a feature that a big client wants ("custom reports") is in "Later". Present the plan, explain the reasons and handle his pushback. | Use future forms correctly (going to / will / present continuous / expect to), explain trade-offs and stay calm and professional.
WRITE: Write a short roadmap update (4–5 sentences) for your team's channel using different future forms. => Roadmap update: this quarter we are going to focus on performance and stability. On Monday we are starting the migration to a newer version of Postgres. Next quarter we are planning to build the mobile app, and we expect to start beta testing in May. Custom reports are in "Later" for now. We will review this with the stakeholders in June.

## S52 | Migrating a legacy application | tech
READ:
Sooner or later, every developer has to work on a legacy system: an old application that still makes money but is difficult to change. Maybe it uses an old version of a framework, has no tests, and only one person understands it.

The tempting solution is a complete rewrite. "We are going to build it again from scratch, and this time it will be perfect." Unfortunately, big rewrites often fail. They take much longer than expected, and the old system keeps changing while the new one is being built.

A safer approach is the strangler fig pattern. The name comes from a tree that grows around another tree and slowly replaces it. In software, you put a proxy in front of the old system. Then you build new features in a new service and move existing features one by one. The proxy sends each request to the old or the new system. Over time, the new system grows and the old one shrinks, until you can switch it off.

Before you move anything, you are going to need tests. Characterization tests describe what the system does today, even if the behavior is strange. They protect you from breaking things that users depend on.

Finally, plan the migration in small, reversible steps. If something goes wrong, you will be able to send the traffic back to the old system in minutes.
Q: Why do big rewrites often fail, according to the text? | Teams write too many tests before they start | *They take too long, and the old system keeps changing | Teams switch off the old system before they finish
Q: What do characterization tests do? | They describe how the new system should work | *They describe how the old system works today | They compare the speed of the two systems
OPEN: Explain the strangler fig pattern in your own words. => The strangler fig pattern replaces an old system slowly. You put a proxy in front of it, build new features in a new service and move old features one by one, until you can switch off the old system.
V: legacy | heredado, antiguo (sistema) | old but still in use, and hard to change | We are migrating a legacy PHP app.
V: rewrite | reescritura | writing a program again from the beginning | A full rewrite often takes years.
V: tempting | tentador | attractive, even if it isn't a good idea | It's tempting to start from scratch.
V: proxy | proxy, intermediario | a server that receives requests and forwards them to another server | The proxy decides where each request goes.
V: to shrink | encogerse, reducirse | to become smaller | The old system shrinks over time.
V: reversible | reversible | that can be undone | Plan the migration in reversible steps.
ERR: We are going to {built|build} the new service in NestJS. // After going to, use the base verb: build
ERR: If something goes wrong, we {can be able to|will be able to} switch back. // Do not use can with be able to. Say "will be able to".
ERR: Big rewrites take {more long|longer} than expected. // long → longer
ERR: The old system {keep|keeps} changing while we build the new one. // He, she, it: add -s → keeps
GAP: First we ___ going to write characterization tests. = are | be
GAP: The proxy ___ each request to the old or the new system. = sends, forwards, routes, directs, passes, redirects | send
GAP: I'm sure that after the migration we ___ be able to switch off the old app. = will, are going to | modal verb (future)
GAP: We ___ meeting the billing team on Monday at 10 to plan the migration. = are, will be | be (plan with a date)
SPEAK: roleplay | Paula, your tech lead, in a planning session | a developer who has studied the legacy system | The company's billing system is ten years old, written in an old framework, with no tests. Management wants a full rewrite in six months. You think the strangler fig approach is safer. Plan the first three months with Paula. | Present a step-by-step plan with future forms (First we are going to…, then we will…), explain risks and agree on the first milestone.
WRITE: Write a short migration plan (4–5 sentences) for a legacy app, with future forms and sequence words. => First, we are going to write characterization tests for the most important flows of the legacy app. Next month we are putting a proxy in front of it. Then we will move the reports module to a new NestJS service. After that, we will move payments in small, reversible steps. We expect to switch off the old system by the end of the year.

## S53 | Moving to a new city | general
READ:
Next month Valeria is moving from Mexico City to Madrid. She got a job as a frontend developer at a startup, and she is starting on March 1st.

She has a lot to organize. First, she is going to find a place to live. She doesn't want to sign a one-year lease before she knows the neighborhoods, so she is going to stay in a short-term rental for the first four weeks. She has already booked one near her office, and the landlord is meeting her at the apartment on the day she arrives.

Her company is helping with the paperwork. Next week she has an appointment at the consulate to get her visa, and a colleague from HR is going to send her a checklist of the documents she will need in Spain.

Valeria is excited but also a little nervous. She thinks the first weeks will be hard, because she doesn't know anyone in Madrid. That is why she has a plan: she is going to join a running club and attend a tech meetup in her first week. "If I wait until I feel ready, I will never meet anyone," she says.

Her friends have already organized a goodbye party for next Saturday. She will probably cry, but she promises she will come back for Christmas.
Q: Why is Valeria going to stay in a short-term rental first? | To save some money before she signs a long lease | *To explore the neighborhoods before she signs a lease | To wait for her visa before she signs a lease
Q: What is Valeria's plan to meet people? | Go to a party that her friends have organized | *Join a running club and go to a tech meetup | Wait a few weeks until she feels ready
OPEN: Imagine you are moving to a new city next month. What are you going to do first? => First, I am going to find a place to live near my office. Then I will open a bank account and get a local phone number. I'm also going to join a sports club to meet new people.
V: lease | contrato de arrendamiento | a legal agreement to rent a home for a period | I signed a one-year lease.
V: short-term rental | renta temporal | a home you rent for days or weeks | I'm staying in a short-term rental.
V: landlord | arrendador, casero (dueño del depa) | a person who rents a home to you | The landlord is meeting me at 6.
V: paperwork | trámites, papeleo | the documents you need to complete | The paperwork took two months.
V: appointment | cita | a meeting at a fixed time, often official or medical | I have an appointment at the consulate.
V: neighborhood | colonia, barrio | an area of a city | Which neighborhood do you recommend?
ERR: Next month Valeria {will moving|is moving} to Madrid. // Say "is moving" or "will move". Never "will moving".
ERR: She {will to stay|is going to stay} in a short-term rental. // No "to" after will. Say "will stay" or "is going to stay".
ERR: Next week she has {a date|an appointment} at the consulate. // Doctor or office visit = appointment. Date = romantic.
ERR: I think the first weeks {are going be|are going to be} hard. // Do not forget "to": "are going to be". "Will be" is right too.
GAP: The landlord ___ meeting her at the apartment next Sunday. = is, will be | be (plan with a date)
GAP: She wants to meet people, so she ___ going to join a running club. = is | be
GAP: She promises she ___ come back for Christmas. = will, is going to | modal verb (promise)
GAP: If I wait until I feel ready, I ___ never meet anyone. = will, may, might | modal verb (future result)
SPEAK: roleplay | Carmen, a landlady in Madrid, on the phone | someone who is moving to Madrid next month | You want to rent Carmen's apartment for one month. Ask about the price, what is included (Wi-Fi, bills), the neighborhood, the check-in time and the deposit. Tell her your arrival plans. | Ask clear questions, describe your plans with future forms (I'm arriving on…, I'm going to…) and confirm the booking.
WRITE: Write a message to a future landlord (4–5 sentences) about your arrival plans and two questions. => Hi Carmen! I'm arriving in Madrid on Sunday, February 28th, at around 4 p.m. I'm going to take a taxi from the airport, so I will probably be at the apartment by 6. Can we sign the lease that evening? I need it for my appointment at the bank on Monday morning. Also, is there a supermarket in the neighborhood? Thank you!

## S54 | A testing strategy | tech
READ:
"We are going to write tests later" is a sentence that every developer has heard, and "later" usually never comes. A clear testing strategy helps a team decide what to test, how and when.

The classic model is the testing pyramid. At the bottom, there are many unit tests. They test small pieces of logic, like a function that calculates a discount, and they run in milliseconds. In the middle, there are fewer integration tests, which check that several parts work together, for example a NestJS service with a real PostgreSQL database. At the top, there are a few end-to-end (E2E) tests, which simulate a real user in a browser with tools like Playwright or Cypress. They are slower and more fragile, but they give the most confidence.

Some developers prefer the "testing trophy", which puts more weight on integration tests, because they test behavior closer to real use without the cost of E2E tests.

Whatever model you choose, a few rules are always useful. Test behavior, not implementation details. Write a test for every bug you fix, so it will never come back. And keep the test suite fast; if it takes thirty minutes, people are going to stop running it.

Next sprint, our team is going to add E2E tests for the three most important flows: sign-up, checkout and password reset.
Q: Where are unit tests in the testing pyramid, and why? | At the top, because they are slower and more fragile | *At the bottom, because there are many and they are fast | In the middle, because they use a real database
Q: Why does the text recommend writing a test for every bug you fix? | So the whole test suite runs faster | *So the bug never comes back | So the test simulates a real user
OPEN: What is the team going to do next sprint? => Next sprint the team is going to add E2E tests for the three most important flows: sign-up, checkout and password reset.
V: unit test | prueba unitaria | a test for a small piece of code, like one function | Every service has unit tests.
V: integration test | prueba de integración | a test that checks that several parts work together | Our integration tests use a real database.
V: end-to-end | de extremo a extremo (E2E) | testing the whole app like a real user would | The E2E tests run in Chrome.
V: fragile | frágil | easy to break | E2E tests are more fragile than unit tests.
V: weight | peso, importancia | how important something is compared to other things | The trophy puts more weight on integration tests.
V: suite | suite, conjunto (de pruebas) | a group of tests that run together | The test suite takes four minutes.
ERR: Next sprint we {adding|are adding} E2E tests for checkout. // Plans: are + -ing. Do not forget "are".
ERR: Integration tests check that several parts {works|work} together. // "Parts" is plural → work (no -s)
ERR: E2E tests are {more slow|slower} than unit tests. // slow → slower
ERR: I will {to write|write} a test for this bug. // After will, use the base verb: will write
GAP: Next sprint we ___ finally going to test the checkout flow. = are | be
GAP: Don't worry, I ___ add a test for this bug now. = will, can, am going to, could | modal verb (decision now)
GAP: E2E tests ___ a real user in a browser. In other words, they act like one. = simulate, imitate, mimic, copy, emulate, replicate, behave like | the verb form of "simulation"
GAP: In the testing pyramid, there are ___ E2E tests than unit tests. = fewer, far fewer, a lot fewer | few (comparative)
SPEAK: roleplay | Omar, your team lead, who wants 100% test coverage by next month | a developer who thinks the goal is unrealistic | Omar announces that the team is going to reach 100% coverage next month. You agree that tests are important, but you think 100% is not the right goal. Propose a realistic strategy: what you are going to test first, and how. | Discuss plans with future forms, compare types of tests and agree on a realistic strategy.
WRITE: Write a short testing plan (4–5 sentences) for a feature you are building, with future forms. => For the new password reset flow, we are going to write unit tests for the token logic first. Then we will add integration tests for the reset endpoint with a real database. Next week, Ana is writing one end-to-end test with Playwright for the whole flow. We expect to finish everything before the release on Friday.

## S55 | Planning an AI feature with RAG | ai
READ:
Next quarter, our team is going to build an assistant that answers questions about our internal documentation. Right now, new developers ask the same questions in Slack every week, and the answers are hidden in hundreds of pages.

We are going to use a technique called retrieval-augmented generation, or RAG. The idea is simple: before the model answers, the app finds the most relevant parts of the documentation and adds them to the prompt. The model will answer from our knowledge base, not from its memory.

Here is the plan. First, we are going to split every document into chunks of about 300 words. Then we are going to turn each chunk into an embedding, a list of numbers that represents its meaning. The embeddings will be stored in a vector database; we are using pgvector, because we already run PostgreSQL.

When a user asks a question, the app will run a semantic search: it will find the chunks whose meaning is closest to the question, even if they use different words.

We are presenting the plan to the stakeholders on Monday, and we are starting a two-week prototype the day after. I think the hardest part will be keeping the documents up to date. Our team lead said: "Don't worry, I'll write the script that updates the embeddings every night."
READ-CHECK: 2 | What does RAG do before the model answers? | The app finds the most relevant parts of the documentation and adds them to the prompt.
Q: What problem is the assistant going to solve? | The documentation has a lot of wrong answers | *The answers are hidden in hundreds of pages | The documentation is too short for new developers
Q: What is an embedding? | A part of a document with about 300 words | *A list of numbers that represents what a text means | A database that finds the most similar documents quickly
OPEN: Describe the next steps of the project with "going to", and one decision you make now with "will". => First, we are going to split the documents into chunks. Then we are going to create embeddings and store them in a vector database. Nobody has written the test questions yet, so I will write them today.
V: retrieval-augmented generation (RAG) | generación aumentada por recuperación | a technique that finds relevant documents and adds them to the prompt before the model answers | We used RAG so the assistant answers from our docs.
V: knowledge base | base de conocimiento | a collection of documents and answers about a product or company | The knowledge base has 400 articles.
V: chunk | fragmento | a small piece of a larger document | Each chunk has about 300 words.
V: embedding | embedding (vector semántico) | a list of numbers that represents the meaning of a text | Similar sentences have similar embeddings.
V: vector database | base de datos vectorial | a database that stores embeddings and finds the most similar ones quickly | We use pgvector as our vector database.
V: semantic search | búsqueda semántica | a search that finds results by meaning, not by exact words | Semantic search found the answer even with different words.
ERR: Next quarter we {going|are going} to build an assistant. // Going to needs be: "we are going to"
ERR: Nobody has time? OK, {I write|I'll write} the script today. // Deciding or promising now → use will: "I'll write"
ERR: We {are present|are presenting} the plan on Monday. // A plan with a day → are + -ing: "are presenting"
ERR: The model will {answers|answer} from our knowledge base. // After will, use the base verb, no -s: answer
GAP: Which vector database are you going to use? We ___ pgvector. = are going to use, will use, are using, will be using | the verb of the question (plan)
GAP: Nobody has tested the search yet? No problem, I ___ test it now. = will, can, am going to, could | modal verb (decision now)
GAP: When are you starting the prototype? We ___ it on Tuesday, the day after the meeting. = are starting, are going to start, will start, start, will be starting | the verb of the question: be + -ing (plan with a date)
GAP: I'm sure that next quarter the hardest part ___ keeping the docs up to date. = will be, is going to be | be (prediction)
SPEAK: roleplay | Rachel, an engineering manager in a planning meeting | the developer who suggested the documentation assistant | Rachel asks about your plan: what you are going to build, the steps, the dates you have already set and the risks. In the middle of the meeting she asks for a volunteer to write the test questions. | Use going to for the plan, the present continuous for arranged dates, and will for an on-the-spot decision ("I'll do it").
WRITE: Write a short project update (4–5 sentences) about an AI feature your team is going to build. => Next month we are going to add semantic search to our help center. We are going to split the articles into chunks and store their embeddings in pgvector. We are meeting the design team on Tuesday to review the interface. I will share the final design by Friday.

## S56 | Review & mock: Your goals | review
TALK: Your plans: what you are going to do next week at work, and your goals for the next three years.
MOCK: Career goals | Laura, a hiring manager at a remote-first company | Where do you see yourself in three years? ;; What are you going to learn next, and why? ;; How do you plan and estimate your work? ;; Tell me about a time a plan changed. What did you do? ;; Why are you looking for a new job now?
`;

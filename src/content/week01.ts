export default String.raw`
## S2 | Reading a README | tech
READ:
Most projects on GitHub have a file called README.md. It is the first thing a new developer reads, so a good README answers three questions: what does this project do, how do I install it, and how do I use it?

A typical README starts with a short description, for example: "Taskly is a small web app that helps teams track daily tasks." Then it lists the prerequisites, such as Node.js 24 or a running PostgreSQL database. After that, the installation section shows the commands you need to run, usually inside a code block.

The usage section explains the main features, often with examples and screenshots. Many READMEs also have a section about environment variables, because the app does not work without them.

Good READMEs are short and clear. They use the present simple to describe how things work: "The script creates a test user" or "The server listens on port 3000." If something is changing, the authors may add a note: "We are currently rewriting the API, so some endpoints are deprecated."

Right now, our team is updating the README of our main project, and I am writing the troubleshooting section.
REFERENCE: Taskly README.md
Overview — Taskly is a small web app that helps teams track daily tasks. It uses React, NestJS and PostgreSQL.

Prerequisites — Install Node.js 24 and start a local PostgreSQL database.

Setup — Run npm install. Copy .env.example to .env and set DATABASE_URL to your local database. Run npm run dev to start the app.

Usage — Open http://localhost:5173. Create a task, assign it to a teammate and mark it as done.

Troubleshooting — If the API does not start, check that PostgreSQL is running and that DATABASE_URL points to the correct database.
READ-CHECK: 2 | In a typical README, what comes before the installation section? | A short description of the project, and then the prerequisites.
Q: According to the text, what is the main purpose of a README? | *To explain what a project does and how to install and use it | To help new developers track the daily tasks of the team | To warn new developers about endpoints that are deprecated
Q: In the example note, why are some endpoints deprecated? | Because the team is updating the README | *Because the team is rewriting the API | Because they need environment variables
OPEN: Which section of a README would you read first if the app does not start? Why? => I would read the troubleshooting section first, because it explains common problems and how to fix them. I would also check the environment variables section.
V: prerequisite | requisito previo | something you need before you can install or use something | Node.js 24 is a prerequisite for this project.
V: usage | uso, modo de uso | the way something is used; a README section with examples | The usage section shows how to run the main commands.
V: environment variable | variable de entorno | a value outside the code, like a password or a URL, that configures the app | Set the DATABASE_URL environment variable before you start.
V: to listen on | escuchar en (un puerto) | to wait for requests on a network port | The server listens on port 3000.
V: deprecated | obsoleto, en desuso | still available but not recommended, because it will be removed | This endpoint is deprecated; use /v2/users instead.
V: troubleshooting | solución de problemas | finding and fixing the cause of a problem | The troubleshooting section saved me an hour.
ERR: The server {listen|listens} on port 3000 by default. // He, she, it: add -s → listens
ERR: Right now I {write|am writing} the installation section. // "Right now" → use am/is/are + -ing
ERR: This project {is depending|depends} on Node.js 24. // "Depend" does not use -ing: say depends
ERR: {Is|It is} important to read the prerequisites first. // English needs a subject: say "It is"
GAP: The README ___ you how to install the app. = shows, tells, teaches | show
GAP: Sorry, I can't hear you. I ___ to a podcast about Node.js. = am listening | listen
GAP: This script always ___ a test user when the database is empty. = creates, adds, generates, inserts, makes, sets up | create
GAP: At the moment we ___ from REST to GraphQL, so some endpoints are deprecated. = are moving, are migrating, are switching, are changing, are transitioning | move
SPEAK: conversation | a friendly developer you meet at a local tech meetup | yourself, a fullstack developer | You meet at a tech meetup. You introduce yourselves and talk about what you do, the technologies you use and what you are working on these days. | Introduce yourself clearly, describe your current work with the present continuous, and ask at least three questions back.
TALK: Read Taskly README.md out loud once. Then tell a new teammate what the project does, how to run it and what to try if it fails.
WRITE: Use the Taskly README below as a reference. Write 3–4 sentences introducing a project you have built or an imaginary one. Include what it does, the stack and one prerequisite. => TaskFlow is a web app that helps small teams organize their daily tasks. The frontend uses React, and the backend uses NestJS with a PostgreSQL database. The main prerequisite is Node.js 24. The server listens on port 3000 by default, but you can change the port with an environment variable.

## S3 | What is an API? | tech
READ:
An API (Application Programming Interface) is a contract between two programs. One program, the client, sends a request, and the other program, the server, sends back a response. When you open a weather app, the app does not calculate the weather; it asks a weather API for the data.

Most web APIs today follow REST principles. A REST API organizes data into resources, such as users, orders or products. Each resource has a URL, called an endpoint, for example /users or /orders/42. The client uses HTTP methods to say what it wants to do: GET reads data, POST creates data, PUT or PATCH updates it, and DELETE removes it.

The server answers with a status code and, usually, a body in JSON format. A 200 code means that everything is OK, 201 means that a resource was created, 404 means that the resource does not exist, and 500 means that something failed on the server.

Many developers use tools like Postman or curl to test an API before they connect it to the frontend. Right now, I am using Postman to check the endpoints of a NestJS project.
READ-CHECK: 1 | In the weather app example, which program sends the request? | The weather app is the client. It sends the request to the weather API.
Q: What is the author doing with Postman right now? | Connecting a weather API to the frontend | *Checking the endpoints of a project | Creating new orders with an API
Q: Which HTTP method creates a new order? | GET | *POST | PATCH
OPEN: What does a 404 status code mean, and when could you get one? => A 404 means that the resource does not exist. For example, you can get one if you request /users/99 and there is no user with that ID.
V: contract | contrato, acuerdo | a clear agreement about what each side sends and receives | The API is a contract between the frontend and the backend.
V: request | petición, solicitud | a message that a client sends to a server | The browser sends a request every time you open the page.
V: resource | recurso | a type of data that an API exposes, like users or orders | In this API, orders are a resource.
V: endpoint | endpoint (ruta de la API) | a URL where a client can access a resource | The /users endpoint returns all the users.
V: status code | código de estado | a number in the response that says if the request worked | The status code 201 means "created".
V: body | cuerpo (de la petición o respuesta) | the main content of a request or response, often JSON | The response body contains the new user.
ERR: The client {send|sends} a request to the server. // He, she, it: add -s → sends
ERR: Every time you send a request, the server {is answering|answers} with a status code. // "Every time" (general fact) → use the present simple
ERR: Can you {explain me|explain to me} how this endpoint works? // Say "explain to me", not "explain me"
ERR: A REST API {organize|organizes} data into resources. // He, she, it: add -s → organizes
GAP: A GET request ___ data without changing it. = reads, gets, retrieves, fetches, returns, obtains | read
GAP: Look! The frontend ___ a request to the API right now, and it works. = is sending, is making | send
GAP: A 500 code ___ that something failed on the server. = means, shows, indicates, says, tells you, tells us | mean / indicate
GAP: What ___ the word "deprecated" mean? = does | do
SPEAK: explain | a curious friend who works in marketing and knows nothing about programming | yourself, a developer | Your friend asks: "So what is an API, and what exactly do you do at work?" Use simple words and everyday examples, like a waiter taking orders in a restaurant. | Explain what an API is with an analogy, and describe one project you work on without technical jargon.
WRITE: Explain what an endpoint is to a junior developer in 3–4 sentences. Include an example. => An endpoint is a URL where a client can access a resource of an API. For example, GET /users returns a list of users and POST /users creates a new user. Each request uses an HTTP method that says what the client wants to do. The server answers with a status code, like 200 or 404.

## S4 | Git, branches and pull requests | tech
READ:
Git is a version control system: it saves the history of your code, so you can see what changed, who changed it and why. Each saved change is called a commit, and every commit has a message that describes it.

Most teams do not work directly on the main branch. Instead, a developer creates a new branch, for example feature/login-form, and makes commits there. When the work is ready, the developer pushes the branch to GitHub and opens a pull request (PR). A pull request asks the team to review the changes and merge them into main.

During the review, teammates read the code and leave comments. They may ask for changes, approve the PR or suggest a better solution. Many teams also run automatic checks, such as tests and a linter, on every pull request.

Sometimes two people edit the same lines in different branches. Then Git cannot merge them automatically, and you get a merge conflict. You need to open the file, choose the correct version and commit the result.

This week our team is trying a new rule: every pull request needs two approvals before we merge it.
Q: Why do most teams create a new branch instead of working on main? | So Git can save the history of every change | *So the team can review the changes first | So two people never edit the same lines of code
Q: What causes a merge conflict? | *Two people edit the same lines in different branches | Two teammates ask for different changes in a review | A pull request does not have enough approvals yet
OPEN: Describe the steps from creating a branch to merging a pull request. => First, I create a new branch from main. Then I make commits and push the branch to GitHub. After that, I open a pull request and my teammates review it. When they approve it and the checks pass, I merge it into main.
V: version control | control de versiones | a system that saves the history of changes in your code | Git is the most popular version control system.
V: branch | rama | an independent line of work in a repository | I created a new branch for the login form.
V: to merge | fusionar, integrar | to combine the changes of one branch into another | We merge the PR when it has two approvals.
V: pull request | solicitud de integración (PR) | a request to review changes and merge them into another branch | I opened a pull request this morning.
V: merge conflict | conflicto de fusión | when Git cannot combine two changes to the same lines | I spent an hour fixing a merge conflict.
V: approval | aprobación | when a reviewer says the changes are OK | The PR needs one more approval.
ERR: Every commit {have|has} a message that describes it. // "Every" + one thing → has
ERR: This week we {try|are trying} a new rule for pull requests. // "This week" (for now) → use are + -ing
ERR: I {made|asked} a question in the pull request. // Say "ask a question", not "make a question"
ERR: Git {don't|doesn't} merge the branches when there is a conflict. // He, she, it: use doesn't
GAP: My teammate ___ my pull request right now, so I am waiting for her comments. = is reviewing, is checking, is reading, is looking at, is testing | review
GAP: Git ___ the history of your code, so you never lose old versions. = saves, stores, keeps, tracks, records, maintains, preserves | save
GAP: We can't merge yet: we ___ two approvals, and we only have one. = need, require, must have, still need | verb: it is necessary to have something
GAP: Why ___ the pipeline fail every time I push? = does | do
SPEAK: roleplay | Laura, the team lead, running a quick daily standup on a video call | a fullstack developer on the team | It is the daily standup. Laura asks each person what they are working on, what they finished and if they have any blockers. You are working on a login form and you have a merge conflict. | Give a clear update (now / next / blockers) and ask Laura for help with the merge conflict.
WRITE: Write a commit message and a short pull request description (3–4 sentences) for a login form you added. => Commit: "Add login form with email validation". This pull request adds a login form to the home page. The form validates the email and shows an error message when the password is too short. The branch is up to date with main, so there are no merge conflicts. Please test the form on mobile before you give your approval.

## S5 | A day in the life of a remote developer | general
READ:
Marco is a backend developer from Monterrey, and he works remotely for a company in Austin, Texas. His day usually starts at 8:30. He makes coffee, checks Slack and reads his emails before the daily meeting at 9:00.

The meeting is in English, and it only takes fifteen minutes. Each person explains what they did yesterday, what they plan to do today and if they have any blockers. At first, Marco felt nervous because he did not understand all the accents, but now he feels much more comfortable.

After the meeting, Marco focuses on his tasks. He turns off notifications and works in blocks of fifty minutes. At lunchtime he goes for a short walk, because he spends many hours sitting at his desk.

These days Marco is learning a lot, because his team is building a new payment service. He is also taking an online English course on Tuesday and Thursday evenings. He says that the hardest part of remote work is not the code; it is communication. "You need to write clearly and ask questions early," he explains.
Q: Why did Marco feel nervous at first? | Because he had to explain his blockers in English | *Because he did not understand all the accents | Because his team did not understand his accent
Q: According to Marco, what is the hardest part of remote work? | Writing the code for a new service | *Communicating clearly with his team | Sitting at his desk for many hours
OPEN: Describe one habit from Marco's routine that you also have, or that you want to try. => Like Marco, I turn off notifications when I need to focus. I want to try his habit of taking a short walk at lunchtime, because I also spend many hours sitting at my desk.
V: remotely | de forma remota | from home or another place, not from the office | Marco works remotely for a US company.
V: blocker | impedimento, bloqueo | a problem that stops you from continuing your work | My blocker is that I don't have access to the database.
V: accent | acento | the way people from a place pronounce a language | Some accents are hard to understand at first.
V: to focus on | concentrarse en | to give all your attention to one thing | I focus on one task at a time.
V: to turn off | apagar, desactivar | to stop a device or a function | I turn off notifications when I code.
V: these days | estos días, últimamente | in the present period, not forever | These days I'm learning NestJS.
ERR: Marco {work|works} remotely for a company in Texas. // He, she, it: add -s → works
ERR: The meeting {is taking|takes} fifteen minutes every day. // Every day (routine) → use the present simple
ERR: People in the meeting {is|are} very friendly. // "People" is plural → are
ERR: He {is agree|agrees} with his manager about the new process. // "Agree" is a verb: say "I agree", not "I am agree"
GAP: Marco usually ___ for a short walk at lunchtime. = goes, goes out | go
GAP: These days Marco's team ___ on a new payment service. = is working, is focusing, is focused, has been working | work
GAP: What time ___ your workday usually start? = does | do
GAP: I can't talk now. I ___ dinner with my family. = am having, am eating, am making, am cooking, am preparing, am at | have
SPEAK: conversation | Sam, a friendly coworker from the US, chatting before a meeting starts | yourself | It is Friday. Before the meeting starts, Sam asks about your week, your plans for the weekend and your hobbies. Keep it light and natural, like real small talk. | Keep the conversation going: answer with details, ask follow-up questions and use expressions like "These days I'm…" or "I usually…".
WRITE: Describe your typical workday in 4–5 sentences. Use the present simple for routines and the present continuous for something that is happening these days. => I usually start work at nine and I check my messages first. Then I have a short meeting with my team. In the afternoon I focus on coding and I turn off notifications. These days I am learning NestJS, and I am also practicing English every evening.

## S6 | What is an AI model? | ai
READ:
Everybody talks about AI, but what is an AI model? A model is a program that learns patterns from many examples. It does not follow rules that a developer writes by hand; instead, it uses what it learned to guess the most probable answer for new input.

A large language model, or LLM, is a model that works with text. It learns from a very large amount of training data: books, websites, documentation and code. When you send it a question, the model predicts the next small piece of text, then the next one, and so on, until the answer is complete. That is why the answer often appears on your screen piece by piece.

The "large" in LLM refers to the number of parameters. A parameter is a number inside the model that changes during training. Modern models have billions of them.

An LLM does not understand the world like a person does, and it does not search the internet unless a developer connects it to a search tool. It only knows what its training data contains, so its knowledge stops at a certain date.

These days, my team is adding an LLM to our support app. Right now we are testing a feature that summarizes long customer tickets in three lines.
READ-CHECK: 2 | How does an LLM write an answer? | It predicts the next small piece of text, again and again, until the answer is complete.
Q: According to the text, how is a model different from a normal program? | *It learns patterns from many examples | It follows rules that a developer writes | It searches the internet for each answer
Q: Why does an LLM's knowledge stop at a certain date? | Because it has no space for more parameters | *Because it only knows what is in its training data | Because its parameters change with every new question
OPEN: Explain in your own words what "predicting the next piece of text" means. => It means that the model looks at the text it has so far and guesses which word, or piece of a word, comes next. It repeats this many times, so the answer grows one piece at a time.
V: AI model | modelo de IA | a program that learns patterns from examples and uses them to give a probable answer | We use an AI model to classify support tickets.
V: large language model (LLM) | modelo de lenguaje grande | an AI model that can read and write because it learned from a very large amount of text | A large language model can summarize a long document.
V: training data | datos de entrenamiento | the examples a model learns from | The training data includes books, websites and code.
V: to predict | predecir | to say what will probably happen or come next | The model predicts the next word in the sentence.
V: parameter | parámetro | a number inside a model that changes during training | Modern models have billions of parameters.
V: to summarize | resumir | to say the main ideas of something in a few words | The feature summarizes long tickets in three lines.
ERR: The model {predict|predicts} the next piece of text. // He, she, it: add -s → predicts
ERR: Right now we {test|are testing} a new AI feature. // "Right now" → use am/is/are + -ing
ERR: An LLM {is knowing|knows} only what its training data contains. // "Know" does not use -ing: say knows
ERR: {Is|It is} not a person; it is a program. // English needs a subject: say "It is"
GAP: A model ___ from many examples, like a student. = learns | learn
GAP: These days my team ___ an LLM to our support app. = is adding, is connecting, has been adding | add
GAP: Why ___ AI models sometimes make mistakes? = do | helper verb for a question about "they"
GAP: Look! The model ___ this long ticket in three lines right now. = is summarizing, is summing up, is explaining, is describing, is rewriting | summarize
SPEAK: explain | your aunt, who uses ChatGPT every day but has no idea how it works | yourself, a developer | At a family dinner, your aunt asks: "How does ChatGPT know everything? Is it searching Google?" Explain what an AI model is with simple words and an everyday comparison, like the autocomplete on her phone. | Explain what an LLM does with the present simple, correct the idea that it always searches the internet, and check that she understood.
WRITE: Write 3–4 sentences explaining what an LLM is to a teammate who has never used one. => An LLM is an AI model that reads and writes text. It learns patterns from a very large amount of training data, like books and code. When you ask it something, it predicts the answer one small piece at a time. It does not search the internet unless you connect it to a search tool.

## S7 | Review & mock: Tell me about yourself | review
TALK: Your week: what you learned about READMEs, APIs and AI models, and what your daily routine looks like.
MOCK: First interview with HR | Ana, a friendly HR recruiter at a software company that works with US clients | Tell me about yourself. ;; What technologies do you work with? ;; What are you working on at the moment? ;; Why do you want to work with an international team? ;; How do you usually organize your workday?
`;

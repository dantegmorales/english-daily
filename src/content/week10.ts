export default String.raw`
## S64 | Async communication in remote teams | soft
READ:
On a remote team that works across time zones, most communication is asynchronous: you write a message now, and your colleague answers hours later. Getting good at async communication is one of the most valuable skills for a remote developer.

The first rule is to avoid sending messages like "Hi!" or "Do you have a minute?" and then waiting. The other person sees the message, replies "Sure, what's up?", and by then you have gone to lunch. Instead, write the whole question in one message: the context, what you have already tried and what you need.

The second rule is to make messages easy to scan. Use short paragraphs, bullet points and clear first lines. If you need a decision, say so: "Decision needed by Thursday: should we keep the old endpoint?"

Third, choose the right channel. Use a public channel for things that the team might need to find later, a direct message for personal topics, and a call when a discussion keeps going back and forth. Many teams agree to move to a call after three replies on the same topic.

Finally, don't expect instant answers, and don't feel guilty about not answering immediately. Turning off notifications to focus is not rude; it is the reason async work exists. A good team decides on reasonable response times, for example within four hours on workdays, and writes them down.
Q: Why is "Do you have a minute?" a bad async message? | Because it should go in a public channel | *Because it doesn't say what you need | Because the other person won't reply to it
Q: When do many teams agree to move to a call? | After four hours without an answer | *After three replies on the same topic | When they need a decision before Thursday
OPEN: Rewrite this message so it works well asynchronously: "Hi! Can I ask you something about the API?" => Hi Ana! Quick question about the /orders API: the endpoint returns 500 when the date filter is empty. I checked the logs and the DTO, but I can't find the validation. Could you tell me where the date is parsed? No rush, today is fine.
V: asynchronous | asíncrono | not happening at the same time | Most of our communication is asynchronous.
V: time zone | zona horaria | a part of the world where the clocks show the same time | We work across four time zones.
V: to reply | responder | to answer a message | She replied two hours later.
V: back and forth | de ida y vuelta, de un lado a otro | going from one side to the other many times | The discussion went back and forth for days.
V: guilty | culpable | feeling bad because you did something wrong | Don't feel guilty about not answering immediately.
V: reasonable | razonable | fair and practical; not too much to ask | Four hours is a reasonable response time.
ERR: Avoid {to send|sending} a message that only says "Hi!" // Avoid + -ing → avoid sending
ERR: Don't feel guilty about {not answer|not answering} immediately. // After about, in, at, for: use -ing
ERR: Many teams agree {moving|to move} to a call after three replies. // Agree + to + verb → agree to move
ERR: I'm looking forward to {hear|hearing} from you. // Look forward to + -ing → hearing
GAP: Avoid ___ "Do you have a minute?" and then waiting. = writing, asking, sending, saying, typing, posting, using, texting, messaging | write
GAP: We decided ___ up a call after three replies. = to set | set
GAP: Thanks for ___ to my message so quickly! = replying, responding, reacting, attending, getting | reply
GAP: I'd like ___ a quick question about the API. = to ask, to ask you, to raise, to post, to pose, to send | ask
SPEAK: roleplay | Megan, a product designer in another time zone, on a short call after a long Slack thread | a developer who needs to clarify requirements | For two days, you and Megan have been exchanging messages about the new "filters" feature, and you still don't know if filters should be saved per user. Now you finally have a call. Clarify the requirements, summarize the decisions, and agree on how to communicate next time. | Use gerunds and infinitives correctly (I suggest saving…, We need to decide…, I'd prefer to…) and summarize the agreement clearly.
WRITE: Write one complete async message (4–5 sentences) asking a teammate for help with a technical problem. => Hi Luis! I'm trying to run the payments service locally, but the tests fail with a "connection refused" error. I've already checked the .env file and restarted Docker. Do you remember having the same problem and how you fixed it? I know we are in different time zones, so please reply when you can; tomorrow morning is fine. If this needs a lot of back and forth, we can have a short call.

## S65 | Code reviews that help | tech
READ:
A code review has two goals: finding problems before they reach production and sharing knowledge across the team. Done badly, it becomes a source of frustration. Done well, it is one of the best ways to learn.

As a reviewer, start by understanding the purpose of the change. Read the description and the ticket before reading the code. Then focus on what matters most: correctness, security, design and readability. Leave the small style issues to the linter; arguing about commas wastes everyone's time.

The tone of your comments is important. Questions often work better than orders. "What do you think about extracting this into a function?" sounds collaborative, while "Extract this" sounds like a command. Many teams use prefixes to make the intention clear: "nit:" for small optional suggestions, "question:" when you just want to understand, and "blocking:" for things that must change before merging.

As an author, make reviewing easy. Keep pull requests small; a reviewer can carefully check 200 lines, but not 2,000. Explain why you made a decision, not only what you changed, and add screenshots for UI changes.

When you receive a tough comment, try not to take it personally. The review is about the code, not about you. If you disagree, explain your reasons calmly, and if the discussion goes on for too long, suggest talking about it on a call.
Q: What should a reviewer do before reading the code? | Run the linter and fix the style issues | *Read the description and the ticket | Write a comment about each small problem
Q: What does the prefix "nit:" mean? | The author must change this before merging | *This is a small suggestion, and it is optional | The reviewer only wants to understand the code
OPEN: Rewrite this review comment so it sounds more collaborative: "This is wrong. Use a map." => What do you think about using a Map here? We look up users by ID many times, so a Map would make the lookup faster and the code a bit simpler.
V: reviewer | revisor | a person who checks someone else's work | I need a second reviewer for this PR.
V: correctness | corrección, exactitud | the quality of being right and without errors | First check correctness, then style.
V: readability | legibilidad | how easy something is to read and understand | This change improves readability.
V: to waste | desperdiciar, perder (tiempo) | to use something badly or for no reason | Arguing about commas wastes time.
V: nit | detalle menor (nitpick) | a very small, optional suggestion in a review | nit: rename this variable to userId.
V: to take (something) personally | tomarlo personal | to feel that a comment is an attack on you | Don't take review comments personally.
ERR: Try {to don't take|not to take} the comments personally. // Negative: "not to" + verb. Never "to don't".
ERR: I suggest {to extract|extracting} this logic into a function. // Suggest + -ing → suggest extracting
ERR: Thanks for {review|reviewing} my pull request so quickly! // After for, use -ing → reviewing
ERR: The reviewer finished {to read|reading} the PR in ten minutes. // Finish + -ing → finished reading
GAP: I recommend ___ this logic to a separate function. = moving, extracting, delegating, adding, refactoring, converting, transferring, you move, we move, that you move, that we move | move
GAP: Do you mind ___ a screenshot to the description? = adding, attaching, uploading, appending, if I add, if I attach | add
GAP: We need ___ sure that the tests pass before we merge. = to make, to be | make
GAP: I'm not good at ___ no to big pull requests. = saying | say
SPEAK: roleplay | Viktor, a very direct senior developer who left 15 comments on your pull request, some of them quite harsh | the author of the pull request | Some of Viktor's comments are useful, some are just style preferences, and one ("This whole approach is wrong") feels unfair. Talk to him: thank him, ask questions about the big comment, and agree on what you are going to change. | Stay calm and professional, use gerunds and infinitives naturally (I'd like to understand…, I'm happy to change…, I suggest keeping…) and reach an agreement.
WRITE: Write three code review comments for the same pull request: one "nit:", one "question:" and one "blocking:". => nit: consider renaming "data" to "orders" to improve readability. question: is there a reason for loading all the users here? I'd like to understand the use case. blocking: this is a security problem. The endpoint doesn't check if the user owns the order, so anyone could read other people's orders.

## S66 | How developers keep learning | tech
READ:
Technology changes so fast that, for developers, learning is not a phase of life; it is part of the job. But with thousands of courses, newsletters and videos, the real challenge is not finding information. It is choosing what to learn and actually remembering it.

Experienced developers tend to follow a few principles. First, they learn things they are going to use soon. Learning Kubernetes "just in case" rarely sticks, but learning it because your team is migrating next month does. Second, they build things. Reading about a technology gives you a feeling of understanding; building a small project shows you what you really know.

Third, they avoid trying to follow every trend. Many developers choose a few reliable sources, such as official docs, one or two newsletters and a handful of people they trust, and they ignore the rest. Fourth, they teach. Writing a blog post, giving a short talk at a meetup or explaining a concept to a junior colleague forces you to organize your knowledge.

Finally, they are patient. Getting good at something takes months, not weekends. A useful habit is spending a small, fixed amount of time on learning every week, for example two hours on Friday afternoon, instead of waiting for a free weekend that never comes.

In interviews, "How do you keep up to date?" is a very common question. A strong answer mentions a concrete example: what you learned, why, and what you built with it.
Q: According to the text, why does learning "just in case" rarely work? | Because the tools change before you use them | *Because you forget things that you don't use soon | Because most courses are too long to finish
Q: Why does teaching help you learn? | Because junior colleagues know the new trends | *Because you have to organize what you know | Because you read more newsletters before a talk
OPEN: Answer the interview question "How do you keep up to date?" with a concrete example. => I try to learn things I'm going to use soon. For example, last year our team decided to use NestJS, so I took a short course and built a small API for my personal finances. I also read the official docs and follow two newsletters about Node.js.
V: to stick | quedarse grabado (en la memoria) | to stay in your memory | Things you practice tend to stick.
V: just in case | por si acaso | so that you are ready for something that may happen | I learned it just in case.
V: a handful of | un puñado de | a small number of | I follow a handful of people I trust.
V: to tend to | tender a, soler | to usually do something | Experienced developers tend to build things.
V: to keep up to date | mantenerse actualizado | to know the latest information | How do you keep up to date?
V: patient | paciente | able to wait calmly | Learning takes time; be patient.
ERR: Many developers avoid {to follow|following} every trend. // Avoid + -ing → avoid following
ERR: I'm interested in {learn|learning} Kubernetes. // After in, use -ing → learning
ERR: I decided {learning|to learn} NestJS last year. // Decide + to + verb → decided to learn
ERR: I spend two hours every Friday {to learn|learning} new things. // Spend time + -ing → spend two hours learning
GAP: I enjoy ___ my knowledge with junior colleagues. = sharing | share
GAP: We plan ___ to Kubernetes next month. = to migrate, to move, to switch, to change, to transition, to shift, on migrating, on moving, on switching, to deploy | migrate
GAP: Explaining a concept forces you ___ attention to the details. = to pay, to give, to devote, to draw, to bring, to call | pay
GAP: I'm used to ___ up early to study before work. = getting, waking, being, showing, turning | get
SPEAK: interview | Kevin, an engineering manager at a remote company, in a cultural-fit interview | a developer candidate | Kevin asks how you keep up to date, what you have learned recently, how you learn a new technology quickly when a project needs it, and how you share knowledge with your team. | Give concrete examples and use gerunds and infinitives correctly (I enjoy learning…, I decided to…, I'm used to reading…).
WRITE: Write your personal "learning plan" for the next three months (4–5 sentences). => In the next three months, I want to improve my English and my technical skills. I'm planning to spend 40 minutes a day practicing English, because new words stick when I use them often. To keep up to date, I'll follow a handful of newsletters about React and Node.js. I'm also interested in learning Docker better, so I'll build a small API with Docker Compose. I'll avoid starting new courses until I reach these goals.

## S67 | Hobbies and free time | general
READ:
At a company event or a team dinner, the conversation usually starts with work, but the best conversations happen when people start talking about their lives outside the office. Hobbies are the perfect bridge.

Developers are famous for having hobbies that look a lot like work: building mechanical keyboards, playing video games or programming side projects on weekends. But many also enjoy spending time away from screens. Running, climbing and cycling are popular, partly because they help you stop thinking about bugs. Others love cooking, which, as one developer said, "is like programming, but you can eat the result."

Music is another common hobby. Many programmers play an instrument, and some of them say that practicing scales is similar to practicing algorithms: boring at first, but useful later.

When you talk about hobbies in English, a few structures are very useful. To talk about something you like, use like, love or enjoy with -ing: "I enjoy cooking for my friends." To explain how long, use the present perfect continuous: "I've been running for three years." To talk about plans, use want or would like with to: "I'd like to try climbing."

Don't forget to ask questions back. "How did you get into that?" or "Is it hard to learn?" shows real interest, and people love talking about the things they're passionate about.
Q: Why are activities like running and climbing popular with developers, according to the text? | They are similar to programming | *They help people stop thinking about bugs | They are a good way to meet other developers
Q: How do some programmers compare practicing scales and practicing algorithms? | Both are fun at first but boring later | *Both are boring at first but useful later | Both are easy at first but hard later
OPEN: Talk about one of your hobbies: what it is, how long you have done it and why you like it. => I enjoy cycling. I've been cycling on weekends for about two years. I like it because it helps me relax and stop thinking about work, and I'd like to do a long route with friends next year.
V: bridge | puente | something that connects two things or people | Hobbies are a bridge between colleagues.
V: side project | proyecto personal | a project you do in your free time | My side project is a budget app.
V: away from | lejos de | not near something | I like spending time away from screens.
V: to get into | empezar a interesarse en, entrarle a | to start doing and enjoying an activity | How did you get into climbing?
V: passionate about | apasionado por | with a very strong interest in something | She's passionate about music.
V: scale | escala (musical) | a series of musical notes in order | I practice scales every morning.
ERR: I enjoy {to cook|cooking} for my friends. // Enjoy + -ing → enjoy cooking
ERR: I'd like {trying|to try} climbing next year. // Would like + to + verb → to try
ERR: I'm good at {play|playing} the guitar. // After at, use -ing → playing
ERR: How did you get {in|into} that hobby? // Get into = start to like something
GAP: I love ___ to music when I code. = listening, to listen | listen
GAP: I want ___ a mechanical keyboard with my own hands. = to build, to make, to assemble, to create, to put together, to construct | build
GAP: How long have you been ___ the guitar in your band? = playing | play
GAP: She's passionate about ___ Mexican food for her friends. = cooking, making, preparing | cook
SPEAK: conversation | Jenny and Rob, two colleagues from the US office, at the company's end-of-year party | yourself | At the party, the conversation moves from work to free time. Jenny loves rock climbing and Rob builds mechanical keyboards. Talk about your hobbies, ask about theirs and find something in common. | Use enjoy/love + -ing, would like + to, and the present perfect continuous for duration (I've been playing for…); ask follow-up questions and show real interest.
WRITE: Write a short "About me (outside work)" paragraph for your team's wiki page (4–5 sentences). => Outside work, I enjoy cycling and cooking. I've been cycling on weekends for two years, because I like spending time away from screens. I'm also passionate about Mexican food, so I love trying new recipes for my family. My side project is a small app that plans bike routes. If you visit Puebla or want to get into cycling, I'm happy to help!

## S68 | Choosing a state management library | tech
READ:
"Which state management library should we use?" is a question that can start a long debate on any React team. The good news is that, today, the answer is often "You need less than you think."

First, it helps to separate two kinds of state. Server state is data that lives on the backend, such as users, orders or products. Client state is data that only exists in the browser, like whether a modal is open or which tab is selected. Many teams used Redux for both, which meant writing a lot of code to fetch, cache and update server data by hand.

Libraries like TanStack Query (formerly React Query) changed this. They specialize in server state: they handle caching, refetching, loading states and errors for you. Once you move server data into a tool like this, the amount of global client state often becomes surprisingly small.

For the client state that remains, built-in tools are frequently enough: useState for local state, and Context for values that many components need, like the current theme or the logged-in user. If you need something more powerful, Zustand offers a simple global store with very little boilerplate. Redux Toolkit is still a solid choice for large apps with complex state logic, strict patterns and many developers.

So instead of choosing a library first, try listing the state your app really has. The right tool usually becomes obvious.
Q: What is the difference between server state and client state? | Server state needs Redux; client state needs TanStack Query | *Server state lives on the backend; client state lives in the browser | Server state lives in the browser; client state lives on the backend
Q: What often happens when you move server data into a tool like TanStack Query? | You write more code to update the data by hand | *You need much less global client state | You need Redux for the client state that remains
OPEN: Which tool would you use for each case: (1) a list of products from the API, (2) whether a modal is open? => For the list of products from the API, I would use TanStack Query, because it handles caching and refetching. For whether a modal is open, I would simply use useState in the component.
V: server state | estado del servidor | data that lives on the backend and is shown in the UI | Orders are server state.
V: formerly | antes, anteriormente | in the past; before | TanStack Query, formerly React Query.
V: to specialize in | especializarse en | to focus on one particular area | This library specializes in server state.
V: built-in | integrado, incluido | included as part of something | Context is a built-in React tool.
V: boilerplate | código repetitivo | code you must write again and again with few changes | Zustand needs very little boilerplate.
V: obvious | obvio, evidente | easy to see or understand | The answer becomes obvious.
ERR: We stopped {to use|using} Redux for server data. // Stop + -ing = not do it anymore
ERR: I suggest {to try|trying} Zustand for the global store. // Suggest + -ing → suggest trying
ERR: Instead of {choose|choosing} a library first, list your state. // Instead of + -ing → choosing
ERR: TanStack Query is good at {handle|handling} caching and errors. // After at, use -ing → handling
GAP: We decided ___ a look at Zustand before choosing a library. = to take, to have | take
GAP: Start by ___ a list of the state your app really has. = making, writing, writing down, creating, preparing, building, compiling, putting together, drawing up | make
GAP: Do you mind ___ the modal state local? = keeping, making, leaving, if I keep, if we keep, if I leave, if we leave | keep
GAP: For large apps, Redux Toolkit is worth ___ at. = looking, taking a look, having a look | look
SPEAK: roleplay | Andrea, a frontend developer who wants to add Redux to a medium-size app "because everybody uses it" | a developer who thinks the app needs something simpler | The app has 25 screens, mostly forms and tables that load data from a NestJS API. Andrea wants Redux for everything. Discuss the state the app really has and agree on a solution (e.g. TanStack Query + Context or Zustand). | Compare options using gerunds and infinitives (I suggest using…, We need to decide…, It's worth trying…) and reach a decision together.
WRITE: Write a short technical recommendation (4–5 sentences) about state management for a project you know. => I recommend using TanStack Query for all the server state in our app. It handles caching and loading states, so we can stop writing that boilerplate by hand. For the small amount of global client state, like the theme and the current user, React's built-in Context is enough. If the client state grows, we can consider adding Zustand later. I'd avoid adding Redux for now.

## S69 | Pair programming with AI | ai
READ:
I started pair programming with an AI assistant two years ago, and I want to share what works for me.

First, I avoid asking for a whole feature at once. Instead, I keep tasks small: write this function, add tests for these cases, explain this error. Small tasks are easier to review, and I can delegate them without losing control.

Second, I never accept a suggestion just because it compiles. I am used to reading every line, and I always double-check the edge cases. AI code often looks clean, but it can hide subtle bugs, such as a wrong time zone or a missing await.

Third, I decided to stay the human in the loop. The assistant suggests; I decide. Before merging, I run the tests and, for important changes, I ask a teammate to review them too.

The biggest risk is over-reliance. Some junior developers stop thinking and keep copying answers they don't understand. I recommend trying the problem yourself for ten minutes before asking the AI. You learn more, and you get better at noticing its mistakes.

Finally, I enjoy using AI for the boring parts: writing test data, converting formats and drafting documentation. That gives me more time for designing and discussing ideas with my team. I'm interested in learning how agents will change this workflow next year.
READ-CHECK: 3 | Why does the writer read every line of AI code? | Because AI code can look clean but hide subtle bugs.
Q: Why does the writer keep tasks small? | Because the AI can't write a whole feature at once | *Because small tasks are easier to review and delegate | Because small tasks don't need a careful review
Q: What does the writer recommend to junior developers? | To ask the AI first and check the answer for ten minutes | *To try the problem for ten minutes before they ask the AI | To stop using AI until they are senior developers
OPEN: Which tasks do you enjoy delegating to AI, and which tasks do you prefer to do yourself? => I enjoy delegating test data and documentation to AI, because they are repetitive. I prefer designing the database and reviewing security myself. I also want to keep practicing debugging without help.
V: pair programming | programación en pareja | two programmers, or a programmer and an AI, working together on the same code | Pair programming with AI works best with small tasks.
V: to delegate | delegar | to give a task to someone or something else | I delegate test data to the assistant.
V: to accept (a suggestion) | aceptar (una sugerencia) | to agree to use code or an idea that someone gives you | Don't accept a suggestion you don't understand.
V: to double-check | volver a revisar, verificar dos veces | to check something again to be sure it is correct | I always double-check the time zones.
V: human in the loop | supervisión humana | a process where a person reviews or approves what an AI does | We keep a human in the loop for every deployment.
V: over-reliance | dependencia excesiva | depending on something too much | Over-reliance on AI can make your debugging skills weaker.
ERR: I avoid {to ask|asking} for a whole feature at once. // Avoid + -ing → avoid asking
ERR: I'm used to {read|reading} every line of AI code. // Be used to + -ing → reading
ERR: We decided {staying|to stay} in control of every merge. // Decide + to + verb → decided to stay
ERR: Thanks for {review|reviewing} the AI-generated tests. // After for, use -ing → reviewing
GAP: I enjoy ___ AI for the boring parts. = using, having | use
GAP: I recommend ___ to solve the problem yourself for ten minutes first. = trying, attempting, you try, that you try | try
GAP: We agreed ___ a human in the loop for every merge. = to keep, to have, to put, to include, to require, to leave, to maintain, to add, to use, on keeping, on having | keep
GAP: I'm not afraid of ___ mistakes when I practice without AI. = making | make
SPEAK: interview | Tom, a senior engineer interviewing you for a team that uses AI tools every day | a candidate for a fullstack role | Tom asks: "How do you use AI tools in your work? How do you make sure the code is good? What do you avoid doing?" Answer with real examples. | Use gerunds and infinitives correctly (I avoid …ing, I decided to…, I'm used to …ing), and show that you stay in control of the code.
WRITE: Write 4–5 sentences describing your rules for working with an AI assistant. => I avoid accepting suggestions that I don't understand. I'm used to running the tests before every commit, and I always double-check the edge cases. I decided to delegate only small, clear tasks. I also keep practicing without AI, because I want to stay good at debugging.

## S70 | Review & mock: Behavioral interview | review
TALK: How you like to work: your habits, what you enjoy doing, what you avoid and what you want to learn next.
MOCK: Behavioral interview with the STAR method (situation, task, action, result) | Jessica, a senior recruiter for a US company hiring Latin American developers | Tell me about a time you had to learn something new very quickly. ;; Describe a time you received difficult feedback. What did you do? ;; Tell me about a time you helped a teammate. ;; How do you prefer to communicate when you work remotely? ;; What do you enjoy most about your job, and what do you try to avoid?
`;

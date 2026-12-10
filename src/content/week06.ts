export default String.raw`
## S36 | SQL vs. NoSQL | tech
READ:
"Which database should we use?" is one of the most common questions at the start of a project, and the honest answer is: it depends.

Relational databases, like PostgreSQL and MySQL, store data in tables with a fixed schema. They are the best choice when your data has many relations, for example customers, orders and invoices, and when you need strong consistency. If a payment fails in the middle of a transaction, the database rolls everything back. SQL is also more expressive than most NoSQL query languages: complex reports and joins are much easier to write.

NoSQL databases are a bigger family. Document databases like MongoDB store JSON-like documents, so the schema is more flexible. They are often faster to start with and easier to scale horizontally. Key-value stores like Redis are the fastest for simple lookups, and graph databases are better for data such as social networks.

However, flexibility has a price. With fewer rules in the database, more validation must happen in your code, and data can become inconsistent over time.

In practice, many teams choose PostgreSQL by default, because it is mature, reliable and supports JSON columns too. They add a NoSQL tool only when they have a specific problem that it solves better.
Q: When is a relational database the best choice, according to the text? | When you only need simple lookups | *When your data has many relations and needs strong consistency | When you don't know the schema
Q: What is the price of flexibility in NoSQL databases? | They are always slower | *More validation must happen in your code and data can become inconsistent | They can't store JSON
OPEN: Which type of database would you choose for an online store, and why? => I would choose PostgreSQL, because an online store has many relations, like customers, orders and products. It is more reliable for payments, and it also supports JSON columns if I need more flexibility.
V: relational | relacional | organized in tables that are connected by keys | PostgreSQL is a relational database.
V: schema | esquema | the structure of the data: tables, columns and types | The schema is defined in the migrations.
V: consistency | consistencia (de datos) | when data follows all the rules and has no contradictions | Banks need strong consistency.
V: to scale horizontally | escalar horizontalmente | to handle more load by adding more machines | MongoDB is easier to scale horizontally.
V: lookup | búsqueda (rápida por clave) | a quick search for a value by its key | Redis is perfect for simple lookups.
V: mature | maduro (tecnología) | old enough to be stable and well tested | PostgreSQL is a very mature project.
ERR: SQL is {more expressive that|more expressive than} most NoSQL languages. // Compare with "than", not "that"
ERR: Redis is {the more fast|the fastest} option for simple lookups. // Short word: the + -est → the fastest
ERR: With NoSQL you have {less|fewer} rules in the database. // You can count rules → fewer
ERR: MongoDB is {more easy|easier} to start with. // Easy → easier
GAP: Document databases are ___ flexible than relational databases. = more | more
GAP: Key-value stores are the ___ for simple lookups. = fastest | fast (superlative)
GAP: With ___ rules in the database, you need more validation in code. = fewer | few (comparative)
GAP: Complex reports are much ___ to write in SQL. = easier | easy (comparative)
SPEAK: roleplay | Jorge, a startup founder who is not technical | the developer who will build his app | Jorge wants an app for gyms: members, monthly payments, classes and attendance. A friend told him that "MongoDB is faster and more modern". Help him choose a database and explain the trade-offs in simple words. | Compare the options with comparatives and superlatives, give a clear recommendation and justify it.
WRITE: Compare PostgreSQL and MongoDB for a project you know in 4–5 sentences. Use at least three comparative or superlative forms. => For our inventory app, PostgreSQL is a better choice than MongoDB. Our data has many relations, and SQL makes reports much easier to write. MongoDB would be more flexible at the beginning, but we would need more validation in the code. PostgreSQL is also the most mature option, and our team knows it best.

## S37 | REST vs. GraphQL | tech
READ:
REST has been the most popular style for web APIs for many years. Each resource has its own endpoint, and the server decides what data each endpoint returns. It is simple, it works well with HTTP caching, and almost every developer understands it.

GraphQL, created at Facebook in 2012, takes a different approach. There is usually a single endpoint, and the client sends a query that describes exactly which fields it needs. This solves two classic REST problems. Over-fetching happens when an endpoint returns more data than the screen needs. Under-fetching happens when one screen needs several requests to different endpoints. With GraphQL, a mobile app can get a user, their last five orders and the product names in one request, with no extra fields.

But GraphQL is not always better. The server is more complex to build, caching is harder, and a badly written query can ask for so much data that it slows down the whole database. Teams also need extra tools for things that are easier in REST, like rate limiting.

So which one is better? For a simple CRUD API with a few clients, REST is usually faster to build and easier to maintain. GraphQL shines when there are many different clients, such as web, iOS and Android, that need different data from the same backend.
Q: What is over-fetching? | When one screen needs several requests | *When an endpoint returns more data than the screen needs | When the server caches too much data
Q: When does GraphQL "shine", according to the text? | For a simple CRUD API | *When many different clients need different data | When you need easy HTTP caching
OPEN: Name two disadvantages of GraphQL compared with REST. => GraphQL servers are more complex to build, and caching is harder than with REST. Also, a badly written query can ask for too much data and slow down the database.
V: approach | enfoque | a way of dealing with a problem | GraphQL takes a different approach.
V: over-fetching | obtención excesiva de datos (traer de más) | getting more data than you need | The /users endpoint causes over-fetching on mobile.
V: field | campo | one piece of data in an object or a form | The client only asks for the fields it needs.
V: to slow down | ralentizar, hacer más lento | to make something slower | Big queries slow down the database.
V: rate limiting | limitación de solicitudes | limiting how many requests a client can make in a period | We added rate limiting to the public API.
V: to shine | destacar, brillar | to be very good in a particular situation | GraphQL shines with many different clients.
ERR: GraphQL servers are {more complex that|more complex than} REST servers. // Compare with "than"
ERR: REST is {the most simple|the simplest} option for a CRUD API. // Simple → the simplest
ERR: This endpoint returns {much|many} fields that the screen doesn't use. // You can count fields → many
ERR: Caching is {more hard|harder} with GraphQL. // Hard → harder
GAP: GraphQL is ___ flexible than REST for complex screens. = more | more
GAP: REST is usually ___ to maintain for a simple API. = easier, simpler | easy (comparative)
GAP: The mobile app makes ___ requests with GraphQL. = fewer | few (comparative)
GAP: REST has been the ___ popular style for many years. = most | most
SPEAK: roleplay | Hannah, a frontend lead who wants to migrate the whole API to GraphQL | a backend developer who prefers to keep REST for now | In an architecture meeting, Hannah says that the mobile app needs six requests to load the home screen and that GraphQL will fix everything. You agree there is a problem, but you think a full migration is too expensive. Discuss options (a GraphQL layer, a new REST endpoint for the home screen). | Compare options with comparatives, accept good points and propose a balanced solution.
WRITE: Write a short "decision record" (4–5 sentences): which API style your team will use for a new project and why. => Decision: we will use REST for the new billing service. The API has only two clients, and most endpoints are simple CRUD operations. REST is easier to cache and faster to build for our team. GraphQL would be more flexible, but it would also add more complexity than we need. We will review this decision if we add more clients.

## S38 | Monolith vs. microservices | tech
READ:
A monolith is an application where all the features live in one codebase and are deployed together. Microservices split the system into small, independent services, each with its own database and its own deployment.

For years, microservices were the trend. Big companies like Netflix and Amazon showed that this architecture can scale to thousands of developers: each team owns a service, chooses its own tools and deploys whenever it wants. If one service fails, the rest of the system can keep working.

But microservices are much harder to operate. Every call between services goes over the network, so it is slower and less reliable than a function call. Debugging is more difficult, because one user request can travel through ten services. You also need more infrastructure: service discovery, distributed tracing, message queues and many more pipelines.

For most small and medium teams, a well-structured monolith is the simplest and cheapest option. A "modular monolith" keeps clear boundaries between modules, for example with NestJS modules, but it is still one application. Later, if one module really needs to scale independently, you can extract it into a separate service.

As Martin Fowler wrote, you shouldn't start a new project with microservices, even if you are sure your application will be big enough to need them.
Q: Why are calls between microservices a disadvantage? | They are always encrypted | *They go over the network, so they are slower and less reliable | They need a single database
Q: What is a "modular monolith"? | A system with ten databases | *One application with clear boundaries between modules | A microservice written in NestJS
OPEN: For a team of five developers building a new product, what would you recommend: a monolith or microservices? Why? => I would recommend a modular monolith. It is simpler, cheaper and easier to debug for a small team. Later, if one module needs to scale independently, we can extract it into a separate service.
V: codebase | base de código | all the source code of a project | Our codebase has 200,000 lines.
V: trend | tendencia | something that is popular at a particular time | Microservices were the trend for years.
V: to operate | operar, mantener en funcionamiento | to run and manage a system in production | Microservices are harder to operate.
V: boundary | límite, frontera | a line that separates two areas or responsibilities | Keep clear boundaries between modules.
V: to extract | extraer | to take something out of a bigger thing | We extracted the payments module into a service.
V: cheap | barato | not expensive | A monolith is the cheapest option.
ERR: Microservices are {more hard|harder} to operate than a monolith. // Hard → harder
ERR: A network call is {more slow|slower} than a function call. // Slow → slower
ERR: For small teams, a monolith is {the more simple|the simplest} option. // Simple → the simplest
ERR: Microservices need {much|many} more pipelines. // You can count pipelines → many more
GAP: Debugging is ___ difficult with microservices. = more | more
GAP: A monolith is usually ___ than microservices for a small team. = cheaper, simpler, easier | cheap (comparative)
GAP: Netflix is one of the ___ famous examples of microservices. = most | most
GAP: A network call is ___ reliable than a function call. = less | less
SPEAK: roleplay | Mr. Brooks, the CTO of a growing company | a senior developer giving your opinion | Mr. Brooks read that microservices are "the best architecture" and wants to split your NestJS monolith into eight services. Your team has six developers. He asks for your honest opinion. | Compare the two options with data and comparatives, be respectful, and propose a middle path (modular monolith first).
WRITE: Write an email to your CTO (4–5 sentences) recommending a modular monolith instead of microservices. => Hi Mr. Brooks, thank you for sharing the article. In my opinion, microservices would be more expensive and harder to operate for a team of six. A modular monolith would give us clear boundaries between modules with much less infrastructure. If one module needs to scale later, we can extract it into a service. I'd be happy to discuss it this week.

## S39 | Choosing a phone plan | general
READ:
When Andrés moved to Toronto for a new job, one of the first things he needed was a phone plan. He thought it would be easy, but there were more options than he expected.

The first store offered him a prepaid plan for 35 dollars a month with 20 GB of data. It was the cheapest option, but it had no international calls, and Andrés calls his family in Mexico almost every day.

The second option was a two-year contract. It included a new phone, unlimited data and calls to Mexico, but it cost 95 dollars a month. It was the most complete plan, but also the most expensive, and Andrés didn't want to sign a long contract before he knew the city better.

Finally, a friend recommended a smaller company. Its plan cost 50 dollars a month, with 50 GB of data and 300 international minutes. The coverage was a little worse outside the city, but Andrés rarely travels.

He compared the three plans in a spreadsheet, of course. In the end, he chose the third one: it wasn't the cheapest or the best, but it was the best value for his needs. "The best plan is not the one with the most features," he said. "It's the one that fits your life."
Q: Why didn't Andrés choose the cheapest plan? | Because the coverage was bad | *Because it had no international calls | Because it required a contract
Q: What was the disadvantage of the third plan? | It was the most expensive | *The coverage was worse outside the city | It had no data
OPEN: Which plan would you choose in Andrés's situation, and why? => I would choose the third plan too. It is cheaper than the contract, it includes calls to Mexico, and I don't need perfect coverage outside the city.
V: prepaid | prepago | paid before you use it | I have a prepaid plan.
V: to expect | esperar, anticipar | to think that something will happen | There were more options than he expected.
V: unlimited | ilimitado | with no limit | The plan includes unlimited data.
V: coverage | cobertura | the area where a service works | The coverage is worse in the mountains.
V: best value | la mejor relación calidad-precio | the best quality for the money you pay | This plan is the best value.
V: to fit | adaptarse, encajar | to be the right size or type for something | Choose the plan that fits your life.
ERR: The first plan was {the most cheap|the cheapest} option. // Cheap → the cheapest
ERR: The contract was {more expensive that|more expensive than} the other plans. // Compare with "than"
ERR: The coverage was {worst|worse} outside the city. // Bad → worse → the worst
ERR: There were {more options that|more options than} he expected. // Compare with "than"
GAP: The second plan was the ___ expensive of the three. = most | most
GAP: The third plan had ___ data than the first one. = more | more
GAP: It wasn't the cheapest, but it was the best ___ for his needs. = value | value
GAP: The coverage was a little ___ outside the city. = worse | bad (comparative)
SPEAK: roleplay | a salesperson in an electronics store in Chicago | a customer who wants to buy new headphones for work calls and music | You need headphones for long video calls and for music on the bus. Your budget is 150 dollars. Ask the salesperson to compare three models: price, battery, comfort and microphone quality. | Ask comparison questions (Which one is lighter? Is this one better than…?), compare options and decide.
WRITE: Compare two products you own or want to buy (phones, laptops, headphones…) in 4–5 sentences. => I am choosing between a MacBook Air and a MacBook Pro. The Air is lighter and cheaper, so it is better for traveling. The Pro has a bigger screen and a better battery, but it is much more expensive. For my work, the Air is the best value.

## S40 | Fewer re-renders in React | tech
READ:
React is fast by default, but large apps sometimes feel slow. Often the reason is that components re-render more often than necessary.

A component re-renders when its state changes, when its parent re-renders, or when a context it uses changes. Most re-renders are cheap and you shouldn't worry about them. The problem appears when an expensive component, like a big table or a chart, re-renders on every keystroke.

The first step is always to measure. The React DevTools Profiler shows which components rendered, how many times and how long each render took. Without measuring, you will probably optimize the wrong thing.

Then you have several tools. React.memo prevents a component from re-rendering when its props haven't changed. useMemo saves the result of an expensive calculation, and useCallback keeps the same function between renders, so memoized children don't re-render because of a "new" function.

However, the simplest solutions are often the best ones. Moving state down, closer to the component that uses it, means fewer components re-render. Splitting a huge context into smaller ones has a similar effect. And for very long lists, virtualization renders only the rows that are visible, which is much faster than rendering 5,000 rows.

Remember: memoization also has a cost. Use it where the Profiler shows a real problem, not everywhere.
Q: What is always the first step, according to the text? | Wrap every component in React.memo | *Measure with the React DevTools Profiler | Move all state to the top
Q: What does virtualization do? | It renders all the rows faster | *It renders only the rows that are visible | It moves state into context
OPEN: Name two "simple solutions" that reduce re-renders without memoization. => You can move state down, closer to the component that uses it, so fewer components re-render. You can also split a huge context into smaller ones.
V: re-render | volver a renderizar | to draw a component again | The table re-renders on every keystroke.
V: keystroke | pulsación de tecla | one press of a key on the keyboard | Search runs on every keystroke.
V: to prevent | evitar, impedir | to stop something from happening | React.memo prevents unnecessary re-renders.
V: calculation | cálculo | the process of finding a result with numbers or logic | Sorting 10,000 items is an expensive calculation.
V: virtualization | virtualización (de listas) | rendering only the visible part of a long list | We used virtualization for the logs table.
V: huge | enorme | very big | We had a huge context with everything inside.
ERR: The table re-renders {more often that|more often than} necessary. // Compare with "than"
ERR: Splitting the context means {less|fewer} components re-render. // You can count components → fewer
ERR: Virtualization is {much more fast|much faster} than rendering all rows. // Fast → faster
ERR: React.memo prevents the component {to re-render|from re-rendering}. // Prevent + something + from + -ing
GAP: Moving state down means ___ re-renders. = fewer | few (comparative)
GAP: The simplest solutions are often the ___ ones. = best | good (superlative)
GAP: This chart is the ___ expensive component in the app. = most | most
GAP: useMemo uses a little ___ memory, but it saves time. = more | more
SPEAK: roleplay | Chloe, a frontend developer who asks for your help | a developer reviewing performance with her | Chloe's dashboard is slow: when users type in the search box, the whole page freezes. The page has a big table with 3,000 rows and a chart. Ask questions, suggest how to measure, and compare possible solutions. | Ask diagnostic questions, compare solutions with comparatives (simpler, faster, fewer re-renders) and recommend a plan.
WRITE: Write a short PR description (4–5 sentences) for a performance improvement in a React component. => This PR makes the orders table much faster. The table re-rendered on every keystroke in the search box. I moved the search state into the SearchBar component and added virtualization to the table. Now the page renders 40 rows instead of 3,000, and typing feels instant. The Profiler shows 90% fewer re-renders.

## S41 | Choosing the right model | ai
READ:
There is no "best" AI model for everything. When my team chose a model for our support assistant, we compared four things: quality, speed, price and the size of the context window.

The biggest models are usually the smartest. They write better code and follow complex instructions more reliably. However, they are also slower and more expensive. Smaller, lightweight models answer much faster, so their latency is lower, and they cost less. For simple tasks, such as classifying tickets, a small model is often good enough.

Price is measured in tokens. A token is a small piece of text, roughly three quarters of a word. You pay for the tokens you send and for the tokens the model writes, so shorter prompts mean fewer tokens and less money.

The context window is the maximum number of tokens a model can read at once. A larger window lets you send more documentation, but it is not free: more tokens mean higher costs and, often, slower answers.

Benchmarks help, but they are not the whole story. The most useful test is your own data. In the end, we used two models: the cheapest one for most questions and the most capable one for the hardest five percent. Open-weight models were another option, because we could run them on our own servers, but we didn't have enough GPUs.
READ-CHECK: 2 | What are the disadvantages of the biggest models? | They are slower and more expensive.
Q: Why did the team use two models? | Because one model stopped working | *To use the cheapest model for most questions and the most capable one for the hardest | Because a benchmark told them to
Q: What is a token? | A password for the API | *A small piece of text, roughly three quarters of a word | A type of GPU
OPEN: Compare a small model and a large model. Which one is better for classifying tickets, and why? => A small model is better for classifying tickets, because it is faster and cheaper. The task is simple, so we don't need the smartest model. A large model is more expensive and has higher latency.
V: lightweight | ligero | small and fast, using few resources | A lightweight model is enough for classifying tickets.
V: latency | latencia | the time between a request and the start of the response | The small model has a latency of 300 ms.
V: token | token (unidad de texto) | a small piece of text that models read and write, and that you pay for | This prompt uses about 2,000 tokens.
V: context window | ventana de contexto | the maximum number of tokens a model can read at once | The document is too long for the context window.
V: benchmark | prueba comparativa | a standard test used to compare the quality or speed of different systems | The new model scored higher on coding benchmarks.
V: open-weight model | modelo de pesos abiertos | a model whose weights are published, so you can run it on your own servers | We tested an open-weight model on our own GPUs.
ERR: The large model is {more smart|smarter} than the small one. // Short word: add -er → smarter
ERR: Shorter prompts mean {less|fewer} tokens. // You can count tokens → fewer
ERR: This is the {most cheap|cheapest} model in the list. // Short word: the + -est → the cheapest
ERR: Small models are {more fast|faster}, so their latency is lower. // Fast → faster
GAP: Small models cost ___ than large ones. = less | little (comparative)
GAP: Long prompts use ___ tokens than short ones. = more | many (comparative)
GAP: This is the ___ capable model we tested. = most | superlative
GAP: The larger model is ___ than the small one: it takes four seconds. = slower | slow (comparative)
SPEAK: roleplay | Helen, the CTO, who has to approve the monthly AI budget | the developer who tested three models | Helen asks which model you recommend for the new support assistant. She cares about cost, speed and quality. You tested a small, a medium and a large model. | Compare the three options with comparatives, superlatives and quantifiers (fewer, less, more), and give a clear recommendation.
WRITE: Write 4–5 sentences comparing two AI models for a feature in your app. => For our search feature, the small model is faster and cheaper than the large one. Its latency is under one second, and it uses fewer tokens. The large model gives better answers, but it is the most expensive option. I suggest the small model for most requests and the large model only for complex questions.

## S42 | Review & mock: Backend technical screening | review
TALK: Compare two technologies you have used (frameworks, databases or tools): which is better for what, and why.
MOCK: Technical screening — Node/NestJS | David, a backend lead at a fintech, in a technical screening | What is the difference between a controller and a service in NestJS? ;; How do you validate request data in a NestJS API? ;; When would you choose PostgreSQL over MongoDB? ;; How would you make a slow endpoint faster? ;; What are the pros and cons of microservices compared with a monolith?
`;

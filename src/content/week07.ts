export default String.raw`
## S43 | A backend glossary | tech
READ:
Every field has its own vocabulary, and backend development is no exception. Here are five terms that appear in almost every job description and technical interview.

A middleware is a function that runs between the moment a request arrives and the moment it reaches the route handler. It is the place where you put logic that many routes share, such as logging, authentication or adding headers.

An ORM (Object-Relational Mapper) is a library that maps database tables to classes in your code. Instead of writing SQL, you work with objects. TypeORM and Prisma are two ORMs that many NestJS developers use.

A migration is a file that describes a change to the database schema, such as a new column or a new table. Migrations are run in order, which means that every environment ends up with the same structure.

An environment is a place where your application runs: local, staging or production. Each one has its own configuration, which usually comes from environment variables.

Finally, a queue is a list of jobs that are processed in the background by workers. It is the right tool for tasks that take a long time, like sending emails or generating PDFs, because the user who clicked the button doesn't need to wait.
Q: Where do you usually put logic that many routes share? | In each route handler | *In a middleware | In a background worker
Q: Why are slow tasks like sending emails put in a queue? | So that many routes can share them | *So that the user doesn't need to wait for them | So that they finish before the user gets an answer
OPEN: Define "migration" in one or two sentences, using a relative clause. => A migration is a file that describes a change to the database schema, like a new column. Migrations are run in order, so every environment has the same structure.
V: middleware | middleware | a function that runs before the route handler | The auth middleware checks the token.
V: handler | manejador | the function that responds to a request or an event | The route handler returns the list of orders.
V: ORM | ORM (mapeador objeto-relacional) | a library that maps tables to classes | We use Prisma as our ORM.
V: migration | migración | a file that changes the database schema in a controlled way | Run the migrations before you start the app.
V: queue | cola | a list of jobs that are processed in order | Emails are sent through a queue.
V: in the background | en segundo plano | while the user does other things | The PDF is generated in the background.
ERR: A middleware is a function {what|that} runs before the handler. // For things, use that or which, never what
ERR: The developer {which|who} wrote this migration is on vacation. // For people, use who
ERR: Prisma is the ORM {who|that} we use in this project. // For things, use that or which
ERR: A queue is a list of jobs that {they are|are} processed in the background. // Don't repeat the subject (they)
GAP: An ORM is a library ___ maps tables to classes. = that, which | relative pronoun (thing)
GAP: The user ___ clicked the button doesn't need to wait. = who, that | relative pronoun (person)
GAP: Staging is the environment ___ we test every release. = where, in which | relative adverb (place)
GAP: A migration is a file ___ describes a change to the schema. = that, which | relative pronoun (thing)
SPEAK: explain | Lisa, a recruiter who is preparing to hire backend developers and wants to understand common terms | a developer helping her | Lisa has a list of words from job descriptions: middleware, ORM, migration, environment, queue and API. She asks you to define each one simply, so she can understand candidates better. | Define each term with a relative clause (It's a … that/which/where…) and give one simple example.
WRITE: Write a mini glossary: define three technical terms you use at work, one sentence each, using that, which, who or where. => A controller is a class that groups the route handlers for one resource. A worker is a program that takes jobs from a queue and runs them in the background. A database administrator is a person who manages databases and checks every migration before it runs in production.

## S44 | Database migrations in practice | tech
READ:
Imagine a team where every developer changes the database by hand. One person adds a column on their laptop, another renames a table on staging, and nobody knows what production looks like. Migrations solve this problem.

A migration is a small file that describes one change to the database. In tools like TypeORM or Knex, it contains two functions: up, which applies the change, and down, which reverts it. Migration tools, including Prisma, keep a special table in the database where they record the migrations that have already run. When you deploy, the tool compares that table with the files in the repository and runs only the new ones.

There are a few rules that experienced teams follow. First, never edit a migration that has already been applied in production; create a new one instead. Second, keep each migration small and focused on one change, which makes problems easier to find. Third, think about the data, not only the structure. If you add a column that cannot be null, existing rows need a default value.

Some changes are dangerous while the app is running. Renaming a column, for example, can break the old code, which is still running during the deployment. The safer approach is to do it in steps: add the new column, copy the data, update the code, and remove the old column in a later release.
Q: Where does the migration tool record the migrations that have already run? | In the migration files in the repository | *In a special table in the database | In the down function of each file
Q: What should you do if you need to change a migration that is already in production? | Edit the file and run it again | *Create a new migration | Revert it and then edit the file
OPEN: Why is it dangerous to rename a column, and what is the safer approach? => Renaming a column can break the old code, which is still running during the deployment. The safer approach is to add a new column, copy the data, update the code and remove the old column later.
V: by hand | a mano, manualmente | without a tool or automation | Nobody should change production by hand.
V: to rename | renombrar | to give something a new name | We renamed the users table to accounts.
V: to revert | revertir, deshacer | to undo a change and return to the previous state | The down function reverts the change.
V: to apply | aplicar | to put a change into effect | The migration was applied in production.
V: default value | valor por defecto | the value that is used when no other value is given | The new column has a default value of 0.
V: to break | romper, hacer fallar | to make something stop working | This change will break the old code.
ERR: Up is the function {who|which} applies the change. // For things, use which or that
ERR: Never edit a migration that {it has|has} already run in production. // Don't repeat the subject (it)
ERR: The developer {that his|whose} migration failed fixed it quickly. // For "his" or "her", use whose
ERR: Keep each migration small, {that|which} makes problems easier to find. // After a comma, use which, not that
GAP: Down is the function ___ reverts the change. = that, which | relative pronoun (thing)
GAP: Production is the place ___ mistakes are most expensive. = where, in which | relative adverb (place)
GAP: The teammate ___ wrote the migration is on vacation. = who, that | relative pronoun (person)
GAP: The tool runs only the migrations ___ haven't run yet. = that, which | relative pronoun (thing)
SPEAK: roleplay | Felipe, a new backend developer on his first day | a developer onboarding him | Felipe has used databases but never migrations. Explain how your team manages database changes: what a migration is, how to create and run one, the rules the team follows, and what he should never do. | Explain clearly with relative clauses, give examples from your project and check his understanding with questions.
WRITE: Write 4–5 "migration rules" for your team's wiki. Use at least two relative clauses. => Never change the database by hand. Do not edit a migration that has already been applied in production. Keep each migration small, which makes reviews easier. Every new column that cannot be null needs a default value. The developer who writes a migration also writes the down function, which reverts the change.

## S45 | CI/CD pipelines | tech
READ:
CI/CD stands for Continuous Integration and Continuous Delivery (or Deployment). Together, they describe a way of working where code changes are integrated, tested and released frequently and automatically.

Continuous Integration means that developers merge their work into the main branch often, at least once a day. Every push triggers a pipeline, which is a series of automated steps that run on a server. A typical pipeline installs dependencies, runs the linter (a tool that finds possible problems in the code), runs the tests and builds the application. If any step fails, the pipeline stops and the developer who pushed the change gets a notification.

Continuous Delivery goes one step further. Every change that passes the pipeline is ready to be deployed, and deploying is just one click. With Continuous Deployment, there isn't even a click: every green build goes to production automatically.

Tools such as GitHub Actions, GitLab CI and Jenkins define pipelines in configuration files, usually written in YAML, which live in the repository next to the code.

The main benefit is fast feedback. A bug that is found ten minutes after the push is much cheaper to fix than a bug that is found by a customer three weeks later. That is also why the tests in the pipeline must be reliable. A flaky test, which sometimes passes and sometimes fails, quickly destroys the team's trust in the whole system.
Q: What happens if one step of the pipeline fails? | The pipeline skips it and runs the next steps | *The pipeline stops and the developer is notified | The pipeline runs the same step again later
Q: What is the difference between Continuous Delivery and Continuous Deployment? | With Delivery, code goes to production without a click | *With Deployment, code goes to production without a click | With Deployment, code goes to production without tests
OPEN: What is a flaky test, and why is it a problem? => A flaky test is a test that sometimes passes and sometimes fails without any change in the code. It is a problem because the team stops trusting the pipeline.
V: to trigger | disparar, activar | to make a process start | Every push triggers the pipeline.
V: pipeline | pipeline (flujo automatizado) | a series of automated steps for testing and building code | The pipeline takes eight minutes.
V: to build | compilar, construir | to turn source code into a version that can run | The build failed because of a type error.
V: green build | build exitoso (en verde) | a pipeline run where every step passed | Only green builds can be deployed.
V: feedback | retroalimentación | information about how good something is, used to improve it | CI gives you fast feedback.
V: flaky | inestable, poco fiable (prueba) | that fails sometimes for no clear reason | This flaky test fails once a week.
ERR: The developer {which|who} pushed the change gets a notification. // For people, use who
ERR: A pipeline is a series of steps {what|that} run automatically. // For things, use that or which, never what
ERR: The tests that {runs|run} in the pipeline must be reliable. // "Tests" is plural → run
ERR: GitHub Actions uses YAML files, {that|which} live in the repository. // After a comma, use which
GAP: A flaky test is a test ___ sometimes fails for no clear reason. = that, which | relative pronoun (thing)
GAP: The developer ___ broke the build fixed it in ten minutes. = who, that | relative pronoun (person)
GAP: The repository is the place ___ the pipeline files live. = where, in which | relative adverb (place)
GAP: Every push ___ a new pipeline run. = triggers, starts, launches, creates, initiates, causes | trigger / initiate
SPEAK: roleplay | Rosa, a project manager who sees that the release is blocked | the developer whose change broke the pipeline | The pipeline has been red for an hour, and the release can't go out. Rosa asks what happened. A test that depends on the current date started failing today. Explain the problem, what a pipeline does, and when it will be fixed. | Explain with relative clauses and clear steps, take responsibility and give a realistic time.
WRITE: Describe the CI pipeline of a project you know (4–5 sentences). Use at least two relative clauses. => Our pipeline runs on GitHub Actions, which triggers a new run on every push. The first job installs the dependencies and runs ESLint. The second job runs the tests that we wrote with Jest. If everything passes, a third job builds the app, which is deployed to staging automatically.

## S46 | People who changed computing | general
READ:
Behind every technology we use, there are people whose ideas changed the world. Here are three of them.

Ada Lovelace was a British mathematician who lived in the 19th century. She worked with Charles Babbage on the Analytical Engine, a mechanical computer that was never built. In her notes, she wrote what many people consider the first computer program. She also imagined that machines could one day create music, an idea that was far ahead of her time.

Grace Hopper was an American computer scientist and a rear admiral in the US Navy. In the 1950s, when computers were programmed with numbers, she believed that programs should be written in a language that looked like English. Her work led to COBOL, a language which is still used by banks today. She also helped make the word "bug" popular, after her team found a real moth inside a computer.

Linus Torvalds is a Finnish engineer who created Linux in 1991, when he was a student. He shared the code for free, and thousands of people who he never met started to improve it. Today Linux runs most of the servers on the internet. In 2005, he also created Git, the tool that you have probably used today.
Q: What was special about Ada Lovelace's notes? | They included the first music made by a machine | *They included what many call the first program | They included the first language similar to English
Q: What did Grace Hopper believe? | That programs should be written only with numbers | *That programs should be written in a language like English | That programs should be shared with everyone for free
OPEN: Which of these three people do you find most interesting, and why? => I find Grace Hopper the most interesting, because she believed that programming should be closer to human language. Her ideas made programming easier for people like me.
V: mathematician | matemático/a | a person who studies or works with mathematics | Ada Lovelace was a brilliant mathematician.
V: ahead of (her) time | adelantado/a a su época | with ideas that are too modern for the time | Her idea was far ahead of her time.
V: to lead to | llevar a, dar lugar a | to cause something to happen later | Her work led to COBOL.
V: moth | polilla | an insect similar to a butterfly that flies at night | They found a moth inside the computer.
V: to share | compartir | to let other people use or have something | He shared the code for free.
V: to improve | mejorar | to make something better | Thousands of people improved Linux.
ERR: Ada Lovelace was a mathematician {which|who} lived in the 19th century. // For people, use who
ERR: COBOL is a language {who|which} is still used by banks. // For things, use which or that
ERR: Linus Torvalds is the engineer who {he created|created} Linux. // Don't repeat the subject (he)
ERR: Hopper, {that|who} was a rear admiral, helped make the word "bug" popular. // After a comma, use who or which, not that
GAP: Thousands of people ___ never met Torvalds helped to improve Linux. = who, that | relative pronoun (person)
GAP: Grace Hopper was a scientist ___ ideas changed programming. = whose | relative word for "her" (her ideas)
GAP: Git is the tool ___ you have probably used today. = that, which | relative pronoun (thing)
GAP: Finland is the country ___ Linus Torvalds was born. = where, in which | relative adverb (place)
SPEAK: conversation | Emma, a friend from England who loves history and technology | yourself | Over coffee, Emma asks who inspires you most: a famous person, a teacher, a family member or a colleague. Talk about this person, what they did and why they are important to you. Ask Emma about her inspiration too. | Describe the person with relative clauses (She's someone who…; It was a time when…), tell a short story about them and keep the conversation going.
WRITE: Write a short paragraph (4–5 sentences) about a person who inspires you. Use at least three relative clauses. => My aunt Carmen is the person who inspires me most. She is a mathematician who started her own company when she was 40. The company, which now has 30 employees, builds software that improves math classes. She is someone who always shares what she knows. She taught me that it is never too late to learn.

## S47 | Docker: containers and images | tech
READ:
"It works on my machine" is probably the most famous sentence in software development. Docker was created to make it disappear.

Docker packages an application together with everything it needs to run: the runtime, the libraries, the system tools and the configuration. The result is an image, which is a read-only template. When you run an image, you get a container, which is a running instance of that image. You can start many containers from the same image, just like you can create many objects from the same class.

Images are built from a Dockerfile, a text file that contains the instructions. A typical Dockerfile for a NestJS app starts from an official Node image, copies the package files, installs the dependencies, copies the source code, builds the app and defines the command that starts it.

Containers are isolated from each other and from the host, but they are much lighter than virtual machines, because they share the kernel of the host system. That is why a laptop can run ten containers easily.

For local development, Docker Compose is the tool that most teams use. In one YAML file, you describe all the services that your app needs, for example the API, a PostgreSQL database and Redis, and you start everything with one command: docker compose up.
Q: Which sentence about images and containers is true? | An image is a running instance of a container | *A container is a running instance of an image | A container is a text file that builds an image
Q: Why are containers lighter than virtual machines? | They include the code but not the libraries | *They share the kernel of the host system | They are not isolated from the host system
OPEN: What is Docker Compose used for in local development? => Docker Compose is used to describe all the services that an app needs, like the API, PostgreSQL and Redis, in one YAML file. Then you can start everything with one command.
V: image | imagen (Docker) | a read-only template with an app and everything it needs | We build a new image on every release.
V: container | contenedor | a running instance of an image | The API runs in a container.
V: runtime | entorno de ejecución | the software that runs your code, like Node.js | The image includes the Node runtime.
V: instance | instancia | one concrete copy of something created from a template or a class | We run three instances of the API.
V: isolated | aislado | separated from other things | Each container is isolated.
V: host | anfitrión (máquina) | the computer where containers or virtual machines run | The container shares the kernel of the host.
ERR: A container is a running instance {who|that} comes from an image. // For things, use that or which
ERR: The Dockerfile is a file {where|that} contains the instructions. // "Where" is for places
ERR: Containers are {more light|lighter} than virtual machines. // Light → lighter
ERR: Docker Compose is the tool that most teams {uses|use}. // "Teams" is plural → use
GAP: An image is a template ___ includes everything the app needs. = that, which | relative pronoun (thing)
GAP: The host is the machine ___ the containers run. = where, on which | relative adverb (place)
GAP: The developer ___ laptop has the problem should try Docker. = whose | relative word for "his" or "her" (her laptop)
GAP: Virtual machines are much heavier than containers. In other words, containers are much ___. = lighter, less heavy | light (comparative)
SPEAK: roleplay | Iván, a frustrated teammate whose local environment doesn't work | a developer who suggests using Docker | Iván says: "The API works on your machine but not on mine! I have a different Postgres version and Redis isn't installed." Explain how Docker and Docker Compose would solve this, and guide him through the first steps. | Explain images, containers and Compose with relative clauses and simple analogies, and give clear step-by-step instructions.
WRITE: Explain the difference between an image and a container in 3–4 sentences, using an analogy. => An image is a read-only template that contains the app and everything it needs. A container is a running instance that is created from that image. It's like a class and an object: the class is the definition, and the object is the thing that actually runs. You can start many containers from one image.

## S48 | What is an AI agent? | ai
READ:
A chatbot is a program that answers your messages. An AI agent is something more: it is a system that uses a model to reach a goal by itself, step by step.

The key idea is tool calling. A tool is a function that the agent can use, such as "search the docs", "run the tests" or "create a ticket". The model, which cannot run code by itself, writes a request that says which tool to use and with which arguments. The application runs the tool and sends the result back to the model. This result is called an observation.

Then the model decides the next step. This cycle, where the model thinks, acts and reads the observation, is called the agent loop. It continues until the goal is reached or a limit is hit.

Coding agents are a good example. You give them a task, like "fix the failing test", and they read files, edit code and run commands. Some agents are almost autonomous, which means they work for a long time without help. Others ask the user before every important action.

Many tools are now shared through MCP servers. MCP, the Model Context Protocol, is a standard that lets any agent connect to tools like GitHub, databases or Slack. An MCP server is a program that exposes those tools.
READ-CHECK: 2 | What is an observation? | It is the result of a tool that the application sends back to the model.
Q: Who actually runs the tool? | The model | *The application | The user of the agent
Q: When does the agent loop stop? | When the model reads an observation | *When the goal is reached or a limit is hit | When the application runs the tool
OPEN: Define "AI agent" in one or two sentences, using "that" or "which". => An AI agent is a system that uses a model and a set of tools to reach a goal step by step. It runs a loop in which the model chooses an action, reads the result and decides what to do next.
V: AI agent | agente de IA | a system that uses a model and tools to reach a goal step by step | The AI agent fixed the test and opened a pull request.
V: tool calling | llamada a herramientas | the ability of a model to ask the application to run a function for it | With tool calling, the model can search our docs.
V: observation | observación (resultado) | the result that an agent receives after it uses a tool | The observation showed that two tests were failing.
V: agent loop | ciclo del agente | the repeated cycle in which a model acts, reads the result and decides again | We limit the agent loop to 20 steps.
V: autonomous | autónomo | able to work and make decisions without help | A fully autonomous agent can be dangerous in production.
V: MCP server | servidor MCP | a program that exposes tools to AI agents through the Model Context Protocol | We installed an MCP server for our database.
ERR: An agent is a system {what|that} uses a model to reach a goal. // For things, use that or which, never what
ERR: The engineer {which|who} built the agent left the company. // For people, use who
ERR: The agent loop, {that|which} can run for minutes, needs a limit. // Extra information between commas → use which
ERR: An observation is the result {who|that} the agent receives after a tool call. // For things, use that or which, not who
GAP: A tool is a function ___ the agent can use. = that, which | relative pronoun (thing)
GAP: The user ___ wrote the task forgot to add the tests. = who, that | relative pronoun (person)
GAP: A sandbox is a place ___ the agent can run code safely. = where, in which | relative adverb (place)
GAP: MCP is a standard ___ lets agents connect to tools. = that, which | relative pronoun (thing)
SPEAK: interview | a recruiter at a startup who asks: "We build AI agents. What is an agent, in your own words?" | a developer in a job interview | In a first interview, the recruiter wants to know if you understand the basic concepts of AI agents. Explain what an agent is, how tool calling works and one risk. | Define terms with relative clauses (an agent is a system that…, a tool is a function which…), and give one concrete example.
WRITE: Write a short glossary entry (one sentence each) for: AI agent, tool calling, agent loop and MCP server. => An AI agent is a system that uses a model and tools to reach a goal. Tool calling is the mechanism that lets a model ask the application to run a function. The agent loop is the cycle in which the model acts, reads the result and decides again. An MCP server is a program that exposes tools to agents through a standard protocol.

## S49 | Review & mock: Conflict with a teammate | review
TALK: Explain five technical terms you learned this week, using that / which / who / where.
MOCK: Behavioral — teamwork | Sarah, an engineering manager, using the STAR method (Situation, Task, Action, Result) | Tell me about a time you disagreed with a teammate. What happened? ;; How did you handle it, and what was the result? ;; Describe a person who helped you grow as a developer. ;; Tell me about a time you made a mistake that affected the team. ;; What kind of team do you work best in?
`;

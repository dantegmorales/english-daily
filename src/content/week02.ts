export default String.raw`
## S8 | Setting up a Node.js project | tech
READ:
Before you start a new Node.js project, check that Node and npm are installed. Open a terminal and run node -v. If you see a version number, you are ready. If not, download the LTS version from the official website or use a version manager like nvm.

To create a project, make a new folder, move into it and run npm init -y. This command creates a file called package.json. This file describes your project and lists its dependencies. When you install a package, for example with npm install express, npm adds it to the dependencies and downloads it into the node_modules folder.

You should never commit node_modules to Git. It is very big, and anyone can recreate it with npm install. Add it to your .gitignore file instead.

The package.json file also has a scripts section. Scripts are shortcuts for long commands. For example, "dev" can start the server in watch mode, and "test" can run your tests. You run them with npm run dev or npm test.

Finally, you must keep the package-lock.json file in the repository. It saves the exact versions of every dependency, so the whole team installs the same thing.
Q: What should you do if node -v does not show a version number? | Run npm init -y to create a new project | *Install Node from its website or with nvm | Run npm install to download the right version
Q: Why should you keep package-lock.json in the repository? | Because it has the scripts that start the server | *Because it saves the exact version of every package | Because it tells Git to ignore node_modules
OPEN: Why shouldn't you commit the node_modules folder? => You shouldn't commit node_modules because it is very big and anyone can recreate it with npm install. You should add it to the .gitignore file.
V: dependency | dependencia | a package that your project needs to work | Express is a dependency of this project.
V: to install | instalar | to add a program or package to your computer or project | You need to install the dependencies first.
V: LTS (long-term support) | versión con soporte extendido | a version that receives fixes for a long time, so it is stable | Always use the LTS version of Node in production.
V: shortcut | atajo | a quick way to do something long | npm scripts are shortcuts for long commands.
V: watch mode | modo observación | a mode that restarts or rebuilds the app when a file changes | The dev script runs the server in watch mode.
V: to recreate | volver a crear | to create something again from the same instructions | You can recreate node_modules with npm install.
ERR: You must {to keep|keep} the lock file in the repository. // After must, use the verb without "to"
ERR: You {don't should|shouldn't} commit node_modules. // Negative of should: should not or shouldn't
ERR: {Runs|Run} npm install before you start the server. // Instructions start with the base verb: Run
ERR: This file {list|lists} all the dependencies of the project. // He, she, it: add -s → lists
GAP: ___ a terminal and run node -v. = Open, Start, Launch | imperative: the opposite of "close"
GAP: You ___ commit node_modules, because it makes the repository too big. = should not, must not, cannot, should never, must never | modal verb, negative: this is a bad idea
GAP: You ___ to restart the terminal, or the nvm command will not work. = need, have, will need, will have, ought | verb: it is necessary (before "to")
GAP: It is your choice: you ___ install Node from the website or with nvm. = can, may, could | modal verb: it is possible
SPEAK: roleplay | Diego, a new teammate who just joined and cannot run the project on his laptop | a developer helping a new teammate | Diego cloned the repository but the app does not start. He has an old Node version and no .env file. Guide him step by step. | Give clear instructions with imperatives and modals (you need to, you should, don't…) and check that he understands each step.
WRITE: Write 4–5 setup instructions for a project you know, as if they were in a README. Use imperatives and at least two modal verbs. => Clone the repository and open the folder in your terminal. You need to install Node.js 24 or a newer LTS version. Run npm install to install the dependencies. Copy .env.example to .env and add your database URL. You should not commit the .env file.

## S9 | Environment variables and secrets | tech
READ:
An environment variable is a value that lives outside your code. Apps use environment variables for things that change between environments, like the database URL, the port or an API key. Your local machine, the staging server and production can use the same code with different values.

In Node.js you read them with process.env, for example process.env.DATABASE_URL. In development, most teams keep these values in a .env file and load it with a library like dotenv. In NestJS, the ConfigModule can do this for you.

Some environment variables are secrets: passwords, tokens and private keys. You must never commit secrets to Git, even in a private repository. If you commit a secret by mistake, you should rotate it immediately. This means you create a new key and delete the old one, because someone may already have a copy.

A good practice is to commit a file called .env.example. It contains the names of the variables but not the real values. New developers can copy it, rename it to .env and fill in their own values.

In production, you should store secrets in a secure place, such as the secret manager of your cloud provider, and not in plain text files.
Q: Why do apps use environment variables? | To run different code in each environment | *To run the same code with different values | To keep the same values in all environments
Q: What should you do if you commit a secret by mistake? | Delete the commit and keep using the same key | *Create a new key and delete the old one | Make the repository private and keep the key
OPEN: What is the difference between .env and .env.example? => The .env file contains the real values, like passwords and API keys, and you must not commit it. The .env.example file only contains the names of the variables, so you can commit it and new developers can copy it.
V: secret | secreto, dato confidencial | a private value like a password, token or key | Never share secrets in Slack.
V: staging | entorno de pruebas (preproducción) | an environment similar to production, used for final tests | We test every release on staging first.
V: by mistake | por error | without wanting to do it | I deleted the branch by mistake.
V: to rotate (a key) | rotar, cambiar (una clave) | to replace a key or password with a new one | We rotate the API keys every three months.
V: plain text | texto plano | text without encryption or formatting | Don't store passwords in plain text.
V: to fill in | llenar, completar | to write the missing information | Fill in your own database URL.
ERR: You {mustn't to|mustn't} commit secrets to Git. // After mustn't, use the verb without "to"
ERR: The app {get|gets} the port from an environment variable. // He, she, it: add -s → gets
ERR: I deleted the key {for mistake|by mistake}. // Say "by mistake"
ERR: You {should rotating|should rotate} the token immediately. // After should, use the base verb: rotate
GAP: ___ the .env.example file and name the new file .env. = Copy, Duplicate, Make a copy of | imperative: make a second file with the same content
GAP: You ___ never commit secrets, even in a private repository. = must, should | modal verb for a strong rule
GAP: "Is it OK to commit .env.example?" "Yes, you ___. It has no real values." = can, may, should | modal verb for permission
GAP: If you commit a key by mistake, you ___ rotate it immediately. = should, must, need to, have to, will need to, will have to, ought to, had better | modal verb: this action is necessary
SPEAK: roleplay | Diego, a new teammate who just pushed a file with a real API key and does not know what to do | a developer who knows the rules about secrets | Diego calls you. He committed his .env file by mistake and pushed it to GitHub ten minutes ago. The file has the real API key of your payment service. The repository is private, so he thinks that he can just delete the file. Help him step by step. | Explain the risk and guide Diego with modal verbs (you must…, you should…, you can…): first rotate the key, then agree on how to keep secrets safe next time. Check that he understands each step.
WRITE: Write a short message to a new teammate explaining 3 rules about secrets in your project. Use must, should and can. => Hi Diego! Three quick rules about secrets: you must never commit the .env file, because it has real passwords. You should copy .env.example and fill in your own values. If you have a problem with a key, you can ask me and we can rotate it together.

## S10 | React components and props | tech
READ:
React apps are made of components. A component is a JavaScript function that returns UI, usually written in JSX. You can think of components as Lego pieces: small pieces like a Button or an Avatar combine into bigger pieces like a ProfileCard, and finally into a whole page.

Components receive data through props. Props work like the arguments of a function: the parent component passes them, and the child component reads them. For example, a parent can render <Avatar name="Ana" size={48} />, and the Avatar component uses name and size to draw the image.

There is one important rule: a component must not change its own props. Props are read-only. If a value needs to change over time, for example the text inside an input, the component should keep it in state instead.

A good component does one thing well. If a component becomes too long, you should split it into smaller components. You should also give components clear names that start with a capital letter, because React treats lowercase names as normal HTML tags.

Finally, you can pass functions as props. This is how a child component tells its parent that something happened, like a click on a button.
Q: According to the text, how are props similar to function arguments? | The child passes them, and the parent reads them | *The parent passes them, and the child reads them | The child receives them and then changes them
Q: What should you do if a value needs to change over time? | Change it in the props of the child | *Keep it in the state of the component | Pass it to the child as a function
OPEN: Why should component names start with a capital letter? => Component names should start with a capital letter because React treats lowercase names as normal HTML tags, like div or span.
V: component | componente | a reusable piece of UI, written as a function | The Header component appears on every page.
V: props | props (propiedades) | the data that a parent passes to a child component | The Avatar receives the name as a prop.
V: parent | padre (componente padre) | the component that renders another component | The parent passes a function to the button.
V: read-only | solo lectura | something you can read but not change | Props are read-only.
V: to split | dividir, separar | to divide one thing into smaller parts | Split this component into three smaller ones.
V: to render | renderizar, mostrar | to build the UI of a component and show it on the screen | The list renders one item for each user.
ERR: A component {must not changes|must not change} its own props. // After must not, use the verb without -s
ERR: React {treat|treats} lowercase names as HTML tags. // He, she, it: add -s → treats
ERR: {Don't to name|Don't name} components in lowercase. // Say "Don't" + verb, without "to"
ERR: You can {passing|pass} functions as props. // After can, use the base verb: pass
GAP: This component is too long. ___ it into smaller pieces. = Split, Break, Divide, Separate, Cut, Refactor | imperative: make several small parts from one big part
GAP: This is how props ___: the parent passes them, and the child reads them. = work, function, behave, operate | verb for a machine or a system that is not broken
GAP: "Can a child component change its props?" "No, it ___. Props are read-only." = cannot, must not, should not, may not | modal verb, negative: it is not allowed
GAP: The parent ___ the data to the child. = passes, sends, gives, provides, hands, transfers, passes down, supplies | pass / provide
SPEAK: explain | Sofía, a junior developer who is learning React and is confused about props and state | a senior developer mentoring her | Sofía built a counter, but she tries to change a prop to update the number and it does not work. She asks you to explain what props are and what she should do. | Explain props and state with a simple analogy, give 2–3 clear recommendations (you should…, don't…) and check that she understands.
WRITE: Explain the difference between props and state in 3–4 sentences, as if you were writing a comment in a code review. => Props are the data that a parent passes to a child component, and they are read-only. State is data that a component keeps and can change over time. In this component, the counter value should be in state, not in props. You can use useState to store it and update it on every click.

## S11 | Code style and linters | tech
READ:
When five developers write code in five different styles, the project becomes hard to read. That is why most teams agree on a code style and use tools to apply it automatically.

A linter, like ESLint, analyzes your code and finds possible problems: unused variables, missing dependencies in a useEffect or code that can cause bugs. Some rules only show a warning, and others show an error that stops the build.

A formatter, like Prettier, does not look for bugs. It only changes the format: indentation, quotes, semicolons and line length. The nice thing is that nobody needs to discuss tabs versus spaces anymore, because the tool decides.

You should run both tools before every commit. Many teams use a pre-commit hook, so Git runs the linter and the formatter automatically. If the code does not pass, the commit fails and you must fix the problems first.

Of course, rules can be a topic of discussion. If you don't agree with a rule, you should not simply disable it in your file. Instead, you can open a discussion with the team, explain your reasons and propose a change to the shared configuration.
Q: What is the main difference between a linter and a formatter? | A linter changes the format, and a formatter looks for problems | *A linter looks for problems, and a formatter changes the format | A linter runs before the commit, and a formatter runs after it
Q: What does the text recommend if you don't agree with a rule? | Disable it in your file and explain why | *Talk to the team and propose a change | Change the shared configuration yourself
OPEN: What is a pre-commit hook, and why is it useful? => A pre-commit hook is a script that Git runs automatically before every commit. It is useful because it runs the linter and the formatter, so bad code cannot enter the repository.
V: linter | linter (analizador de código) | a tool that finds possible problems and bad patterns in code | The linter found two unused variables.
V: warning | advertencia | a message about a possible problem that does not stop the program | It's only a warning, but you should fix it.
V: indentation | sangría, indentación | the spaces at the beginning of a line of code | Prettier fixes the indentation automatically.
V: hook | hook (gancho) | code that runs automatically at a specific moment | The pre-commit hook runs the tests.
V: to disable | desactivar, deshabilitar | to turn off a feature or a rule | Don't disable this rule without asking the team.
V: to propose | proponer | to suggest an idea for others to decide | I want to propose a change to our ESLint config.
ERR: The linter {find|finds} unused variables. // He, she, it: add -s → finds
ERR: You {should to run|should run} the formatter before every commit. // After should, use the verb without "to"
ERR: Nobody {need|needs} to discuss tabs versus spaces anymore. // "Nobody" is like "he" → add -s: needs
ERR: I would like to {discuss about|discuss} this rule with the team. // Say "discuss this", not "discuss about this"
GAP: ___ the linter before you push your code. = Run, Use, Execute, Start | imperative: what you do with a command or a script
GAP: If the code does not pass, you ___ fix the problems first. = must, have to, need to, should, will have to, will need to, ought to, had better | modal verb for an obligation
GAP: Please ___ disable a rule without talking to the team. = do not, never | imperative, negative: this is not allowed
GAP: A formatter ___ look for bugs; it only changes the format. = does not, cannot, will not | do (negative)
SPEAK: roleplay | Kevin, a senior developer who wants to add a very strict ESLint rule that blocks all "any" types | a developer who thinks the rule is too strict for now | In a team call, Kevin proposes the new rule. You agree that "any" is bad, but the project has 300 "any" types and a deadline next week. Disagree politely and propose a compromise. | Disagree politely (I see your point, but…; I'm not sure we should…; What if we…?) and agree on a plan.
WRITE: Write a short Slack message to your team proposing a change to the code style rules (one rule, your reasons, and a question). => Hi team! I'd like to propose a small change to our linter rules: let's turn "no-unused-vars" into an error instead of a warning. We have many unused imports, and they make the files harder to read. We can fix the current ones in one PR. What do you think?

## S12 | Healthy habits for developers | general
READ:
Developers spend most of the day sitting in front of a screen, so their health needs some extra attention. Here are a few simple habits that many doctors and experienced programmers recommend.

First, take short breaks. A popular rule is the 20-20-20 rule: every 20 minutes, look at something 20 feet (about 6 meters) away for 20 seconds. It helps your eyes rest. You should also stand up and walk for a few minutes every hour.

Second, check your desk setup. The top of your screen should be at eye level, and your feet should be flat on the floor. If your back hurts, don't ignore it. A good chair and a separate keyboard can make a big difference.

Third, protect your sleep. Try not to look at your phone in bed, and don't drink coffee after 4 p.m. if you have trouble falling asleep.

Finally, move your body. You don't need to run a marathon; a 30-minute walk or a short workout three times a week is a great start. As one developer says, "My brain works better when my body moves."
Q: What does the 20-20-20 rule help with? | It helps your back and wrists | *It helps your eyes rest | It helps you fall asleep
Q: According to the text, what can help if your back hurts? | A 20-second break every 20 minutes | *A good chair and a separate keyboard | A short workout three times a week
OPEN: Which of these habits do you already have, and which one should you start? => I already take a walk almost every day. I should start using the 20-20-20 rule, because my eyes are often tired at the end of the day.
V: break | descanso, pausa | a short time when you stop working | Let's take a five-minute break.
V: setup | configuración, acomodo | the way your desk, chair and devices are arranged | I improved my desk setup with a new chair.
V: to hurt | doler, lastimar | to feel pain | My wrists hurt after a long day of coding.
V: to ignore | ignorar | to pay no attention to something | Don't ignore back pain.
V: to fall asleep | quedarse dormido | to start sleeping | I can't fall asleep after drinking coffee.
V: workout | entrenamiento, rutina de ejercicio | a session of physical exercise | I do a short workout before work.
ERR: You should {to stand|stand} up every hour. // After should, use the verb without "to"
ERR: My back {hurt|hurts} when I sit for many hours. // He, she, it: add -s → hurts
ERR: {Don't drinks|Don't drink} coffee after 4 p.m. // Say "Don't" + base verb: drink
ERR: I {have|am} 28 years old and I want to start running. // For age, use "be": I am 28
GAP: ___ a five-minute break every hour. = Take, Have | imperative: the verb that goes with "a break"
GAP: You ___ ignore pain in your wrists, because it can get worse. = should not, must not, cannot, should never, must never | modal verb, negative: strong advice
GAP: You ___ need to run a marathon to be healthy. = do not | do (negative)
GAP: The top of the screen ___ be at eye level. = should, must, needs to, has to, ought to | modal verb for a recommendation
SPEAK: roleplay | a pharmacist at a pharmacy in Toronto | a customer with a backache and tired eyes after long days at the computer | You are traveling for work and your back hurts after a long flight and many hours on the laptop. Explain your symptoms, ask what you can take and ask for advice about your eyes. | Describe how you feel, understand the instructions and ask follow-up questions (How often should I…? Can I…?).
WRITE: Write 4 pieces of advice for a friend who works 10 hours a day at the computer. Use imperatives and should/shouldn't. => Take a short break every hour and walk a little. You should put your screen at eye level. Don't drink coffee late if you can't fall asleep. You should also do a short workout three times a week.

## S13 | Writing good prompts | ai
READ:
A prompt is the text you send to an AI model. The quality of the answer depends a lot on the quality of the prompt, so it is worth learning a few rules.

First, be specific. "Fix my code" is a weak prompt. "This NestJS endpoint returns 500 when the email is empty. Find the cause and suggest a fix" is much better. Give the model everything it needs: the language, the framework, the error and what you expect.

Second, give it a role and clear rules. Many tools let you write a system prompt, a hidden message that sets the rules for the whole conversation: "You are a senior React reviewer. Answer in short bullet points."

Third, show examples. If you need a special style, include two or three few-shot examples of input and output. The model can copy a pattern much better than it can follow a long description.

Fourth, say what the output format should be. If your code needs to parse the answer, you must ask for JSON and describe the fields. You should also add constraints, such as "Use at most 50 words" or "Do not invent libraries".

Finally, never paste passwords or API keys into a prompt. You don't need to write a perfect prompt the first time: test it, read the answer and improve it.
READ-CHECK: 2 | Why is "Fix my code" a weak prompt? | Because it does not say the language, the framework, the error or what you expect.
Q: What is a system prompt? | *A hidden message with rules for the whole conversation | The first question that you ask in a conversation | An example of input and output that the model copies
Q: When must you ask for JSON? | When the prompt includes few-shot examples | *When your code needs to parse the answer | When you want an answer of at most 50 words
OPEN: Rewrite the prompt "Explain Docker" as a better prompt. => You are a patient senior developer. Explain what Docker is to a junior frontend developer in five bullet points. Use one example with a NestJS app, and do not use more than 120 words.
V: prompt | instrucción (para una IA) | the text or question you send to an AI model | A clear prompt usually gets a better answer.
V: system prompt | instrucción de sistema | a hidden message that sets the role and rules for a whole conversation | The system prompt tells the model to answer in Spanish.
V: bullet point | viñeta, punto de lista | one short item in a list, marked with a dot | Answer in three bullet points.
V: few-shot example | ejemplo de muestra (en el prompt) | an example of input and output that you include in a prompt to show the pattern | I added two few-shot examples, and the format improved.
V: output format | formato de salida | the shape of the answer you want, like JSON, a table or a list | Describe the output format at the end of the prompt.
V: constraint | restricción, límite | a rule that limits what the answer can be or do | Add a constraint: use at most 50 words.
ERR: You must {to ask|ask} for JSON if your code parses the answer. // After must, use the verb without "to"
ERR: Please {you don't paste|don't paste} API keys into a prompt. // Say "Don't" + verb, with no "you"
ERR: You {should to include|should include} two or three examples. // After should, use the verb without "to"
ERR: You {don't need write|don't need to write} a perfect prompt the first time. // "Need" uses "to": need to write
GAP: ___ specific: say the language, the framework and the error. = Be, Get | imperative of the verb in "I am" and "you are"
GAP: You ___ never paste passwords into a prompt. = should, must | modal verb for a rule
GAP: If your code parses the answer, you need ___ for JSON. = to ask | ask
GAP: ___ the model a role, for example: "You are a senior React reviewer." = Give, Assign | imperative: the opposite of "take"
SPEAK: roleplay | Diego, a junior developer on your team who says "AI gives me bad answers" | a fullstack developer who uses AI tools every day | Diego shows you his prompt: "make login". He is frustrated because the code from the AI does not work with your project. Give him practical advice to write better prompts. | Give at least four pieces of advice with imperatives and modals (be specific, you should…, you need to…, don't…), and help Diego rewrite his prompt.
WRITE: Write a system prompt (3–5 sentences) for an assistant that reviews pull requests for your team. => You are a senior reviewer for a React and NestJS project. Read the diff and point out bugs, security problems and unclear names. Output format: short bullet points, most important first. Constraints: use at most 100 words, and do not rewrite the code. If something is fine, you don't need to mention it.

## S14 | Review & mock: Strengths and weaknesses | review
TALK: Explain how to set up a project you know: tools, steps and rules (use imperatives and should/must).
MOCK: Behavioral basics | Mark, an engineering manager at a US startup, first round interview | What are your main strengths as a developer? ;; What is one weakness you are working on? ;; How do you make sure your code is easy to read for other people? ;; How do you react when you don't agree with a teammate? ;; What do you do when you don't know how to solve a problem?
`;

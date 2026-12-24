export default String.raw`
## S29 | Error handling in NestJS | tech
READ:
Every API fails sometimes. A user sends invalid data, a record doesn't exist, or the database is down. Good error handling can't stop these problems from happening, but it makes sure that the client receives a clear and consistent answer.

In NestJS, if you throw an exception inside a controller or a service, the framework catches it for you. If the exception is an HttpException, Nest turns it into a response with the right status code. For example, if you throw new NotFoundException('Order not found'), the client gets a 404 with a JSON body that contains the message.

If the exception is unknown, for example a TypeError, Nest returns a generic 500 error. This is safe, because the client never sees the internal details, but it isn't very helpful for debugging. That is why you should always log unexpected errors.

When you need more control, you can write an exception filter. A filter catches exceptions of a certain type and decides what the response looks like. Many teams create one global filter, so all errors follow the same format: a status code, an error code, a message and a timestamp.

One last tip: if you catch an error and do nothing with it, you will hide bugs. Unless you have a good reason, either handle the error properly or let it go up to the filter.
Q: What happens if you throw an HttpException in NestJS? | Nest sends a generic 500 error without the message | *Nest sends a response with its status code and message | Nest ignores it until you write an exception filter
Q: Why do many teams create a global exception filter? | So all errors have the same status code | *So all errors follow the same format | So unexpected errors don't appear in the logs
OPEN: What will happen if you catch an error and do nothing with it? => If you catch an error and do nothing with it, you will hide bugs. Nobody will know that something failed, so the problem will be harder to find.
V: to throw (an exception) | lanzar (una excepción) | to signal an error in your code so that other code can handle it | If the user doesn't exist, throw a NotFoundException.
V: to catch | atrapar, capturar | to receive an error so that it doesn't stop the program | The filter catches all HTTP exceptions.
V: consistent | coherente, uniforme | always the same, following the same rules | Our error responses are consistent.
V: generic | genérico | general, not specific | Unknown errors return a generic message.
V: to log | registrar (en logs) | to write information about events into a log | Always log unexpected errors.
V: unless | a menos que | except if | Don't catch errors unless you can handle them.
ERR: If the order {won't exist|doesn't exist}, the API returns a 404. // A real condition: after "if", use the present, not "will"
ERR: If you throw a TypeError, Nest {return|returns} a 500 error. // He, she, it: add -s → returns
ERR: If you {will catch|catch} an error and do nothing, you will hide bugs. // If + present, will in the other part
ERR: Don't catch the error {if not|unless} you can handle it. // "If not" here → say "unless"
GAP: If the record doesn't exist, the API always ___ a 404 response. = returns, sends, sends back, gives | return (zero conditional)
GAP: If you log every error, you ___ probably find bugs faster. = will, can, could | modal verb for a future result
GAP: The client doesn't see the internal details ___ you send them. = unless, until, before | a word that means "if not"
GAP: If the database ___ down, every request fails. = is, goes, shuts, breaks | be
SPEAK: roleplay | Kenji, a senior developer reviewing your pull request | the author of the pull request | Kenji left comments on your PR: you catch errors in the service and return null, and you return a 200 with an error message instead of a proper status code. Discuss his comments, explain your reasons and agree on changes. | Use conditionals to explain consequences (If we return null, the frontend will…; If the user doesn't exist, we should…) and accept good feedback gracefully.
WRITE: Write a code review comment (3–4 sentences) about bad error handling. Use at least two conditional sentences. => In this service, the error is caught and the method returns null. If the payment API fails, the controller will return a 200 and the user won't know that something went wrong. I suggest throwing a BadGatewayException here. If we do that, the global filter will log it and return a clear message.

## S30 | Validating input with DTOs | tech
READ:
"Never trust the client" is one of the first rules of backend development. Even if your frontend validates every form, someone can still send a request with curl or Postman. If the server doesn't validate the data, invalid records will end up in your database.

In NestJS, input is usually described with DTOs, or Data Transfer Objects. A DTO is a class that defines the shape of the data you expect. With the class-validator library, you add decorators to each property: @IsEmail() for an email, @IsInt() and @Min(1) for a quantity, or @IsOptional() for fields that can be missing.

Then you enable the ValidationPipe, usually globally. When a request arrives, the pipe checks the body against every rule in the DTO. If a rule fails, the request never reaches the controller: the client receives a 400 Bad Request with a list of errors.

Two options are especially useful. If you set whitelist to true, properties that are not in the DTO are removed. If you also set forbidNonWhitelisted, the request fails when it contains extra properties. This protects you from users who try to send fields like "isAdmin": true.

Validation also improves the developer experience. When the frontend team sends wrong data, they immediately see a clear message, like "email must be an email", instead of a mysterious 500 error.
Q: Why should the server validate data even if the frontend already does it? | Because the frontend only validates some of its forms | *Because anyone can send a request without the frontend | Because the frontend can't check if an email address is valid
Q: What happens if a validation rule fails? | The controller receives the request with a list of errors | *The client receives a 400 error with a list of errors | The pipe removes the wrong fields and saves the rest
OPEN: What do the whitelist and forbidNonWhitelisted options do? => If you set whitelist to true, properties that are not in the DTO are removed. If you also set forbidNonWhitelisted, the request fails when it has extra properties, for example "isAdmin".
V: to trust | confiar | to believe that someone or something is honest or correct | Never trust data from the client.
V: to end up | terminar (en algún lugar/situación) | to finally be in a place or situation, often unplanned | Invalid data will end up in the database.
V: shape | forma, estructura | the structure of an object: its fields and types | The DTO defines the shape of the request body.
V: pipe | pipe (en NestJS) | a class that transforms or validates input before the controller | The ValidationPipe can check and transform every request.
V: to reach | llegar a, alcanzar | to arrive at a place | Invalid requests never reach the controller.
V: mysterious | misterioso | strange and difficult to understand | The frontend got a mysterious 500 error.
ERR: If the email is invalid, the request {will never reaches|will never reach} the controller. // After will, use the base verb: reach
ERR: If you {will enable|enable} the pipe globally, you won't forget it. // A possible future: after "if", use the present, not "will" → enable
ERR: I don't {trust in|trust} data that comes from the client. // Say "trust data", not "trust in data"
ERR: If a property {are|is} not in the DTO, it is removed. // "A property" is one thing → is
GAP: With forbidNonWhitelisted, if you send an extra field, the request always ___. = fails | fail (zero conditional)
GAP: If you send wrong data to this API, you always ___ a clear error message. = see, get, receive | the present simple of "saw"
GAP: If you don't validate the input, you will ___ up with bad data in your database. = end, wind, finish | phrasal verb with "up": to finally be in a situation you did not plan
GAP: ___ you enable the ValidationPipe, the decorators do nothing. = Unless, Until, Before | a word that means "if not"
SPEAK: roleplay | Martina, a QA tester who found a bug | the backend developer responsible for the orders API | Martina reports that she could create an order with quantity -5 and an empty address, and that the app showed a 500 error. Ask her questions to understand the bug, explain the cause (no validation) and tell her what you will do. | Ask clear questions, explain the cause with conditionals (If the DTO doesn't…, the database…) and promise a concrete fix.
WRITE: Write a bug report (4–5 sentences) for invalid data that reached the database. Include the steps to reproduce it, the expected result and the actual result (what really happens). => Title: Orders with a negative quantity reach the database. Steps: send POST /orders with "quantity": -5 and an empty address. Expected result: the ValidationPipe rejects the request and returns a 400 error. Actual result: the order ends up in the database, and later the app shows a mysterious 500 error. If a customer does this, the invoice will be wrong.

## S31 | Feature flags | tech
READ:
Imagine your team has finished a new checkout page, but the marketing team wants to launch it next month. Do you keep the code in a separate branch for four weeks? With feature flags, you don't need to.

A feature flag is a condition in your code that turns a feature on or off without a new deployment. In its simplest form, it is just an if statement: if the flag "newCheckout" is enabled, the app shows the new page; otherwise, it shows the old one. The value of the flag usually comes from a configuration service, so you can change it in seconds.

Feature flags allow teams to merge unfinished work into main safely, because the code is hidden until the flag is turned on. They also make releases less risky. If you enable a feature for 5% of users and the error rate increases, you turn it off immediately. Nobody needs to roll back a deployment.

However, flags have a cost. Each flag adds a new path to your code, and tests must cover both paths. If you forget to remove old flags, the code becomes full of conditions that nobody understands. A good rule is to give every flag an owner and an expiration date.

Many companies use services like Unleash or Flagsmith, but for small projects a simple table in your database will work fine.
Q: What does a feature flag allow you to do? | Keep a finished feature in its own branch for weeks | *Turn a feature on or off without a new deployment | Release a feature without testing both paths
Q: What is a good rule for managing flags, according to the text? | Keep old flags in case you need them again | *Give every flag an owner and an expiration date | Write tests only for the new path of a flag
OPEN: What will you do if you enable a feature for 5% of users and the error rate increases? => If the error rate increases, I will turn the feature off immediately. Nobody will need to roll back a deployment, and we will investigate the errors.
V: feature flag | bandera de funcionalidad | a setting that turns a feature on or off without deploying | The new dashboard is behind a feature flag.
V: to launch | lanzar | to make a new product or feature available | Marketing wants to launch it next month.
V: otherwise | de lo contrario, si no | if not | Enable the flag; otherwise, users see the old page.
V: risky | arriesgado | dangerous; something could go wrong | Big releases are risky.
V: to roll back | revertir | to go back to a previous version | We rolled back the deployment in five minutes.
V: owner | responsable, dueño | the person who is responsible for something | Every flag needs an owner.
ERR: If the flag {will be|is} enabled, users see the new page. // A real condition: after "if", use the present, not "will" → is
ERR: If we {will forget|forget} to remove the old flags next month, the code will be hard to read. // A possible future: after "if", use the present, not "will" → forget
ERR: Each flag {add|adds} a new path to the code. // He, she, it: add -s → adds
ERR: Flags are useful. {Otherwise|However}, they have a cost. // For a contrast, use "however"
GAP: If the error rate increases, we always ___ the flag off. = turn, switch, shut | the verb you use with "off" for a light or a TV
GAP: If you enable the flag for only 5% of users, you will ___ the risk. = reduce, lower, limit, decrease, minimize, cut, lessen, mitigate | make smaller
GAP: Turn on the flag; ___, nobody will see the feature. = otherwise, if not | a linking word: "if you don't do it"
GAP: If you turn off the flag, nobody needs to ___ back the last deployment. = roll | what a ball does when you push it
SPEAK: roleplay | Daniel, a product manager who wants the new checkout ready by Friday | a developer who needs one more week | Daniel wants the new checkout live on Friday for a campaign. You think it is too risky: the payment tests are not finished. Propose a solution with a feature flag: release it on Friday to 5% of users, or move the date. Negotiate. | Explain consequences with first conditionals (If we release it on Friday, …), offer alternatives and reach an agreement politely.
WRITE: Write a Slack message to your PM (4–5 sentences) proposing to release a feature behind a flag. => Hi Daniel! The new checkout is almost ready, but the payment tests are not finished, so it is risky to launch it for everyone on Friday. My proposal: we deploy it behind a feature flag and enable it for 5% of users first. If the error rate increases, I'll turn it off, and we won't need to roll back the deployment. If everything looks good, we'll enable it for everyone on Monday.

## S32 | Plans and the weather | general
READ:
In Vancouver, where my friend Lucía lives, people have a saying: "If you don't like the weather, wait five minutes." The weather changes so fast that people always have a plan B.

Lucía moved there from Guadalajara two years ago. At first she checked the forecast every morning, but she soon learned that it isn't always reliable. Now she follows a simple rule: if the sky is gray, she takes an umbrella, and if the forecast shows more than a 60% chance of rain, she makes indoor plans.

On weekends, she likes to hike with her coworkers, and they always agree on a backup plan before they go. This Saturday is no exception: if it rains, they will go to a climbing gym instead, and if the trail is closed, they will try a shorter one near the city. Unless there is a storm, they almost never cancel.

Lucía says that the weather has taught her something about work, too. "In software, things change all the time. If you plan for problems, you don't panic when they happen."

Next weekend her family is visiting from Mexico. If the weather is nice, she will take them to Stanley Park. If it isn't, they will visit the aquarium and eat ramen downtown. Either way, she thinks they will have a great time.
Q: Why do people in Vancouver always have a plan B? | Because it rains there every weekend | *Because the weather changes very fast | Because their friends often cancel
Q: What will Lucía's group do if it rains on Saturday? | Try a shorter trail near the city | *Go to a climbing gym | Visit the aquarium downtown
OPEN: What will you do this weekend if the weather is good, and what will you do if it is bad? => If the weather is good, I will go for a walk in the park with my family. If it rains, I will stay home, watch a movie and maybe cook something special.
V: forecast | pronóstico | a prediction of the weather | The forecast says it will rain tomorrow.
V: reliable | confiable | something you can trust because it works well | The forecast isn't always reliable.
V: chance of rain | probabilidad de lluvia | how likely it is that it will rain | There is a 70% chance of rain.
V: indoor | bajo techo, en interiores | inside a building | Let's make indoor plans.
V: backup plan | plan de respaldo | a second plan in case the first one fails | We always have a backup plan.
V: either way | de cualquier forma | in both cases | Either way, we will have fun.
ERR: If it {will rain|rains} on Saturday, we will go to the gym. // A possible future: after "if", use the present, not "will" → rains
ERR: If the weather is nice on Sunday, she {take|will take} them to the park. // Future result (Sunday) → will + verb
ERR: I always check the {prognostic|forecast} before I go hiking. // Weather report = forecast
ERR: {Unless there isn't|Unless there is} a storm, they never cancel. // "Unless" already means "if not": unless there is a storm
GAP: If the sky is gray, she always ___ an umbrella with her. = takes, brings, carries, has, keeps | take (zero conditional)
GAP: I have an umbrella, so if it ___ on Sunday, I won't get wet. = rains, is raining, pours | rain (present)
GAP: Don't worry: we ___ cancel tomorrow's hike unless there is a storm. = won't, aren't going to | the negative form of "will"
GAP: Maybe it will rain, maybe it won't. Either ___, we will have a good time. = way | another word for "road" or "method"
SPEAK: conversation | Mike, a friend from Canada who is visiting your city this weekend | yourself, his local friend | Mike arrives on Saturday and wants to see your city. You don't know what the weather will be like. Make plans together for Saturday and Sunday, with backup plans for rain. | Make plans with first conditionals (If it rains, we'll…; If you're tired, we can…) and give recommendations about places and food.
WRITE: Write a message to a friend (4–5 sentences) with your plans for the weekend and a plan B. => Hey Mike! There is a 60% chance of rain on Saturday, so we need a backup plan. If it's sunny, we'll visit the historic center, and if it rains, we'll go to a museum. On Sunday, if you aren't too tired, we can drive to Cholula. Either way, we'll eat a lot of good food!

## S33 | Caching with Redis | tech
READ:
A cache stores the result of an expensive operation so the next request can get it faster. If your product page needs five database queries and the data changes only once an hour, you don't need to run those queries for every visitor.

Redis is one of the most popular tools for caching. It is an in-memory data store, so reads and writes usually take less than a millisecond. The most common pattern is called cache-aside. When a request arrives, the app first looks for the data in Redis. If it finds it, this is a cache hit, and the data is returned immediately. If it doesn't find it, this is a cache miss: the app reads from the database, saves the result in Redis with a time to live (TTL), and returns it.

Caching sounds easy, but there is a famous joke: "There are only two hard things in computer science: cache invalidation and naming things." The problem is stale data. If a product price changes and the cache still has the old one, users will see the wrong price until the TTL expires.

There are a few solutions. You can choose a short TTL, delete the cache entry when the data changes, or update the cache and the database together. Each option has a cost in complexity.

So before you add a cache, measure first. If the endpoint is already fast, a cache will only add new problems.
Q: What happens on a cache miss in the cache-aside pattern? | Redis returns the old data until the TTL expires | *The app reads the database and saves the result in Redis | The app returns an error and tries again later
Q: What is "stale data"? | Data that is saved in Redis for the first time | *Old data that is no longer correct | New data that is not in the cache yet
OPEN: Why does the text say "measure first" before adding a cache? => Because if the endpoint is already fast, a cache will not help much and it will only add new problems, like stale data and more complexity.
V: cache | caché | fast storage that keeps copies of data you need often | The product list comes from the cache.
V: expensive | costoso (en recursos) | that uses a lot of time, memory or money | This report is an expensive query.
V: in-memory | en memoria | stored in RAM, not on disk | Redis is an in-memory data store.
V: cache hit | acierto de caché | when the data you need is found in the cache | We have a 90% cache hit rate.
V: stale | desactualizado, viejo | old and no longer correct | Users saw stale prices for ten minutes.
V: to measure | medir | to find the size or amount of something | Measure the response time before you optimize.
ERR: If the app {will find|finds} the data in Redis, it returns it immediately. // A real condition: after "if", use the present, not "will" → finds
ERR: If the price changes tomorrow, users {see|will see} the old price until the TTL expires. // Future result (tomorrow) → will + verb
ERR: Redis is very fast {because of|because} it stores data in memory. // Because + sentence. Because of + noun
ERR: Caching {sound|sounds} easy, but it isn't. // He, she, it: add -s → sounds
GAP: If the data isn't in the cache, this ___ called a cache miss. = is | be (zero conditional)
GAP: If you choose a short TTL, users ___ see stale data for long. = won't, don't, never, will never, shouldn't, aren't going to | the negative form of "will"
GAP: There are two hard things in computer science: cache invalidation and ___ things. = naming | name (-ing form)
GAP: ___ you measure the endpoint, you won't know if the cache helps. = Unless, Until, Before | a word that means "if not"
SPEAK: roleplay | Olivia, a tech lead, in a technical discussion | a developer who has analyzed a slow endpoint | The /products endpoint takes 800 ms. A teammate wants to add Redis. You measured it: the problem is a missing index, not the lack of a cache. Discuss with Olivia whether to add a cache, an index or both. | Use conditionals to compare options (If we add a cache, … ; If we only add an index, …) and defend your recommendation with data.
WRITE: Explain cache-aside to a junior developer in 4–5 sentences, including what happens on a hit and on a miss. => Cache-aside is a simple caching pattern. When a request arrives, the app looks for the data in Redis first. If it finds it, that is a cache hit and the data is returned immediately. If it doesn't, that is a cache miss: the app reads from the database and saves the result in Redis with a TTL. The next request will be much faster, but the data can be stale until the TTL expires.

## S34 | When AI gets it wrong: hallucinations | ai
READ:
AI models are impressive, but they make mistakes, and some mistakes are hard to notice. A hallucination is an answer that sounds confident but is false. If a model does not know something, it does not always say "I don't know". Sometimes it makes up an answer that looks correct.

For developers, a common example is invented code. If you ask about a small library, the model may suggest a function that does not exist. The code looks perfect, but it fails when you run it. If the model invents a package name, the risk is even bigger, because an attacker can publish a malicious package with that name.

How can you reduce hallucinations? First, give the model reliable sources. If you paste the official documentation into the prompt, the answer will be much more accurate. This technique is called grounding: the model answers from the text you provide, not only from memory.

Second, ask for sources and check them. If the model cites a page, open the page and verify it. Third, add guardrails to your product: for example, if an answer does not include a source, the app shows a warning, such as "This answer has no source".

The rule is simple: unless you verify an answer, you cannot trust it. If you treat AI as a smart junior teammate, you will review its work with the right attitude.
READ-CHECK: 2 | Why is an invented package name especially dangerous? | Because an attacker can publish a malicious package with that name.
Q: What is a hallucination? | *An answer that sounds confident but is false | An answer where the model says that it isn't sure | An answer that the model copies from an old page
Q: According to the text, what happens if you paste the official documentation into the prompt? | The model will answer only from memory | *The answer will be much more accurate | The app will show a warning
OPEN: What do you do if an AI tool suggests a function that you have never seen? => If I have never seen the function, I check the official documentation first. If it does not exist, I give the model the docs and ask again. I don't merge the code unless the tests pass.
V: hallucination | alucinación (de la IA) | an answer from an AI model that sounds confident but is false | The function in the answer was a hallucination; it does not exist.
V: to make up | inventar | to invent something that is not true | When the model doesn't know, it sometimes makes up an answer.
V: confident | seguro, convencido | sure that something is true or correct | The model sounded confident, but the answer was wrong.
V: grounding | anclaje (en fuentes) | giving a model reliable sources so it answers from them, not from memory | Grounding with our docs reduced wrong answers.
V: to verify | verificar, comprobar | to check that something is true or correct | Always verify the links that the model gives you.
V: guardrail | barrera de seguridad, salvaguarda | a rule or check that stops an AI product from doing something wrong or unsafe | We added a guardrail that blocks answers without a source.
ERR: If the model {will invent|invents} a package, the risk is bigger. // A real condition: after "if", use the present, not "will"
ERR: If you give it the docs, the answer {is being|will be} more accurate. // If + present, then will + verb
ERR: {Unless you don't verify|Unless you verify} it, you cannot trust the answer. // "Unless" already means "if not": unless you verify it
ERR: If the model {don't|doesn't} know the answer, it sometimes makes one up. // He, she, it: use doesn't
GAP: If an answer has no source, the app always ___ a warning on the screen. = shows, displays, gives, prints, puts | show (zero conditional)
GAP: If you copy the official docs and ___ them into the prompt, the answer will be more accurate. = paste, put, insert, drop | what you do after you copy a text
GAP: ___ you verify an answer, you cannot trust it. = Unless, Until, Before | a word that means "if not"
GAP: If the tests ___, I don't merge the code. = fail, don't pass, are failing, aren't passing, break | the opposite of "pass"
SPEAK: roleplay | Mark, a confident teammate who copied an AI answer into production and now an endpoint fails | a developer helping him debug | Mark used a function that the AI suggested, but the library does not have that function. He is defensive: "The AI is usually right!" Explain what happened and agree on a process to avoid it next time. | Explain hallucinations with zero and first conditionals (if…, unless…, when…), and suggest two concrete rules for the team.
WRITE: Write 4–5 team rules for using AI-generated code. Use if, when or unless in each one. => If the AI suggests a new package, verify that it exists and is maintained. When an answer sounds confident, remember that it can still be a hallucination. Unless the tests pass, do not merge AI-generated code. If the answer cites documentation, open the link and read it. Ask the model to say "I don't know" when it is not sure.

## S35 | Review & mock: React technical screening | review
TALK: Explain how you handle errors and invalid data in an app you know (use if / when / unless).
MOCK: Technical screening — React | Emily, a senior frontend engineer doing a 30-minute screening call | What is the difference between props and state? ;; When does useEffect run, and what is the dependency array for? ;; What do you do if a component becomes too long and hard to read? ;; How do you handle errors when you fetch data in React? ;; What happens if you forget a dependency in useEffect?
`;

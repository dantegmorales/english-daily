export default String.raw`
## S22 | What happens when you open a web page | tech
READ:
You type an address in the browser and press Enter. Less than a second later, the page appears. But what happens in between?

First, the domain name is translated into an IP address. This is done by DNS, a system that works like a phone book for the internet. Then a connection is opened between your browser and the server, and because most sites use HTTPS, the connection is encrypted with TLS.

Next, an HTTP request is sent to the server. On the server side, the request is received by a web server or a load balancer, and it is passed to the application. In a NestJS app, for example, the request is first processed by middleware (functions that run before the controller). Then it is checked by guards, which decide if it can continue. After that, it is handled by the controller method that matches the route.

The application usually needs data, so a query is sent to the database. The results are returned to the controller, they are converted to JSON or HTML, and the response is sent back to the browser.

Finally, the response is read by the browser. The HTML is parsed, the CSS and JavaScript files are downloaded, and the page is rendered on the screen. All of this is repeated many times every day, and most of the time nobody notices it.
Q: What is the role of DNS? | It encrypts the connection with the server | *It translates the domain name into an IP address | It sends the HTTP request to the right server
Q: In a NestJS app, what finally handles the request? | A middleware function | *A controller method | A load balancer
OPEN: Explain in two or three sentences what happens on the server after the request arrives. => The request is received by a web server and passed to the application. It is processed by middleware, checked by guards and handled by a controller. Then the data is read from the database and the response is sent back as JSON or HTML.
V: domain name | nombre de dominio | the text address of a website, like example.com | The domain name is translated into an IP address.
V: encrypted | cifrado, encriptado | changed into a secret code so others can't read it | HTTPS connections are encrypted.
V: load balancer | balanceador de carga | a service that distributes requests between several servers | The load balancer sends each request to a free server.
V: route | ruta | a URL pattern that is connected to a piece of code | The /orders route is handled by the OrdersController.
V: to parse | analizar, interpretar (código o texto) | to read a text and understand its structure | The browser parses the HTML.
V: to notice | notar, darse cuenta | to see or become aware of something | Most users never notice these steps.
ERR: The domain name {is translate|is translated} into an IP address. // Passive: be + past participle (translated)
ERR: The request {is handle|is handled} by a controller method. // Passive: be + past participle (handled)
ERR: The page {renders by|is rendered by} the browser. // With "by" (who does it), use the passive
ERR: Most of the time nobody {notice|notices} it. // "Nobody" is like "he" → add -s: notices
GAP: On most sites, the data ___ with TLS before it is sent, so other people can't read it. = is encrypted, is protected, is secured | encrypt (passive)
GAP: A query ___ to the database, and then the results are returned to the controller. = is sent, is made, is passed, goes, is submitted, is issued | send (passive)
GAP: Next, the results ___ to JSON, and the response is sent to the browser. = are converted, are changed, are transformed, are serialized, are mapped | convert or serialize (passive)
GAP: When you open a page, its CSS and JavaScript files ___ from the server by the browser. = are downloaded, are fetched, are requested, are loaded, are retrieved | download (passive)
SPEAK: explain | Mrs. Patel, who has a small bakery and hired a developer to build her online shop | the developer of her website | Mrs. Patel asks: "Why is my website sometimes slow? What happens when a customer opens it?" Explain the journey of a request in simple words, without heavy technical terms. | Explain the steps in order using the passive voice (the request is sent…, the data is read…) and simple comparisons.
WRITE: Explain in 4–5 sentences what happens when a user submits a login form in an app you know. Use at least three passive forms. => When the user clicks "Log in", the form data is sent to the server over an encrypted connection. The request is handled by the /auth/login route, where the password is checked. If it is correct, a token is created and returned to the browser. All of this takes less than a second, so most users never notice it.

## S23 | Authentication with JWT | tech
READ:
Authentication answers the question "Who are you?", and authorization answers "What are you allowed to do?", for example, which pages you can open. Many modern APIs handle authentication with JSON Web Tokens, or JWTs.

The flow is simple. The user sends an email and a password to a login endpoint. The password is checked against a hash that is stored in the database; the real password is never stored. If the credentials are correct, a token is created and signed with a secret key. Then the token is returned to the client.

A JWT has three parts: a header, a payload and a signature. The payload contains claims, such as the user ID and the expiration time. It is encoded, not encrypted, so anyone can read it. That is why sensitive data should never be put in a token.

On every request after that, the token is sent in the Authorization header. The server verifies the signature, and if the token has been changed or has expired, the request is rejected with a 401 error.

Tokens are usually given a short lifetime, for example fifteen minutes, and a refresh token is used to get a new one. If a token is stolen, the damage is limited, because it expires soon.
Q: What is the difference between authentication and authorization? | Authentication checks what you can do; authorization checks who you are | *Authentication checks who you are; authorization checks what you can do | Authentication checks the password; authorization checks the token
Q: Why should sensitive data never be put in a JWT payload? | Because the payload is deleted when the token expires | *Because the payload isn't encrypted, so anyone can read it | Because the payload is checked against a stored hash
OPEN: Why are tokens usually given a short lifetime? => Tokens are given a short lifetime because, if a token is stolen, the damage is limited: it expires soon. A refresh token is used to get a new one.
V: credentials | credenciales | the information that proves who you are, like an email and a password | Please enter your credentials.
V: hash | hash (resumen criptográfico) | a value calculated from a password that can't be reversed | Only the hash is stored in the database.
V: to sign | firmar | to add a signature that proves who created something | The token is signed with a secret key.
V: claim | dato, atributo (del token) | a piece of information inside a token, like the user ID | The "exp" claim is the expiration time.
V: to expire | expirar, caducar | to stop being valid after a time | The token expires in fifteen minutes.
V: stolen | robado | taken without permission | A stolen token can be used by an attacker.
ERR: The real password {is never store|is never stored}. // Passive: be + past participle (stored)
ERR: The token {is send|is sent} in the Authorization header. // Send → sent (irregular)
ERR: A JWT {is consisted of|consists of} three parts: a header, a payload and a signature. // "Consist of" is never passive: consists of
ERR: Sensitive data should never {put|be put} in a token. // Passive after should: should be + past participle
GAP: After the token is created, it ___ with a secret key. = is signed | sign (passive)
GAP: Yesterday my token expired, so the request ___ with a 401 error. = was rejected, was denied, was blocked, failed, ended, was refused, was declined | reject or deny (passive, past)
GAP: When the access token expires, a refresh token is ___ to get a new one. = used, needed, required, necessary, sent | use (participle)
GAP: Passwords should never ___ as plain text in the database. = be stored, be saved, be kept, be written, appear | store (passive)
SPEAK: roleplay | Nadia, a security engineer doing a review of your login feature | the developer who built the authentication | Nadia asks how your login works: how passwords are stored, how tokens are created and sent, how long they last and what happens if one is stolen. | Describe the process with the passive voice and answer her security questions with confidence.
WRITE: Write a short note for your team's documentation (4–5 sentences) explaining how users are authenticated in an app. => Users are authenticated with JWTs. When a user logs in, the password is compared with a bcrypt hash. If it is correct, an access token is generated and signed with our secret key. The token is sent in the Authorization header and it expires after fifteen minutes. A refresh token is used to get a new one.

## S24 | NestJS modules, controllers and providers | tech
READ:
NestJS is a framework for building server-side applications with Node.js and TypeScript. Its architecture is inspired by Angular, and it is organized around three main building blocks: modules, controllers and providers.

A module groups related features. For example, all the code about users is placed in a UsersModule. Every application has at least one module, the root module, which is usually called AppModule.

Controllers are responsible for handling incoming requests. Each controller is decorated with @Controller(), and each method is connected to a route with decorators such as @Get() or @Post(). Controllers should stay thin: they receive the request, call a service and return the result.

The business logic is written in providers, such as services. A service is marked with @Injectable(), and it is injected into the controller through the constructor. This is called dependency injection: the controller doesn't create the service; it is created and provided by NestJS.

Because of this structure, code is easier to test. In a unit test (a test of one small piece of code), a real service can be replaced by a mock, a simple substitute that returns test data. The code is also easier to understand, because every file has a clear job.
Q: What is the main job of a controller in NestJS? | To hold the business logic of the app | *To receive requests and return results | To group all the code of related features
Q: What does "dependency injection" mean in the text? | The controller creates the service, and NestJS calls it | *NestJS creates the service and gives it to the controller | The module creates the controller and adds a route to it
OPEN: Why is a NestJS app easier to test, according to the text? => Because of dependency injection, a real service can be replaced by a mock in unit tests. Also, every file has a clear job, so the code is easier to understand.
V: architecture | arquitectura | the general structure of a system and how its parts work together | The architecture of NestJS is inspired by Angular.
V: building block | componente básico, pieza | one of the basic parts that something is made of | Modules are the main building blocks of a Nest app.
V: decorator | decorador | a special function that adds metadata or behavior to a class or method | @Get() is a decorator.
V: thin | delgado, ligero | with very little code or logic | Keep your controllers thin.
V: business logic | lógica de negocio | the rules of what the app does for the business | Business logic belongs in services.
V: to inject | inyectar | to give an object to a class from outside | The service is injected into the controller.
ERR: All the user code {is place|is placed} in the UsersModule. // Passive: be + past participle (placed)
ERR: The business logic {written|is written} in services. // The passive needs "be": is written
ERR: The service {is create|is created} by NestJS. // Past participle: created
ERR: Controllers should {staying|stay} thin. // After should, use the base verb: stay
GAP: With a decorator such as @Get(), each method ___ to a route by NestJS. = is connected, is mapped, is linked, is bound, is assigned, is attached, is tied | connect (passive)
GAP: The service ___ into the controller by NestJS, through the constructor. = is injected, is passed, is inserted, is put | inject (passive)
GAP: In unit tests, the real service can ___ by a mock. = be replaced, be substituted | replace (passive)
GAP: NestJS ___ by Angular. = is inspired, was inspired, is influenced, was influenced, has been inspired, has been influenced, is heavily inspired | inspire / influence (passive)
SPEAK: roleplay | Alex, a teammate pair programming with you on a call | a developer designing a new endpoint with Alex | You need to add a GET /orders/:id endpoint to an existing NestJS app. Discuss with Alex where each piece of code should go (module, controller, service), how the data is fetched and how errors are handled. | Think out loud, explain your decisions with the passive voice and ask Alex for his opinion.
WRITE: Describe the structure of a NestJS feature you know (4–5 sentences). Mention the module, controller and service. => The products feature is organized in a ProductsModule. Requests to /products are handled by the ProductsController. The controller is thin: it only calls the ProductsService, where the business logic is written. The service is injected through the constructor, and the data is read from PostgreSQL.

## S25 | How a package travels to your door | general
READ:
You click "Buy now" and, two days later, a box is left at your door. Behind that simple experience, a complex process is carried out by thousands of people and machines.

First, your order is received by the online store and the payment is confirmed. Then the order is sent to a warehouse, where the products are picked from the shelves, often with the help of robots. The items are packed in a box, and a label with your address and a tracking number is printed and attached.

Next, the package is loaded onto a truck and taken to a sorting center. There, thousands of packages are scanned every hour, and then they are sorted by destination. Your package is moved from one center to another until it reaches the local delivery station in your city.

On the last day, the package is given to a driver. This part is called "the last mile", and it is the most expensive part of the whole process. Finally, a photo is taken as proof of delivery.

Sometimes things go wrong: a package is damaged, sent to the wrong address or lost. In that case, a claim must be opened with customer service, and a refund or a replacement is usually offered.
Q: Why is "the last mile" important, according to the text? | It is the part where packages are sorted by city | *It is the part that costs the most money | It is the part where robots pick the products
Q: What usually happens if a package is lost? | The package is scanned again at the sorting center | *The store offers a refund or a replacement | The driver takes a photo and closes the claim
OPEN: Choose three steps of the process and describe them with the passive voice. => First, the order is received and the payment is confirmed. Then the products are picked and packed in a warehouse. Finally, the package is delivered by a driver and a photo is taken as proof.
V: warehouse | almacén, bodega | a large building where products are stored | The order was packed in a warehouse in Querétaro.
V: tracking number | número de rastreo | a code to follow where a package is | Can you send me the tracking number?
V: to sort | clasificar, ordenar | to put things into groups | Packages are sorted by destination.
V: proof | prueba, comprobante | something that shows that a thing is true | A photo is taken as proof of delivery.
V: damaged | dañado | broken or in bad condition | The box arrived damaged.
V: refund | reembolso | money that is returned to you | I asked for a refund.
ERR: My package {was deliver|was delivered} to the wrong address. // Passive: was + past participle (delivered)
ERR: The items {packed|are packed} in a box. // Things don't pack themselves → passive: are packed
ERR: The package {was lose|was lost} during the trip. // Lose → lost (irregular)
ERR: The box {was arrived|arrived} damaged. // "Arrive" has no passive: arrived
GAP: First, your order ___ by the online store, and then the payment is confirmed. = is received, is accepted, is processed, is confirmed | receive (passive)
GAP: Before the package leaves, a label with your address ___ and attached to the box. = is printed, is created, is made, is prepared, is generated | print (passive)
GAP: My package ___ yesterday, but nobody was at home. = was delivered, arrived, came, got here, was dropped off, showed up | deliver (passive)
GAP: At this center, thousands of packages ___ by destination every hour. = are sorted, are classified, are grouped, are organized, are separated, are categorized, are divided, are arranged | sort (passive)
SPEAK: roleplay | an agent from an online store's customer service, on the phone | a customer whose package was marked as delivered but never arrived | Your package with a new keyboard was marked as "delivered" two days ago, but you never received it. Your neighbors don't have it either. Explain the situation and ask for a solution. | Explain what happened with the passive voice (it was marked as delivered, it was left…), stay polite and get a refund or a replacement.
WRITE: Write a short complaint email (4–5 sentences) about a package that arrived damaged. => Hello, I am writing about order #48213. The package was delivered yesterday, but the box was damaged and the keyboard inside was broken. A photo of the box is attached as proof. Could you please send a replacement or give me a refund? Thank you, Dante.

## S26 | Database indexes in PostgreSQL | tech
READ:
Imagine a book with 1,000 pages and no index. If you want to find the word "transaction", every page must be read. A database table without an index works the same way: when you search for a row, the whole table is scanned. This is called a sequential scan, and it gets slower as the table grows.

An index is a separate data structure that is used to find rows quickly. In PostgreSQL, the default type is a B-tree, which is very good for equality and range queries. An index is created with a simple command: CREATE INDEX idx_orders_customer_id ON orders (customer_id).

Indexes are not free, though. Each index is stored on disk, and it must be updated every time a row is inserted, updated or deleted. Too many indexes can make writes slower.

So which columns should be indexed? Usually, the columns that are used in WHERE clauses, in joins and in ORDER BY. Foreign keys are a common example.

To check if an index is really used, the query can be run with EXPLAIN ANALYZE in front of it. It shows the plan that is chosen by PostgreSQL and the real execution time. If you see "Seq Scan" on a big table, an index might be missing.
Q: What happens when you search a table without an index? | A new index is created first | *The whole table is scanned | Only the first rows are scanned
Q: Why can too many indexes be a problem? | They make reads slower, because each one must be scanned | *They make writes slower, because each one must be updated | They make joins slower, because each one uses a foreign key
OPEN: How can you check if PostgreSQL is using an index for a query? => You can run the query with EXPLAIN ANALYZE in front of it. It shows the plan that is chosen by PostgreSQL and the execution time. If you see a sequential scan on a big table, an index might be missing.
V: index | índice | a data structure that helps a database find rows quickly | We added an index on the email column.
V: to scan | recorrer, escanear | to read all the items one by one | Without an index, the whole table is scanned.
V: to grow | crecer | to become bigger | The table grows by 10,000 rows a day.
V: though | aunque, sin embargo (al final de frase) | however (used in informal speech, often at the end) | Indexes are not free, though.
V: foreign key | clave foránea | a column that points to a row in another table | customer_id is a foreign key.
V: execution time | tiempo de ejecución | how long it takes to run something | The execution time dropped to 5 ms.
ERR: An index {is create|is created} with the CREATE INDEX command. // Passive: is + past participle (created)
ERR: Every page {must read|must be read}. // Passive after must: must be + past participle
ERR: The query {was took|took} three seconds. // Here the query does the action: took
ERR: The table {grow|grows} by 10,000 rows every day. // He, she, it: add -s → grows
GAP: Each index ___ on disk by PostgreSQL, so it uses extra space. = is stored, is saved, is kept, is written | store (passive)
GAP: There are several plans, and EXPLAIN shows the one ___ by PostgreSQL. = chosen, selected, picked, used, that is chosen, that is used, that was chosen, which is chosen, preferred | choose (participle)
GAP: Columns that are often used in WHERE clauses should be ___. = indexed | index (participle)
GAP: An index must ___ by PostgreSQL every time a row is inserted. = be updated, be changed, be modified | update or modify (passive)
SPEAK: roleplay | Grace, an experienced DBA (database administrator) | a developer whose query is slow | The query that loads a customer's orders takes 3 seconds in production. Grace asks questions: what the query does, how big the table is, which columns are used in the WHERE clause, and if any indexes have been created. Together you decide what to do. | Describe the problem with the passive voice and technical vocabulary, and agree on a solution with Grace.
WRITE: Write a short pull request description (4–5 sentences) for a migration (a file that changes the database) that adds an index. Say what changes, why you need it and what improves. => This migration adds an index on orders.customer_id, a foreign key that is used in most queries. The orders page was slow because the whole table was scanned on every request. With the index, the execution time dropped from 3 seconds to 15 ms in staging. The index is created concurrently, so writes to the table are not blocked during the migration.

## S27 | How a model is trained and tuned | ai
READ:
How is a language model created? The process is long and very expensive, but the main steps are easy to understand.

First, a very large dataset is collected. It is made up of public web pages, books, code and other texts. Then the data is cleaned: duplicates are removed, and low-quality or dangerous content is filtered out.

Next, the model is pre-trained. During pre-training, the model is shown billions of sentences, and it is asked to predict the next piece of text again and again. Every time it is wrong, the model weights are adjusted a little. This step is done on thousands of GPUs for weeks, so a lot of compute is needed.

After pre-training, the model knows a lot about language, but it is not a good assistant yet. So it is fine-tuned. In fine-tuning, the model is trained on a smaller set of labeled examples: questions paired with good answers. Human reviewers are often asked to compare two answers and choose the better one, and the model is tuned to prefer that kind of answer.

Finally, the model is evaluated with tests and benchmarks before it is released. Companies can also fine-tune an existing model with their own data, for example, to make it follow the company's writing style.
READ-CHECK: 2 | What is done to the data before pre-training? | It is cleaned: duplicates are removed and low-quality or dangerous content is filtered out.
Q: Why is a lot of compute needed for pre-training? | Because human reviewers read billions of sentences | *Because it runs on thousands of GPUs for weeks | Because the dataset must be cleaned after each mistake
Q: Why is a model fine-tuned after pre-training? | Because its weights can't be adjusted before that step | *Because it knows a lot, but it isn't a good assistant yet | Because it must be released before it is evaluated
OPEN: Describe the steps to create a language model. Use the passive voice. => First, a very large dataset is collected and cleaned. Then the model is pre-trained to predict the next piece of text, and its weights are adjusted. After that, it is fine-tuned with labeled examples. Finally, it is evaluated and released.
V: dataset | conjunto de datos | a large collection of data used to train or test a model | The dataset was cleaned before training.
V: pre-training | preentrenamiento | the first, very large training step, where a model learns general language | Pre-training takes weeks and costs millions of dollars.
V: model weights | pesos del modelo | the numbers inside a model that are adjusted during training | The model weights are adjusted every time the model is wrong.
V: compute | capacidad de cómputo | the processing power (GPUs, servers) needed to train or run models | Training a large model needs a lot of compute.
V: fine-tuning | ajuste fino | extra training on a smaller, specific dataset to adapt a model to a task | We used fine-tuning to teach the model our writing style.
V: labeled example | ejemplo etiquetado | an input paired with the correct answer, used for training | We prepared 500 labeled examples for fine-tuning.
ERR: The data {is clean|is cleaned} by a script before training. // Passive: is + past participle (cleaned)
ERR: The model {was fine-tune|was fine-tuned} with labeled examples. // Past participle: fine-tuned
ERR: A lot of compute {is need|is needed} for pre-training. // Past participle: needed
ERR: The weights {are adjust|are adjusted} every time the model is wrong. // Past participle: adjusted
GAP: The data is cleaned: duplicates ___ from the dataset, and dangerous content is filtered out. = are removed, are deleted, are eliminated, are dropped, are filtered, are excluded, are discarded | remove / eliminate (passive)
GAP: Last year, the model ___ on thousands of GPUs for weeks. = was trained, was run, ran, was pre-trained | train (passive, past)
GAP: Before its release, every model must ___ with benchmarks. = be evaluated, be tested, be checked, be measured, be validated, be assessed, be examined | evaluate (passive)
GAP: A training dataset ___ of public web pages, books and code. = is made up, is made, consists, is composed, is comprised | make up (passive)
SPEAK: explain | a non-technical manager who wants to fine-tune a model "with all our company data by Friday" | an engineer on the AI team | Your manager thinks fine-tuning is fast and cheap. Explain how a model is trained and fine-tuned, what data is needed and why it takes time. Suggest a simpler first step, like a better prompt. | Use the passive voice to describe the process (data is collected, the model is tuned…), and manage the manager's expectations politely.
WRITE: In 4–5 sentences, explain the difference between pre-training and fine-tuning. Use the passive voice at least three times. => In pre-training, a model is trained on a very large dataset of public text. It is asked to predict the next word billions of times, and its weights are adjusted. In fine-tuning, the model is trained on a much smaller set of labeled examples. This step is used to make it a helpful assistant or to adapt it to a specific task.

## S28 | Checkpoint 1: month one review | checkpoint
TALK: Month one: what you have learned, which activities helped you most, and what is still difficult for you in English.
MOCK: Month 1 speaking checkpoint | an experienced English examiner who also knows software development | Tell me about yourself and your current job. ;; Explain what happens when a user logs in to an app you have built. ;; Tell me about a bug you fixed: what happened and what you did. ;; How do you set up a new project? Give me the steps. ;; What have you learned this month, and what do you want to improve?
`;

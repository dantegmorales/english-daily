export default String.raw`
## S131 | What Node.js does while it waits | library | node/basic
READ:
Every browser has an engine, a program that runs JavaScript. Node.js takes V8, Chrome's engine, and uses it outside the browser. Your code runs on a server, or on your own laptop. It can open files, talk to a database and handle requests from the network.

A web server spends most of its time waiting. It waits for the disk, for the database and for other services. Node.js runs your JavaScript on one thread, so your functions run one at a time. But Node.js does not stop and wait for each answer. When your code needs a file, Node.js asks the system for it and moves on to the next task. When the file is ready, Node.js comes back and finishes the job.

Imagine an online store at noon. Right now, Ana is paying for a jacket, Kenji is looking at his old orders and Priya is uploading a photo. The database is searching for Kenji's orders, and the disk is saving Priya's photo. Meanwhile, Node.js is free, so it is answering Ana.

The code sample shows the same idea. The program asks for a file, and message 2 appears before the file is ready. Node.js keeps working while the disk is reading.

This design has a weak point. A long calculation runs in your own code, so Node.js cannot give it to the disk or the database. While Node.js is calculating, nobody gets an answer.
CODE: Ask for a file and keep working
import { readFile } from 'node:fs/promises';

console.log('1. I ask for the file');
const file = readFile('orders.txt', 'utf8');

console.log('2. I do other work');

const text = await file;
console.log('3. The file is here:', text.length, 'characters');
READ-CHECK: 2 | What does Node.js do when your code needs a file? | It asks the system for the file and moves on to the next task.
Q: What is the database doing at noon? | It is saving the photo that Priya sent | *It is searching for Kenji's orders | It is taking the payment for the jacket
Q: Why is Node.js free to answer Ana? | Each customer has a separate thread | Her request arrived first | *Other systems are doing the slow work
Q: In the code sample, what is the disk doing when message 2 appears? | *It is still reading the file | It is writing the first message | It is waiting for message 3
OPEN: Why is a long calculation a problem for a server with Node.js? => It runs in your own code, so Node.js cannot give it to the disk or the database. While Node.js is calculating, nobody gets an answer.
V: engine | motor (de JavaScript) | the program that reads and runs code | Node.js and Chrome use the same engine.
V: to handle | manejar, atender | to do the work that a request or a task needs | This server handles thousands of requests a day.
V: one at a time | de uno en uno, uno a la vez | first one, then the next one, and never two together | The script reads the files one at a time.
V: to move on to | pasar a (lo siguiente) | to leave one thing and start the next one | Let's move on to the next ticket.
V: meanwhile | mientras tanto | at the same time as something else | The tests are running. Meanwhile, I am reading your comments.
V: weak point | punto débil | the part of something that can fail more easily than the rest | The old payment service is the weak point of our app.
ERR: Right now, the disk {saves|is saving} Priya's photo. // Right now: use the present continuous
ERR: Node.js {don't wait|doesn't wait} for each answer. // It: doesn't + base verb
ERR: At this moment, Kenji {is look|is looking} at his old orders. // Present continuous: is + verb with -ing
ERR: Every request {is needing|needs} data from the database. // "Need" is a state verb: use the present simple
GAP: Node.js ___ your JavaScript on one thread. = runs, executes | run
GAP: Please wait a moment. Right now, the server ___ a big file. = is reading, is still reading | read
GAP: Node.js ___ a browser to run your code. = does not need, doesn't need, never needs | need (negative)
GAP: At the moment, we ___ our scripts to Node.js, so please don't edit them. = are moving, are still moving | move
SPEAK: explain | Diego, a developer who is learning Node.js | a teammate who uses Node.js every day | Diego sees that your server runs JavaScript on only one thread. He does not understand how it can answer hundreds of people, and he asks you several questions. | Explain what Node.js does while the database is working, give an example with two or three users, and name the weak point of this design.
WRITE: Explain to a new teammate why your server does not stop while it waits for the database. Write 4 sentences. => Node.js runs our JavaScript on one thread. When a request needs data, Node.js asks the database and moves on to the next request. Meanwhile, the database is searching for the data, and our server is answering other people. When the data is ready, Node.js comes back and finishes the first request.
GRAMMAR: week 1

## S132 | Clean a file from the command line | library | node/basic
READ:
Every Monday, the sales team sends Lucía new email addresses in a text file. Some addresses appear twice, and some lines are empty. She can clean the file by hand, but a small script is faster. Follow these steps to write one.

First, read the names of the files. When you type node clean.js new.txt clean.txt on the command line, Node.js puts these words in a list called process.argv. The first two items are the paths to Node.js and to your script, so you should skip them.

Next, use readFile and writeFile. Always pass 'utf8' to readFile when you need text. Without it, you get raw bytes. Be careful with writeFile: if the second file already exists, Node.js overwrites it and does not ask first.

You need to think about the folder, too. A relative path, such as new.txt, starts from the folder where you run the command. It does not start from the script's folder.

Finally, choose the right exit code. This is the number that a program returns when it ends. Zero means success, and any other number means a problem. In the sample, the script ends with 1 if a file name is missing. Other tools read this number, so a script should not return zero when something fails.
CODE: clean.js
import { readFile, writeFile } from 'node:fs/promises';

const [, , input, output] = process.argv;

if (!input || !output) {
  console.error('Usage: node clean.js <input> <output>');
  process.exit(1);
}

const text = await readFile(input, 'utf8');
const lines = text.split('\n').map((line) => line.trim());
const emails = new Set(lines.filter((line) => line !== ''));

await writeFile(output, [...emails].join('\n'));
console.log('Saved', emails.size, 'emails in', output);
READ-CHECK: 2 | Why should you skip the first two items of process.argv? | They are the paths to Node.js and to your script.
Q: How does the script know which files to use? | It looks for them in its own folder | It asks for their names when it starts | *You type their names in the command
Q: The script is in the tools folder, and you run it from the reports folder. Where must new.txt be? | In the tools folder | *In the reports folder | In the Node.js folder
Q: When does the script in the sample end with 1? | *When a file name is missing | When the second file exists | When some lines are empty
OPEN: Why does Lucía need a script? => Every Monday, she gets new email addresses in a text file. Some addresses appear twice, and some lines are empty. She can clean the file by hand, but a script is faster.
V: command line | línea de comandos | the window where you type text to run programs | You can run the script from the command line.
V: to skip | saltarse, omitir | to leave out one thing and go to the next one | Skip the first line, because it only has the column names.
V: to overwrite | sobrescribir | to save new data in place of the old data | This command overwrites the old report.
V: folder | carpeta | a place on a computer where you keep files | Create a folder for the new scripts.
V: such as | como (por ejemplo) | for example | The script cleans simple files, such as lists of emails.
V: exit code | código de salida | the number that a program returns when it ends | The pipeline stops if the exit code is not zero.
ERR: You {should to skip|should skip} the first two items. // After should, use the base verb without "to"
ERR: {Not use|Don't use} the original file as the output. // Negative instruction: Don't + base verb
ERR: The script {must returns|must return} another number when something fails. // After must, use the base verb: return
ERR: You {don't need install|don't need to install} a package to read a file. // Before a verb, say "need to"
GAP: ___ careful: this command deletes files. = Be, Always be, Please be, You must be, You should be, You need to be, You have to be | imperative of "is"
GAP: You ___ use the same file for input and output. If you do, you will lose the original data. = must not, mustn't, should not, shouldn't, cannot, can't, must never, should never, may not | modal verb (negative)
GAP: You ___ to pass two file names, or the script stops. = need, have, will need, will have, always need, always have, have got, are required | verb of necessity
GAP: With process.argv, a script ___ read the words that you type. = can, is able to, will be able to | modal verb (ability)
SPEAK: roleplay | Lucía, a coworker who is using your script for the first time | the developer who wrote the script | Lucía runs the script from another folder and gets the error "no such file or directory". She does not know what to type, and she is afraid of losing the original file. | Tell her which command she should type, explain where a relative path starts, and tell her how to protect the original file.
WRITE: Write the section "How to use it" for the README of this script. Write 4 or 5 sentences. => Put your file in the same folder as the script, open the command line there and type node clean.js new.txt clean.txt. You must pass two names: first the file to read, and then the file to write. Don't use the same name twice, because the script overwrites the second file. If a name is missing, you will see a short message, and the exit code will be 1. You don't need to install any packages.
GRAMMAR: week 2

## S133 | A file that does not fit in memory | library | node/intermediate
READ:
Amara works for a company that sells concert tickets. Every night, her service sends a report, a file that lists all the tickets sold this year. The first version read the whole file and then sent it. In January, the file was small, and everything worked. By October, it had reached 1.5 GB, and the server, which had only 1 GB of memory, crashed every night.

The solution was a stream. A stream is an object that gives you the data in small chunks. Your code works with one chunk and then receives the next one, so it never holds all the data at once.

However, streams have a problem of their own. Think of two people who are doing the dishes. One person washes, and the other one dries. If the person who dries is slower, wet plates pile up until there is no room on the table. The same thing happens here. The disk is the person who washes, and the network, which is often slower, cannot keep up with it. The chunks that are waiting fill the memory again.

The answer is backpressure, a signal that goes from the slow side to the fast side. It says "wait", and the disk stops until there is room again. In the code sample, pipeline does this work for you. It connects the disk, the compression and the response, and everything moves at the pace of the slowest part. If one part fails, pipeline closes the others.
CODE: Send the report in small chunks
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

export async function sendReport(response) {
  response.setHeader('Content-Encoding', 'gzip');

  await pipeline(
    createReadStream('report.csv'), // the disk
    createGzip(), // makes each chunk smaller
    response, // the network, often the slowest part
  );
}
READ-CHECK: 3 | In the dishes example, who is the network? | The person who dries, because the network is often slower than the disk.
Q: Why did the first version work in January? | *The report was still small | The server had more memory | The code sent small chunks
Q: In the dishes example, what are the wet plates? | The reports that have failed | *The chunks that are waiting | The users who are waiting
Q: What does backpressure do? | It makes the network faster | It makes each chunk smaller | *It makes the fast side wait
OPEN: What was wrong with the first version, and what was the solution? => The first version read the whole file, and by October the file did not fit in the server's memory. The solution was a stream, which gives the code small chunks of data.
V: backpressure | contrapresión (backpressure) | a signal that asks the fast side to wait for the slow side | Without backpressure, the chunks fill the memory.
V: whole | entero, completo | all of something, with no part missing | Don't read the whole file if you only need one line.
V: to pile up | acumularse, amontonarse | to become a bigger and bigger group because nobody takes things away | Tickets pile up when two people are on vacation.
V: room | espacio, lugar | free space for something | There is no room for another video on this disk.
V: to keep up with | seguir el ritmo de | to go as fast as another person or thing | The old server can't keep up with the new orders.
V: pace | ritmo, paso | how fast something moves or happens | The team works at a calm pace.
ERR: A stream is an object {what|that} gives you small chunks. // For a thing, use "that" or "which"
ERR: The person {which|who} dries the plates is slower. // For a person, use "who" or "that"
ERR: We need a function {that it closes|that closes} all the streams. // "That" is already the subject: no "it"
ERR: The server, {that|which} has only 1 GB of memory, crashes every night. // Extra information between commas: use "which"
GAP: The part ___ takes the most time sets the pace. = that, which | relative pronoun (thing)
GAP: The people ___ read the report work in finance. = who, that | relative pronoun (people)
GAP: Show me the folder ___ you save the reports. = where, in which, to which, into which | relative word (place)
GAP: We called a customer ___ download had failed. = whose | relative pronoun (possession)
SPEAK: explain | Tomás, a backend developer who wants to send big files | a teammate who has used streams before | Tomás reads a 1 GB video with readFile, and his server crashes when two people download it. He has never used a stream. | Explain what a stream is, describe backpressure with an example from daily life, and recommend a function that connects the parts.
WRITE: Your pull request replaces readFile with a stream. Write its description in 4 sentences. => This pull request changes the function that sends the nightly report. The old code read the whole file, which was 1.5 GB in October, and the server crashed. The new code uses pipeline, which sends the file in small chunks. If the network can't keep up with the disk, the disk waits.
GRAMMAR: week 7

## S134 | Stop a server without losing orders | library | node/intermediate
READ:
Kenji's team deploys a new version of the API several times a day. For months, a few customers reported the same problem: their order failed, but it worked the second time. The code for the orders was correct. The real problem was the old server. It was stopping in the middle of their requests.

When a platform replaces a server, it sends the process a signal called SIGTERM, which means "please stop". If your code does not listen for it, the process ends without finishing the open requests, and those orders are lost. If you add a listener, you get a few seconds to finish. After that, the platform ends the process by force.

A clean shutdown has three steps. Stop accepting new connections, finish the open requests, and then close the database connections. The code sample does this, and it also has a timer as a backup plan. If a request hangs, the timer ends the process anyway.

You need a plan for errors, too. Some errors are part of normal work: a card is declined, or another service does not answer. If one of these operational errors happens, catch it, send a useful reply and continue.

Other errors are bugs. If a promise fails and nothing catches the error, you have an unhandled rejection. Node.js prints the error and stops the process. This is safer than a server that continues with wrong data. As soon as the process ends, most platforms start a new one.
CODE: A clean shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM: closing the server');

  // The backup plan: stop after ten seconds, in any case.
  setTimeout(() => process.exit(1), 10_000).unref();

  // No new connections. Then wait for the open requests.
  server.close(async () => {
    await pool.end(); // the database connections
    console.log('Clean shutdown');
  });
});
READ-CHECK: 2 | What happens if your code does not listen for SIGTERM? | The process ends without finishing the open requests, and those orders are lost.
Q: Why did some orders fail the first time? | The new version had a bug in the orders | *The old server stopped during the request | The database connections were too slow
Q: In the code sample, what is the timer for? | *It ends the process if a request hangs | It waits for ten seconds before each step | It tells the platform to send SIGTERM
Q: What could happen if the process did not stop after an unhandled rejection? | The server could send the error to a customer | The server could lose the database connections | *The server could continue with wrong data
OPEN: What are the three steps of a clean shutdown? => First, the server stops accepting new connections. Then it finishes the open requests. Finally, it closes the database connections.
V: shutdown | apagado, cierre | the process of stopping a program or a machine | A clean shutdown takes a few seconds.
V: to hang | quedarse colgado, trabarse | to wait forever, without an answer or an error | If the payment service hangs, our page hangs too.
V: as soon as | en cuanto, tan pronto como | immediately after something happens | I will call you as soon as the tests finish.
V: in the middle of | a la mitad de, en medio de | during something, before it ends | Don't restart the server in the middle of a payment.
V: anyway | de todos modos, de todas formas | even if there is a reason not to do it | It was late, but we finished the review anyway.
V: unhandled rejection | rechazo no manejado (de una promesa) | the failure of a promise when no code catches the error | An unhandled rejection stops the process.
ERR: If the server {will receive|receives} SIGTERM, it stops accepting new connections. // After "if", use the present: receives
ERR: As soon as the last request {will end|ends}, we close the database connections. // After "as soon as", use the present: ends
ERR: If a request hangs, the timer {end|ends} the process. // The timer = it: add -s → ends
ERR: The open requests are lost {unless you don't listen|unless you listen} for the signal. // "Unless" already means "if not": unless you listen
GAP: If your code ___ for SIGTERM, you get a few seconds to finish. = listens, is listening | listen
GAP: If we deploy at noon tomorrow, some customers ___ their orders. = will lose, might lose, may lose, could lose, can lose, are going to lose, will probably lose | lose
GAP: ___ you catch the error, the process will stop. = Unless | "if not" in one word
GAP: As soon as the new server ___ ready, the platform stops the old one. = is, gets, becomes | be
SPEAK: roleplay | Nadia, the head of customer support | the backend developer who manages the deployments | Ten customers lost an order this week, and each time your team was deploying a new version. Nadia wants to know why this happens and what she should tell the customers. | Explain what happens if the old server stops too early, say what will change after your fix, and agree on a message for the customers.
WRITE: Write a comment for a pull request that stops the server without a clean shutdown. Write 4 sentences, and use if, unless or as soon as. => If we merge this, the server will stop in the middle of some requests, and those customers will see an error. Please add a listener for SIGTERM. As soon as the signal arrives, the server should stop accepting new connections and finish the open requests. If a request hangs, a timer can end the process anyway.
GRAMMAR: week 5

## S135 | Three ways to do heavy work | library | node/advanced
READ:
Sofía's team has an API that creates sales reports. Each report needs about two seconds of calculations, and during that time the server cannot answer anybody else. With ten customers, this was a small problem. With a thousand, it became the most common complaint, so the team compared three options.

The first option is a worker thread, which runs JavaScript in parallel with the main code, inside the same process. It uses less memory than a new process, and it is the best choice for long calculations in JavaScript. For files or the network, however, normal asynchronous code is more efficient.

The second option is a child process, a separate program that your code starts and controls. It is more expensive, because it has its own memory, but it is also more isolated: if it crashes, your server keeps running. It is a better choice when another program already does the work, such as a tool that converts videos.

The third option is to run more instances of the whole server behind a load balancer. If the server is stateless, this is the simplest solution, because the code does not change. More instances can answer more people at the same time, but each report still blocks its own instance.

The best choice depends on the work. The reports were heavy calculations in JavaScript, so Sofía's team chose worker threads. The code sample shows their first version, which starts a new worker for each report. This version has some overhead, because every worker takes time to start and uses extra memory. With a hundred reports at the same time, the overhead was too high. Now the team keeps four workers running and reuses them, so there are fewer complaints.
CODE: Create a report in a worker thread
import { once } from 'node:events';
import { Worker } from 'node:worker_threads';

const file = new URL('./report-worker.js', import.meta.url);

export async function createReport(orders) {
  const worker = new Worker(file, { workerData: orders });
  const [report] = await once(worker, 'message');
  return report;
}
READ-CHECK: 2 | What kind of work is a worker thread best for? | Long calculations in JavaScript.
Q: Why is a child process more expensive than a worker thread? | It runs on another server | *It has its own memory | It works only with videos
Q: Which problem is still there with more instances? | *A report blocks its own instance | The server needs different code | One crash stops all the instances
Q: Why does the team keep four workers running? | Each report needs four workers | A worker can create only one report | *New workers need time and memory
OPEN: Why did the team choose worker threads for the reports? => The reports were heavy calculations in JavaScript, and a worker thread is the best choice for that kind of work. It also uses less memory than a new process.
V: worker thread | hilo de trabajo (worker thread) | a helper that runs JavaScript in parallel with the main code, in the same process | The calculation runs in a worker thread, so the main thread is free.
V: child process | proceso hijo | a separate program that your code starts and controls | We convert each video in a child process.
V: overhead | costo adicional, sobrecarga | the extra time and memory that you need apart from the real work | For small tasks, the overhead is bigger than the work.
V: heavy | pesado (que exige muchos recursos) | that needs a lot of time or computer power | Don't run heavy calculations on the main thread.
V: to reuse | reutilizar | to take something that you already have and work with it again | We reuse the same database connections.
V: to depend on | depender de | to change from case to case because of something else | The price depends on the size of the server.
ERR: A worker thread uses less memory {that|than} a child process. // Comparison: less memory than
ERR: With four workers, customers spend {fewer|less} time waiting. // You cannot count time: use less
ERR: Running more instances is the {more simple|simplest} of the three options. // Three options: use the superlative, the simplest
ERR: The second version is {more fast|faster} than the first one. // Short adjective: fast → faster
GAP: The new version of the report needs ___ time than the old one. = less, much less, a lot less, far less, even less, a little less | little (comparative)
GAP: We got ___ complaints this month than last month. = fewer, far fewer, a lot fewer, many fewer, even fewer | few (comparative)
GAP: For long calculations in JavaScript, a worker thread is the ___ option. = best, very best | good (superlative)
GAP: A child process is ___ than a worker thread, because it has its own memory. = more expensive, much more expensive, a lot more expensive, far more expensive | expensive (comparative)
SPEAK: conversation | Marco, the tech lead who has to approve the plan | a backend developer who compared the options | Your server needs two seconds to create each report, and nobody else gets an answer during that time. Marco has five minutes before his next meeting. | Compare worker threads, child processes and more instances, recommend the best one for your reports, and name one disadvantage of your choice.
WRITE: Write a message to your tech lead that compares two options for a heavy task and recommends one. Write 4 or 5 sentences. => Hi, Marco! Our export function blocks the server for three seconds, so I compared two options. A child process is more isolated, but it needs more memory. A worker thread is cheaper, and it is the better choice for heavy calculations in JavaScript. The overhead is small, because we can reuse the same two threads. I recommend worker threads, and I can show you a test tomorrow.
GRAMMAR: week 6

## S136 | The server that restarted every night | library | node/advanced
READ:
Last March, Amara was checking the dashboards of a hotel booking service when she noticed something strange. The memory line climbed all day and dropped every night. Each drop was a restart: the service had run out of memory, and the platform had started it again.

At first, the team suspected a new library that resized images, because they had installed it that same week. They removed it. However, the line continued to climb. They had lost two days on a guess, and now they needed evidence.

Omar suggested heap snapshots. A heap snapshot is a file that lists the JavaScript objects in memory at one moment. Taking one in production is risky, because the process pauses while it writes the file and needs much more memory. Therefore, the team worked with a copy of the service. They took one snapshot, sent 10,000 searches and took another one.

While they were comparing the two files in Chrome DevTools, they saw a Map with almost 10,000 new entries. It turned out that someone had written a small cache months earlier. The code sample shows the problem. The key included the city and the exact time of the search, so almost every search had a new key. As a result, the cache grew all day and saved almost no time.

This kind of bug is called a memory leak. Node.js removes an object from memory only when the program can no longer reach it, and this Map still pointed to every old result. The team removed the time from the key and set a limit of 500 entries. The next morning, the line was flat.
CODE: The cache that kept everything
const cache = new Map();

export async function searchHotels(city) {
  const key = city + new Date().toISOString();
  if (cache.has(key)) return cache.get(key);

  const hotels = await findHotels(city);
  cache.set(key, hotels);
  return hotels;
}
READ-CHECK: 2 | Why did the team suspect the image library at first? | They had installed it that same week.
Q: What happened after the team removed the library? | *The memory line continued to climb | The service restarted only once a week | The images became slower to load
Q: Why did they take the snapshots on a copy of the service? | The copy had more memory than production | *A snapshot pauses the process for a while | The tool cannot open files from production
Q: Why did the cache grow so much? | Its limit of 500 entries was too high | It saved the images of every hotel | *Almost every search created a new key
OPEN: How did the team fix the memory leak? => They removed the time from the key and set a limit of 500 entries. The next morning, the memory line was flat.
V: heap snapshot | captura de la memoria (heap snapshot) | a file that lists the objects in memory at one moment | We compared the first heap snapshot with the second one.
V: memory leak | fuga de memoria | a bug that keeps old objects in memory, although nobody needs them | The restarts were hiding a memory leak.
V: to suspect | sospechar (de) | to think that something is probably the cause of a problem | I suspect the new library, but I have no proof.
V: at first | al principio | in the beginning, before something changed | At first, nobody noticed the problem.
V: to turn out | resultar (que) | to be known in the end, often as a surprise | It turned out that the cache had no limit.
V: evidence | pruebas, evidencia | facts that show that something is true | We have no evidence of a network problem.
ERR: When Amara opened the dashboard, the service {has|had} already restarted. // Before another past action: had + past participle
ERR: {Despite they removed|Although they removed} the library, the memory line continued to climb. // Despite + noun; although + subject + verb
ERR: The team {was compare|was comparing} the two files when they found the Map. // Past continuous: was + verb with -ing
ERR: The service restarted every night {because|because of} a memory leak. // Because + sentence; because of + noun
GAP: Amara ___ the dashboards when she noticed the problem. = was checking, had been checking | check (in progress)
GAP: By the time they found the cache, it ___ to 2 GB. = had grown, had already grown | grow
GAP: At noon, the dashboard looked normal. ___, the service ran out of memory that night. = However, Nevertheless, Nonetheless, Still, Even so, In spite of this, Despite this, In spite of that, Despite that | linker: contrast, before a comma
GAP: The key included the exact time. ___, almost every search created a new entry. = As a result, Therefore, Consequently, So, Thus, Because of this, Because of that, For this reason, For that reason, As a consequence, Due to this, Hence | linker (consequence)
SPEAK: interview | the hiring manager of a company that sells plane tickets | a backend developer who wants the job | The hiring manager asks you to talk about a difficult problem in production, and you decide to tell the story of a memory leak. She asks for details about your first idea, the evidence and the result. | Tell the story in order with past tenses, explain why your first idea was wrong, and say how you found and fixed the real cause.
WRITE: Write a short summary of this problem for the team channel. Use past tenses and two linkers. Write 5 or 6 sentences. => The search service was restarting every night because it was running out of memory. At first, we suspected the new image library, because we had installed it that same week. However, memory use continued to climb after we removed it. We compared two heap snapshots, and it turned out that a cache was keeping every result. Yesterday we fixed the cache key. As a result, the service did not restart last night.
GRAMMAR: week 12

## S231 | Where does this package go? | library | node/basic
READ:
Sam: Hi, Priya! I am adding two packages to the project: a linter and a library that formats dates. Does it matter where I put them in package.json?

Priya: Yes, it does. Ask one question about each package: does the app need it to run? If the answer is yes, it is a dependency, and you install it with npm install. If the answer is no, it is a tool for developers. Add -D to the command, and npm puts it in devDependencies.

Sam: Then the date library is a dependency, and the linter is not. But does it make a difference? Everything works on my laptop.

Priya: On your laptop, npm installs both lists. When we build the image for production, we run npm ci --omit=dev, which leaves out the tools for developers. The image is smaller, and there are fewer packages that can cause trouble.

Priya: And be careful. You won't notice a problem on your laptop. Last year, someone put our email library in devDependencies by mistake. Every test passed, but the app crashed in production as soon as it started.
Q: Sam adds a library that creates fake data for the tests. Which command is right? | *npm install -D | npm install | npm ci --omit=dev
Q: Why does everything work on Sam's laptop? | The app does not use dates yet | The linter finds the mistakes | *Both lists are installed there
Q: What is one advantage of --omit=dev for production? | The tests run faster | *The image is smaller | The packages are newer
Q: When did the team notice last year's mistake? | When the tests of the app failed | *When the app started in production | When a developer updated the email library
WORDS: dependency; linter; image; by mistake; to crash
WRITE: A teammate put a test library in dependencies. Write a review comment that explains the problem. Write 4 or 5 sentences. => Hi, Ana! You put the test library in dependencies, probably by mistake. The app does not need it to run, so please move it to devDependencies. With less code, the image is smaller, and there are fewer packages that can cause trouble. The date library is different. It is a dependency, because the app uses it on every page.
GRAMMAR: week 9

## S232 | From require to import, file by file | library | node/basic
READ:
Our oldest service is from 2016. At that time, every file used require and module.exports, a system called CommonJS. The JavaScript standard introduced import in 2015, but Node.js did not support it yet.

Since then, Node.js has changed. It has supported ECMAScript modules (ESM), the new system, for several years. Last month, Ana started to move our codebase to import, one folder at a time.

First, she added "type": "module" to package.json, and three things failed immediately. Import needs the full name of a file, so './prices' became './prices.js'. The variable __dirname does not exist in the new system, so Ana replaced it with import.meta.dirname. The old files still used require, so she renamed them to .cjs.

She renamed the first ten files by hand, and then she wrote a script. So far, she has moved 40 files to import, and nobody has noticed a problem. One change in Node.js has helped her a lot. In current versions, require can load most of the new modules, so the old files can use them.
Q: What did Ana do first? | She renamed the old files | She wrote a small script | *She changed package.json
Q: Why did she rename some files to .cjs? | Their path had no extension | *Their code still used require | Their code used import.meta.dirname
Q: How did Ana rename the first ten files? | *She did it by hand | She used a script | She asked a teammate
Q: What has Ana done so far? | She has moved only ten files | *She has moved 40 files to import | She has moved the whole codebase to import
WORDS: standard; to introduce; to rename; by hand; codebase
WRITE: Write an update for your team about a change that is not finished. Say when you started and what you have done. Write 4 sentences. => Last Monday, I started to move the mail service from require to import. So far, I have moved 12 files, and I have renamed three old ones to .cjs. The tests failed on Tuesday, but I fixed the paths by hand. I haven't moved the last folder yet.
GRAMMAR: week 3

## S233 | Listen for new orders with events | library | node/intermediate
READ:
The file orders.js exports an object named orders. It is an event emitter, so other parts of the app can be notified when something happens. For now, there is only one event: "created". It is emitted after a new order is saved in the database.

To use the event, import orders and call orders.on with the name of the event and a handler. Your handler is called with the new order each time. In the example, the stock is updated.

Follow two rules. First, keep your handler short. Handlers are called one at a time, before createOrder returns, so a long calculation makes every order slower. If your work takes more than a moment, add it to a queue.

Second, catch your own errors. If an error is thrown by a handler, the order is still saved, but createOrder fails and the next handlers are not called.
CODE: One event and one handler
// orders.js
import { EventEmitter } from 'node:events';
import { saveOrder } from './database.js';

export const orders = new EventEmitter();

export async function createOrder(data) {
  const order = await saveOrder(data);
  orders.emit('created', order);
  return order;
}

// stock.js
import { orders } from './orders.js';
orders.on('created', (order) => updateStock(order));
Q: When is the event sent? | Before the order is saved | *After the order is saved | When the stock is updated
Q: What does your handler receive? | *The order that was created | The name of the event | The stock that was updated
Q: Why should your handler be short? | The event can have only one handler | A long one is removed after a minute | *A long one makes every order slower
Q: What happens when an error is thrown by a handler? | The order is deleted from the database | The same handler is called again | *The next handlers are not called
WORDS: handler; to call (a function); to throw (an exception); queue; one at a time
WRITE: Write the documentation for another event of your app. Say when it is sent, what the handler receives and one rule. Write 4 sentences. => The event "canceled" is emitted when an order is canceled by a customer. Your handler is called with the order and the reason. Handlers are called one at a time, so yours must be fast. If an email has to be sent, add it to the queue.
GRAMMAR: week 4

## S234 | Do not wait forever for an answer | library | node/intermediate
READ:
Hi, Leila! The code is clear, and the tests are useful. I have one comment before we merge: the call to the currency service has no time limit.

If the service answers quickly, everything is fine. If it hangs, our checkout will hang too. Without a limit, fetch in Node.js waits about five minutes for an answer. No customer will wait that long.

Please pass a signal to fetch, as in the sample. If the whole answer does not arrive within three seconds, the call fails with an error named TimeoutError.

After you catch the error, there are two options. If we have saved rates, use them. If we don't, return a 503 status code with a clear message. Unless we do one of these, the customer will end up on an empty page.

One more thing: please don't call the service again immediately. If it is slow because it has too many requests, another request will only make things worse. If you add the limit today, I will approve the pull request this afternoon.
CODE: A limit of three seconds
const url = 'https://rates.example.com/latest';

export async function getRates() {
  try {
    const signal = AbortSignal.timeout(3000);
    const response = await fetch(url, { signal });
    return await response.json();
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    return readSavedRates();
  }
}
Q: How long does fetch wait without a limit? | About three seconds | *About five minutes | Less than a second
Q: When does the call fail with a TimeoutError? | When the service returns a 503 | When the saved rates are missing | *When three seconds are not enough
Q: What should the code do if there are no saved rates? | Call the same service again | *Return a 503 with a message | Return an empty page with a 200
Q: Why is it a bad idea to call the service again immediately? | *It can make the service slower | The limit covers only one call | It can return two different rates
WORDS: to hang; to catch; unless; to end up; status code
WRITE: Write a review comment about a call to another service that has no time limit. Write 4 sentences, and use if or unless. => This call to the email service has no time limit. If the service hangs, our request will hang too, and the user will end up with an error. Please add AbortSignal.timeout(2000) and catch the TimeoutError. Unless the email is urgent, we can add it to a queue and send it later.
GRAMMAR: week 5

## S235 | One ID for every request | library | node/advanced
READ:
Hi, everyone. When a customer reports an error, we often spend an hour in the logs, because the lines from many requests are mixed together. Next sprint, we are going to fix this. Every line will show the ID of its request.

Here is the plan. A new middleware will create an ID at the start of each request and save it with AsyncLocalStorage, which is part of Node.js. Think of it as a small box that follows the request through every function, even after an await. When our logger writes a line, it will open the box and add the ID.

You won't need to pass the ID by hand from one function to the next. You will log messages the same way you do today. There is one limitation. A job that runs at night is not part of a request, so its lines will show a dash instead of an ID.

Ingrid is starting the work on Monday. She is going to test the change in staging first, because it will affect every request. If the response times stay the same, we will release it on Thursday. After that, you will be able to search for one ID and see the whole story of a request.
CODE: An ID that follows the request
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

const requests = new AsyncLocalStorage();

export function withRequestId(request, response, next) {
  requests.run(randomUUID(), next);
}

export function log(message) {
  console.log(requests.getStore() ?? '-', message);
}
Q: Why is it hard to find an error today? | *The lines from many requests are mixed | The logs show only the last request | The customers do not send their ID
Q: Where will each ID come from? | From the nightly job | From the customer's browser | *From a new middleware
Q: What will the other developers have to do? | Pass the ID to each function | *Write messages as they do today | Open the box before each message
Q: What is Ingrid going to do first? | Release the change on Thursday | Measure every request by hand | *Test the change in staging
WORDS: sprint; middleware; by hand; staging; to log
WRITE: Write a note for your team about a small change that you are going to make. Say what will change and when. Write 4 sentences. => Hi, team! Next sprint, I am going to add a middleware that measures the time of each request. The time will appear in the logs, so nobody will need to measure it by hand. I am starting on Tuesday, and I will test the change in staging first. If everything goes well, we will release it on Friday.
GRAMMAR: week 8

## S236 | Why is my small file so slow? | library | node/advanced
READ:
Your small file is probably not the problem. I think it is waiting for your password hashes.

Node.js runs your JavaScript on one thread, but it gives some slow tasks to a pool, a small group of extra threads. This pool, which is managed by a library called libuv, has only four threads by default. Files, password hashes and data compression all use it.

A good password hash is slow on purpose, so an attacker who steals it needs much more time to guess the password. If four users logged in at the same moment, their hashes would keep all four threads busy. Your file is tiny, but it would have to wait until one of the hashes finished.

I would measure this before changing anything. Could you check how long the file takes to load when nobody is logging in? If it were fast at those times, the pool would probably be the bottleneck.

In that case, you could start Node.js with a bigger pool. The environment variable is called UV_THREADPOOL_SIZE, and you would have to set it before the process starts. I wouldn't use the synchronous version of the hash function, though. It would run on the main thread and slow down every request.
Q: What do files and password hashes share? | The main thread of Node.js | *A pool of four threads | A part of the disk
Q: What does the writer want to check before changing anything? | *How long the file takes without logins | How many users are logging in every minute | How many threads the pool has now
Q: When would the file have to wait? | If nobody logged in for an hour | If it were bigger than the hashes | *If four hashes ran at the same time
Q: When would the writer try a bigger pool? | If the file were slow with or without logins | *If the file were fast without logins | If the hashes were not safe enough
WORDS: hash; on purpose; bottleneck; to measure; to slow down
WRITE: A teammate wants to change the size of the thread pool today. Write a polite message with a better first step. Write 4 or 5 sentences, and use would or could. => Thanks for looking into this! Could you measure the time of each hash before we change the pool? If the hashes were the bottleneck, the file would be fast when nobody is logging in. I would also test it with ten users at the same time, because one hash would not slow down the file. With those numbers, we could choose the right size.
GRAMMAR: week 11
`;

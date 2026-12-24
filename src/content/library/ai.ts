export default String.raw`
## S171 | Tokens: why long texts cost more | library | ai/basic
READ:
A language model does not read words the way you do. First, your text is cut into small pieces called tokens. A token can be a word, part of a word or a comma. This job is done by a program called a tokenizer.

Common words are usually kept in one piece, but rare words are split into several pieces. In the sample, "refundable" is split into "refund" and "able". Then each token is replaced by a number, because a model can only work with numbers. This toy tokenizer knows just five pieces. A real one knows many thousands, and it learned them from a lot of text.

With most APIs, you do not pay for words. You pay for tokens, and both sides are counted: the text that you send and the answer that you get. One token is very cheap. A long text has thousands of them, though, and it is often sent again with the next question.

Marco works on the support chat for an online store. Last month, the bill was much higher than usual, and he wanted to find out why. The questions were short, and the answers were short too. Then he looked at one complete request. The 40-page help guide was sent to the model with every question.

Now the guide is divided into sections, and only the right section is added to each question. The answers are still good, and the store is charged much less. Before you send a long text, think about which parts are really needed.
CODE: A toy tokenizer with five pieces
// The space before a word is part of its token.
const pieces = ["my", " order", " is", " refund", "able"];

function tokenize(text) {
  const tokens = [];
  while (text.length > 0) {
    const known = pieces.find((p) => text.startsWith(p));
    const token = known ?? text[0];
    tokens.push(token);
    text = text.slice(token.length);
  }
  return tokens;
}

tokenize("my order is refundable");
// ["my", " order", " is", " refund", "able"]
READ-CHECK: 2 | Why is each token replaced by a number? | Because a model can only work with numbers.
Q: What happens to the word "refundable" in the sample? | It is kept in one piece | *It is split into two pieces | It is split into three pieces
Q: Why was the store's bill so high? | The customers wrote long questions | The answers had too many words | *A long guide was sent every time
Q: What is added to each question now? | *The right section of the guide | A short summary of the guide | The first page of the guide
OPEN: One token is very cheap. Why can a long text still be expensive? => A long text has thousands of tokens, and it is often sent again with the next question. You pay for all of them each time.
V: tokenizer | tokenizador | a program that cuts a text into small pieces for a model | Another tokenizer can cut the same word in a different way.
V: rare | poco común, poco frecuente | not seen or used often | Rare words often need more tokens than common words.
V: to pay for | pagar (algo) | to give money for something that you buy or use | My company pays for our software licenses.
V: bill | cuenta, factura | a document that shows how much money you must pay | The cloud bill comes at the end of the month.
V: to find out | averiguar, descubrir | to get information that you did not have before | We need to find out why this request is so big.
V: to charge | cobrar | to ask someone to pay money for a product or a service | The provider charges us ten dollars a month for each user.
ERR: First, the text is {cutted|cut} into small pieces. // The three forms are the same: cut, cut, cut
ERR: Each token is {replace|replaced} by a number. // Passive: be + past participle (replaced)
ERR: The tokens in the answer {is|are} counted too. // The subject is plural: the tokens are
ERR: Last month, the guide was {send|sent} with every question. // Send is irregular: send, sent, sent
GAP: Every time you send a text, it ___ into tokens. = is split, gets split, will be split, is cut, gets cut, is divided, is broken | split (passive)
GAP: With this tool, the tokens ___ before you send the request. = are counted, can be counted, get counted, will be counted | count (passive)
GAP: Last week, the long guide ___ into twelve sections. = was divided, got divided, was split, got split, was cut | divide (passive)
GAP: Usually, common words ___ into pieces, so they need only one token. = are not cut, aren't cut, do not get cut, don't get cut, are not split, aren't split, do not get split, don't get split | cut (passive, negative)
SPEAK: explain | Sam, a product manager who pays the bill for the AI features | a developer on the chat team | The bill for the chat is much higher this month. Sam does not understand why, because the questions are short. | Explain what a token is, tell Sam why sending the help guide makes the bill so high, and say what your team is going to change.
WRITE: The bill for the chat is too high. Write 4 or 5 sentences to your team. Explain the reason and what should change. => I wanted to find out why our bill is so high. The complete guide is sent with every question, and we pay for all those tokens. Most questions can be answered with one section, so the other pages are not needed. The guide should be divided into short sections. Then only the right one will be sent, and we will be charged much less.
GRAMMAR: week 4

## S172 | An answer that your code can read | library | ai/intermediate
READ:
Imagine an app that reads emails from customers and creates support tickets. It asks a model for the category of each email, and the model answers, "This looks like a billing problem to me." A person understands that, but your code can't use it. You can ask for JSON in the prompt, but one day there will be an extra sentence or a missing field.

Many APIs have a better option, called structured output. You send a JSON schema with your request, and the answer should follow it. In the example, the category must be one of three values. Every field is required, but the order number can be null, because customers often forget to include it. If you don't allow null, the model might make up a number.

You still need to check the answer. First, make sure that it is complete. A long answer can be cut off when it reaches the token limit, and sometimes a model refuses to answer. Your code must deal with both cases before it parses the JSON.

Then check the values, even if the JSON is perfect. The schema describes the shape of the data, but it knows nothing about your customers. An order number can have the right format and still belong to another person. Find the order in your database, and compare the email addresses. If they don't match, don't guess. Let a person read the email.
CODE: The schema of a support ticket
{
  "type": "object",
  "properties": {
    "category": {
      "type": "string",
      "enum": ["billing", "bug", "question"]
    },
    "orderId": { "type": ["string", "null"] },
    "summary": { "type": "string" }
  },
  "required": ["category", "orderId", "summary"],
  "additionalProperties": false
}
READ-CHECK: 2 | What do you send with your request to get structured output? | You send a JSON schema, and the answer should follow it.
Q: Why can the order number be null? | *Many emails don't include it | The database creates it later | Old orders don't have one
Q: The JSON follows the schema. What must your code still check? | That the category is one of three values | That all the required fields are there | *That the order belongs to the customer
Q: What should happen if the email addresses don't match? | The model should answer again | *A person should read the email | The code should reject the ticket
OPEN: Why is it not enough to ask for JSON in the prompt? => Sometimes the answer has an extra sentence or a missing field, and then your code can't use it.
V: structured output | salida estructurada | an answer in a fixed format, like JSON, that your code can read | We use structured output to fill in the fields of a ticket.
V: to ask for | pedir | to say that you want someone to give you something | The prompt asks for three fields.
V: to cut off | cortar (antes de terminar) | to stop something before it is complete | The answer was cut off in the middle of a sentence.
V: to deal with | encargarse de, lidiar con | to do what is necessary to solve a problem | This function deals with incomplete answers.
V: to make sure | asegurarse (de) | to check something so that you are certain | Make sure that the order exists.
V: even if | incluso si, aun si | used to say that a condition does not change the result | Keep a copy of the email, even if the ticket looks right.
ERR: The category must {to be|be} one of three values. // After must, use the verb without "to"
ERR: You {need check|need to check} the order in your database. // Need + verb takes "to": need to check
ERR: You {don't must|must not} parse an incomplete answer. // The negative of must is must not
ERR: {To send|Send} the email to a person if the order is wrong. // Instructions start with the base verb: Send
GAP: This JSON is incomplete, so the code ___ parse it. = cannot, can't, must not, mustn't, should not, shouldn't | can (negative)
GAP: You need ___ sure that the answer is complete. = to make | make
GAP: ___ save the ticket before you check the order number. = Do not, Don't, Never | do (negative instruction)
GAP: Every ticket ___ have a category, because the field is required. = must, has to, needs to | modal verb (it is necessary)
SPEAK: roleplay | Kenji, a frontend developer who reviews your pull request | the developer who built the ticket feature | Kenji says that the extra checks are not necessary, because the answer already follows a JSON schema. | Explain what the schema does, give two examples of problems that it can't find, and agree on what the code should do when a check fails.
WRITE: A pull request saves a model's answer without any checks. Write a review comment of 4 or 5 sentences. Say what to change and why. => Nice work on the schema. Before you save the ticket, please make sure that the answer is complete. It can be cut off, and the code should deal with that case. You also need to check the order number in the database, even if the JSON is correct. The number can have the right format and still belong to another customer.
GRAMMAR: week 2

## S173 | Making a slow assistant faster and cheaper | library | ai/advanced
READ:
Priya's team built an assistant that answers questions about a 90-page repair manual. The answers were accurate, but people had to wait too long, and the bill was higher than expected. The team made four changes, one at a time, and measured the effect of each one. Every change had a downside.

By far the biggest savings came from prompt caching. Every request started with the same manual, and the model processed it again each time. Now the API keeps that work for a short time, so a later request that begins with identical text is cheaper, and its answer can start sooner. The downside is that the order matters. The manual goes first, and the question goes last. When someone added the current time to the first line, the savings disappeared.

Next, the easiest questions went to a smaller model. It was faster and much less expensive, but it made more mistakes with long tables. The hardest questions still go to the larger model.

The third change was streaming. Now the text appears on the screen while the model is writing it. The complete answer takes as long as before and costs the same, but people see the first words much sooner, so they complain less.

Finally, the team had thousands of old reports to summarize. Nobody was waiting for them, so they were sent as a batch. The API processes a batch later, at a lower price, and the results can take hours. A batch is the worst option for a chat, but it is the best one for work that can run overnight.
READ-CHECK: 2 | Which part of the prompt goes first, and which part goes last? | The manual goes first, and the question goes last.
Q: Why did the savings disappear? | The manual was longer than before | The questions were too different | *The first line was never the same
Q: What was the downside of the smaller model? | It could not read the whole repair manual | *It made more mistakes with long tables | It was slower than the larger model
Q: Why was a batch a good choice for the old reports? | *Nobody needed the results quickly | They were shorter than the manual | The small model made mistakes with them
OPEN: Which of the four changes is a bad choice for a live chat, and why? => A batch is a bad choice. The results can take hours, and in a chat people are waiting for the answer.
V: prompt caching | caché de prompts | when an API saves its work on the first part of a request and uses it again | Prompt caching works best when the long text goes first.
V: batch | lote | a group of requests or items that are processed together | We send the invoices in batches of one hundred.
V: savings | ahorro, ahorros | the money or time that you do not spend | The savings were bigger than we expected.
V: by far | por mucho | used to say that a difference is very big | This was by far the slowest request.
V: overnight | durante la noche, de un día para otro | during the night, while people are sleeping | The job runs overnight and finishes before 7 a.m.
V: downside | desventaja | a bad point of something that is good in other ways | The downside of this plan is that it takes two months.
ERR: With caching, the answer can start {more soon|sooner}. // Short word: soon → sooner
ERR: With streaming, the complete answer costs the same {than|as} before. // Say "the same as", not "the same than"
ERR: The smaller model needs {fewer|less} time for each answer. // You cannot count time → less
ERR: Caching was the {better|best} of the four changes. // One of four: use the superlative, the best
GAP: A request in a batch is ___ than a normal one, but you wait longer for the results. = cheaper, less expensive, much cheaper, a lot cheaper, much less expensive, far cheaper, far less expensive | cheap (comparative)
GAP: Of the four changes, streaming was the ___ to add. = easiest, easiest one, easiest change | easy (superlative)
GAP: The small model needs ___ time than the large one to write an answer. = less, much less, a lot less, far less, even less | little (comparative)
GAP: How ___ requests are there in one batch? = many | quantifier for things that you can count
SPEAK: interview | an interviewer for a senior fullstack job | a developer who improved an AI assistant | The interviewer wants to know how you made the assistant faster and cheaper, and asks about the downside of each change. | Compare two changes, explain the downside of each one, and say which change is the worst option for a live chat.
WRITE: Your team wants a faster and cheaper assistant. Write 4 or 5 sentences. Compare two changes and recommend one. => I think we should start with prompt caching. Every request begins with the same manual, so caching will probably bring by far the biggest savings. A smaller model is cheaper too, but the downside is that it makes more mistakes. With caching, the answers are as good as before. Later, we can send the old reports in a batch that runs overnight.
GRAMMAR: week 6

## S271 | Why the assistant suggests old code | library | ai/basic
READ:
These days, Lucía is upgrading an old project. It uses a form library, and a new release of that library came out last month. Her AI assistant is helping her, but it keeps making the same mistake. It suggests a function that does not exist anymore.

The assistant is not broken. A model learns from training data, and that data ends on a certain date. The model does not know what happened after that date. It still sounds confident, because nothing tells it that its information is stale.

So Lucía turns on web search. Now the assistant has a tool that looks for recent pages. It reads them before it answers, and it shows the links. Lucía still opens the links, because a model can misunderstand a page.

Right now, the assistant is reading the official upgrade guide, and Lucía is fixing the last form. She also has a new rule. When an answer depends on a version, a price or a date, she asks the assistant to search first.
Q: What is Lucía doing these days? | *Upgrading an old project | Writing a new form library | Training an AI assistant
Q: Why does the assistant suggest the wrong function? | It reads the wrong web page | Lucía asks the wrong question | *Its training data is too old
Q: Why does Lucía still open the links? | The links are sometimes broken | *A model can misunderstand a page | The assistant can't open new pages
Q: When does Lucía ask the assistant to search first? | When its first answer looks wrong | When she starts a new project | *When the answer depends on a date
WORDS: these days; release; training data; confident; stale
WRITE: A teammate says that the AI assistant is broken, because it suggests old code. Write 4 or 5 sentences. Explain why this happens and what helps. => The assistant isn't broken. Its training data ends on a certain date, and our library has a newer release. It sounds confident, but its information is stale. These days, I'm using web search for questions about versions. The assistant reads the new pages, and I check the links.
GRAMMAR: week 1

## S272 | Same question, two different answers | library | ai/basic
READ:
Sam asked in the forum: "I sent the same prompt twice, and I got two different answers. Is this a bug?"

It is not a bug, Sam. A model writes its answer one token at a time. At each step, it predicts which tokens are likely to come next, and then it picks one. It does not always pick the most likely one. If one word changes at the beginning, the rest of the answer can change too.

Some models have a setting for this, called temperature. With a lower temperature, the answers are more consistent. With a higher temperature, you get more variety and more surprises. For example, a low temperature is better when you extract the date from an invoice. A higher one can be better when you want many names for a new product.

There are two limits. Even the lowest temperature does not always give you identical answers. Also, not every model lets you change this setting, so check the documentation first.

My advice is simple. Don't test the full text of an answer. Test the most important facts, like the date or the total. Then fewer tests will fail for no reason.
Q: Why did Sam get two different answers? | The model remembers the first answer | The prompt changed a little each time | *The model can pick a different token
Q: Why should you check the documentation before you change the temperature? | The answers are slower with this setting | *Some models don't let you change it | It works only for names of products
Q: What happens when you use the lowest temperature? | *The answers can still be different | The answers are always exactly the same | The answers are always correct
Q: What does the writer say about tests? | Run each test with a high temperature | *Check only the most important facts | Compare the full text of answers
WORDS: token; to predict; consistent; to extract
WRITE: A test in your project compares the full text of a model's answer, and it fails some days. Write 4 or 5 sentences for your team. Explain why and suggest a better test. => The model does not always pick the most likely token, so the same prompt can give different answers. A lower temperature can make them more consistent, but small differences are still possible. Our test is stricter than it needs to be. It is better to extract the total and compare only that number. Then we will have fewer false failures.
GRAMMAR: week 6

## S273 | Show an example, not another rule | library | ai/intermediate
READ:
Hi Kenji, thanks for improving the changelog prompt. I have one suggestion before we merge this. The prompt now has eleven rules about style, but some lines in the changelog are still too long. When a rule is hard to explain, an example often works better.

Let's replace most of the rules with three few-shot examples. Take real commits from last month, and write the line that we want for each one. If the model sees a commit and a good line together, it usually copies the pattern: the length, the tone and the format.

Choose examples that are very different from each other, though. If all three are bug fixes, the model may make a new feature sound like a bug fix. Also, use the same format in every example. If one line ends with a period and the next one doesn't, you will probably get both styles.

Don't add twenty examples. They are sent with every request, so the prompt gets more expensive if the list grows. Start with three, and add another one only when a test fails.

One last thing: I won't approve this unless we test it with commits that are not in the prompt. If those lines look good too, we can merge it today.
Q: What is wrong with the changelog now? | The prompt has no rules about style | *Some of its lines are too long | Kenji deleted the old examples
Q: Where should the examples come from? | The rules in the prompt | The model's best answers so far | *Real commits from last month
Q: What can happen if all the examples are bug fixes? | *New features sound like fixes | The model ignores the new features | The prompt gets too expensive
Q: What does the reviewer need before the merge? | *A test with other commits | A new rule for each example | A longer list of examples
WORDS: few-shot example; though; expensive; unless; to merge
WRITE: A teammate's prompt has many rules, but the output has the wrong format. Write a review comment of 4 or 5 sentences. Suggest examples and give one piece of advice. => The rules are clear, but the format is still wrong in some answers. If you add two few-shot examples, the model will probably copy their format. Choose two cases that are very different, though. If the list is too long, each request will be more expensive. I can't merge this unless we test it with new cases.
GRAMMAR: week 5

## S274 | How the assistant finds the right paragraph | library | ai/intermediate
READ:
This page explains how our assistant answers questions about the employee handbook. The handbook has 300 pages, so the whole text is never sent to the model.

First, the handbook is prepared. The text is split into chunks of two or three paragraphs. The last sentences of each chunk are repeated in the next one, so fewer ideas are cut in half. Then each chunk is turned into an embedding, and both are stored in a vector database. This is done again when a page is changed.

When someone asks a question, the question is also turned into an embedding. The same embedding model is used for questions and chunks, because numbers from different models usually can't be compared. The database returns the five chunks that are closest in meaning, and they are added to the prompt with the question. After that, the language model writes the answer.

If an answer is wrong, don't blame the model yet. The chunks for each answer are saved in the log, so look at them first. Last week, an answer about vacation days was wrong because a table was cut in the middle. Now tables are kept in one chunk, and the problem is solved.
Q: Why are some sentences repeated? | To make the search faster | *To keep each idea complete | To make each chunk longer
Q: What is added to the prompt? | The question and one chunk | The question and five embeddings | *The question and five chunks
Q: What should you check first when an answer is wrong? | The settings of the model | *The chunks saved in the log | The size of the whole database
Q: Why was the answer about vacation days wrong? | *A table was cut in the middle | The handbook had an old table | The model ignored a chunk
WORDS: chunk; to split; embedding; vector database; to blame
WRITE: A new teammate asks how a document is prepared for search. Write 4 or 5 sentences for the README. => Each document is split into chunks of a few paragraphs. Some sentences are repeated, so fewer ideas are cut in half. Every chunk is turned into an embedding, and both are stored in a vector database. When a page is changed, its chunks are created again. If a result looks wrong, the chunks should be checked first.
GRAMMAR: week 4

## S275 | When the agent must ask first | library | ai/advanced
READ:
Hi everyone. On Monday, our agent will start to clean up old test environments. Please read these rules before you give it a task.

The agent can read logs and test data without asking anyone. Nobody can review a hundred small requests a day. After an hour, people click "approve" without reading, and that is the same as having no check at all.

However, the agent must ask for approval before every destructive action, such as deleting a database or a folder. The request must show the exact command and how many items it will delete, so you don't need to guess. If you don't understand the command, don't approve it.

Don't rely on the prompt to set the limits. Our prompt says "never touch production," but a model can ignore a sentence. The real limit is the agent's own database user, which can't connect to production. You must never give the agent your own password.

Finally, each run can use 40 commands at most. When it reaches that number, the agent has to stop and write a summary. You can also stop it yourself at any time. Remember that stopping the agent does not undo its work, so you should check the audit log before you start it again.
Q: Why can the agent read logs without approval? | The logs contain nothing that is private | *Nobody can check so many requests | The team can't open the logs
Q: What must a request for approval show? | The name of the person who approves it | The reason why the item is old | *The command and the number of items
Q: What really keeps the agent away from production? | *The permissions of its database user | A very clear sentence in the prompt | The limit of 40 commands
Q: What should you do before you start the agent again? | Write a summary of the run | Give it a new password | *Check the audit log
WORDS: approval; destructive; to guess; to rely on; audit log
WRITE: Your team has an agent that can delete files. Write 4 or 5 sentences with clear rules for the team. => The agent can read the test files without asking. It must ask for approval before any destructive action, such as deleting a folder. Don't approve a command if you have to guess what it does. Don't rely on the prompt: the agent should only have access to the test folder. If something looks wrong, stop it and check the audit log.
GRAMMAR: week 2

## S276 | Twenty tests for one prompt | library | ai/advanced
READ:
Hi Amara, I just finished reading your new prompt for answering refund emails. Before replacing the old one, I suggest building a small set of tests. You don't need to collect hundreds of emails. Twenty good cases are enough to start.

Begin by choosing ten normal emails from last month, and remember to remove the personal data. Then try to find ten difficult ones: an email about two orders, an email without an order number, or a message in two languages. For each email, write down what a good answer needs to include. Avoid writing one perfect answer, because there are many good ones.

After that, let a script do the easy checks. It can look for the right amount and the right date. Checking the tone is harder, so I prefer to do that by hand.

Run each case three times, because the answers can change. Save the results, and run everything again after each change to the prompt. Fixing the answer to one email sometimes breaks another one. If you only look at the email that you want to fix, you could end up shipping a regression.

I enjoy doing this kind of work, so I'm happy to help. Do you want to choose the first emails together tomorrow?
Q: What does the writer suggest doing first? | Replacing the old prompt | Collecting every email | *Building a few tests
Q: What should Amara write for each email? | *What a good answer must include | One perfect answer to copy | The customer's personal data
Q: What does the writer want to do tomorrow? | Check the tone by hand | *Choose the first emails | Write the script for the checks
Q: Why does the writer want to run all the tests after each change? | *Fixing one email can break another | The script forgets the old results | The first answer is usually the worst
WORDS: refund; by hand; to end up; to ship; regression
WRITE: A teammate wants to change a prompt without testing it. Write a message of 4 or 5 sentences. Suggest a better plan. => I suggest building a few tests before changing the prompt. Try to find ten normal emails and ten difficult ones. A script can check the amount of each refund, and we can check the tone by hand. Remember to run every case again after each change. Without tests, we could end up shipping a regression.
GRAMMAR: week 10
`;

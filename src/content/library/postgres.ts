export default String.raw`
## S141 | Tables that protect your data | library | postgres/basic
READ:
A database table looks like a spreadsheet. Each row is one thing, for example one pet. Each column stores one detail about it, such as the name or the weight. But a table does something more: it protects the data with rules. These rules are called constraints, and the database checks them every time someone adds or changes data.

This month, our team is working on an app for an animal clinic. The app has two tables: owners and pets. In both tables, the id column is the primary key. It identifies each row, so two pets never have the same id. In the pets table, the owner_id column is a foreign key. It points to a row in the owners table. This way, every pet has a real owner.

The other constraints are easy to read. NOT NULL means that the column always needs a value. UNIQUE means that two rows cannot have the same value, so two owners never share an email address. CHECK tests a condition: here, the weight of a pet must be more than zero.

The form in the app validates the data too, but some data does not come through the form. Today, Kenji is importing a file from the old system. One pet in the file belongs to owner 99, but that owner does not exist. The database rejects the row and shows an error. Kenji is correcting the file now. The wrong data never reaches our tables.
CODE: The two tables of the clinic
CREATE TABLE owners (
  id     integer PRIMARY KEY,
  name   text NOT NULL,
  email  text NOT NULL UNIQUE
);

CREATE TABLE pets (
  id         integer PRIMARY KEY,
  owner_id   integer NOT NULL REFERENCES owners (id),
  name       text NOT NULL,
  weight_kg  numeric CHECK (weight_kg > 0)
);
READ-CHECK: 2 | In the pets table, what does the id column do? | It is the primary key. It identifies each pet, so two pets never have the same id.
Q: Why does the database reject a row from Kenji's file? | *The owner of the pet does not exist | The email of the owner is repeated | The weight of the pet is not correct
Q: Which of these is not possible in the clinic's tables? | One owner with two or three pets | *Two owners with the same email | Two pets with the same name
Q: The form checks the data. Why does the team need rules in the tables too? | The form works only with the old data | The form does not validate emails | *Some data arrives without the form
OPEN: What does the foreign key do in the pets table? => It points to a row in the owners table. If the owner does not exist, the database rejects the pet, so every pet has a real owner.
V: row | fila, registro | one line of a table, with all the details of one thing | The table has 300 rows, one for each animal.
V: to store | guardar, almacenar | to put information in a place and keep it there | We store the photos of the pets in another service.
V: primary key | llave primaria, clave primaria | the column that has a different value in every row of a table | Two rows can never have the same primary key.
V: to identify | identificar | to show exactly who someone is or what something is | The number on the chip identifies each dog.
V: to validate | validar | to check that data follows the rules | The app validates the date before it saves the appointment.
V: to reject | rechazar | to say no to something and not accept it | The API rejects every request without a token.
ERR: The primary key {identify|identifies} each row in the table. // It: after a consonant, -y changes to -ies → identifies
ERR: At the moment, Kenji {imports|is importing} the pets from the old system. // An action in progress at the moment: use the present continuous
ERR: A column with NOT NULL {is always needing|always needs} a value. // Need is a state, not an action: use the present simple
ERR: Does every pet in this table {has|have} an owner? // After does, use the base form: have
GAP: The foreign key ___ to a row in the owners table. = points, refers, links, connects | point
GAP: The UNIQUE constraint ___ two rows with the same value. = does not allow, doesn't allow, never allows, will not allow, does not accept, rejects, prevents | allow (negative)
GAP: Right now, Priya ___ a CHECK to the weight column. = is adding | add
GAP: What ___ UNIQUE mean in this table? = does | do
SPEAK: explain | Priya, a frontend developer who is new to databases | a fullstack developer on the same team | Priya is creating a table for appointments without any constraints. She says that the form already validates everything. | Explain what a constraint is, give her two examples from the clinic, and tell her how wrong data can arrive without the form.
WRITE: A teammate created a table for appointments without any constraints. Write a review comment of 4 or 5 sentences. Say which rules the table needs and why. => I am reviewing the appointments table, and it accepts almost anything. Please make id the primary key, so it identifies each appointment. The pet_id column needs a foreign key, because every appointment belongs to a real pet. The date needs NOT NULL, because an appointment always has a date. The form validates the pet and the date, but our import script does not use the form.
GRAMMAR: week 1

## S142 | Turn a question into a query | library | postgres/basic
READ:
Every Monday, Ana from marketing sends our team a question. This week, she needs to know which three concerts sold the most tickets in November. Do not write any SQL yet. First, write the question in plain English and underline the important words: three concerts, most tickets, November.

Then write the query one step at a time. Start with FROM and choose the main table. One row in the tickets table is one ticket, so these are the rows to count. This table has only the id of each concert, so you need to join the concerts table to look up the name. After ON, you must say which columns match.

Next, filter the rows with WHERE. Ana only needs November, so leave out the tickets from all the other months. After that, use GROUP BY to make one group for each concert, and count the rows in each group. You cannot use count in the WHERE clause, because WHERE works before the groups exist. To filter the groups, use HAVING.

Finally, put the result in order. Use ORDER BY with DESC to show the biggest number first, and add LIMIT 3 to get at most three rows. Without ORDER BY, the rows can come back in any order, and LIMIT can give you the wrong three. Before you answer Ana, you should check one of the numbers by hand.
CODE: The three concerts with the most tickets
SELECT c.name, count(*) AS sold
FROM tickets t
JOIN concerts c ON c.id = t.concert_id
WHERE t.sold_at >= '2026-11-01'
  AND t.sold_at < '2026-12-01'
GROUP BY c.id, c.name
ORDER BY sold DESC
LIMIT 3;
READ-CHECK: 2 | Why does the query need the concerts table? | The tickets table has only the id of each concert. You need the concerts table to look up the name.
Q: What should you do before you write any SQL? | Choose the main table for the query | *Write the question in simple words | Check one of the numbers by hand
Q: Why can't you use count in the WHERE clause? | WHERE works only with names and dates | The tickets table has no count column | *The groups do not exist at that moment
Q: What is the last thing to do before you answer Ana? | *Check one of the numbers by hand | Put the biggest number at the top | Add LIMIT 3 to the end of the query
OPEN: What does GROUP BY do in this query? => It makes one group for each concert. Then the query can count the tickets in each group.
V: in plain English | en palabras sencillas | with simple, clear words that everybody understands | Can you explain this error in plain English?
V: query | consulta | a question that you send to a database to get data | This query counts the tickets for each concert.
V: to look up | buscar, consultar (un dato) | to find a piece of information in a list, a table or a book | I always look up the error code in the docs.
V: to filter | filtrar | to keep only the things that you want to see | You can filter the products by price.
V: to leave out | dejar fuera, omitir | to not include something or someone | The report leaves out the canceled orders.
V: at most | como máximo | this number or less, but never more | The password can have at most 64 characters.
ERR: You {must to say|must say} which columns match. // After must, use the base form without to
ERR: {No use|Don't use} count in the WHERE clause. // Negative instruction: don't + base form
ERR: The query {cans return|can return} the rows in any order. // Can never takes -s: the query can return
ERR: You {need add|need to add} DESC to see the biggest number first. // Need + to + base form
GAP: ___ SELECT * in this report; choose only the columns that Ana needs. = Don't use, Do not use, Never use, Avoid using, Avoid, Don't write, Never write, Avoid writing | use (negative instruction, no subject)
GAP: You need ___ the tickets by date, because Ana only asked about November. = to filter | filter
GAP: To ask us a question, Ana ___ know SQL; plain English is enough. = doesn't need to, does not need to, doesn't have to, does not have to, needn't, need not | negative: it is not necessary
GAP: Without ORDER BY, the first three rows ___ the right ones, but PostgreSQL does not guarantee it. = may be, might be, could be, can be | be (it is possible)
SPEAK: roleplay | Ana, who works in marketing and does not know SQL | a developer who writes the reports | Ana has a meeting in one hour. She asks for a list of the best customers, but she does not say what "best" means. | Ask her two questions to make the request clear, tell her the steps of your query in plain English, and say which data you should leave out.
WRITE: Write a short guide for a new developer: how to go from a question to a query. Write 5 or 6 instructions. => First, write the question in plain English. Then choose the main table and join the other tables that you need. Filter the rows with WHERE, and leave out the data that nobody asked for. Use GROUP BY when you need one result for each customer or product. Always add ORDER BY, because the rows can come back in any order. Finally, you should check one number by hand.
GRAMMAR: week 2

## S143 | All or nothing: a money transfer | library | postgres/intermediate
READ:
Marco wants to send 500 pesos to Amara. For him, this is one action, but the database needs two updates. The first one takes the money from Marco's balance, and the second one adds it to Amara's balance. If both updates work, nobody thinks about these steps. But if something goes wrong between them, the app has a serious problem.

If the server stops after the first update, Marco loses 500 pesos and Amara gets nothing. A transaction prevents this. It starts with BEGIN and ends with COMMIT, and PostgreSQL treats everything between them as one unit. If every step succeeds, COMMIT saves all the changes together. If the server stops before the COMMIT, nothing changes at all.

You can also stop a transaction yourself. If you send ROLLBACK, PostgreSQL will undo every change since BEGIN. During the transaction, the changes are not visible to other users. They will not see the new balances unless you send COMMIT.

Errors follow the same rule. Our accounts table has the constraint CHECK (balance >= 0). If Marco has only 300 pesos, the first update fails, and PostgreSQL ignores the next commands until the transaction ends. After an error, even COMMIT works like ROLLBACK.

However, one mistake does not cause an error. If the id in an UPDATE does not exist, PostgreSQL changes zero rows and continues. Before you send COMMIT, check that each update changed exactly one row. If you don't check this, one day you will save only half of a transfer.
CODE: From Marco (1) to Amara (2)
BEGIN;

UPDATE accounts SET balance = balance - 500
WHERE id = 1;

UPDATE accounts SET balance = balance + 500
WHERE id = 2;

COMMIT;
READ-CHECK: 2 | Without a transaction, what happens if the server stops after the first update? | Marco loses 500 pesos, and Amara gets nothing.
Q: Marco has only 300 pesos. Why does the first update fail? | The id of his account does not exist | *His balance cannot go below zero | Another user is reading his balance
Q: What does COMMIT do after the first update fails? | It saves only the second update | It tries the first update again | *It works like ROLLBACK
Q: An UPDATE has an id that does not exist. What happens? | *No row changes, and there is no error | The transaction stops with an error | PostgreSQL creates a new account with that id
OPEN: Why should you check how many rows each update changed? => An UPDATE with the wrong id changes zero rows, and PostgreSQL does not show an error. If you don't check the number, you will save only half of the transfer.
V: balance | saldo | the amount of money in an account | Check your balance before you buy the tickets.
V: to go wrong | salir mal, fallar | to stop working as planned, or to have a bad result | Call me if anything goes wrong during the deploy.
V: transaction | transacción | a group of database changes that work as one unit | The order and its payment are saved in one transaction.
V: to succeed | tener éxito, salir bien | to work and give the result that you want | The deploy failed twice and succeeded the third time.
V: at all | en absoluto, para nada | not even a little (after a negative word) | This function has no tests at all.
V: to undo | deshacer, revertir | to go back to the situation before a change | Press Ctrl+Z to undo the last change.
ERR: If the second update {will fail|fails}, PostgreSQL will undo the first one. // In a condition with if, use the present, not will
ERR: The other users will see the new balances when the transaction {will end|ends}. // When = at the moment that: use the present, not will
ERR: Nobody will see the change {unless you don't send|unless you send} COMMIT. // Unless already means if not: unless you send = if you do not send
ERR: If one step fails, the database {doesn't save nothing|saves nothing}. // One negative is enough: saves nothing, or doesn't save anything
GAP: If one step ___, PostgreSQL undoes all the others. = fails, goes wrong, does not work | fail
GAP: You will lose the changes ___ you send COMMIT. = unless | one word: if … not
GAP: If the transfer fails tonight, the support team ___ Marco on his cell phone tomorrow morning. = will call, is going to call, will be calling, will contact | call (one future result)
GAP: If you ___ the number of rows, you will not see this mistake. = don't check, do not check, never check, haven't checked, don't look at, ignore | check (negative)
SPEAK: interview | an interviewer at a company with a payments app | a candidate for a backend position | The interviewer asks how you would move money from one account to another in PostgreSQL. Then the interviewer asks what happens if the server stops in the middle. | Explain why one transfer needs two updates, say what BEGIN and COMMIT do, and describe what happens if something goes wrong.
WRITE: Your teammate's code creates an order and then reduces the stock, but it does not use a transaction. Write a review comment of 4 or 5 sentences. Explain the risk and ask for a change. => These two steps need to be in one transaction. If the second one fails, the order will exist, but the stock will be wrong. Please add BEGIN before the first step and COMMIT after the last one. If something goes wrong in the middle, PostgreSQL will undo everything. Unless we do this, one day we will sell a product that we don't have.
GRAMMAR: week 5

## S144 | The top two drinks in each shop | library | postgres/intermediate
READ:
A company sells drinks in several shops. Priya, one of its developers, needs to find the two most popular drinks in each shop. Her first idea is the simplest one: add up the cups of each drink, show the biggest number first and use LIMIT 2. But LIMIT works on the whole result, so she gets two rows for the whole company, not two for each shop.

So Priya writes the query again. The new one is longer, but it has three small steps, and small steps are easier to read than one big query. The first two steps are CTEs. CTE stands for common table expression: a result with a name that the next steps can use like a table. The first one, totals, adds up the cups. The sales table has many rows for each drink, but totals has fewer: only one for each drink in each shop.

The second CTE ranks the drinks inside each shop with a window function. With GROUP BY, many rows become one, so you lose the details. A window function also works with a group of rows, but it keeps all of them. Here, PARTITION BY shop makes one group for each shop, and rank() gives the number 1 to the drink with the most cups.

The last step is the shortest one. Priya keeps only the rows with place 1 or 2. She needs this extra step because PostgreSQL does not allow window functions in WHERE. In one shop, there is a tie: latte and mocha have the same number of cups. Both get place 1, and the next drink gets place 3.
CODE: The two most popular drinks in each shop
WITH totals AS (
  SELECT shop, drink, sum(cups) AS cups
  FROM sales
  GROUP BY shop, drink
), ranked AS (
  SELECT shop, drink, cups,
    rank() OVER (PARTITION BY shop ORDER BY cups DESC) AS place
  FROM totals
)
SELECT shop, drink, cups, place
FROM ranked
WHERE place <= 2
ORDER BY shop, place;
READ-CHECK: 2 | Why does totals have fewer rows than the sales table? | The sales table has many rows for each drink. Totals has only one row for each drink in each shop.
Q: What is wrong with the first idea, LIMIT 2? | *It returns two rows for the whole company | It returns the two least popular drinks first | It adds up the cups of only two shops
Q: What does a window function do with the rows of a group? | It makes one row from all of them | *It keeps all of them in the result | It removes the ones after place 2
Q: Why does Priya write the new query in small steps? | They are faster to run than a big query | They use less memory than a big query | *They are easier to read than a big query
OPEN: Why does Priya need an extra step to keep places 1 and 2? => PostgreSQL does not allow window functions in WHERE. So she calculates the place first, in a CTE, and she filters the rows in the last step.
V: several | varios, varias | more than two, but not very many | I ran the test several times.
V: to add up | sumar | to put numbers together to get the total | Add up the hours and send me the total.
V: to stand for | significar (unas siglas) | to be the short form of other words | API stands for application programming interface.
V: window function | función de ventana | a calculation over a group of rows that keeps all the rows | With a window function, each sale can show the total of its shop.
V: to rank | clasificar, ordenar por posición | to give things a position, from first to last | The site ranks the shops by number of reviews.
V: tie | empate | when two people or things finish in the same position | The game ended in a tie, 2 to 2.
ERR: The new query is {more easy|easier} to read than the old one. // Easy is a short adjective: easy → easier, without more
ERR: The small shop sells {fewer|less} coffee than the big one. // You cannot count coffee here: use less, not fewer
ERR: This shop sells ten drinks, and iced coffee is the {more popular|most popular} one. // More than two things: use the superlative, the most popular
ERR: Two short steps are better {that|than} one very long query. // Comparison: better than
GAP: The new query is ten times ___ than the old one: it takes one second, not ten. = faster, quicker | fast
GAP: The north shop won the prize: it sold the ___ cups of tea this month. = most | many (superlative)
GAP: With one row for each drink, the result has ___ rows than the sales table. = fewer, far fewer, a lot fewer, many fewer | few (comparative)
GAP: The first version was bad, but the second one is even ___. = worse | bad
SPEAK: explain | Sam, a developer who uses only GROUP BY and LIMIT | a teammate who knows window functions | Sam needs the three people with the most sales in each region, but his query shows only three people for the whole company. | Explain why LIMIT is not enough, describe the steps of a better query, and say what happens when there is a tie.
WRITE: You changed a slow report. The new version uses two CTEs and a window function. Write the description of the pull request in 5 sentences. Say what each step does, and compare the new version with the old one. => This report shows the two most popular drinks in each shop. The first step adds up the cups, and the second step ranks the drinks inside each shop. If there is a tie, both drinks get the same place. The old version sent one query for each shop, so the new one is faster. It also has fewer lines, and it is easier to read.
GRAMMAR: week 6

## S145 | How to read a query plan | library | postgres/advanced
READ:
When a query is slow, it is tempting to guess the reason, but the answer is usually in the query plan. Before a query is executed, PostgreSQL compares several plans, and the one with the lowest estimated cost is chosen. This plan is shown by EXPLAIN. With EXPLAIN ANALYZE, the query is really executed, and the real times and row counts are added to the plan.

In the example, one customer is found by phone number in a table with 100,000 rows. Seq Scan means sequential scan: the table is read from beginning to end. The phone number of each row is checked, and all the rows except one are discarded. The line "Rows Removed by Filter" shows how many: 99,999.

Then an index was created on the phone column, and the query was run again. This time, an index scan was chosen, and the execution time dropped from almost five milliseconds to less than one. Five milliseconds may seem fast, but a sequential scan gets slower as the table grows.

Two numbers should be compared in every plan: the estimated rows, after the cost, and the actual rows, after the time. They should be roughly equal. The estimates are based on statistics about the table, which are updated by autovacuum or by the ANALYZE command. If 200 rows are expected and 50,000 are found, old statistics are often the cause, and a bad plan may be chosen.

A sequential scan is not always a mistake. If the table is small, or if most of its rows are needed, it is often the fastest option. Be careful with a DELETE, though: it is really executed by EXPLAIN ANALYZE, so it should be tested between BEGIN and ROLLBACK.
CODE: The plan before the index (one long line is split)
EXPLAIN ANALYZE
SELECT * FROM customers WHERE phone = '555-0249567';

Seq Scan on customers
    (cost=0.00..2084.00 rows=1 width=38)
    (actual time=2.566..4.669 rows=1.00 loops=1)
  Filter: (phone = '555-0249567'::text)
  Rows Removed by Filter: 99999
  Buffers: shared hit=834
Planning Time: 0.052 ms
Execution Time: 4.675 ms
READ-CHECK: 2 | In the example, what happens to 99,999 rows? | They are read and checked, and then they are discarded, because they have another phone number.
Q: Five milliseconds seems fast. Why is an index useful here? | The first search is always the slowest one | *A scan gets slower as the table grows | The plan takes longer than the query
Q: Which two numbers should be compared in every plan? | *The estimated rows and the actual rows | The cost and the execution time | The planning time and the execution time
Q: Why should a DELETE be tested between BEGIN and ROLLBACK? | EXPLAIN shows no plan for a DELETE | It needs an index and new statistics | *EXPLAIN ANALYZE really executes it
OPEN: When is a sequential scan a good option? => It is often the fastest option when the table is small, or when most of its rows are needed.
V: query plan | plan de ejecución (de una consulta) | the steps that a database follows to get the rows | The query plan shows why the report is slow.
V: sequential scan | escaneo secuencial, recorrido secuencial | when a whole table is read, one row after another | Without an index on email, every login needs a sequential scan.
V: from beginning to end | de principio a fin | all of it, with no part missing | Please read the error message from beginning to end.
V: to discard | descartar | to throw something away because you don't need it | Discard your local changes and pull again.
V: based on | basado en, con base en | made with this information as the starting point | The price is based on the number of users.
V: roughly | más o menos, aproximadamente | more or less, but not exactly | The migration takes roughly ten minutes.
ERR: The whole table {is readed|is read} when there is no index. // Irregular participle: read → read, not readed
ERR: The estimates {are base|are based} on statistics about the table. // Passive: are + past participle (based)
ERR: The plan is chosen {for|by} PostgreSQL, not by the developer. // Use by for the person or thing that does it
ERR: {Was created the index|Was the index created} before the test? // Question: was + subject + past participle
GAP: In this plan, 99,999 rows ___ by the filter. = are discarded, were discarded, have been discarded, get discarded, are removed, were removed | discard (passive)
GAP: An index ___ on the phone column yesterday. = was created, was added, was built, got created | create (passive)
GAP: After a big import, the statistics should ___ with the ANALYZE command. = be updated, get updated, be refreshed | update (passive)
GAP: With EXPLAIN alone, the query ___; you see only the plan. = is not executed, isn't executed, is never executed, will not be executed, is not run, does not run, does not get executed | execute (passive, negative)
SPEAK: roleplay | Kenji, a teammate with a slow page | the developer who reads the query plan with him | Kenji shows you a plan with a sequential scan on the orders table. Only 40 rows were expected, but 90,000 were found. He wants to create five new indexes today. | Explain what the two numbers mean, tell him why the estimate is probably wrong, and say what should be done before any index is created.
WRITE: With EXPLAIN ANALYZE, you found the cause of a slow search. Write a message to your team in 5 sentences: what the plan showed, what was changed, and what the result is. => The slow search was checked with EXPLAIN ANALYZE today. The query plan showed a sequential scan, so the whole table was read from beginning to end to find one customer. An index was created on the phone column, and the query now takes less than one millisecond. The estimated and actual rows are roughly equal, so the statistics are fine. No changes are needed in the code.
GRAMMAR: week 4

## S146 | Two people edit the same order | library | postgres/advanced
READ:
Last Friday, Amara was correcting the address of order 1042 while Sam was adding a discount to it. They pressed Save at almost the same moment, and nobody saw an error. On Monday, however, the customer called: the package had gone to the old address. The discount was there, but Amara's change had disappeared.

The team wanted to know why. When someone presses Save, the app reads the order, changes one field and writes everything back, all in one transaction. PostgreSQL uses a technique called MVCC: after an update, the old version of the row stays for a while. As a result, nobody has to wait to read an order. The app had read Sam's copy of the order before Amara's transaction ended, so it had the old address.

Writing is different. An UPDATE locks the row until the transaction ends, so Sam's update had to wait. It continued a second later, and by then the new address had been saved. Even so, it wrote every field of the order, and one of them was the old address. Read Committed, the default isolation level, allows this.

The team had two options. With Repeatable Read, a stricter level, the second transaction fails, and the app must run it again. With SELECT FOR UPDATE, the app locks the row when it reads it, so the second user waits and then gets the new address. In the end, they chose the second option because it changed only one query.

One question was still open: what happens to the old versions? A process called autovacuum gets rid of them when no transaction needs them anymore. Although this is automatic, a transaction that stays open for hours can block the cleanup, and the table grows.
CODE: The solution for the app
BEGIN;

SELECT * FROM orders
WHERE id = 1042
FOR UPDATE;

-- The app changes one field and saves the whole order.
UPDATE orders SET address = 'Calle Norte 5', discount = 10
WHERE id = 1042;

COMMIT;
READ-CHECK: 2 | Why did Sam's copy of the order have the old address? | The app had read it before Amara's transaction ended, so it got the old version of the row.
Q: What was wrong with the order on Monday? | The discount had disappeared | The customer had changed it | *It had the old address again
Q: Why did the team choose SELECT FOR UPDATE in the end? | The second user never has to wait | *It changed only one query in the app | The app must run the query again
Q: What can happen if a transaction stays open for hours? | The next update fails with an error | The isolation level becomes stricter | *Old versions of rows are not removed
OPEN: Sam's update waited for the lock. Why was the new address lost? => After the wait, the update wrote every field of the order, and one of them was the old address. Read Committed, the default isolation level, allows this, so nobody saw an error.
V: by then | para entonces | at or before the moment that you just mentioned | I called Sam at ten, but by then he had saved the order.
V: to lock | bloquear | to stop other people from changing something for a time | The app locks the file while someone is editing it.
V: even so | aun así | used to say something that is surprising after what you just said | All the tests passed. Even so, the page was broken.
V: isolation level | nivel de aislamiento | a setting that decides which changes from other transactions you can see | The report uses a stricter isolation level, so its numbers don't change while it runs.
V: in the end | al final, finalmente | after some time, or after you think about all the options | We compared five libraries. In the end, we wrote our own code.
V: to get rid of | deshacerse de, eliminar | to remove something that you don't need or want | We got rid of 2,000 lines of old code.
ERR: When Sam saved the order, Amara {has already corrected|had already corrected} the address. // The earlier action in a past story: past perfect (had)
ERR: At ten o'clock, Amara {was type|was typing} the new address. // Past continuous: was + verb with -ing
ERR: The discount was {there, however|there. However,} the address was wrong. // However cannot join two sentences with only a comma
ERR: {As result|As a result}, the package went to the old address. // The fixed phrase is "as a result"
GAP: The customer called on Monday, but by then the package ___ already arrived at the old address. = had | have
GAP: When Amara pressed Save, Sam ___ a discount, and he finished a second later. = was adding, was still adding, was applying, was entering | add (action in progress)
GAP: The row was locked. ___, the old address came back. = However, Even so, Nevertheless, Nonetheless, Still, Despite this, Despite that, In spite of this, In spite of that | linker: contrast, before a comma
GAP: ___ nobody saw an error, something had gone wrong. = Although, Even though, Though, While, Despite the fact that, In spite of the fact that | linker: contrast, two ideas in one sentence
SPEAK: roleplay | a support manager who does not know databases | the developer who found the problem | The manager asks why a customer's new address disappeared last Friday, although nobody saw an error. | Tell the story in order, say what the two people were doing and what had gone wrong, and explain the solution that the team chose in the end.
WRITE: Write a paragraph about the lost address for the team's notes, in 5 or 6 sentences. Say what was happening, what had gone wrong and what you changed. => On Friday, Amara was correcting an address while Sam was adding a discount to the same order. The app had read Sam's copy of the order before Amara's change was saved. His update had to wait. Even so, it wrote the old address again, and nobody saw an error. In the end, we added FOR UPDATE to the query. As a result, the app now locks the row when it reads it.
GRAMMAR: week 12

## S241 | NULL is not zero | library | postgres/basic
READ:
A question from a forum: "I am learning SQL. Some people in my users table have no phone number, but my query with phone = NULL returns no rows. What am I doing wrong?"

PostgreSQL is doing what you ask, but you are asking the wrong question. NULL is not a value like zero or an empty string. Zero is a number, and an empty string is a piece of text with no characters. NULL means that the value is not known, or that there is no value.

Now think about two people with an unknown phone number. Is the first number equal to the second one? Nobody knows, so the result is not true, and it is not false either. It is NULL again. WHERE keeps only the rows where the condition is true, and it ignores all the others. Write phone IS NULL, and you get the rows that you expect.

The same thing surprises people in other places. A query with phone <> '555-0101' leaves out the users without a phone number too. And 5 + NULL gives NULL, not 5. When a result looks strange, look for a NULL first.
CODE: The two conditions
-- Returns no rows
SELECT * FROM users WHERE phone = NULL;

-- Returns the users without a phone number
SELECT * FROM users WHERE phone IS NULL;
Q: What is the problem in the forum question? | The query shows an error message | *The query does not return any rows | The users table has no phone column
Q: Two phone numbers are unknown. Why is the result of = not true? | One is zero, and the other is empty | *Nobody knows if they are the same | The two people share one number
Q: A user has no phone number. What does the query with phone <> '555-0101' do? | It returns this user | It shows an error for this user | *It does not return this user
Q: What should you do first when a result looks strange? | *Look for a NULL in the data | Change every NULL to a zero | Add a condition with <>
WORDS: query; row; to expect; to ignore; to leave out
WRITE: A teammate writes WHERE deleted_at = NULL to find the active users. Write a short review comment in 3 or 4 sentences. Say what is wrong and how to correct it. => This query does not return any rows. NULL means that there is no value, so a comparison with = is never true here. Please write deleted_at IS NULL. Then you get the rows that you expect: all the users who are still active.
GRAMMAR: week 1

## S242 | A number or a UUID? | library | postgres/basic
READ:
Hi, team. We need a primary key for the new invoices table. Customers will open each invoice with a link that contains the id. We compared the two usual options, and this is a short summary.

A number (bigint) is the simpler option. It needs 8 bytes, PostgreSQL generates it for us, and it is easy to read in a log. But it is easier to guess than a UUID. If a customer sees invoice 1500 in a link, the next ones are probably 1501 and 1502. The number also shows people how many invoices we have, more or less.

A UUID needs 16 bytes, twice as much space as a bigint, so the index is bigger too. It is longer and harder to read, but it is also much harder to guess. PostgreSQL or the app can generate it, and many servers can do this at the same time. A collision is so unlikely that we can ignore it.

Our decision: a table that only our team uses gets a number, because it is smaller and simpler. Invoices get a UUID, because customers see the id in a link. Either way, the app must always check if the user has permission. A long id does not replace that check.
CODE: The two options
-- A number
id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY

-- A UUID
id uuid DEFAULT gen_random_uuid() PRIMARY KEY
Q: Why is a number a problem when customers see it? | *It helps them guess other ids | It is longer than a UUID in a link | It needs more space in the index
Q: What does the team think about collisions? | They happen when many servers create ids | *They are too unlikely to worry about | They are a good reason to use a number
Q: Which tables get a number? | The tables that customers see in links | *The tables that only the team uses | The tables with the most rows
Q: What does the note say about permission? | A UUID makes the check unnecessary | Only tables with a number need the check | *The app needs the check in both cases
WORDS: primary key; to generate; to guess; collision; either way
WRITE: Your team needs a primary key for the invitations table, and people will see the id in a link. Write a message of 4 sentences. Compare the two options and recommend one. => For the invitations table, I recommend a UUID as the primary key. It needs more space than a number, but it is much harder to guess, and people will see it in the link. A number is smaller and easier to read, so it is the better option for our internal tables. Either way, the app must check if the invitation is still valid.
GRAMMAR: week 6

## S243 | Insert it or update it | library | postgres/intermediate
READ:
Use this pattern when you want to save a row that may already exist. In our app, each user has at most one row in the settings table. The first time, the app must insert it. After that, the app must update it.

Do not search for the row first. Two requests can arrive at the same time: both find nothing, both try to insert a row, and one of them ends up with an error.

Write one INSERT with ON CONFLICT instead. In the parentheses, put the column that cannot have duplicates. After DO UPDATE SET, say what should change. The word EXCLUDED means the row that you tried to insert, so EXCLUDED.theme is the new theme. The columns that are not in the SET keep their old values.

Before you use this pattern in another table, check the column in the parentheses. It must be the primary key or have a unique index. Otherwise, PostgreSQL returns an error. If you do not need to change the old row, write DO NOTHING.
CODE: Save the theme of user 42
INSERT INTO settings (user_id, theme)
VALUES (42, 'dark')
ON CONFLICT (user_id)
DO UPDATE SET theme = EXCLUDED.theme;
Q: How many rows can a user have in the settings table? | One row for each theme | *One row, but not more | As many rows as they want
Q: Why shouldn't you search for the row first? | The search is slower than an insert | The settings table has too many rows | *Two requests can both find nothing
Q: What does EXCLUDED.theme mean? | The theme that is already saved | *The theme in the new values | The theme that is not allowed
Q: What should you check before you use this pattern in another table? | The table has a column for the theme | *The column in the parentheses is unique | The table does not have any rows yet
WORDS: request; row; at most; to end up; otherwise
WRITE: Write a short page for your team's docs: how to save the price of a product that may already exist. Write 4 or 5 instructions. => Use one INSERT with ON CONFLICT when you save a price. Do not search for the product first, because two requests can arrive at the same time. The product_id column must be unique. Otherwise, PostgreSQL returns an error. In DO UPDATE SET, you should change only the price, so the row keeps its other values.
GRAMMAR: week 2

## S244 | Do we need JSONB here? | library | postgres/intermediate
READ:
Lucía created a products table with only two columns: an id and a JSONB column with everything else. Priya left this comment in the pull request:

I like JSONB for the details that only some products have. For a phone, we save the screen size, and for a shirt, we save the material. If we make a column for each detail, most of the table will be empty. If we keep them in JSONB, we can add a new kind of product without a migration.

But the price and the status should not be in there. Every product has them, and almost every query uses them. If the price is a normal column, PostgreSQL checks that it is a number, and NOT NULL stops a product without a price. If the price stays in the JSONB column, PostgreSQL will accept a word like "ten" unless we write our own check. Could you move both to their own columns?

And please don't put the customer reviews in there later. When someone changes one detail, PostgreSQL locks the whole row, and the other updates to that product have to wait. If every new review goes into this column, it will grow and become huge, and those updates will wait all the time. The reviews need their own table.
CODE: The table that Priya suggests
CREATE TABLE products (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  status   text NOT NULL,
  price    numeric NOT NULL CHECK (price > 0),
  details  jsonb NOT NULL
);
Q: Which details does Priya want to keep in the JSONB column? | The ones that every product needs to have | *The ones that only some products have | The ones that almost every query uses
Q: What is good about JSONB for a new kind of product? | *The team does not need a migration | The old products stay in another table | PostgreSQL checks the new fields for us
Q: What is the risk if the price stays in the JSONB column? | The price becomes zero in the old rows | The queries cannot find the price | *Someone can save a word as the price
Q: What will happen if the reviews go into the JSONB column? | PostgreSQL will reject the long reviews | *Updates will have to wait all the time | Every product will need a new column
WORDS: migration; unless; to lock; to grow; huge
WRITE: A teammate wants to save the whole profile of a user, with the email, in one JSONB column. Write a review comment of 4 or 5 sentences. Say what can stay in JSONB and what should be a column. => JSONB is a good option for the preferences, because they are different for each user. If we add a new preference, we won't need a migration. But the email should be a normal column with a UNIQUE constraint. If it stays in the JSONB column, two users will be able to have the same email unless we add a special index. Could you move it, please?
GRAMMAR: week 5

## S245 | An index for 80 million rows | library | postgres/advanced
READ:
Hi, everyone. Tomorrow at ten, I am going to add an index to the messages table in production. The table has 80 million rows, and the search by customer is getting slower every week. Here is the plan.

A normal CREATE INDEX blocks every insert, update and delete until it finishes, so I am going to use CREATE INDEX CONCURRENTLY. It reads the table twice, and it waits for the transactions that are already open. As a result, it will take much longer, but people will be able to send messages the whole time.

Priya is testing the same command in staging this afternoon, and she will tell us how long it takes. The command cannot run inside a transaction, and our migration tool opens one every time. That is why I am going to run it by hand. Sam is not deploying any migrations tomorrow, because the structure of the table cannot change during the work.

If something goes wrong, the command may leave an invalid index. Queries will ignore it, but it can still slow down the writes. In that case, we will drop it (DROP INDEX) and try again on Thursday. I will write here when the index is ready.
CODE: The command for tomorrow
CREATE INDEX CONCURRENTLY messages_customer_id_idx
ON messages (customer_id);
Q: What is the problem with a normal CREATE INDEX? | It takes longer than the other command | *It stops the writes until it ends | It reads the whole table two times
Q: Why is the command not part of a migration? | The index must be ready before ten | The staging database is too small | *It cannot run inside a transaction
Q: What is Priya doing this afternoon? | *She is trying the command in staging | She is watching the work in production | She is deploying two new migrations
Q: What will the team do with an invalid index? | They will repair it on the same day | *They will drop it and start again | They will use it only for queries
WORDS: staging; by hand; to go wrong; to ignore; to slow down
WRITE: On Thursday, you are going to add an index to a big table in production. Write a message to your team in 5 or 6 sentences. Give the day and the time, say what people will be able to do, and explain your plan if it fails. => On Thursday at nine, I am going to add an index to the payments table. I am testing the command in staging this afternoon. I will use CREATE INDEX CONCURRENTLY, so people will be able to make payments during the work. It will probably take two hours. If something goes wrong, I will drop the invalid index and try again on Friday. I will write here when it is ready.
GRAMMAR: week 8

## S246 | One forgotten WHERE | library | postgres/advanced
READ:
Two hundred companies used the same app, and all their invoices were stored in one table. In every query, the rows were filtered by company. One Tuesday, that condition was forgotten in a new report. For twenty minutes, each customer was shown the invoices of all the others.

The report was corrected quickly, but Amara did not want to rely on the memory of twelve developers. She proposed a safeguard in the database itself: row-level security. A rule, called a policy, is written once for the table, and it is applied to every query. At the start of each transaction, the id of the company is set by the app. If a WHERE is forgotten now, the rows of the other companies are not returned.

There were two surprises during the tests. At first, nothing was protected at all, because the app was connected as the owner of the table. Policies are not applied to superusers, and normally they are not applied to the owner either. A new role with fewer rights was created for the app. Then no rows were returned, because the policy had not been written yet. Without a policy, every row is hidden, and that is a safe default.
CODE: The policy for the invoices table
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY own_invoices ON invoices
USING (company_id = current_setting('app.company_id')::bigint);
Q: What was the mistake in the new report? | The id of the wrong company was used | *The filter by company was missing | The same invoices were shown twice
Q: What is a policy in this story? | *A rule that the database applies | A document that developers must read | A condition that is added to each report
Q: Why was nothing protected at first? | The policy was written for another table | The id of the company was not set | *The app was connected as the table owner
Q: The table has row-level security, but no policy. What does the app get? | All the rows of the table | Only the rows of its company | *No rows from the table
WORDS: safeguard; to rely on; to propose; at all; query
WRITE: Write a short summary of this incident in 5 sentences. Say what happened, what was done, and which safeguard was added. => On Tuesday, a condition was forgotten in a new report. For twenty minutes, customers were shown the invoices of other companies. The report was corrected quickly, but we don't want to rely on the WHERE in each query. For this reason, a safeguard was added: row-level security is now enabled for the invoices table. The policy was tested with a role that is not the owner.
GRAMMAR: week 4
`;

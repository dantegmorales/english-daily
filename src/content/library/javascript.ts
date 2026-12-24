export default String.raw`
## S101 | Variables and scope | library | javascript/basic
READ:
A variable is a name for a value. In modern JavaScript, you declare variables with two keywords: const and let. You can reassign a let variable at any time. But you cannot give a new value to a const variable. Many teams use const first. They choose let only when the value needs to change.

The scope of a variable is the part of the code where you can use it. Variables declared with const or let have block scope. They exist only between the curly braces around them. In the example, total is declared outside the loop, so the return line can read it. The variable price lives inside the loop, so nothing outside can use it.

Old code often uses var. A var variable ignores blocks and belongs to the whole function. Its value can leak out of a loop and cause a bug. This month, our team is replacing var in the old files. The linter shows an error each time someone types it.

One detail surprises many beginners. You cannot make a const name point to another object, but you can still change the properties inside the object.
CODE: Add up the prices
function addPrices(items) {
  let total = 0;
  for (const item of items) {
    const price = item.price;
    total = total + price;
  }
  return total;
}
READ-CHECK: 2 | In the example, where does the variable price live? | It lives inside the loop, between the curly braces, so nothing outside can use it.
Q: In the example, why can the return line read total? | total is a const variable | *total is outside the loop | The loop returns the total
Q: What is the team doing this month? | *Replacing var in the old files | Adding a linter to the old files | Moving variables out of the loops
Q: What can you do with a const object? | Make its name point to another object | Reassign it at the end of the loop | *Change the properties inside it
OPEN: When should you use let and not const? => Use let when the value needs to change, like the total in the example. For all the other variables, use const.
V: to declare | declarar | to create a variable and give it a name | We declare the total before the loop.
V: to reassign | reasignar | to give a new value to a variable that already has one | The loop reassigns the total three times.
V: scope | ámbito, alcance (de una variable) | the part of the code where you can use a variable | This variable has a small scope: only one function can use it.
V: curly braces | llaves { } | the symbols { and } around a block of code | The curly braces show where the function ends.
V: to leak | filtrarse, salirse | to come out of a place by accident, like water from a broken bottle | Old data from one test leaked into the next one.
V: to point to | apuntar a | to show where something is, like an arrow | Both names point to the same object.
ERR: A let variable {belong|belongs} to the block around it. // It: add -s → belongs
ERR: We are busy this month because we {replace|are replacing} var in all the old files. // In progress this month: use the present continuous
ERR: In JavaScript, a block {is starting|starts} with a curly brace. // A fact, always true: use the present simple
ERR: The return line {don't need|doesn't need} the variable price. // It: doesn't need
GAP: Every function ___ its own scope. = has, gets, creates | have
GAP: The linter usually checks only the new files, but right now it ___ all the files. = is checking | check
GAP: I can't talk now. I ___ on a scope bug. = am working, am still working | work
GAP: Modern code ___ usually use var. = does not, doesn't | do (negative)
SPEAK: explain | Marco, a junior developer who is new to JavaScript | a senior developer who helps him | Marco declares the variable total inside the loop, and the return line gives the error "total is not defined". He shares his screen and asks for help. | Explain what scope is, tell him where to declare the variable, and say when to use const and when to use let.
WRITE: Explain to a new teammate when to use const and when to use let. Write 3 or 4 sentences. => Use const for most variables. With const, the name always points to the same value, so the code is easy to follow. Use let only when you need to reassign the variable, like a total in a loop. Please do not use var, because we are replacing it in all the old files this month.
GRAMMAR: week 1

## S102 | Copy the array before you change it | library | javascript/basic
READ:
A function takes values, does some work and returns a result. When you call it, you pass the values between the parentheses. If you forget the return line, the function still runs, but you get undefined.

Arrays have many useful methods, and two of them are everywhere in modern code. The map method runs your function on each item and puts the results in a new array. The filter method also makes a new array, but it keeps only the items that you want. With both methods, the original array does not change.

The sort method is different. Last month, Lucía wrote a function to find the cheapest product in a cart. It sorted the products by price and returned the first one. The result was correct, but suddenly the products on the page were in a different order. The sort method does not make a copy. It changes the order of the original array, and the page was using that array too.

Now the team has a rule: a function must not change an array or an object that it receives. Copy it first, and then work with the copy. In the example, the three dots (spread syntax) put all the products into a new array. You can copy an object in the same way, with curly braces instead of square brackets.

Be careful, because this is a shallow copy. The array is new, but the products inside it are the same objects. You can sort the copy safely. If you change a price in the copy, however, the price in the cart changes too.
CODE: Find the cheapest product
const cart = [
  { name: "Lamp", price: 30 },
  { name: "Cup", price: 8 },
];

function findCheapest(products) {
  const copy = [...products];
  copy.sort((a, b) => a.price - b.price);
  return copy[0];
}

console.log(findCheapest(cart).name); // Cup
console.log(cart[0].name); // Lamp
READ-CHECK: 2 | What do map and filter do with the original array? | They do not change it. They put their results in a new array.
Q: What went wrong after Lucía's function ran? | The function returned the wrong product | One of the products on the page had the wrong price | *The products on the page were in a different order
Q: What is the team's new rule? | *A function must not change an array it receives | A function must not use the sort method | A function must copy every object inside the array
Q: What can happen after you make a shallow copy? | If you sort the copy, the cart is sorted too | *If you change a price in the copy, the cart changes | If you remove an item from the copy, the cart loses it
OPEN: Why did the order of the products on the page change? => The sort method does not make a copy. It changes the order of the original array, and the page was using that array too.
V: to return | devolver, regresar | to give a result back to the code that called a function | This function returns the total.
V: to pass | pasar (un valor) | to give a value to a function when you call it | We pass the list of products to the function.
V: to keep | conservar, quedarse con | to continue to have something, and not remove it | Keep the products that cost less than ten dollars.
V: instead of | en lugar de, en vez de | in place of another thing | Use const instead of var.
V: in the same way | de la misma manera, igual | with the same method, and not differently | Both functions work in the same way.
V: shallow copy | copia superficial | a new array or object that still has the same objects inside | With a shallow copy, both arrays share the same products.
ERR: {No change|Do not change} the array that you receive. // Negative instruction: do not + verb
ERR: You need {copy|to copy} the array before you sort it. // After need, use to + verb: need to copy
ERR: The function should {returns|return} a new array. // After should, use the base verb: return
ERR: The map method never changes the original array. You {must not|do not need to} copy it first, but you can if you want. // Must not = forbidden. Not necessary = do not need to
GAP: Sort the copy, but ___ sort the original array. = do not, don't, never, you must not, you should not, you cannot | negative instruction
GAP: This function does not return anything. It needs ___ the new array. = to return | return
GAP: A function ___ change the array that it receives, because the page uses that array too. = must not, mustn't, should not, shouldn't, cannot, can't, must never, should never | must (negative)
GAP: With three dots, you ___ copy an object too. = can, could | modal verb (ability)
SPEAK: roleplay | Kenji, a teammate who has a strange bug in his table | the developer who reviews his code | Kenji's function receives the list of invoices, sorts it and returns the most expensive one. Since yesterday, the invoices on the page have been in a different order, and he does not know why. | Explain why the table changed, tell Kenji what his function must not do, and say how he can copy the list.
WRITE: A function in a pull request sorts the array that it receives. Write a review comment of 3 or 4 sentences: say what the problem is and what to do. => This function sorts the array that we pass to it, so the order on the page changes too. Please do not change the original array. Make a copy with three dots, and sort the copy. Then you can return the first product in the same way as before.
GRAMMAR: week 2

## S103 | Closures: functions that remember | library | javascript/intermediate
READ:
A closure is a function that remembers the variables around the place where it was created. It can still use them later, even after the outer function has finished. This sounds abstract, so here is an example from an online store.

The store sells in the United States and Spain, and prices are written differently in each country. In the past, every component that showed a price had its own copy of the currency settings. Then Priya, who maintains the checkout page, wrote createFormatter, a function that returns another function. You call it once for each country, and you get a small function that formats prices for that country.

The interesting part is the variable called formatter. It is created inside createFormatter, and that function finishes immediately. The variable does not disappear, however, because the small function still needs it. As long as formatDollars exists, its formatter stays in memory. The function formatEuros, which comes from a second call, holds a different one. In other words, the two functions have the same code, but each one remembers its own settings.

There are two more things that you should know. First, the settings are private: the code that calls formatDollars cannot change them by mistake. Second, a closure keeps the variable itself, not a copy of its value. If the value changes later, the closure sees the new one.
CODE: One function, two currencies
function createFormatter(locale, currency) {
  const settings = { style: "currency", currency: currency };
  const formatter = new Intl.NumberFormat(locale, settings);

  return function (price) {
    return formatter.format(price);
  };
}

const formatDollars = createFormatter("en-US", "USD");
const formatEuros = createFormatter("es-ES", "EUR");

formatDollars(49.5); // $49.50
formatEuros(49.5); // 49,50 €
READ-CHECK: 2 | What do you get when you call createFormatter? | You get a small function that formats prices for one country.
Q: What did every component have in the past? | A formatter for each country | *A copy of the settings | A function that Priya wrote
Q: How are formatDollars and formatEuros different? | They have different code | They are in different components | *They remember different settings
Q: How many times do you call createFormatter? | *Once for each country | Once for each price | Once for each component
OPEN: Why does the formatter stay in memory after createFormatter finishes? => The small function still needs it. As long as formatDollars exists, its formatter stays in memory.
V: closure | closure, clausura | a function together with the variables that it remembers | Each closure has its own counter.
V: outer | exterior, de afuera | on the outside, around something else | The outer function runs first.
V: to hold | contener, guardar | to have something inside | This variable holds the total.
V: as long as | mientras, todo el tiempo que | during all the time that something is true | The data stays there as long as you need it.
V: in other words | en otras palabras, es decir | used to explain the same idea again, more simply | It runs once. In other words, you cannot use it twice.
V: settings | ajustes, configuración | the options that say how something works | You can change the language in the settings.
ERR: A closure is a function {what|that} remembers its variables. // To describe a thing, use that or which, never what
ERR: The teammate {which|who} wrote this function works in Madrid. // To describe a person, use who, not which
ERR: The outer function, {that|which} finishes immediately, creates the formatter. // Extra information between commas: use which, not that
ERR: The variable {that it holds|that holds} the settings is private. // That is already the subject: do not add it
GAP: A formatter is an object ___ turns a number into text. = that, which | relative pronoun (thing)
GAP: Priya, ___ maintains the checkout page, wrote the function. = who | relative pronoun (person)
GAP: The outer function is the place ___ the settings are created. = where, in which | relative word (place)
GAP: We need a function ___ result is a price in euros. = whose | relative pronoun (possession)
SPEAK: explain | Marco, a junior developer who is reading about closures | a senior developer who helps him | Marco wrote createCounter, a function that returns another function. Each time he calls the second one, the number goes up, and he does not understand where the number is saved. | Explain what a closure is, tell him where the number lives, and say what happens if he creates a second counter.
WRITE: Explain closures to a teammate who is new to JavaScript. Write 4 or 5 sentences and give one example. => A closure is a function that remembers the variables of the place where it was created. For example, createFormatter returns a function that formats prices in one currency. The outer function finishes immediately, but its settings stay in memory as long as we keep the function that it returned. In other words, each formatter has a small memory of its own. The code that calls it cannot change the settings.
GRAMMAR: week 7

## S104 | How to wait for two requests | library | javascript/intermediate
READ:
When you ask a server for data, the answer does not arrive immediately. JavaScript gives you a promise, an object that will eventually have the value. If you write await before the promise, your async function waits for that value. Only this function is paused, so the rest of the page keeps working.

A promise can also fail, for example when the connection is lost. When that happens, we say that the promise is rejected, and await throws an error. You can catch this error with try and catch. If you do not, the function stops at that line, and the error goes to the code that is waiting for your function. Unless you catch it there, the user will probably see an empty page.

Errors are not the only problem. Our product page makes two requests: the product takes 300 milliseconds, and its reviews take 500. In the first version, the page waited for them one after the other, so every user waited 800 milliseconds. But both requests need only the product ID, which is already in the URL. If one request does not need the result of the other, you can start them at the same time. With Promise.all, the page is ready after about 500 milliseconds.

But Promise.all has a weak point. If one promise fails, Promise.all fails immediately, and you lose the other result. Last week, the reviews service was down, and nobody could see our products. If your page can work without one of its parts, use Promise.allSettled. It waits for all the promises and tells you which ones failed.
CODE: Load a product and its reviews
async function loadPage(id) {
  try {
    const [product, reviews] = await Promise.all([
      getProduct(id),
      getReviews(id),
    ]);
    showPage(product, reviews);
  } catch (error) {
    showMessage("We could not load this product.");
  }
}
READ-CHECK: 2 | What happens if you do not catch the error? | The function stops at that line, and the error goes to the code that is waiting for the function.
Q: Why can the two requests start at the same time? | The reviews arrive before the product | The server sends them together | *Both of them need only the ID
Q: How long does the page take with Promise.all? | About 300 milliseconds | *About 500 milliseconds | About 800 milliseconds
Q: What happened when the reviews service was down? | *The users could not see the products | The products had no reviews for a week | The page waited for the reviews
OPEN: When should a page use Promise.allSettled? => It should use Promise.allSettled when it can work without one of its parts. This method waits for all the promises and tells you which ones failed.
V: to wait for | esperar (algo o a alguien) | to stop and do nothing until something arrives or happens | We are waiting for the answer.
V: eventually | tarde o temprano, al final (no «eventualmente») | at some point later, but you do not know exactly when | The page loads eventually, but it is very slow.
V: to take (time) | tardar | to need a number of seconds, hours or days | The request takes two seconds.
V: one after the other | uno tras otro | first one thing, and then the next one | The images load one after the other.
V: at the same time | al mismo tiempo | together, not one first and then another | Two people edited the file at the same time.
V: to fail | fallar | to not finish correctly, because of a problem | The request fails when the server is down.
ERR: If the request {will fail|fails}, await throws an error. // Condition with if: use the present, not will
ERR: When the data {will arrive|arrives}, the page will show it. // When = at the moment that: use the present, not will
ERR: {Unless you don't catch|Unless you catch} the error, the user will see an empty page. // Unless already means if not: unless you catch = if you do not catch
ERR: If the two requests start together, the page will {loads|load} faster. // After will, use the base verb: load
GAP: I am sure that the page ___ ready sooner if you start both requests together. = will be, is going to be, can be, is | be (first conditional)
GAP: If you ___ the error with try and catch, the function stops at that line. = do not catch, don't catch, do not handle, never catch, cannot catch | catch (negative)
GAP: Start both requests together, ___ one of them needs the result of the other. = unless, except if, except when, but not if | if not
GAP: The server will answer soon. As soon as it ___, the function will continue. = answers, does, has answered, responds, replies | answer
SPEAK: roleplay | Amara, a product manager who does not write code | the frontend developer of the product page | Users say that the product page is slow. Last night, it was empty for ten minutes, because the reviews service was down. Amara wants to know the cause of each problem and your plan. | Explain both problems in simple words, say what will happen if the two parts load at the same time, and tell her what users will see if the reviews fail again.
WRITE: Write the description of a pull request that makes a product page faster. Write 4 or 5 sentences: say what changed and what happens if something fails. => In the old version, the page waited for the product and its reviews one after the other. Now both requests start at the same time, so the page is ready after about 500 milliseconds. If the reviews fail, users will still see the product. If the product fails, they will see an error message. Please test the page with a slow connection before you approve this change.
GRAMMAR: week 5

## S105 | Why one long function freezes the page | library | javascript/advanced
READ:
Three customers sent us the same message last week: "Your page freezes when I export a report." For about four seconds, nothing moved, and their clicks had no effect. The file had 80,000 rows, and it was created by one long function. To see why the whole page stopped, you need to know how JavaScript runs your code.

When a function is called, it is placed on the call stack. When it returns, it is removed. The page has only one stack, so only one function is executed at a time, and it cannot be interrupted. If the user clicks during that time, the click is not lost. It is added to a queue as a task, and it is handled when the stack is empty.

The event loop takes these tasks from the queue one by one. Timers are handled in the same way. The callbacks of promises are different: they are called microtasks, and they have their own queue. All the microtasks are executed before the next task is started and before the screen is updated.

This explains the order in the sample. The words start and end are printed first, because they belong to the code that is already running. Then the word promise is printed, although the timer was scheduled first. The word timer comes last, even with a delay of zero.

In the new version of our page, the work is split into groups of 500 rows. Each group is scheduled as a separate task with setTimeout. Clicks are handled between groups, and the screen is updated too. The export takes a little longer, but nobody has complained since.
CODE: What is printed first?
console.log("start");

setTimeout(() => {
  console.log("timer");
}, 0);

Promise.resolve().then(() => {
  console.log("promise");
});

console.log("end");
READ-CHECK: 2 | Why is only one function executed at a time? | Because the page has only one call stack.
Q: What happens to a click while a function is running? | It is lost, because the page is frozen | *It is added to a queue and handled later | It is placed on the stack and handled first
Q: How is the work done in the new version? | By one function that is much faster | *In separate tasks of 500 rows | In four parts of one second each
Q: What is the disadvantage of the new version? | *The export takes a little longer | Some of the clicks are lost | The screen is updated less often
OPEN: Why is the promise printed before the timer? => The callback of the promise is a microtask, and all the microtasks are executed before the next task. The timer is handled as a task, so it comes later.
V: call stack | pila de llamadas | the list of functions that are running now, with the newest one at the top | The error message shows the call stack.
V: to freeze | congelarse, trabarse | to stop moving and not respond to the user | My phone freezes when I open this app.
V: to interrupt | interrumpir | to stop something or someone before the end | Please do not interrupt the update.
V: to schedule | programar, agendar | to plan something for a later time | We scheduled the backup for midnight.
V: to place | colocar, poner | to put something in a certain position | Each new call is placed at the top.
V: although | aunque | joins two ideas with a contrast, like "but" | The page is fast, although it shows a lot of data.
ERR: The microtasks {are execute|are executed} before the next task. // Passive: be + past participle (executed)
ERR: When a function {calls|is called}, it is placed on the stack. // Somebody calls the function, so use the passive
ERR: What {was happened|happened} when the user pressed the button? // Happen has no passive: happened
ERR: Last week, the export {was splitted|was split} into small parts. // Split does not change: split → split
GAP: Which callback prints the word timer? It ___ by the last one. = is printed, gets printed | print (passive)
GAP: The page handles the clicks later. They cannot ___ while the function is running. = be handled, get handled, be processed | handle (passive)
GAP: We need to split this job. It should ___ into tasks of 500 rows. = be split, be split up, get split, be divided, be broken up, be broken down | split (passive)
GAP: Nobody on our team reported the problem. It ___ by three customers last week. = was reported, was found, was discovered, was noticed | report (passive, past)
SPEAK: interview | Emily, a senior frontend engineer who is interviewing you for a job | the candidate | Emily describes a page that freezes for three seconds each time a big report is opened. She wants to hear how you think, step by step. | Explain how functions are placed on the call stack, say why the clicks are not handled, and propose one solution with one advantage and one disadvantage.
WRITE: A customer writes: "The page freezes when I export a report." Answer the ticket in 4 or 5 sentences: explain the cause and what will change. => Thank you for your message. The page freezes because the whole report is created in one long step, and this step cannot be interrupted. In the next version, the work will be split into small parts. Your clicks will be handled between these parts, so the page will not freeze. The export will take a little longer, although you probably will not notice it.
GRAMMAR: week 4

## S106 | How a method loses its object | library | javascript/advanced
READ:
Sam wrote a class for a shopping cart. Every cart has its own total, but all the carts share one add method. The method is not copied into each cart. It is stored in the prototype of the class, an object that every cart is linked to. When you write cart.add, JavaScript looks for add in the cart first, and then in the prototype.

Sharing is cheaper than copying. With a thousand carts, one shared method takes much less memory than a thousand copies. Classes also need less code than the old syntax, and our team finds them easier to read. Under the hood, however, both use prototypes.

But a shared method has one problem: it must know which cart to change. That is the job of the keyword this. Its value is not decided when you write the method, but when you call it. In cart.add(20), the value of this is the object before the dot, so the method changes the right cart.

Then Sam made one of the most common mistakes with classes. He wrote prices.forEach(cart.add), because it was shorter. But forEach gets only the function and calls it without the cart. The object before the dot is not there anymore, so the value of this is undefined, and the first price causes a TypeError.

The simplest fix is an arrow function that calls cart.add with the dot, as in the sample. Another option is bind, which creates a new function that always uses the same cart. Both work well. Our team prefers the arrow function, because new developers find it clearer and ask fewer questions.
CODE: One method, two ways to use it
class Cart {
  total = 0;

  add(price) {
    this.total = this.total + price;
  }
}

const cart = new Cart();
const prices = [20, 15, 5];

prices.forEach((price) => cart.add(price)); // total: 40
prices.forEach(cart.add); // TypeError
READ-CHECK: 2 | Why is one shared method better than a thousand copies? | Because it takes much less memory.
Q: Why did Sam write prices.forEach(cart.add)? | It was faster than a loop | It needed less memory | *It was shorter to write
Q: What does forEach get in Sam's code? | The cart with its method | *The function without the cart | A new function for each price
Q: Why does the team prefer the arrow function? | It takes less memory than bind | It works without the prototype | *New developers find it clearer
OPEN: Why is the value of this undefined when Sam writes prices.forEach(cart.add)? => The value of this is decided when the method is called. Here, forEach gets only the function and calls it without the cart, so the object before the dot is not there anymore.
V: prototype | prototipo | an object that shares its methods with other objects | All arrays get their methods from the same prototype.
V: under the hood | por dentro, internamente | inside a system, in the parts that you do not see | Under the hood, the library uses a timer.
V: to look for | buscar | to try to find something | I am looking for the file with the settings.
V: own | propio | belonging to one person or thing, and not to the others | Each developer has their own branch.
V: anymore | ya no (con verbo en negativo) | with a negative verb: true before, but not now | We do not use that library anymore.
V: fix | arreglo, corrección (de un error) | a change that solves a problem | The fix is only one line.
ERR: The class syntax is {more short|shorter} than the old one. // Short word: add -er → shorter
ERR: One shared method needs less memory {that|than} a thousand copies. // Compare with than, not that
ERR: Classes need {fewer|less} code than the old syntax. // You cannot count code: use less, not fewer
ERR: Of all the mistakes with classes, this is {the more common|the most common}. // Compared with all the others: the most common
GAP: More copies of the method mean ___ memory for other things. = less, much less, a lot less, far less, even less | little (comparative)
GAP: How ___ copies of the method are there? Only one. = many | quantifier (you can count copies)
GAP: The first bug was bad, but the second one was even ___: the whole store was down. = worse, bigger, more serious | bad (comparative)
GAP: For new developers, an arrow function is much ___ to read than bind. = easier, simpler, clearer | easy (comparative)
SPEAK: roleplay | Lucía, a teammate who is new to classes in JavaScript | the developer who helps her | Lucía passed timer.stop to a button as a callback, but the timer does not stop when she clicks. If she writes timer.stop() in the code, it works. | Explain what the keyword this means in each case, say why the callback loses the timer, and compare two ways to solve it.
WRITE: A teammate wrote items.forEach(list.save) and got a TypeError. Write a review comment of 4 or 5 sentences: explain the problem and compare two ways to solve it. => When you pass list.save to forEach, the method is not connected to the list anymore, so the value of this is undefined. The simplest fix is an arrow function that calls list.save(item). You can also use bind, which is a little shorter, but new developers find it harder to read. I prefer the arrow function, because it is the clearest option.
GRAMMAR: week 6

## S201 | Two equal signs or three? | library | javascript/basic
READ:
Ana, the reviewer of a pull request, left this comment: "Please use three equal signs here." The author, a new developer, asked why, and Ana gave this answer.

In JavaScript, you can compare values with two or three equal signs. With two, the language can change the type of one value first. That is why 0 == "" is true: the empty string becomes a zero. There is also a special rule: null == undefined is true. The rules are long, and the result is often unexpected.

With three equal signs, JavaScript compares the type and the value, and it does not convert anything. So 0 === "" is false, because a number is not a string. The result is easy to predict, and this prevents many small bugs.

Our team allows one exception. The check value == null is a short way to find null and undefined at the same time. In all other cases, the linter shows a warning.
Q: What does Ana say about two equal signs? | *The result is often unexpected | The linter cannot check them | They make the code much longer
Q: Why is 0 === "" false? | The empty string becomes a zero | *The two types are different | JavaScript ignores the empty string
Q: When does the team allow two equal signs? | To compare a number with a string | To change the type of a value | *To check for null and undefined
Q: What happens when a developer does not follow the team's rule? | The code stops with an error | *The linter shows a warning | Ana changes the line herself
WORDS: reviewer; unexpected; to predict; to prevent; warning
WRITE: A teammate writes == in a pull request. Write a polite review comment of 3 or 4 sentences. Say what to change and why. => Could you use three equal signs here, please? With two, JavaScript can change the type of one value first, so the result is sometimes unexpected. With three, it is easy to predict what the line does. This also prevents bugs with zeros and empty strings.
GRAMMAR: week 1

## S202 | The store that counts in cents | library | javascript/basic
READ:
Question from a student: I am building a small cart for my course. It adds 0.1 and 0.2, and the page shows 0.30000000000000004. What am I doing wrong?

Answer: You are not doing anything wrong, and JavaScript is not broken. Computers store numbers in binary, with only ones and zeros. Many decimals, like 0.1, have no exact form in binary, so JavaScript uses the closest number that it can store. The difference is tiny, and you usually do not notice it. But when you add two of these numbers, you sometimes end up with a strange result.

Many stores have a simple solution: they count in cents. In their code, a coffee does not cost 3.50 dollars. It costs 350 cents. These whole numbers are exact, so the calculation is accurate. The page divides by 100 only when it shows the price.

I work for an online store, and this week we are changing our old prices to cents. We are also writing a rule for discounts. For example, 350 cents with a 15 percent discount is 297.5 cents. Nobody can pay half a cent, so we always round the result.
Q: What does JavaScript use when a decimal has no exact form? | The same number without decimals | *The closest number it can store | The same amount, but in cents
Q: When does the page divide by 100? | *When it shows the price | When it adds two prices | When it saves the price
Q: What is the online store doing this week? | Giving customers a 15 percent discount | *Changing the old prices to cents | Building a cart for a course
Q: Why does the store round the price after a discount? | Whole dollars look better on the page | The difference is always tiny | *Nobody can pay half a cent
WORDS: to notice; to end up; calculation; accurate
WRITE: A teammate sees the total 0.30000000000000004 and thinks that JavaScript has a bug. Write a message of 3 or 4 sentences: say why it happens and what to do. => JavaScript is working correctly. It stores numbers in binary, and 0.1 has no exact form there, so you sometimes end up with a tiny difference. Please save the prices in cents, because a calculation with whole numbers is accurate. Divide by 100 only when you show the total to the user.
GRAMMAR: week 1

## S203 | One file, one job | library | javascript/intermediate
READ:
Hi team! Last week, helpers.js was split into four modules. It had 1,200 lines, and it was changed in almost every pull request, so we had conflicts all the time. From now on, each file has one job.

Everything about prices was moved to prices.js, and dates are handled in dates.js. Look at the sample: formatPrice is exported, so it can be imported by any other file. The constant CENTS_PER_DOLLAR is not exported. It stays in the scope of its module, and it cannot be seen from outside.

This helps us in two ways. First, a function that is not exported can be renamed safely, because it is not used anywhere else in the codebase. Second, the imports are checked before the code is run. If you import a name that does not exist, the mistake is found early, in your editor or when the app starts.

One warning: a module is executed only once, even if it is imported by twenty files. All of them share the same variables. On the server, one user's data must never be stored in a module variable, because it can be seen by the next user.

If you do not know which file a function belongs to, please ask before you create a new helpers.js.
CODE: From prices.js to cart.js
// prices.js
const CENTS_PER_DOLLAR = 100;

export function formatPrice(cents) {
  return "$" + (cents / CENTS_PER_DOLLAR).toFixed(2);
}

// cart.js
import { formatPrice } from "./prices.js";

formatPrice(350); // "$3.50"
Q: What was the problem with helpers.js? | It was imported by only one file | *It was changed in most pull requests | It was executed before the other files
Q: Which advantage does the note mention? | The code is downloaded much faster | Each developer works on only one file | *Some functions can be renamed safely
Q: What must never be stored in a module variable on the server? | *A user's data | A product's price | A function's name
Q: What should you do if you do not know where a function belongs? | Create a new file for it | *Ask the team about it | Put it in helpers.js
WORDS: to split; scope; to rename; codebase; to belong to
WRITE: Write a note for your team about a big file that you split into modules. Write 4 or 5 sentences: say what was changed, where things are now and one thing to remember. => Hi team, the file utils.js was split into three modules this morning. The functions for emails were moved to emails.js, and the ones for dates are in dates.js now. Two functions were renamed, so please check your imports. If a name is wrong, an error is shown when the app starts. Nothing else was changed in the codebase.
GRAMMAR: week 4

## S204 | A search box that waits | library | javascript/intermediate
READ:
debounce(callback, delay) takes a function and returns a new version of it that waits. If you call the new version many times without a pause, the callback runs only once, after the last call.

When to use it: when an event is triggered many times, but you need only the last value. A search box is a good example. If a user types the word coffee, there are six keystrokes. Without debounce, the page sends six requests, and five of them are useless.

How it works: The function that you get is a closure, so it remembers the timer. Each keystroke cancels the old timer and starts a new one. If the user presses another key before the delay ends, nothing is sent. When the user stops typing for 300 milliseconds, the callback runs with the last text.

How to choose the delay: If it is too short, you will still send too many requests. If it is too long, the search will feel slow. We tested two delays with real users: 500 milliseconds felt slow, but 300 felt fine.

Limits: Debounce does not control the order of the answers. Unless you cancel the old request, a slow answer can arrive late and replace the new results. Last month, one user typed coffee and saw the results for cof.
CODE: Search after 300 milliseconds
function debounce(callback, delay) {
  let timer;
  return (text) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(text), delay);
  };
}

const search = debounce(showResults, 300);

input.addEventListener("input", (event) => {
  search(event.target.value);
});
Q: Without debounce, how many of the six requests are useful? | *Only one | Five of them | All of them
Q: What happens if the user presses a key before the delay ends? | The callback runs with the old text | *The timer starts again from zero | The new key is not added to the text
Q: What did the tests with real users show? | A delay of 300 milliseconds was too short | *A delay of 500 milliseconds felt slow | Most users typed only six letters
Q: What did one user see last month? | The same results for every letter | An empty page after the last letter | *The results for only part of the word
WORDS: keystroke; delay; to trigger; closure; unless
WRITE: A designer asks why the search results do not appear after each letter. Answer in 3 or 4 sentences, and use if, when or unless. => The search box has a delay of 300 milliseconds. If you press another key before that time ends, the timer starts again. When you stop typing, the page sends only one request. If we remove the delay, every keystroke will trigger a request, and the search will be slower for everybody.
GRAMMAR: week 5

## S205 | The page that kept every timer | library | javascript/advanced
READ:
The delivery dashboard on our warehouse screen had been open for two days when it crashed. Somebody reloaded the page, and everything looked fine. However, two days later, it crashed again.

At first, we blamed the old computer, but Amara was not so sure. While the page was running, she recorded its memory usage. The line on the chart was going up slowly, although nobody was touching the screen.

Then she read the code and found the root cause. The page showed one delivery at a time, and every thirty seconds it moved to the next one. For each delivery, it started a timer that loaded new data in the background. However, nobody had written the code to stop it. After two days, more than five thousand timers were running, and each one kept its own delivery in memory.

The fix was one line: a call to clearInterval before the page moved to the next delivery. As a result, the dashboard has not crashed again. Since then, we have followed a simple rule: when you start a timer or add a listener, first write the line that stops or removes it.
Q: What did the team blame at first? | The new timers | *The old computer | The slow network
Q: What did Amara see when she recorded the memory usage? | It went up only when somebody used the screen | *It went up while nobody was touching the screen | It went down when the page showed a new delivery
Q: What was missing in the program? | *The code to stop each timer | A timer for each new delivery | The data of the next delivery
Q: What is the team's rule for a new timer? | Start it only in the background | Stop it after thirty seconds | *First write the line that stops it
WORDS: dashboard; to crash; to blame; root cause; in the background
WRITE: Write a short story of 4 or 5 sentences about a bug that appeared only after some hours or days. Use two linkers, for example however or as a result. => Our dashboard had worked well in every test. However, it crashed after a weekend on the big screen in the office. At first, we blamed the network, but the root cause was in our code. A timer was adding rows to the page in the background, and nobody had written the code to remove them. As a result, the page was using more memory every minute.
GRAMMAR: week 12

## S206 | A function that can pause | library | javascript/advanced
READ:
Today I learned that a function can pause. I was reading the script that sends our newsletter, and I saw a star after the word function. It was a generator, which I had never used before.

A generator does not return all its values together. It gives them one by one, with the keyword yield, to the loop that asks for them. After each value, the function pauses, but its variables do not disappear. When the loop asks again, the function continues from the line where it stopped.

Our script sends the newsletter in groups because of the email service, whose limit is 100 addresses per request. We have 40,000 customers. The old version created all 400 groups first, so it had to hold them in memory. The generator, which Priya added last month, makes each group only when the loop needs it. One night, the email service failed at group 12. The other 388 groups were never created, so we did not waste memory on them.

A generator can also describe an unlimited list, such as all the whole numbers: 1, 2, 3 and so on. An array, which must hold all its values, cannot do that.
CODE: One group at a time
function* groupsOf(size, list) {
  for (let i = 0; i < list.length; i += size) {
    yield list.slice(i, i + size);
  }
}

async function sendToAll(customers) {
  for (const group of groupsOf(100, customers)) {
    await sendNewsletter(group);
  }
}
Q: What was the writer reading that day? | The documentation of the email service | *The script that sends the newsletter | The list of all the customers
Q: What happens when the loop asks for the next value? | The function starts again from the top | *The function continues where it stopped | The function returns all its values
Q: Why were 388 groups never created? | The customers had left the list | *The email service failed at group 12 | The generator was too slow for them
Q: What did the old version of the script do? | *It held all the groups in memory | It sent one email in each request | It stopped after the first group
WORDS: to disappear; to hold; to fail; to waste; unlimited
WRITE: Write a "Today I learned" note for your team about something technical. Write 4 or 5 sentences, and use that, which, who or where two times. => Today I learned about generators, which are functions that can pause. A generator gives one value to the loop that asks for it, and then it waits. Its variables do not disappear, so it can continue from the same place. I want to use one in the export script, because we waste a lot of memory there. Priya is the person who showed me this, so ask her if you have questions.
GRAMMAR: week 7
`;

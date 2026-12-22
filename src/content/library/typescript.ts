export default String.raw`
## S111 | What TypeScript checks for you | library | typescript/basic
READ:
This week, Priya is moving our online store from JavaScript to TypeScript. TypeScript reads the code before anyone runs it. It checks that you use each value in the right way. For example, the formatPrice function needs a number. If someone passes a string, the editor underlines the mistake right away.

Priya does not write a type for every value. In the example, she writes only one type annotation: amount is a number. TypeScript cannot guess what people pass to a function, so it needs her help there. It infers the rest. It sees that toFixed returns a string, so result is a string, and the function returns a string too. When Priya hovers over label, the editor shows the type that TypeScript found.

The types help Priya while she is writing the code, but the browser never sees them. Browsers run JavaScript, so the build removes all the types. At runtime, nothing checks the value of amount. If the API sends the text "250" by mistake, TypeScript cannot see it, and the code fails on the line with toFixed.

Right now, Priya is looking at an error in another file. TypeScript says that the property totl does not exist. The cause is a typo: the real name is total. In plain JavaScript, the same line runs and gives undefined. Nobody notices until a customer sees a page without a price.
CODE: One type annotation is enough
function formatPrice(amount: number) {
  const result = amount.toFixed(2);
  return result + " MXN";
}

const label = formatPrice(250); // "250.00 MXN"
READ-CHECK: 2 | What does the editor show when Priya hovers over label? | It shows the type that TypeScript found, which is string.
Q: Why does Priya write a type for amount? | *TypeScript cannot guess what people will pass | TypeScript never infers the type of a number | The build needs that type to remove the others
Q: What is Priya doing right now? | She is removing the types from a file | *She is looking at a mistake in a name | She is writing a type for every value
Q: In plain JavaScript, when does someone notice the problem with totl? | When the code fails at runtime | When Priya hovers over the name | *When a customer sees the page
OPEN: Why does the browser never see the types? => Browsers run JavaScript, so the build removes all the types first. The types only help Priya while she is writing the code.
V: type annotation | anotación de tipo | a note in the code that says what kind of value a name can have | Every parameter in this file has a type annotation.
V: to infer | inferir, deducir | to decide that something is true, using the information that you have | TypeScript infers the type of a variable from its first value.
V: typo | error de dedo, errata | a small mistake in a word, for example a missing letter | There is a typo in the name of this property.
V: right away | de inmediato, enseguida | immediately, without waiting | I saw the error right away.
V: to hover over | pasar el cursor por encima de | to put the mouse pointer on something without clicking it | Hover over the name to see its type.
V: at runtime | en tiempo de ejecución | while the program is running | The build was fine, but the app failed at runtime.
ERR: TypeScript {check|checks} the code before you run it. // With he, she or it, add -s: checks
ERR: Right now, Priya {looks|is looking} at an error in the editor. // An action in progress right now: use the present continuous
ERR: This function {is needing|needs} a number, not a string. // Need is a state: use the present simple
ERR: What {means this error|does this error mean}? // The verb mean needs does here: What does it mean?
GAP: The type check usually ___ ten seconds, but today it is taking more than a minute. = takes, lasts, needs, finishes in, runs in | take
GAP: Can we talk later? At the moment, I ___ for a typo in the orders file. = am looking, am searching, am still looking, am still searching, am checking | look
GAP: TypeScript checks your code, but it ___ the values that the API sends at runtime. = does not check, doesn't check, never checks, cannot check, can't check, will not check, won't check, does not see, doesn't see, cannot see, can't see | check (negative)
GAP: ___ this function return a string? Yes, it does. = Does | do
SPEAK: explain | Diego, a developer who writes only plain JavaScript | a teammate who uses TypeScript every day | Diego opens one of your files and looks worried. He says: "This is a lot of extra work. Do I need to write a type for every variable?" | Explain what TypeScript checks, say when you write a type and when you do not, and tell him what happens to the types at runtime.
WRITE: Write a message to your team about a file that you are moving to TypeScript. Write 4 or 5 sentences: what you are doing now, what TypeScript checks and one mistake that it shows. => This morning I am moving orders.js to TypeScript. I write a type annotation for each parameter, and TypeScript infers the other types. It checks every call in the file, so I see the problems right away. One of them is a real bug: there is a typo in the name of a property, so the page does not show the total. I am fixing it now.
GRAMMAR: week 1

## S112 | Describe an object with an interface | library | typescript/basic
READ:
An interface is a description of an object. It lists the properties and gives the type of each one. Our hotel app has an interface for a booking, and many files use it. When you write your own interface, follow these three steps.

First, write the properties that every object must have. A booking must have an ID, a guest and the number of nights, so these three properties are required. If you forget the nights, the error says that the property is missing from your object but required in the Booking type. Add the value, and the error goes away.

Next, think about the values that some objects do not have. For example, not every guest writes a note. Put a question mark after the name of the property to mark it as optional. Now you can create a booking without a note. But be careful: the note can be undefined, so you need to check it before you use it.

Last, protect the values that must stay the same. Nobody should give a booking a new ID, so write readonly before that property. Keep in mind that this word works only in TypeScript. At runtime, the booking is a normal object, and other code can still change it.

One more piece of advice: do not mark a property as optional just to make an error disappear. If every booking needs a guest, the interface should say so.
CODE: The interface of a booking
interface Booking {
  readonly id: string;
  guest: string;
  nights: number;
  note?: string;
}

const booking: Booking = {
  id: "B-204",
  guest: "Amara",
  nights: 3,
};
READ-CHECK: 2 | What does the error say if you forget the nights? | It says that the property is missing from your object but required in the Booking type.
Q: Why does note have a question mark in the interface? | The app asks for it at the end | *Some guests do not write one | Its type is not decided yet
Q: What do you do in the second step? | Protect the values that never change | List the values that are required | *Find the values that can be missing
Q: What does readonly do when the code runs? | *It does nothing at that moment | It stops a change to the ID | It shows an error to the guest
OPEN: When is it a mistake to mark a property as optional? => It is a mistake when every object needs that value, like the guest of a booking. Do not use the question mark just to make an error disappear.
V: interface | interfaz (de TypeScript) | a description of the properties of an object and their types | The Booking interface has four properties.
V: required | obligatorio, requerido | that must be there; not optional | The name of the guest is required.
V: missing | faltante, que falta | not there, but it should be | The number of nights is missing.
V: question mark | signo de interrogación | the symbol ? | This sentence is a question, so it needs a question mark.
V: to mark (something) as | marcar (algo) como | to show with a word or a sign what something is | We mark the phone number as optional.
V: to keep in mind | tener en cuenta, tener presente | to remember something that is important for your task | Keep in mind that the note can be empty.
ERR: Every booking {musts|must} have a guest. // Modal verbs never take -s: must
ERR: You {don't can|can't} change a readonly property. // The negative of can is cannot or can't
ERR: {No mark|Don't mark} every property as optional. // Negative instruction: Don't + verb
ERR: You {need check|need to check} the note before you use it. // Need + to + verb: need to check
GAP: The ID is readonly, so you ___ give it a new value. = cannot, can't, must not, mustn't, should not, shouldn't, may not, are not able to, are not allowed to | can (negative)
GAP: The form has a new field, so you need ___ a property to the interface. = to add | add
GAP: Write a short note for the hotel, but ___ a password in it, because other people can read it. = do not write, don't write, never write, avoid writing, do not put, don't put, never put, do not save, don't save, do not leave, don't leave, do not include, don't include, do not type, don't type | write (negative)
GAP: It is a rule at the hotel: every booking ___ have a guest. = must, has to, needs to, should, ought to, shall | a modal verb for a rule
SPEAK: roleplay | Fatima, a mobile developer who is going to use your API | the backend developer who wrote the Booking interface | Fatima is building the screen that creates a booking. She knows the name of the interface, but she does not know which values she must send. | Tell her which properties are required, which one can be missing and which one she must not change, and answer her questions about the note.
WRITE: Write the rules for one object in your app, for example a task or a product. Write 4 or 5 sentences with must, can and do not. => The Task interface describes one card on our board. Every task must have a title and a status, because both are required. The due date can be missing, so we mark it as optional with a question mark. Do not change the ID after you create the task. Keep in mind that the date can be undefined, and check it before you show it.
GRAMMAR: week 2

## S113 | Check the value before you use it | library | typescript/intermediate
READ:
Our clinic app sends a reminder before each appointment. A patient's phone number has the type string | null, because some people do not give us one. This is a union type: the value can be a string, but it can also be null. If you call trim on this value, TypeScript refuses to accept the line, because null does not have that method.

A simple check solves the problem. If phone is null, the remind function returns "Send an email" and stops there. After that check, the only type that is left is string, so TypeScript treats phone as a string. This is called narrowing, because the list of possible types gets shorter. A check with typeof works in the same way: if typeof data is "string", data is a string inside the if block.

Data from outside is more difficult. The list of patients comes from a third-party service, and JSON.parse gives it the type any. If a value has the type any, TypeScript stops checking it. If the service renames a field tomorrow, our code will still compile, but the reminders will not work. Never take the data format for granted.

For data from outside, we use the unknown type. An unknown value can be anything too, but TypeScript does not let you use it unless you check its type first. That is the job of readPhone: it takes an unknown value and returns a string or null. If the service sends something strange, we will find the problem in one small function, not in ten different files.
CODE: From unknown data to a safe value
function readPhone(data: unknown) {
  if (typeof data === "string") {
    return data;
  }
  return null;
}

function remind(phone: string | null) {
  if (phone === null) {
    return "Send an email";
  }
  return "Send a text to " + phone.trim();
}
READ-CHECK: 2 | Why does TypeScript treat phone as a string after the check? | Because null is not possible there. The only type that is left is string.
Q: What does the remind function do when phone is null? | *It returns "Send an email" | It asks for the number again | It sends an empty string
Q: What will happen if the service renames a field and the data has the type any? | TypeScript will refuse the code | The field will change to null | *The reminders will not work anymore
Q: What does readPhone return? | An unknown value or null | *A string or null | A string or an error
OPEN: What is the difference between the any type and the unknown type? => Both types accept every value. With any, TypeScript stops checking the value. With unknown, you cannot use the value unless you check its type first.
V: union type | tipo unión | a type that allows several types for one value | A union type can include null.
V: narrowing | reducción de tipos (narrowing) | when a check leaves fewer possible types for a value | Thanks to narrowing, phone is a string here.
V: to refuse | negarse a, rechazar | to say that you will not do or accept something | Sam refused to merge the code without tests.
V: third-party | de terceros, externo | made or run by another company, not by yours | We use a third-party service for payments.
V: to treat (something) as | tratar (algo) como | to see something as a certain kind of thing, and act that way | We treat every warning as an error.
V: to take (something) for granted | dar (algo) por sentado | to believe that something is true or will not change, without checking it | We took the backups for granted, but nobody was testing them.
ERR: If the phone {will be|is} null, the app sends an email. // For a fact, use the present after "if": is
ERR: When the new data {will arrive|arrives}, we will check its type. // This "when" is not a question, so no will: arrives
ERR: You cannot use an unknown value {unless you don't check|unless you check} it first. // "Unless" already means "if not": unless you check = if you do not check
ERR: If the value is a string, you {will can|can} call trim on it. // Never "will can": say can, or will be able to
GAP: If the service ___ a number, readPhone returns null. = sends, returns, gives, provides, sends us, gives us, sends back | send
GAP: If you use the any type here, TypeScript ___ you about a typo. = will not warn, won't warn, does not warn, doesn't warn, is not going to warn, will not tell, won't tell, does not tell, doesn't tell, cannot warn, can't warn, will never warn, never warns | warn (negative)
GAP: The app sends a text message ___ the phone is null. In that case, it sends an email. = unless, except if, except when | one word: if not
GAP: If they rename this field tomorrow, the reminders ___. = will fail, are going to fail, may fail, might fail, could fail, will break, will stop, will stop working, will not work, won't work | fail
SPEAK: roleplay | Nadia, a teammate who used the any type for the data from a payment service | the reviewer of her pull request | Nadia wants to merge her pull request today. She says: "The service never changes, and it is faster to use the any type." You are worried about the data that comes from outside. | Explain with if and unless what will happen when the data changes, tell her how the unknown type works, and agree on one small change.
WRITE: A pull request uses the any type for data from an outside service. Write a review comment of 4 sentences, and use two conditionals with if or unless. => This data comes from a third-party service, so we should not take it for granted. If they rename a field, TypeScript will not warn us, because the type is any. Could you use the unknown type here and check the value with typeof? If all the checks are in one function, the rest of the code will be safe.
GRAMMAR: week 5

## S114 | How to stop copying types | library | typescript/intermediate
READ:
Kenji needed a function that returns the last item in a list. He wrote one for strings, and a week later he needed the same function for numbers. He did not want a second copy. He did not want to use the any type either, because then TypeScript would not know the type of the result.

The solution was a generic function, which is a function that works with many types. In the example, the T between the angle brackets is a type parameter. It is a placeholder for a type that comes later. When Kenji passes a list of strings, T becomes string, and the result is a string, or undefined if the list is empty. Whatever he passes, TypeScript knows the type of the result.

The interfaces in the project had the same problem. There was one for a product, but each screen needed a slightly different version of it. TypeScript has utility types, which make a new type from one that already exists. Omit removes the properties that you name. It is good for a form that creates a product, because a new product has no ID yet. Pick keeps only the properties that you name. Partial makes every property optional, which is useful for a function that changes only the price.

The best part came later. Lucía, whose team manages the warehouse, added a stock property to Product. NewProduct and ProductUpdate changed with it, because they are made from Product. ProductCard stayed the same, because Pick keeps only the name and the price. Nobody had to keep four types in sync by hand.
CODE: One function and three new types
function last<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

type NewProduct = Omit<Product, "id">;
type ProductCard = Pick<Product, "name" | "price">;
type ProductUpdate = Partial<NewProduct>;
READ-CHECK: 2 | What is T in the example? | It is a type parameter, which is a placeholder for a type that comes later.
Q: Why didn't Kenji want to use the any type? | *TypeScript would not know the result type | It works only with a list of strings | He would need one more function for each type
Q: Which type is good for a form that creates a product? | One that has only the name and the price | One where every property is optional | *One that does not have an ID
Q: Which type did not change when Lucía added stock? | NewProduct | *ProductCard | ProductUpdate
OPEN: What is the difference between Pick and Omit? => Pick keeps only the properties that you name. Omit removes the properties that you name and keeps the others.
V: type parameter | parámetro de tipo | a name, like T, for a type that is not known yet | This function has one type parameter, called T.
V: utility type | tipo de utilidad (utility type) | a built-in type that makes a new type from another one | Partial is a utility type.
V: placeholder | marcador de posición | a word or a symbol that you use until you have the real value | The word NAME is a placeholder in this message.
V: slightly | ligeramente, un poco | a little, but not much | The new version is slightly faster.
V: whatever | lo que sea que, cualquier cosa que | anything that; it does not matter what | Whatever you choose, tell the team.
V: to keep (something) in sync | mantener (algo) sincronizado | to make sure that two or more copies always have the same information | We keep the two lists in sync.
ERR: T is a placeholder {that it represents|that represents} another type. // Don't repeat the subject (it)
ERR: The properties that you {name them|name} stay in the new type. // Don't repeat the object (them)
ERR: The teammate {that her|whose} team manages the warehouse added a property. // For possession, use whose, not "that her"
ERR: Kenji never uses the any type, {that|which} hides the real type. // Extra information after a comma: use which, not that
GAP: Partial is a utility type ___ makes every property optional. = that, which | relative pronoun (thing)
GAP: The developer ___ wrote this generic function left a helpful comment. = who, that | relative pronoun (person)
GAP: This is the file ___ we keep the types that many screens share. = where, in which | relative word (place)
GAP: I renamed a type ___ name was not clear. = whose | relative word (possession)
SPEAK: explain | Chidi, a developer who joined the project this week | a teammate who knows the code well | Chidi found four interfaces that describe the same product. He wants to add a fifth one for a screen that shows only the name and the photo. | Explain why five copies are hard to keep in sync, show him what Omit, Pick and Partial do, and tell him which one he needs for his screen.
WRITE: Write a section for the team's guide about Partial, Pick and Omit. Write 4 or 5 sentences with that, which or whose. => Do not copy an interface when a screen needs a slightly different version. TypeScript has utility types, which make a new type from one that we already have. Pick keeps the properties that you name, and Omit removes them. Partial is for functions that change only some of the fields. This way, nobody has to keep two types in sync.
GRAMMAR: week 7

## S115 | One shape for each state | library | typescript/advanced
READ:
The first version of our orders screen kept its state in three separate values: isLoading, error and orders. Each value was simple, but together they allowed combinations that did not make sense. Nothing stopped the screen from having an error and a list of orders at the same time. If a second request failed, people would see a red message above the old orders, and they would not know if the orders were still correct.

In a design meeting, Amara asked, "What would happen if each state had its own shape?" The answer is a discriminated union. Every state is a separate object, and all of them share one property, status, which has a different value in each one. Only the error state has a message, and only the success state has orders. After you check status, TypeScript knows which other properties exist. The types rule out the strange combinations, so nobody needs to write a test for them.

The switch in the example has a default branch with a special job. The never type means that no value is possible. When the switch has a case for every state, nothing is left for the default branch, and the code compiles. Suppose that a teammate added a fourth state, "empty", and forgot to update the function. That state would not fit the never type, and the compiler would spot the problem immediately. This is called an exhaustive check.

A union is not always the answer. If a value could only be true or false, a boolean would be enough. But if we had to build this screen again, we would start with the union.
CODE: The state of the orders screen
type OrdersState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; orders: string[] };

function getText(state: OrdersState): string {
  switch (state.status) {
    case "loading": return "Loading...";
    case "error": return state.message;
    case "success": return state.orders.join(", ");
    default: {
      const missing: never = state;
      return missing;
    }
  }
}
READ-CHECK: 2 | Which property do all the states share? | They all share status, and its value is different in each state.
Q: What was wrong with the first version of the screen? | It showed the old orders before the new ones | *It could have an error and orders together | Each of its three values was hard to read
Q: What would happen if someone added "empty" and forgot to update the function? | *The compiler would show the problem | The function would return an empty text | The screen would use the default state
Q: What would the team do if it had to build the screen again? | Use a single boolean | Keep the three values | *Start with the union
OPEN: Why doesn't the team need a test for an error with orders? => The types rule out that combination. Only the success state has orders, so TypeScript would refuse an error state that has a list of orders.
V: discriminated union | unión discriminada | several object types that share one property, which has a different value in each one | The state of the screen is a discriminated union.
V: to make sense | tener sentido | to be clear and logical | An error with a list of orders does not make sense.
V: to stop (something) from | impedir que (algo pase) | to not let someone or something do an action | This check stops the app from crashing.
V: to rule out | descartar | to show or make sure that something is not possible | The test ruled out a problem with the network.
V: to spot | detectar, notar | to see something that is not easy to see | She spotted the mistake in two minutes.
V: exhaustive | exhaustivo | that includes every possible case | The guide has an exhaustive list of errors.
ERR: If the request {would fail|failed}, people would see a red message. // Not real: if + past → failed
ERR: If I were you, I {will replace|would replace} the three booleans with a union. // "If I were you" is not real: use would
ERR: What {you would do|would you do} if the API returned a new status? // In questions, would goes before you
ERR: I would suggest {to use|using} one object for each state. // Suggest + -ing: using
GAP: If the error state ___ a list of orders, people would not know if the list was correct. = had, also had, included, contained, showed, kept | have
GAP: If we used three booleans, the type ___ strange combinations. = would allow, would accept, would permit, would have, could allow, might allow | allow (second conditional)
GAP: ___ you mind adding a case for the empty state? = Would, Do | a polite question
GAP: What ___ happen if a teammate forgot one of the states? = would, could, might | will (not real)
SPEAK: interview | Grace, a senior engineer who is interviewing you for a frontend job | the candidate | Grace shows you a component with three values in its state: isLoading, error and data. She asks: "What could go wrong here, and how would you change it?" | Describe one combination that would not make sense, explain how you would model the states, and say what would happen if the team added a new state.
WRITE: A teammate keeps the state of a screen in three booleans. Write a polite review comment of 4 or 5 sentences: say what could go wrong and what you would do. => Thanks for working on this screen! I have one suggestion about the state. If the request failed after a refresh, isError and isSuccess could both be true, and that would not make sense. I would use a discriminated union with one object for each state, because it would rule out that combination. Would you mind trying it in this pull request?
GRAMMAR: week 11

## S116 | Types that are built from other types | library | typescript/advanced
READ:
Every form in our app has a second object, where its error messages are kept. At first, the type of that object was written by hand. When a field was renamed in the form, the old name was often left in the errors. The code still compiled, but the message was never shown to the user.

Today, that type is built from the form. FormErrors is a mapped type: it loops over the fields of a form, and one property is created for each of them. The question mark makes every property optional, because a correct field has no message. The value is always a string, even for age, which is a number in the form. The names are taken from the form rather than written twice. If a field is renamed, every file that still uses the old name shows an error.

A conditional type makes a choice, like the ternary operator in JavaScript. If the type on the left of extends fits the pattern on the right, the first branch is used. If not, the second one is used. In DataOf, the pattern is a function that returns a promise. The word infer gives a name to the type inside the promise, and that type is returned. With this helper, the type of the orders is taken from fetchOrders, the function that loads them.

These types should be used with care. A short one can be understood at a glance, but a long one is hard to read. TypeScript already has helpers like ReturnType and Awaited, which are built in the same way. The list of utility types should be checked before a new one is added to the code.
CODE: A mapped type and a conditional type
type FormErrors<Form> = {
  [Field in keyof Form]?: string;
};

type SignUp = { email: string; age: number };
type SignUpErrors = FormErrors<SignUp>;
// { email?: string; age?: string }

type DataOf<F> =
  F extends (...args: never[]) => Promise<infer Data>
    ? Data
    : never;

type Orders = DataOf<typeof fetchOrders>;
// fetchOrders returns Promise<Order[]>, so Orders is Order[]
READ-CHECK: 2 | Why is every property of FormErrors optional? | Because a correct field has no message.
Q: What happened at first when a field was renamed? | *The error kept the old name | The code stopped compiling | The message was shown twice
Q: What is the type of the error for age? | A number, as in the form | *A string, like all the others | The type that infer returns
Q: What does infer do in DataOf? | It checks that the promise is finished | It chooses one of the two branches | *It names the type inside the promise
OPEN: What should be checked before a new type is added to the code, and why? => The list of utility types should be checked first, because TypeScript already has helpers like ReturnType and Awaited. A long type is hard to read, so it is better to use one that already exists.
V: mapped type | tipo mapeado | a type that creates one property for each name in a list | Partial is a mapped type.
V: conditional type | tipo condicional | a type that chooses between two types | ReturnType is a conditional type.
V: to loop over | recorrer, iterar sobre | to do the same thing with every item in a list | The script loops over the files and renames them.
V: rather than | en lugar de, en vez de | instead of | We fixed the old helper rather than writing a new one.
V: helper | función o tipo auxiliar | a small piece of code that does one common job | This helper formats the dates.
V: at a glance | de un vistazo | with one quick look | You can see the errors at a glance.
ERR: The new type is {calculate|calculated} by the compiler. // Passive: is + past participle (calculated)
ERR: The names of the errors {take|are taken} from the form. // The names do nothing here: use the passive
ERR: The types {are disappeared|disappear} when the code is built. // "Disappear" has no passive: disappear
ERR: The first branch is {chose|chosen} when the pattern fits. // Choose → chosen (irregular)
GAP: Each time we use FormErrors, one property ___ by TypeScript for each field in the form. = is created, gets created, will be created, is made, is added, is generated, is defined, is built, is produced | create (passive)
GAP: Who wrote this helper? It ___ by Kenji last year. = was written, was created, was made, was added, was built | write (passive, past)
GAP: Long types should ___ in a short comment. = be explained, be described, be documented, be summarized, always be explained | explain (passive)
GAP: The types ___ to the browser, because the build removes them. = are not sent, aren't sent, are never sent, will not be sent, won't be sent, cannot be sent, can't be sent, do not get sent, don't get sent | send (passive, negative)
SPEAK: explain | Tomás, a teammate who has to change the DataOf type | the developer who wrote that type | Tomás opened the file and saw the word infer for the first time. He says: "I don't want to break anything. What is this type for?" | Explain what is checked by the type, what is returned in each branch and where the result is used in the app.
WRITE: Write the comment that goes above a mapped or conditional type, for a teammate who sees it for the first time. Write 4 or 5 sentences, and use the passive voice at least three times. => This mapped type is used by all our forms. It loops over the fields of a form, and one optional message is created for each of them. The names are taken from the form, so they are never written twice. Use this helper rather than a new interface when you build a form.
GRAMMAR: week 4

## S211 | Only three sizes are allowed | library | typescript/basic
READ:
This page explains the size property of our Button component.

There are three sizes: small, medium and large. Use medium in most places. Use small only inside a table, and use large only for the main action on a page.

You cannot write other values, because the type of size is not string. It is a union of three literal types, and each one allows only one exact value. If you make a typo and write "smal", the editor underlines it right away. You do not need to memorize the list. Type a quotation mark, and autocomplete shows you the three options.

Do not add a new size on your own. You must talk to the design team first. If they agree, add the value to the Size type and run the type check. The padding object needs one number for each size, so TypeScript tells you that one is missing. Add it, and then update this page.
CODE: The Size type and its padding
type Size = "small" | "medium" | "large";

const padding: Record<Size, number> = {
  small: 4,
  medium: 8,
  large: 16,
};
Q: When should you use the small size? | *Inside a table | In most places | For the main action
Q: What happens if you write "smal"? | The button uses the medium size | Autocomplete corrects the word | *The editor underlines the typo
Q: What must you do first if you need a fourth size? | Update the page about the button | *Talk to the people on the design team | Add a number to the padding object
Q: Why does TypeScript show an error after you add a size? | *One number is missing in padding | The design team has not agreed yet | The Size type allows only three values
WORDS: component; to allow; typo; autocomplete; missing
WRITE: Write the documentation for a property that accepts only a few values, for example a color, a language or a status. Write 4 or 5 sentences with instructions. => The status property of an order allows only three values: open, paid and canceled. Use open when you create an order. Change it to paid when the payment arrives. You must not write other words, and autocomplete shows you the right ones. If you need a new status, talk to the team first.
GRAMMAR: week 2

## S212 | The any type was hiding a bug | library | typescript/basic
READ:
Last month, a customer wanted three tickets for a concert. She typed 2 in the form, and then she pressed the plus button to add one more. The page showed 21 tickets and a huge total. She sent us a screenshot and asked for help.

Sam opened the function that adds one ticket. It had only one line of code. TypeScript did not show an error, so he looked for the bug in other files. After an hour, he noticed a small word next to the parameter: any.

That word was the problem. The value of a text field is always a string, even when it looks like a number. JavaScript concatenated "2" and 1, and the result was "21". TypeScript said nothing, because it does not check a value with the type any.

Sam replaced the any type with a real one, and the editor showed him the line with the mistake. He converted the text to a number, and the bug disappeared. Since that day, we have removed the any type from 30 places, and we have found two more bugs. We have also added a rule to the linter, so it shows a warning when someone uses that type.
CODE: The function with the bug
function addOne(item: any) {
  item.quantity = item.quantity + 1;
}
Q: How many tickets did the customer want? | Two | *Three | Twenty-one
Q: Why did Sam look in other files? | *TypeScript did not show an error | The screenshot was from another page | The function had too many lines
Q: Why was the result "21"? | The customer pressed the button twice | The form added the price to the quantity | *The code joined a string and a number
Q: What has the team done since that day? | It has changed the type of every form | *It has added a rule to the linter | It has found 30 more bugs
WORDS: huge; to notice; to concatenate; to disappear; linter
WRITE: Write a short story about a bug that you found in a project. Write 4 or 5 sentences: what happened, what the cause was and what has changed since then. => Two weeks ago, the total of an order was wrong. The code concatenated two strings, so 10 and 5 became 105. I noticed that the type of both values was any. I changed it to number, and TypeScript showed me where the strings came from. The bug has not come back since then.
GRAMMAR: week 3

## S213 | A function that checks the type | library | typescript/intermediate
READ:
Question from Mateo: I save the user's data in the browser and read it later with JSON.parse. I write "as User" at the end of the line, but my app still fails when the data comes from an older version. What am I doing wrong?

Answer from Ingrid: With "as User", you tell the compiler what you believe, and nobody checks it. What you need is a type guard, which is a function that looks at a value and returns true or false. The part that makes it special is the return type: "value is User". If the function returns true, TypeScript treats the value as a User.

Look at the check for null, which is easy to forget. In JavaScript, typeof null is "object", so the first check in the function is not enough.

There is one risk that surprises many people. TypeScript trusts your function. A guard that always returns true compiles without an error, and then you have the same problem again. Check every property that your code needs, and write a unit test with an object where one property is missing.

By the way, a guard also works with filter: items.filter(isUser) gives you a list that contains only users.
CODE: A type guard for a user
interface User {
  name: string;
  email: string;
}

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null
    && "name" in value && typeof value.name === "string"
    && "email" in value && typeof value.email === "string";
}
Q: Why does Mateo's app still fail? | *Nobody checks that the data is a User | JSON.parse cannot read an old object | The browser deletes the data too early
Q: Why is the check for null necessary? | Old data often contains null | JSON.parse returns null for a user | *typeof null is also "object"
Q: What can go wrong with a type guard? | *TypeScript believes a guard that is wrong | TypeScript refuses a guard with many checks | TypeScript uses the guard only with lists
Q: What does Ingrid suggest for the unit test? | A list that contains only complete users | *An object where one property is missing | A function that always returns true
WORDS: to treat (something) as; to trust; unit test; missing
WRITE: A new teammate asks what a type guard is. Answer in the team chat with 4 sentences, and use two relative clauses. => A type guard is a function that checks a value and returns true or false. Its return type, which looks like "value is User", tells TypeScript how to treat the value. Be careful, because TypeScript trusts the function even when a check is missing. That is why we write a unit test for every guard that we add.
GRAMMAR: week 7

## S214 | Strict mode, one folder at a time | library | typescript/intermediate
READ:
Message from Ana: Hi team! As you know, our web app still turns off strict mode in its config file. In TypeScript 6 and later, strict mode is on by default, and we are going to use it too. If we turn it on for the whole codebase today, we will see more than 900 errors. That is why we are going to do it one folder at a time.

On Monday, I am adding a second config file to the repository. It turns on strict mode, and it lists only the folders that are ready. From that day on, the pipeline will check every pull request with both config files.

We are starting with src/utils, because that folder does not import code from the others. TypeScript also checks the files that a folder imports, so the order is important. After that, each of us is going to take one folder per sprint. When your folder has no errors, add it to the new file.

You will see many errors about null. Please do not hide them with the any type. Marco and I are holding an open session on Thursday at 11, and we will look at the difficult ones together. I think we will finish in June. Thank you!
CODE: The second config file
{
  "extends": "./tsconfig.json",
  "compilerOptions": { "strict": true },
  "include": ["src/utils"]
}
Q: Why isn't the team changing everything today? | The pipeline is not ready for it | *There would be too many errors at once | Nobody has time before June
Q: Why is src/utils the first folder? | *It does not import from other folders | It has fewer errors than the others | It is the folder that Marco knows best
Q: What do you do when your folder has no errors? | *Add it to the new config file | Remove it from the old config file | Show it in the open session
Q: What is happening on Thursday? | Ana is adding the second file | The pipeline is checking all the folders | *Ana and Marco are helping with errors
WORDS: codebase; to turn off; pipeline; pull request; sprint
WRITE: Your team is going to make a big technical change in small steps. Write a message of 4 or 5 sentences: what you are going to do, when you are starting and what will change for the others. => Hi everyone! We are going to move our tests to a new tool, one folder at a time. I am starting with the login tests on Monday. During this sprint, the pipeline will run the old tests and the new ones, so you will not need to change your open pull requests. I will write again when the first folder is ready.
GRAMMAR: week 8

## S215 | Two IDs that look the same | library | typescript/advanced
READ:
Hi Andrés, thank you for this pull request. The code is clear, and the tests are good. I would like to suggest one change to removeMember, which takes the ID of a team and the ID of a user.

Today, both IDs are plain strings. If someone passed them in the wrong order, TypeScript would not complain, because any string fits in both places. The query would probably find nothing, but in the worst case it would remove the wrong person. A type alias (type UserId = string) would not help, because it is only another name for string.

Could we use branded types? They add a mark to a string, and that mark exists only in TypeScript. With the two types below, the compiler would see two different kinds of ID, and it would refuse the wrong order. At runtime, nothing would change: the IDs would still be normal strings.

There is a small cost. We would need a function like toUserId for each kind of ID, and we would have to call it wherever an ID enters the app. I would not do this for all our strings, only for the IDs that often go together. This is not a blocker, so if you preferred to do it later, I would approve the pull request today.
CODE: Two branded types
type TeamId = string & { readonly brand: "TeamId" };
type UserId = string & { readonly brand: "UserId" };

function toUserId(text: string): UserId {
  if (!text.startsWith("user_")) {
    throw new Error("This is not the ID of a user");
  }
  return text as UserId;
}

function removeMember(team: TeamId, user: UserId) {
  // ...
}
Q: What would the query probably do if someone passed the IDs in the wrong order? | It would remove the whole team | *It would find nobody to remove | It would remove the wrong person
Q: Why wouldn't a type alias help? | *It is only a second name for string | It would change the IDs at runtime | It works with only one ID at a time
Q: What is the cost of branded types? | The IDs would use more memory | *The team would need a few more functions | The queries would be a little slower
Q: What would the reviewer do if Andrés preferred to wait? | Write the two branded types for him | Close the pull request for now | *Approve the pull request anyway
WORDS: to complain; to fit; to refuse; at runtime; blocker
WRITE: Write a polite review comment about two values that are easy to confuse, for example a price and a quantity. Write 4 or 5 sentences: what would happen and what you would suggest. => Thanks for the clear code! I have one question about the addItem function. The price and the quantity are both numbers, so TypeScript would not complain if someone passed them in the wrong order. Could we pass one object with two properties instead? This is not a blocker, and I would be happy to help with the change.
GRAMMAR: week 11

## S216 | Exact types without losing the check | library | typescript/advanced
READ:
Note for the team. We have used three ways to write the type of our routes, and some are better than others. Here is a short comparison.

The oldest way is a type annotation: Record<string, Route>. It is the easiest to read, but the type is less exact than the object. TypeScript checks every route and then forgets the names. As a result, a typo like routes.ordres gives no error.

The second way is to add "as const" at the end. It makes every property read-only, and it gives the most exact types: the path of orders is "/orders", not just a string. However, nothing checks the shape of the object. If you write atuh instead of auth, the error appears in another file, or it does not appear at all.

The newest way is the satisfies operator, which is stricter than "as const" and more exact than an annotation. It checks each route, and it also keeps the names, so TypeScript spots both typos. Its weak point is that the path is a general string again.

For values that never change, the best option is to use the last two together, as in the example. For a small object that changes often, an annotation is still good enough, and it is simpler.
CODE: The exact types and the check together
type Route = { path: string; auth: boolean };

const routes = {
  home: { path: "/", auth: false },
  orders: { path: "/orders", auth: true },
} as const satisfies Record<string, Route>;

// routes.orders.path has the type "/orders"
// routes.ordres is an error
Q: Which way is the easiest to read? | The satisfies operator | *The type annotation | The last two together
Q: What is the problem with "as const" alone? | It does not keep the exact path of a route | It does not stop changes to the properties | *It does not check the shape of the object
Q: What do you lose if you use only satisfies? | *The exact type of each path | The names of all the routes | The check of each property
Q: When is an annotation still good enough? | When the values never change | When two files share an object | *When a small object changes often
WORDS: route; type annotation; typo; read-only; to spot
WRITE: Compare two ways to do the same thing in your code: two tools, two patterns or two types. Write 4 or 5 sentences with comparatives for the team's notes. => We have two ways to write the type of our colors. A type annotation is easier to read, but it is less exact than satisfies. With satisfies, the editor spots more mistakes, for example a typo in the name of a color. For colors that never change, the best option is satisfies with "as const", because every property is read-only. For a small object, the annotation is good enough.
GRAMMAR: week 6
`;

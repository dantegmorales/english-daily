export default String.raw`
## S121 | Lists, keys and empty states | library | react/basic
READ:
Many screens show a list: orders, messages, tasks or products. In React, you do not write each item by hand. You keep the data in an array. Then you use map to turn each object into a piece of JSX. In the example, each task becomes one list item.

Every item in the list needs a key. A key is a small label: a string or a number. When the list changes, React uses the keys to keep track of the items. It can match each row on the screen with the right task. A key must be unique in its list, and it must stay the same in every render. If your data comes from a database, use the id of the row.

Without keys, React shows a warning in the console. If you use the array index as the key, the warning goes away, but the problem does not. An index is only a position. Imagine that each task has a field for a note. You type "Ask Ana" next to the first task, and then you delete that task. The second task moves up and gets index 0. Now your note appears next to the wrong task. With the task id as the key, the note disappears together with its task. Use the index only when the list never changes.

You should also think about empty lists. An empty array is not an error, so React shows nothing, and the user sees a blank space. Some of our new users thought that the app was still loading. Check the length first and return an empty state. A good empty state says what is missing and what the user can do next.
CODE: A list with keys and an empty state
function TaskList({ tasks }) {
  if (tasks.length === 0) {
    return <p>No tasks yet. Add your first one.</p>;
  }
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  );
}
READ-CHECK: 2 | What are the two rules for a key? | It must be unique in its list, and it must stay the same in every render.
Q: What does React use the keys for? | To sort the items on the screen | *To know which item each row belongs to | To count the items after each render
Q: With the index as the key, what goes wrong when you delete the first task? | The wrong task disappears from the list | The second task loses its title | *A note appears next to the wrong task
Q: What did some new users think when they saw a blank space? | *The app was still loading | The app did not work anymore | Somebody deleted their tasks
OPEN: What should a good empty state tell the user? => It should say what is missing and what the user can do next. For example: No tasks yet. Add your first one.
V: to turn (something) into | convertir (algo) en | to change something so that it becomes a different thing | This function turns a date into text.
V: to keep track of | llevar el control de, dar seguimiento a | to always know where something is or how it changes | I use a board to keep track of my tasks.
V: unique | único | different from all the others in the group | Every order has a unique number.
V: to match | relacionar, emparejar | to connect two things that belong together | Match each payment with its invoice.
V: blank | en blanco, vacío | with nothing written or shown on it | Leave the last field blank.
V: empty state | estado vacío (pantalla sin datos) | what a screen shows when there is no data yet | The empty state has a button to create a project.
ERR: Each key must {to be|be} unique in its list. // After must: the verb without to
ERR: A key {cans|can} be a string or a number. // Modal verbs never take -s
ERR: {Not use|Do not use} the index as the key in a list that changes. // Negative instruction: do not + verb
ERR: You {need check|need to check} the length of the array first. // After need: to + verb
GAP: Please ___ use the index as the key in this list. = do not, don't, never | a negative instruction
GAP: The key of a task must ___ the same in every render. = be, stay, remain | the base form of "is"
GAP: "___ I use the index here?" "Yes, you can. This list never changes." = Can, Could, May | look at the verb in the reply
GAP: This is a rule: two items in the same list ___ have the same key. = must not, mustn't, cannot, can't, should not, shouldn't, must never, should never | must (negative)
SPEAK: explain | Amara, a backend developer who is learning React | a frontend developer who helps her | Amara deletes the first task in her list, and her note appears next to another task. She uses the array index as the key. When she deletes all the tasks, the page is blank. | Explain why the note is in the wrong place, tell her which key she should use, and say what the page must show when the list is empty.
WRITE: A teammate uses the index as the key in a list of tasks. Write a review comment of 4 sentences. Say what can go wrong and what to change. => Please do not use the index as the key here, because users can delete tasks. When a task disappears, React can match a row with the wrong task. You should use the task id, because it is unique and never changes. You also need to add an empty state, so new users do not see a blank page.
GRAMMAR: week 2

## S122 | A sign-up form with controlled inputs | library | react/basic
READ:
This week, Kenji is building a sign-up form for a newsletter. It has one email field and one button. The field is a controlled input. This means that its text lives in the state of the component, and React decides what the field shows.

A controlled input needs two props. The value prop tells the field what to show. The onChange prop is a function, and React calls it each time the user types or deletes a letter. In the example, handleChange saves the new text in state and clears the old error. Then React renders the form again. If you forget onChange, the field looks broken: the user types, but the text does not change.

By default, the browser sends the data and loads the page again when the user submits a form. Kenji does not want that, so handleSubmit calls preventDefault first. Then it checks the email. If there is no @ in the text, the function saves nothing and shows an error.

The position of the error is important, too. Kenji puts it right next to the field, because the user is looking at that part of the screen. He also keeps the text in the field. This way, the user can correct one letter and does not have to type the whole address again.
CODE: The state controls the field
function handleChange(event) {
  setEmail(event.target.value);
  setError('');
}
function handleSubmit(event) {
  event.preventDefault();
  if (email.includes('@')) save(email);
  else setError('Please enter a valid email.');
}

<form onSubmit={handleSubmit}>
  <label htmlFor="email">Email</label>
  <input id="email" value={email} onChange={handleChange} />
  {error && <p>{error}</p>}
  <button>Sign up</button>
</form>
READ-CHECK: 2 | What does handleChange do each time the user types? | It saves the new text in state and clears the old error.
Q: What happens if a controlled input has no onChange? | The error appears after each letter | The form saves an empty email | *The text does not change when you type
Q: How does handleSubmit check the email? | It sends a code to the address | *It looks for an @ in the text | It compares the text with other emails
Q: Why does Kenji put the error next to the field? | *The user is already looking there | There is no space at the top of the page | The button is far from the field
OPEN: What happens when the email is not valid? => The function saves nothing and shows an error next to the field. The text stays there, so the user can correct it.
V: controlled input | input controlado | a form field that gets its text from the state of a component | A controlled input always shows the value in state.
V: to submit | enviar (un formulario) | to send a form after you fill it in | You can submit the form with the Enter key.
V: to clear | borrar, limpiar | to remove what is in a place, so that it is empty again | Please clear the search box before you start.
V: right next to | justo al lado de | very close to something, with nothing between the two | Her desk is right next to mine.
V: by default | por defecto, de forma predeterminada | in the normal way, if nobody chooses another option | By default, the table shows ten rows, but you can change it.
V: to type | escribir (con el teclado), teclear | to write with a keyboard | I type faster on my laptop than on my phone.
ERR: A controlled input {need|needs} two props: value and onChange. // It: add -s → needs
ERR: Right now, the user {looks|is looking} at the email field. // Right now: use the present continuous
ERR: By default, the browser {is loading|loads} the page again when the user submits a form. // By default = the normal behavior: use the present simple
ERR: After preventDefault, the browser {don't load|doesn't load} the page again. // It: doesn't + base verb
GAP: The value prop ___ the field what to show. = tells | tell
GAP: Kenji can't join the call now. He ___ the form with Priya. = is testing, is still testing | test
GAP: "___ the form send the data without an @?" "No, it doesn't." = Does | a form of do
GAP: Kenji ___ the page to load again, so he calls preventDefault. = does not want, doesn't want | want (negative)
SPEAK: roleplay | Priya, a designer who is testing your form | the developer who is building the form | Priya types an email without an @ and clicks the button. The error appears at the top of the page, and she does not see it. | Ask her what she sees, explain where the error appears now, and tell her what you are changing today.
WRITE: Write a message for your team about a form that you are building. Write 4 sentences. Say how it works and what you are doing today. => I am building the sign-up form this week. Each field is a controlled input, so its text lives in state. When the user submits the form, we check the email and show any error right next to the field. Today I am testing the form with very long email addresses.
GRAMMAR: week 1

## S123 | An effect and its cleanup function | library | react/intermediate
READ:
Most of the code in a component calculates what to show. Sometimes, though, a component has to work with something outside React: a server, a timer or a browser event. That is the job of an effect. An effect runs after React updates the page, and it runs again when one of its dependencies changes.

The example shows an order on a map. The effect opens a connection that sends the position of the driver. It also returns a cleanup function, which closes that connection. If the user picks another order, React runs the cleanup function for the old order first, and then it runs the effect for the new one. When the user closes the map, React runs the cleanup one last time.

If you forget the cleanup function, nothing looks wrong at first. But when the user picks another order, the old connection stays open. After five orders, there are five open connections. The map still receives the positions of orders that are no longer on the screen, so it jumps from one driver to another. Strict Mode helps you find this bug early. In development, it runs the effect twice when the map first appears, with the cleanup in between. If you see two open connections for one order, the cleanup function is missing.

Many effects are not necessary. If you can calculate a value from props or state, do it while the component renders. If something happens because the user clicks a button, put the code in the click handler. You do not need an effect unless your component has to stay connected to something outside React.
CODE: Follow one order on a map
function DeliveryMap({ orderId }) {
  const [position, setPosition] = useState(null);

  useEffect(() => {
    const connection = followOrder(orderId, setPosition);
    return () => connection.close();
  }, [orderId]);

  return <CityMap position={position} />;
}
READ-CHECK: 2 | When does React run the cleanup function one last time? | When the user closes the map.
Q: The user picks another order. What happens to the connections? | The new one opens, and then the old one closes | *The old one closes, and then the new one opens | The old one stays open and receives the new order
Q: What does the map do if the old connections stay open? | *It jumps from one driver to another | It keeps the position of the first driver | It shows the new order without a driver
Q: What does the connection in the example send? | The address of the customer | The price of the new order | *The position of the driver
OPEN: When is an effect not necessary? Give the two cases from the text. => You do not need an effect if you can calculate the value while the component renders. You do not need one for a button click either, because that code goes in the click handler.
V: cleanup function | función de limpieza | code that stops or closes what an effect started | The cleanup function stops the timer.
V: to pick | elegir, escoger | to choose one thing from a group | Pick the color that you like.
V: no longer | ya no | not now, but it was true in the past | We no longer use that library.
V: one last time | una última vez | once more, and never again after that | Let's check the numbers one last time before we send the report.
V: in between | en medio, entre una cosa y otra | in the time or the space that separates two things | I have two meetings with a short break in between.
V: to stay | quedarse, permanecer | to continue in the same place or in the same condition | The door stays open in summer.
ERR: If you {will forget|forget} the cleanup function, the connection stays open. // A condition with if: present simple, not will
ERR: When the user {will pick|picks} another order, React closes the old connection. // When is not a question here: present simple, not will
ERR: You do not need an effect {unless you don't connect|unless you connect} to something outside React. // Unless already means "if not"
ERR: If we do not fix this today, the server {has|will have} more open connections tomorrow. // A result in the future: will + verb
GAP: React will run the cleanup one last time when the user ___ the map. = closes, has closed | close
GAP: If an effect ___ a cleanup function, the old connection stays open. = does not return, doesn't return, does not have, doesn't have, never returns | return (negative)
GAP: The old connection will stay open forever ___ you write a cleanup function. = unless | except if, in one word
GAP: I am sure that if we merge this today, users ___ two drivers on the map tomorrow. = will see, are going to see | see
SPEAK: roleplay | Sam, a teammate who wrote the delivery map | the reviewer of his pull request | Sam's effect opens a connection for each order, but it does not return a cleanup function. He says that the map works well on his laptop. | Explain what will happen if the user looks at five orders, tell him how Strict Mode shows the problem, and ask him to add the cleanup function.
WRITE: Write a rule for your team's guide: when do we write an effect, and what must it return? Write 4 sentences. => Write an effect if your component connects to something outside React. When the effect opens a connection or starts a timer, it must return a cleanup function. If you forget it, the old connection stays open after the user picks another order. You do not need an effect if you can calculate the value while the component renders.
GRAMMAR: week 5

## S124 | Share logic with hooks and values with context | library | react/intermediate
READ:
Our online store has a menu and a filter panel, and both of them open and close. When two components need the same logic, you can move it into a custom hook. This is a function that calls other hooks and whose name starts with "use".

The hook in the example, useToggle, keeps one value. It returns that value and a function that changes it. Each component that calls the hook gets its own state. When the user opens the menu, the filter panel, which uses the same hook, stays closed. The hook shares the logic, not the value itself.

Sometimes many components need the same value. In our store, every price needs the currency that the user picked in the header. You can pass it down as a prop, but then the components in the middle receive a prop that they never use.

Context solves this problem. The component that owns the value wraps the page in a provider. Any component inside the provider can read the value with useContext, no matter how deep it is. When the user picks another currency, React re-renders every component that reads it.

Context is not always the best choice, though. When two components are close to each other, a prop is easier to follow. That is why our cart still passes the total down to the Pay button as a prop.
CODE: One hook and one context
function useToggle() {
  const [isOn, setIsOn] = useState(false);
  const toggle = () => setIsOn((on) => !on);
  return [isOn, toggle];
}

const CurrencyContext = createContext('USD');

// The store wraps the page in a provider:
// <CurrencyContext value={currency}> ... </CurrencyContext>

function Price({ amount }) {
  const currency = useContext(CurrencyContext);
  return <span>{amount} {currency}</span>;
}
READ-CHECK: 2 | What does useToggle share, and what does it not share? | It shares the logic. It does not share the value: each component has its own state.
Q: The user opens the menu. What happens to the filter panel? | *It stays closed and keeps its own state | It opens too and uses the state of the menu | It stays closed until the menu closes
Q: According to the text, what is the problem if you pass the currency down as a prop? | The header has to know the amount of every price | The prices are rendered again too often | *Some components get a prop they never use
Q: How does the Pay button get the total? | It reads the total from a context | *It receives the total as a prop | It gets the total from a custom hook
OPEN: How does a price read the currency with context? => The component that owns the currency wraps the page in a provider. Any price inside it can read the value with useContext, no matter how deep it is.
V: custom hook | hook personalizado | a function that you write to share React logic between components | We wrote a custom hook for the search.
V: to wrap | envolver | to put one thing around another | She wrapped the gift in blue paper.
V: no matter how | sin importar qué tan | it is not important if something is big, small, easy or difficult | You can always ask me, no matter how small the question is.
V: currency | moneda, divisa | the kind of money that a country uses | The peso is the currency of Mexico.
V: to pass (something) down | pasar (algo) hacia abajo, a los componentes hijos | to give something to the next level below | The parent passes the color down to each button.
V: itself | en sí, en sí mismo | the thing that you name, and not something related to it | The idea itself is good, but the plan is not ready.
ERR: We have a hook {who|that} opens and closes the menu. // For things: that or which, not who
ERR: useToggle returns a function that {it changes|changes} the value. // After "that", do not repeat the subject
ERR: The component {what|that} owns the value wraps the page in a provider. // After a noun: that, not what
ERR: A custom hook is a function {that its name|whose name} starts with "use". // Possession: whose + noun
GAP: The header is the place ___ the user picks the currency. = where, in which | relative word for a place
GAP: Nadia is the teammate ___ wrote this hook. = who, that | relative word for a person
GAP: The filter panel, ___ uses the same hook, stays closed. = which | relative word for a thing, after a comma
GAP: Price is a component ___ reads the currency. = that, which | relative word for a thing
SPEAK: conversation | Marco, a React developer from another company | a React developer at the same event | You meet Marco during the coffee break of a React event. He asks how your team shares logic and data between components. | Describe a custom hook that your team uses, explain when you prefer context to a prop, and ask Marco about his team.
WRITE: Write the documentation of a custom hook that you use at work. Write 3 or 4 sentences. Say what it does and which components can use it. => useCurrency is a custom hook that returns the user's currency. It reads a context, so you do not need to pass the value down. You can call it in any component that shows a price, no matter how deep it is. The hook does not change the price itself.
GRAMMAR: week 7

## S125 | From a state change to the screen | library | react/advanced
READ:
An update in React has three steps. First, a render is triggered, usually by a change in state. Then the component is called, and it returns a new description of its part of the screen. Finally, the differences are applied to the DOM. This step is called the commit. If nothing is different, the DOM is not touched.

Before the commit, the new elements are compared with the ones from the last render. If an element has the same type and the same position, React assumes that it is the same component, and its state is preserved. If the type is different, the old component is thrown away, and its state is lost.

This rule surprised us on our admin page. A user edited the phone number of one customer and then selected another customer before the change was saved. The same form was rendered in the same position, so the old phone number was still there. It could easily be saved for the wrong person. The bug was fixed with one line: now the customer ID is used as the key. When the key changes, a new form is created from scratch.

By default, whenever a component is rendered, the components inside it are rendered too. For years, developers avoided this extra work by hand, with memo, useMemo and useCallback. Today, that optimization can be done by React Compiler, a tool that you add to your build. Components and values are memoized, so the last result is used again if the inputs are the same. Keys are still your job, because the compiler cannot know that two customers need two forms.
CODE: A new customer, a new form
function CustomerPage({ customer }) {
  return (
    <EditForm
      key={customer.id}
      customer={customer}
    />
  );
}
READ-CHECK: 2 | What happens to the state if the type of the element is different? | The old component is thrown away, and its state is lost.
Q: What happens during the commit? | The component is called again | The new elements are compared with the old ones | *The differences are applied to the DOM
Q: What did the user do before the change was saved? | Closed the admin page | *Selected another customer | Edited a second phone number
Q: What can React Compiler not do for you? | *Decide that two customers need two forms | Reuse the values whose inputs stay the same | Skip the components that did not change
OPEN: How was the bug on the admin page fixed? => The customer ID is now used as the key of the form. When the key changes, the old form is thrown away, and a new one is created from scratch.
V: to assume | suponer, dar por hecho | to think that something is true without checking it | I assumed that the meeting was at ten, but it was at nine.
V: from scratch | desde cero | from the beginning, without using anything from before | We did not keep the old code. We wrote the new app from scratch.
V: to memoize | memoizar | to save a result and use it again when the inputs are the same | We memoize the total, so React does not calculate it again.
V: to preserve | conservar | to keep something as it is, so that it is not lost | We preserved the old links after the redesign.
V: to throw away | tirar, desechar | to put something in the trash because you do not need it | The milk was old, so I threw it away.
V: whenever | cada vez que | every time that something happens | Whenever I call her, she is in a meeting.
ERR: The differences {are apply|are applied} to the DOM during the commit. // Passive: be + past participle
ERR: The old form is thrown away {for|by} React when the key changes. // In the passive, "by" shows who does the action
ERR: The new elements {compared|are compared} with the old ones. // The passive needs a form of be
ERR: Both forms {was|were} rendered in the same position. // Two forms: were, not was
GAP: When the key changes, a new form ___ from scratch. = is created, will be created, gets created | create (passive)
GAP: The bug on the admin page ___ last week. = was fixed, got fixed | fix (passive)
GAP: If nothing is different, the DOM ___. = is not touched, isn't touched, will not be touched, won't be touched, does not get touched, doesn't get touched | touch (passive, negative)
GAP: The wrong phone number could ___ for the new customer. = be saved, have been saved, get saved | save (passive)
SPEAK: interview | Lucía, a tech lead who is interviewing you | a candidate for a React job | Lucía wants to know if you understand how React updates the screen. She also describes a form that keeps the old data when another customer is selected. | Explain the three steps of an update, say why the old data is preserved, and tell her how a key fixes the form.
WRITE: Write the description of the pull request that fixes the customer form. Write 4 sentences. Say what the bug was, why it happened and how it was fixed. => The phone number of one customer was shown in the form of another customer. The form was rendered in the same position, so React assumed that it was the same component, and its state was preserved. Now the customer ID is used as the key. Whenever another customer is selected, a new form is created from scratch.
GRAMMAR: week 4

## S126 | Send less JavaScript and show content sooner | library | react/advanced
READ:
In a classic React app, the browser does most of the work. It downloads the code of the components, runs it and then asks an API for the data. The more components you add, the more JavaScript each user downloads. On a cheap phone with a slow connection, the wait is much longer than on your laptop.

Server Components move part of that work to another place. They run on a server, or once when the app is built, and only their result is sent to the browser. Think of a product page with a long description. The code that formats the description stays on the server. The only component that sends its code to the browser is the "Add to cart" button, which is a Client Component. The user sees the same content with much less JavaScript.

With streaming, the page does not arrive all at once. The product data comes from a fast database, but the reviews come from a slower service. Without streaming, the fastest part waits for the slowest one. In the example, the reviews are inside Suspense, which shows a fallback until they are ready. The server sends the rest of the page first, so the user sees the product sooner. The reviews arrive later, in the same response, and take the place of the fallback.

There is a trade-off. Server Components cannot use state or click handlers, and in practice you need a framework that supports them. For an internal tool with few users, a simpler setup is often better. For a public page with a lot of text, less JavaScript makes a bigger difference.
CODE: The product first, the reviews later
async function ProductPage({ id }) {
  const product = await getProduct(id);
  return (
    <main>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <AddToCart productId={id} />
      <Suspense fallback={<p>Loading the reviews...</p>}>
        <Reviews productId={id} />
      </Suspense>
    </main>
  );
}
READ-CHECK: 2 | Where does a Server Component run? | It runs on a server, or once when the app is built. Only its result is sent to the browser.
Q: Which part of the product page sends its code to the browser? | The formatted description | *The "Add to cart" button | The name of the product
Q: Why do the reviews arrive later than the product? | *They come from a slower service | The user has to scroll down first | They need the code of the button
Q: For which app is a simpler setup often better? | A public page with a lot of text | A store with many slow services | *An internal tool with few users
OPEN: What is the trade-off of Server Components? => The browser downloads less JavaScript. But Server Components cannot use state or click handlers, and in practice you need a framework that supports them.
V: trade-off | costo, sacrificio (ganas una cosa y pierdes otra) | a situation where you lose one good thing to get another one | The trade-off is clear: the app is faster, but it uses more memory.
V: fallback | contenido provisional, alternativa | what you show or use when the first option is not ready | We show a gray box as a fallback while the chart loads.
V: to support | ser compatible con, soportar (en software) | to be able to work with a technology or a format | Old browsers do not support this image format.
V: sooner | antes, más pronto | earlier, after a shorter wait | If we start now, we will finish sooner.
V: all at once | todo de una vez | everything together, at the same moment | Please do not ask me everything all at once.
V: to make a (big) difference | marcar una (gran) diferencia | to change a situation in an important way | A good title makes a big difference.
ERR: The new page sends {fewer|less} JavaScript to the browser. // JavaScript is uncountable: less, not fewer
ERR: The reviews are {more slow|slower} than the product data. // Short adjective: add -er
ERR: The new page is faster {that|than} the old one. // Comparison: than, not that
ERR: Of all our services, this is the {more|most} expensive one. // One in a group of many: the most
GAP: The new page is lighter: the browser downloads ___ files than before. = fewer, far fewer, a lot fewer, many fewer | few (comparative)
GAP: The wait is ___ on a cheap phone than on a new laptop. = longer, much longer, a lot longer, far longer | long
GAP: The reviews come from the ___ service of all. = slowest | slow
GAP: How ___ JavaScript does this page send? = much | the question asks for an amount
SPEAK: roleplay | Omar, the product manager of an online store | a frontend developer on his team | Many customers with cheap phones leave the product page before it loads. Omar has heard about Server Components and wants to know if they can help. | Explain why the page will need less JavaScript with Server Components, say what customers will see sooner, and tell him about one trade-off.
WRITE: Write a message for your team about the new product page. Write 4 sentences. Compare it with the old one and mention one trade-off. => The new product page sends much less JavaScript than the old one, because the code that formats the description stays on the server. Customers see the product sooner, and the reviews arrive a little later. This makes a big difference on cheaper phones. There is one trade-off: Server Components cannot use state, so the cart button is still a Client Component.
GRAMMAR: week 6

## S221 | Why does my page show a 0? | library | react/basic
READ:
Question from Lucía: I am building the cart page for a small store. The page shows how many products are in the cart. When the cart is empty, I expect a blank space, but I see a 0. What am I doing wrong?

Answer from Sam: You are using count && before the message. When the value on the left is falsy, this operator returns that value, and 0 is falsy. React ignores false, null and undefined, but it does not ignore numbers. That is why the 0 appears on the screen.

There are two ways to fix it. The first one is to write count > 0 && before the message. Now the value on the left is true or false, and React does not show false.

The second one is the conditional operator, with a question mark and a colon. I prefer it here. If there are products, the page shows the number. Otherwise, it shows an empty state, because a user who sees nothing might think that the page is broken.
CODE: The bug, and the version that I prefer
// Shows a 0 when the cart is empty
{count && <p>Products in your cart: {count}</p>}

// Shows one message or the other
{count > 0
  ? <p>Products in your cart: {count}</p>
  : <p>Your cart is empty.</p>}
Q: Why does the 0 appear on the screen? | React cannot compare a number with && | React changes an empty value into 0 | *React ignores false, but not numbers
Q: What does Lucía expect to see when the cart is empty? | *A blank space | A short message | The number 0
Q: What do Sam's two solutions have in common? | They show a message for an empty cart | *They compare the count with 0 | They use a question mark and a colon
Q: Why does Sam prefer the conditional operator here? | The other way needs more code | A false value can break the page | *An empty cart also needs a message
WORDS: to expect; blank; to ignore; otherwise; empty state
WRITE: A teammate sees a 0 above an empty list. Explain the problem and the fix in 4 sentences. => React ignores false and null, but it shows numbers. Your code uses items.length before &&, so an empty list gives a 0, and the user sees it. Write items.length > 0 to get true or false. An empty state is even better, because people expect a message and not a blank space.
GRAMMAR: week 1

## S222 | One city for the list and the map | library | react/basic
READ:
Hi team, Priya here. This is my plan for the page that shows our stores. Right now, the list and the map can show different cities. When the user picks Puebla in the list, the map still shows Mérida. The reason is simple: each component keeps the city in its own state.

We are not going to add an effect that copies the city to the map. With two copies, the same bug will come back. We are going to lift the state up. This means that the city will live in StorePage, the closest parent of the list and the map.

The list and the map will no longer have their own city. StorePage will pass the city down to both of them. It will also give the list a function. When the user picks another city, the list will call that function, and StorePage will save the new value. Then the list and the map will always show the same city.

Amara is going to change the list, and I am going to change the map. We are meeting tomorrow at 10 to review the pull request. Do you have questions? I will answer them before lunch today.
Q: Why can the list and the map show different cities? | The map loads too slowly | The parent saves two cities | *Each of them keeps its own city
Q: What will happen if an effect copies the city to the map? | The list will lose its own state | *The same bug will come back | The parent will send an old city
Q: What will the list do when the user picks a city? | Send the new city to the map | Save it in its own state | *Call a function of StorePage
Q: What is happening tomorrow at 10? | *The team is having a meeting | Amara is changing the list | Priya is answering questions
WORDS: to pick; parent; no longer; to pass (something) down; pull request
WRITE: Write a message to your team about a change that you plan in your app. Write 4 sentences. Say what you are going to change, who is doing each part and when you are meeting. => I am going to move the search text to the parent, because the table and the chart need the same value. The two components will no longer have their own copy. Kenji is changing the chart this week, and I will open the pull request on Thursday. We are meeting on Friday at 11 to test it together.
GRAMMAR: week 8

## S223 | When a ref is better than state | library | react/intermediate
READ:
This page explains when our team uses a ref. A ref is an object that React keeps between renders. It has one property, current, which you can read and change. A ref is not like state: when you change it, the component does not re-render.

Use a ref for a value that the code needs but the screen does not show. Our note editor is a good example. It saves the text two seconds after the last keystroke. When the user types another letter, the handler cancels the old timer and starts a new one. To do that, it needs the ID that setTimeout returned. We keep track of that ID with a ref.

The most common mistake is a ref that appears in the JSX. The user clicks a button, and the value in the ref changes. But nothing tells React to render, so the screen still shows the old value. A value that the user can see belongs in state.

Read and change the ref in handlers and effects, not while the component renders. React expects a component to return the same result for the same props and state. A ref can change at any moment, so it breaks that rule.
CODE: Save two seconds after the last keystroke
const timerRef = useRef(null);

function handleChange(event) {
  const newText = event.target.value;
  setText(newText);
  clearTimeout(timerRef.current);
  timerRef.current = setTimeout(() => save(newText), 2000);
}
Q: What happens on the screen when a ref changes? | The new value appears right away | *Nothing, because React does not render | The component shows an empty value
Q: When does the note editor save the text? | Every two seconds while the user types | When the user clicks the save button | *Two seconds after the last keystroke
Q: What does the note editor keep in a ref? | The text of the last note | *The ID of the timer | The time of the last keystroke
Q: What is the most common mistake with refs? | *Showing a ref inside the JSX | Changing a ref in a handler | Canceling the old timer too late
WORDS: re-render; keystroke; to type; handler; to keep track of
WRITE: A new teammate asks when to use a ref and when to use state. Answer with a message of 4 sentences. => Use state for a value that the user can see, because a change must re-render the component. Use a ref for a value that only the code needs, like the ID of a timer that a handler has to cancel. Do not show a ref in the JSX. If you do, the screen will keep the old value.
GRAMMAR: week 7

## S224 | The widget that broke the whole page | library | react/intermediate
READ:
Mei was showing the new dashboard to a customer when suddenly the whole screen turned white. One minute earlier, all the numbers had looked fine. There were six widgets on the page, and only one of them had a problem.

The weather widget asked an external service for new data every minute. That service had just stopped sending one field, so the widget threw an error while it was rendering. When this happens and nothing catches the error, React removes the whole page. As a result, the customer saw nothing, although the other five widgets were working.

The team found the root cause in an hour. Then they wrapped each widget in an error boundary. This is a component that catches the errors of the components inside it and shows a message in their place.

Two weeks later, the service failed again while another customer was looking at the page. This time, one small box said "No weather data right now", and everything else kept working. However, an error boundary does not catch everything. If a click handler throws an error, for example, the boundary does nothing, so the team still uses try and catch there.
Q: Why did the weather widget throw an error? | *One field was missing from the data | The customer opened it too early | Another widget changed the field
Q: What did the customer see the first time? | A page with one empty box | An error message from the service | *A white screen with nothing on it
Q: What changed after the team fixed the page? | *An error stayed inside one widget | The weather service no longer failed | The dashboard had only five widgets
Q: Where does the team still use try and catch? | Around each widget | *In the click handlers | In the error boundaries
WORDS: dashboard; suddenly; to catch; root cause; to wrap
WRITE: Tell a short story about a bug that you saw at work. Write 4 or 5 sentences. Say what was happening, what had changed and what you did. => Last month, I was testing our sales dashboard when suddenly the whole page disappeared. Another team had changed the format of a date, but nobody had told us. As a result, one chart threw an error. Although the other charts had no problem, nobody could see them. After two hours, we found the root cause, and we wrapped each chart in an error boundary.
GRAMMAR: week 12

## S225 | Type first, filter later | library | react/advanced
READ:
Hi Kenji, the search works, but I found one problem. When I type fast, the letters appear late. The page has one state value for two jobs: it controls the input, and it filters 5,000 products. If that value changes, React renders the input and the whole list together. The new letter does not appear until the list is ready.

I suggest two values. The first one is the text of the input, and it changes immediately. The second one is the filter, and we set it inside startTransition. This tells React that the update can wait. If the user types another letter while the list is rendering, React stops, shows the letter and starts the list again.

Please check two things. First, the list must be memoized, with memo or with React Compiler. Unless it is, React will render the old list again before it shows the letter, and the input will still be slow. Second, do not put setText inside the transition. If you do, the letters will appear late again.

A transition does not make the list faster. It lets React prepare the list in the background. If you want to show that the old results are stale, use isPending, which is true until the new list is ready. The rest looks good to me.
CODE: The text now, the filter later
const [isPending, startTransition] = useTransition();

function handleChange(event) {
  const newText = event.target.value;
  setText(newText);
  startTransition(() => {
    setFilter(newText);
  });
}
Q: Why do the letters appear late? | The server needs time to filter | *The input waits for the list to render | The input loses some of the letters
Q: A new letter arrives while the list is rendering. What does React do? | It finishes the list and then shows the letter | It shows the letter when the user stops typing | *It stops the list and shows the letter first
Q: What happens if the list is not memoized? | *The input is still slow | The filter loses the last letter | The list never shows new results
Q: What does the reviewer think about the rest of the code? | It needs some more tests | *It is fine as it is | It is too hard to read
WORDS: to type; to memoize; unless; in the background; stale
WRITE: Write a review comment for a teammate whose search field is slow. Write 4 sentences. Say what happens if the user types fast and what to change. => If the user types fast, the letters appear late, because the list renders after each one. If you move the filter to a transition, React will update the input first and render the list in the background. The list must be memoized, too. Unless it is, the input will still wait for the list.
GRAMMAR: week 5

## S226 | Tuesday on the server, Monday in the browser | library | react/advanced
READ:
Since last Thursday's release, some customers in Mexico have seen the wrong day on the order page for a moment. Our error tool has also recorded many hydration errors. This report explains the problem and what we have done about it.

We found the root cause yesterday. The server formatted the dates in UTC, but the browser used the customer's time zone. One customer in Mexico City bought a lamp on Monday at 7 p.m., when it was already Tuesday in UTC. The server wrote "Tuesday", and the browser wrote "Monday".

When a page from the server loads, React connects its components to the HTML. This step is called hydration, and the server and the browser must write the same text. In this case, the texts were different. The date is inside Suspense, so React rendered only that part of the page from scratch in the browser. The customer saw "Tuesday" first and "Monday" a moment later.

We fixed the page the same day. Each customer now has a time zone in their profile, and both sides use it to format the date. We have also added a test with two time zones. Since the fix, the errors have dropped to zero. We have not checked the invoices page yet, but Diego will do it this week.
Q: What did some customers see on the order page? | The date of another order | An empty page at first | *The wrong day for a moment
Q: Why did the server write "Tuesday"? | *It was already Tuesday in UTC | The customer bought the lamp on Tuesday | The server saved the order one day late
Q: What did React do when the texts were different? | It kept the text from the server | *It rendered that part again | It showed an error to the user
Q: What has the team not done yet? | Added a test with two time zones | Changed the date on the order page | *Checked the invoices page
WORDS: release; root cause; time zone; from scratch; to drop
WRITE: Write a short report about a bug that your team fixed. Write 5 sentences. Say when it started, what the root cause was and what has changed. => Since last Monday's release, some customers have received each email twice. We found the root cause on Wednesday: two servers were running the same job. We fixed the job the same day, and we have added two tests. Since then, the number of complaints has dropped to zero. We have not written to the customers yet, but Ana will do it tomorrow.
GRAMMAR: week 3
`;

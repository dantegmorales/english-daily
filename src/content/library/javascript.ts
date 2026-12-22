export default String.raw`
## S101 | Variables and scope | library | javascript/basic
READ:
A variable is a name for a value. In modern JavaScript, you declare variables with const or let. You cannot give a new value to a const variable, but you can reassign a let variable. Most teams use const first and choose let only when the value changes.

The scope of a variable is the part of the code where you can use it. Variables with const and let have block scope: they exist only between the curly braces around them. In the example, total is declared outside the loop, so the return line can read it. The variable price lives inside the loop, so nothing outside the loop can use it.

Old code often uses var. A var variable ignores blocks and belongs to the whole function, so a value can leak out of a loop and cause a bug. This month, our team is replacing var in the old files, and the linter shows an error each time someone types it.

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
Q: What is the problem with var? | It is slower than let inside a loop | *Its value can leak out of a block | It cannot hold an object or an array
Q: What can you do with a const object? | Make its name point to another object | *Change the properties inside it | Use it only between curly braces
OPEN: When should you use let and not const? => Use let when the value needs to change, like the total in the example. For all the other variables, use const first.
V: to declare | declarar | to create a variable and give it a name | We declare the total before the loop.
V: to reassign | reasignar | to give a new value to a variable that already has one | You can reassign a let variable.
V: scope | ámbito, alcance (de una variable) | the part of the code where you can use a variable | The scope of price is the loop.
V: curly braces | llaves { } | the symbols { and } around a block of code | The curly braces show where the function ends.
V: to leak | filtrarse, salirse | to go out of the place where something should stay | With var, the value leaks out of the block.
V: to point to | apuntar a | to be connected to one value or place | Both names point to the same object.
ERR: A let variable {belong|belongs} to the block around it. // It: add -s → belongs
ERR: This month, we {replace|are replacing} var in the old files. // This month = for a short time: use the present continuous
ERR: The linter {is showing|shows} an error each time someone types var. // Each time = always: use the present simple
ERR: The return line {don't need|doesn't need} the variable price. // It: doesn't need
GAP: Every function ___ its own scope. = has | have
GAP: Look, the linter ___ an error in this file now. = is showing | show
GAP: Right now I ___ the old files one by one. = am checking | check
GAP: Modern code ___ var. = does not use, doesn't use | use (negative)
SPEAK: explain | Marco, a junior developer who comes from another language | a senior developer who helps him | Marco declares the variable total inside the loop, and the return line gives the error "total is not defined". He shares his screen and asks for help. | Explain what scope is, tell him where to declare the variable, and say when to use const and when to use let.
WRITE: Explain to a new teammate when to use const and when to use let. Write 3 or 4 sentences. => Use const for most variables. With const, the name always points to the same value, so the code is easy to follow. Use let only when you need to reassign the variable, for example a total in a loop. Declare it close to the place where you use it, because a small scope is easier to understand.
GRAMMAR: week 1

## S201 | Two equals signs or three? | library | javascript/basic
READ:
Ana left a comment in a pull request: "Please use three equals signs here." The new developer asked why, and the reviewer gave this answer.

JavaScript has two ways to compare values. With two equals signs, the language can change the type of one value before it compares them. That is why 0 == "" is true, and null == undefined is true too. The rules are long, and the result is often unexpected.

With three equals signs, JavaScript compares the type and the value, and it converts nothing. So 0 === "" is false, because a number is not a string. The result is easy to predict, and this prevents many small bugs.

Our team allows one exception. The check value == null is a short way to find null and undefined at the same time. In all other cases, the linter shows a warning.
Q: What can two equals signs do before they compare? | *Change the type of one value | Check that both values are strings | Turn an empty value into null
Q: Why is 0 === "" false? | Zero is not a real value | *The two types are different | An empty string is always bigger
Q: What does the check value == null find? | Only the values that are null | Every value that is empty, zero or false | *Values that are null or undefined
Q: What happens if you write == in the other cases? | The code stops with an error | *The linter shows a warning | Ana changes the line for you
WORDS: reviewer; unexpected; to predict; to prevent; warning
WRITE: A teammate writes == in a pull request. Write a polite review comment of 3 or 4 sentences. Say what to change and why. => Could you use three equals signs here, please? With two, JavaScript can change the type of one value first, so the result is sometimes unexpected. With three, it is easy to predict what the line does. It also prevents bugs with zeros and empty strings.
GRAMMAR: week 1
`;

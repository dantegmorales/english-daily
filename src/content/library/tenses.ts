export default String.raw`
## S151 | The deploy that went wrong | library | tenses/past
READ:
Last Friday we released a new checkout page. We tested it on Thursday, and everything looked fine. At 4 p.m. I pressed the button, and the deploy took six minutes.

At 4:20 a customer wrote to us. She did not see the payment button on her phone. I opened the page on my own phone, and it was true: the button was not there. I felt nervous, but I knew what to do. I went back to the old version, and the shop worked again at 4:31.

After that, we looked for the cause. Did the tests fail? No, they passed. We forgot one thing: nobody checked the page on a small screen. The new banner covered the button.

On Monday I told the team the whole story. Nobody got angry. We wrote a short checklist, and Ana added a test with a small screen. Two days ago we released the page again, and this time it went well.
READ-CHECK: 2 | What did the writer do when the button was not there? | The writer went back to the old version, and the shop worked again at 4:31.
Q: Why did the customer write to the team? | Her payment failed on the new page | *She did not see the payment button | She wanted the old version of the page
Q: What did the team forget? | To run the tests before the deploy | *To check the page on a small screen | To tell customers about the new page
Q: What happened on Monday? | The team released the page again | *The writer told the team the story | Ana went back to the old version of the page
OPEN: What did the team do after the problem? => They looked for the cause and wrote a short checklist. Ana added a test with a small screen, and two days ago they released the page again.
V: checkout | pago (proceso de compra) | the last step of an online purchase, where you pay | The checkout page has only one form.
V: to press | presionar, pulsar | to push a button or a key | I pressed the button, and the deploy started.
V: nervous | nervioso | worried or a little afraid about something | I was nervous before the release.
V: cause | causa | the thing that makes something happen | We found the cause in ten minutes.
V: to cover | tapar, cubrir | to be on top of something, so nobody can see it | The banner covered the button.
V: checklist | lista de verificación | a list of things that you must check | We followed the checklist before the release.
ERR: The customer {writed|wrote} to us at 4:20. // Write is irregular: write → wrote
ERR: She did not {saw|see} the button on her phone. // After did not, use the base verb: see
ERR: {You tested|Did you test} the page on a phone? // A question in the past needs did
ERR: We {have released|released} the page last Friday. // Last Friday is a finished time: use the past simple
ERR: The tests {was|were} green on Thursday. // They: were
ERR: I {goed|went} back to the old version. // Go is irregular: go → went
GAP: The deploy ___ six minutes. = took | take
GAP: We ___ to test the page on a phone. = forgot | forget
GAP: ___ the tests fail? No, they passed. = Did | do (past)
GAP: I ___ the answer, so I asked Ana. = did not know, didn't know | know (negative)
GAP: I ___ nervous, but I stayed calm. = felt | feel
GAP: On Monday I ___ the team the whole story. = told | tell
GAP: We ___ on vacation last week. = were not, weren't | be (negative)
GAP: Two days ago, Ana ___ an email to the customer. = sent | send
SPEAK: conversation | Sam, a friendly teammate who was on vacation last week | yourself, back at work on Monday | Sam did not work last week and asks what happened with the release. | Tell Sam the story of a problem at work: what happened, what you did and how it ended. Then ask Sam two questions about the vacation.
WRITE: Write 5 sentences about a problem that you solved at work or at home. Say when it happened, what you did and how it ended. => Last month our checkout page stopped working on Safari. I pressed every button, but nothing happened. I looked for the cause and found an old library. I updated it, and the page worked again. After that, I added Safari to our checklist.
GRAMMAR: Past simple: finished events
TIP: Use the past simple for an event that finished at a time in the past. You often say when: yesterday, last week, two days ago. Regular verbs take -ed (test → tested). Many common verbs are irregular, and you must learn them (write → wrote, take → took, go → went). For negatives and questions, use did and the base verb.
FORM: Past simple | I worked | I did not work | Did you work?
FORM: Past simple of be | I was, you were | I was not, you were not | Were you there?
EXAMPLE: We released the page last Friday.
EXAMPLE: She did not see the button.
EXAMPLE: Did the tests fail?
WATCH: "I didn't saw it" ✗ → "I didn't see it" ✓
SIGNALS: yesterday, last week, in 2024, two days ago, when
`;

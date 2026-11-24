export const weeklyGoals = [
  ['Explicarle a Producto cómo funciona una API y qué cambió.', 'Explain how a weather API answers a forecast request. This week the response is changing to include humidity.', 'Explain how a task API lists open tasks. This week it is adding a filter for priority.', 'I explained what the API normally does.', 'I explained what is changing this week.'],
  ['Guiar a alguien para que ejecute un proyecto por primera vez.', 'Walk a teammate through setting up a local database and running the app.', 'Explain how to run a project’s tests after cloning it.', 'I gave the steps in order.', 'I identified a requirement and an optional step.'],
  ['Dar una actualización de trabajo con un resultado y un pendiente.', 'You fixed login yesterday. The fix is merged, but it hasn’t reached production. Give a stand-up update.', 'You added CSV export on Monday. QA has tested it, but the docs still need an update. Give a stand-up update.', 'I said what happened and when.', 'I explained the current result and what remains.'],
  ['Explicar qué le pasa a una solicitud dentro de un sistema.', 'Explain how a login request is validated and how a token is issued.', 'Explain how an uploaded photo is checked and stored.', 'I described two steps in the correct order.', 'I used the passive to describe what happens to the request or file.'],
  ['Explicar un caso límite y cómo respondería la app.', 'Explain what happens when a session expires and what will change if you add automatic renewal.', 'Explain what happens when stock runs out and what will change if you add a waitlist.', 'I described the normal rule.', 'I described what will happen if a proposed change ships.'],
  ['Comparar dos alternativas y recomendar una para un caso concreto.', 'Compare REST and GraphQL for a small app with one screen.', 'Compare polling and WebSockets for a dashboard that updates once an hour.', 'I compared two relevant trade-offs.', 'I recommended an option and explained why.'],
  ['Definir un concepto técnico para alguien que lo escucha por primera vez.', 'Define middleware and give one example of where it runs.', 'Define a database migration and give one example of when you use it.', 'I gave a plain-English definition.', 'I gave a concrete example using a relative clause.'],
  ['Comunicar un plan y responder a un cambio de agenda.', 'Tell a teammate what you have arranged for Friday’s release and offer to update a checklist.', 'Explain next week’s migration plan and offer to tell QA about a schedule change.', 'I stated the plan or arrangement.', 'I made a clear offer or commitment.'],
  ['Describir un modelo de datos y justificar una relación.', 'Describe users and projects in a project tracker. Explain why one user can own several projects.', 'Describe orders and products in a shop. Explain why you need order items.', 'I named the entities and their relationship.', 'I explained the reason for one design choice.'],
  ['Explicar una preferencia de trabajo y proponer una acción de equipo.', 'Tell a teammate why you prefer reviewing small pull requests and suggest splitting a large one.', 'Explain why you prefer documenting decisions and suggest writing a short note after planning.', 'I explained my preference with a reason.', 'I used a natural verb form to make a suggestion.'],
  ['Proponer una solución hipotética y pedir permiso con cortesía.', 'Traffic might double tomorrow. Suggest what you would do and ask to run a load test.', 'An analytics job might slow down checkout. Explain what you would change and ask to move its schedule.', 'I gave a clear hypothetical response.', 'I made a polite request.'],
  ['Contar un incidente con una secuencia clara y un aprendizaje.', 'You were deploying when errors increased. A reporting job had exhausted the connection pool. Tell the story.', 'You were testing checkout when emails stopped. The team had changed the provider credentials. Tell the story.', 'I made clear what happened first and what was in progress.', 'I explained the outcome or next action.'],
  ['Contar en una entrevista qué aprendiste del feedback que recibiste.', 'A reviewer said your PRs were too large. Explain what they said, what you did, and what improved.', 'A manager said your stand-up updates were hard to follow. Explain their feedback and how you changed.', 'I reported what someone told me.', 'I gave a specific action and outcome.'],
] as const;

export const grammarChecks = [
  ['The export normally takes a minute, but it ___ more slowly today.', 'is running', 'runs', 'Look for the temporary situation.'],
  ['You must ___ the configuration file before starting the worker.', 'create', 'to create', 'After must, use the base verb.'],
  ['We ___ the incident report yesterday; it is ready for review now.', 'finished', 'have finished', 'Yesterday is a finished period.'],
  ['The receipt is ___ once the payment clears.', 'generated', 'generate', 'Use be plus the past participle.'],
  ['If the upload fails, we ___ it tomorrow.', 'will retry', 'retried', 'This is a possible future outcome.'],
  ['The new screen has ___ form fields than the old one.', 'fewer', 'less', 'Form fields are countable.'],
  ['A retry queue is a place ___ failed requests wait.', 'where', 'who', 'The clause describes a place.'],
  ['The phone rings. You offer to answer: “I ___ get it.”', 'will', 'am going to', 'The decision happens as you speak.'],
  ['The team needs ___ information about the failed upload.', 'some', 'an', 'Information is uncountable.'],
  ['I suggested ___ the migration after lunch.', 'running', 'to run', 'Suggest is followed by an -ing form here.'],
  ['If I had more time, I ___ test the recovery flow too.', 'would', 'will', 'This is an imagined situation.'],
  ['By the time I checked the logs, the worker ___ already restarted.', 'had', 'has', 'The restart came before another past event.'],
  ['On Monday she said she ___ send the results the next day.', 'would', 'will', 'Report the future from a past point of view.'],
] as const;

export const durationCheck = ['We have used this monitoring tool ___ six months.', 'for', 'since', 'Is six months a duration or a starting point?'] as const;

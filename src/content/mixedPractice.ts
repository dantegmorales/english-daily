import type { MCQuestion } from './types';

export interface MixedSituation {
  goal: string;
  context: string;
  question: MCQuestion;
  explanation: string;
}

function situation(
  id: string,
  goal: string,
  context: string,
  prompt: string,
  options: [string, string],
  answer: 0 | 1,
  explanation: string,
): MixedSituation {
  return { goal, context, question: { kind: 'mc', id: `mixed-${id}`, prompt, options, answer }, explanation };
}

const describeWork = [
  situation('routine', 'Describe a routine', 'A new teammate wants to know what the nightly job does every day.',
    'Which reply describes its usual behavior?', ['It backs up the database at midnight.', 'It is backing up the database right now.'], 0,
    'Use the present simple for a routine. The other reply describes what is happening at this moment.'),
  situation('in-progress', 'Give a status update', 'At standup, your lead asks what you are doing this week. The migration is still in progress.',
    'Which update shows the work is in progress?', ['I migrate the database every week.', 'I’m migrating the database this week.'], 1,
    'Use the present continuous for temporary work in progress. The other reply makes it sound like a weekly routine.'),
] as const;

const clarify = [
  situation('clarify-scope', 'Clarify a requirement', 'The ticket says “Export all open tasks.” You need to know whether to include subtasks.',
    'What would you ask?', ['When do you need the export of the open tasks?', 'Should the export include open subtasks too?'], 1,
    'Ask about the missing detail that affects what you build. The first question asks about timing.'),
  situation('clarify-deadline', 'Clarify a deadline', 'The export is due “by Friday.” You need to know whether it can go out on Friday afternoon.',
    'Which question resolves the ambiguity?', ['Do you need it by Friday morning, or is Friday afternoon OK?', 'Do you need it this Friday, or is next Monday also OK?'], 0,
    'Name the two possible times so the other person can clarify which deadline they mean. The other question asks about a different day.'),
] as const;

const instructions = [
  situation('require-vpn', 'State a requirement', 'The staging database is only accessible through the VPN.',
    'Which instruction makes the VPN mandatory?', ['You should connect to the VPN first.', 'You must connect to the VPN first.'], 1,
    'Must communicates a requirement. Should is usually a recommendation.'),
  situation('recommend-tests', 'Give a recommendation', 'Running all the tests is helpful even for small changes, but your team does not require it.',
    'Which instruction communicates advice?', ['You should run all the tests before you merge.', 'You must run all the tests before you merge.'], 0,
    'Should gives advice. Must would make it sound like a requirement.'),
] as const;

const reportWork = [
  situation('fix-yesterday', 'Report when work happened', 'You’re reconstructing yesterday’s incident. A teammate asks when you fixed the login issue.',
    'Which reply records when the fix happened?', ['I fixed it yesterday, just before lunch.', 'I’ve already fixed it, and it works again.'], 0,
    'Use the past simple with a finished time, such as yesterday. The other reply gives the status, but it does not say when you fixed it.'),
  situation('fix-status', 'Report the current result', 'A teammate is about to start testing. They need to know whether the login fix is ready now.',
    'Which reply gives the current status without adding a date?', ['I fixed it yesterday, just before lunch.', 'I’ve already fixed it, so you can start testing.'], 1,
    'The present perfect connects a past action to the situation now. The other reply uses the past simple to say when you fixed it.'),
] as const;

const explainDelay = [
  situation('delay-current', 'Explain a delay', 'The deployment is blocked because the staging tests are still failing. Your manager asks why it is late.',
    'Which update explains the blocker and gives the next step?',
    ['We have some problems in staging, but I’ll keep you posted on them.', 'Staging tests are failing, so I’ll fix the setup and rerun them.'], 1,
    'A concrete blocker explains why the work is late. A specific next action tells the manager what will happen next. The other reply is too general.'),
  situation('delay-resolved', 'Update the team after a delay', 'Staging tests caused a delay yesterday. They are now passing and deployment can resume.',
    'Which message makes it clear the blocker is resolved?',
    ['Staging tests failed yesterday, but they’ve passed now. We can deploy.', 'Staging tests failed yesterday, so we paused the deployment.'], 0,
    'Use the past simple for yesterday’s failure. The present perfect in the next clause makes the result relevant to the decision now.'),
] as const;

const respondToFailure = [
  situation('usual-failure', 'Explain how the system works', 'A teammate asks about the retry behavior across all requests.',
    'Which reply describes the rule that applies every time?',
    ['If a request times out, the client retries it once.', 'If this request times out, I’ll retry it once.'], 0,
    'Present simple in both clauses describes a general rule. The second reply gives a plan for one possible timeout.'),
  situation('possible-failure', 'Plan for a possible problem', 'The migration might fail tonight. You’re telling the team what you will do in that case.',
    'Which reply describes your plan?',
    ['If a migration fails, the platform logs an error.', 'If it fails tonight, I’ll restore the backup.'], 1,
    'Use if plus the present simple for the condition and will for your planned response. The other reply describes a general rule.'),
] as const;

const planWithTeam = [
  situation('scheduled-demo', 'Confirm a scheduled meeting', 'The product demo is booked for Thursday and the calendar invitation is already out.',
    'Which reply gives the confirmed day?', ['I’ll set up a product demo sometime this week.', 'We’re demoing it to the product team on Thursday.'], 1,
    'The present continuous works for an arrangement already in the calendar. The other reply offers to schedule one.'),
  situation('offer-to-help', 'Offer to help', 'A teammate just asked for someone to check the logs. You decide to do it now.',
    'Which reply makes an immediate offer?', ['I’ll check the logs now and tell you what I find.', 'I’m checking the logs with the DevOps team tomorrow.'], 0,
    'Will works for a decision made as you speak. The other reply describes a future arrangement.'),
] as const;

const askPolitely = [
  situation('ask-about-change', 'Ask about a possible change', 'You need more time and want to ask your manager whether moving the deadline is possible.',
    'Which message makes a request without assuming approval?', ['Would it be possible to move the deadline to Friday?', 'We’re moving the deadline to Friday, so we have more time.'], 0,
    'Would it be possible asks about an option. The other reply announces a change as if it were already decided.'),
  situation('ask-about-plan', 'Ask about a hypothetical', 'Traffic is stable now. In an interview, you want to ask how a candidate would handle ten times more traffic.',
    'Which question clearly makes this an imagined situation?',
    ['What did you do when you had ten times more traffic?', 'What would you do if you had ten times more traffic?'], 1,
    'Use would plus if and a past verb for the imagined case. The other question asks about an event that already happened.'),
] as const;

const pairsByWeek = [
  [describeWork, clarify],
  [instructions, clarify],
  [reportWork, explainDelay],
  [clarify, reportWork],
  [respondToFailure, explainDelay],
  [instructions, respondToFailure],
  [clarify, reportWork],
  [planWithTeam, explainDelay],
  [clarify, respondToFailure],
  [explainDelay, planWithTeam],
  [askPolitely, clarify],
  [reportWork, explainDelay],
] as const;

export function mixedSituations(week: number): MixedSituation[] {
  const pair = pairsByWeek[week - 1];
  if (!pair) return [];
  const [first, second] = pair;
  return week % 2 ? [first[0], second[0], first[1], second[1]] : [first[1], second[1], first[0], second[0]];
}

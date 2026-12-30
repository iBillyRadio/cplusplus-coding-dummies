// What companies say about their own coding interviews, in our words. Only from pages of the companies themselves, read on CHECKED.
export const CHECKED = 'December 30, 2026';
export interface Company { name: string; facts: string[]; links: [what: string, url: string][]; note?: string }
export const companies: Company[] = [
  { name: 'Google', facts: ['Big O is "particularly important".', 'Hash maps are the most important thing to know, and you should know what your library\'s hash map costs.', 'You may start with the simple slow way (brute force). Then make it better.', 'Think out loud, and test your own code.', 'Real code, not pseudocode. If you forgot the exact name of a library function, say so. That is okay.'],
    links: [['Guide for technical internship interviews (PDF)', 'https://services.google.com/fh/files/misc/preparing_for_google_technical_internship_interviews.pdf']], note: 'This guide is for interns and from 2018. We found no newer one that we could read.' },
  { name: 'Amazon', facts: ['When your solution works, they want you to look at how long it takes, and make it better.', 'Real code that compiles, no pseudocode.', 'The online coding test for students takes about 70 minutes.', 'In that test you may look things up in public pages, for example about the STL. That is the C++ library!'],
    links: [['Interview preparation, SDE II', 'https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-engineer-ii'], ['Online test for students', 'https://atoz.amazon/en-us/jobs/hiring-process/online-assessment/university/software-development-engineer']] },
  { name: 'Microsoft', facts: ['You must explain the Big O of your solution.', 'Know arrays and strings, queues, linked lists, trees and tries, hash maps and sets, graphs.', 'Say out loud what the corner cases are.', 'Use the language you are strong in. No pseudocode. The code really runs, and a round takes 45 minutes.'],
    links: [['Technical interview tips', 'https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing.html']] },
  { name: 'Salesforce', facts: ['Talk about time AND room (Big O) before anybody asks you.', 'A right answer that is not perfect is better than a clever one that is not finished.', 'Try edge cases and strange inputs.', 'The first test is on HackerRank.'],
    links: [['How to do well in the technical tests', 'https://trailhead.salesforce.com/content/learn/modules/strategies-for-successful-software-engineer-interviews-26/ace-the-technical-assessments']] },
  { name: 'Uber', facts: ['Practice talking out loud while you solve problems. The interviewer wants to know what you do and why.'], links: [['Interview tips from an Uber engineer', 'https://jobs.uber.com/en/people-stories/interview-prep/ace-an-uber-engineering-interview-tips-from-aarhus/']] },
  { name: 'NVIDIA', facts: ['Interviews take 30 to 60 minutes each.', 'A coding exercise is usually on HackerRank, on a whiteboard or a laptop.', 'If you use ChatGPT or another tool without permission in the interview, you are out.'], links: [['How we hire', 'https://www.nvidia.com/en-us/about-nvidia/careers/how-we-hire/']] },
  { name: 'Stripe', facts: ['One interview is hunting a real bug in a real project, together with the interviewer.'], links: [['Guide: scaling engineering', 'https://stripe.com/guides/atlas/scaling-eng']], note: 'An older guide, without a date.' },
  { name: 'LinkedIn', facts: ['No AI in live interviews, unless they told you before that it is part of the interview.'], links: [['AI in interviews', 'https://careers.linkedin.com/Howwehire/ai-usage']] },
  { name: 'IBM', facts: ['Multiple choice or coding tasks, depending on the job.', 'No AI in tests, coding tasks or live interviews.'], links: [['Application process', 'https://www.ibm.com/careers/application-process']] },
  { name: 'Cisco', facts: ['It depends on the team. AI may not solve a coding question for you.'], links: [['How we hire', 'https://careers.cisco.com/global/en/how-we-hire']] },
  { name: 'Netflix', facts: ['For people who just finished school: a task to do at home, then two rounds of interviews.'], links: [['New grads', 'https://jobs.netflix.com/careers/new-grads']] },
  { name: 'CodeSignal (makes tests for many companies)', facts: ['Brush up on the library functions of your language before the test, so you do not have to look them up.', 'Many tasks, little time: have a plan which one you do first.'], links: [['Checklist before the test', 'https://codesignal.com/blog/coding-assessment-checklist/']] },
];
export const NOT_READ = 'We could not read, or did not find, useful official pages about coding interviews from Apple, Meta, Bloomberg, Oracle, Adobe, Intel, Tesla, Airbnb and Goldman Sachs. So we say nothing about them instead of guessing. Some of them have pages that you can open yourself: ask your recruiter for the link.';
export const plan: [what: string, why: string, to: string, link: string][] = [
  ['Say the Big O of everything you write', 'Google, Amazon, Microsoft and Salesforce all ask for it.', '/faster', 'Make it faster'],
  ['Know your library and what it costs', 'Google and CodeSignal say so.', '/tools', 'The toolbox'],
  ['Slow way first, then better', 'Google and Salesforce say: something that works comes first. Amazon then asks how to improve it.', '/gym', 'Interview gym'],
  ['Talk out loud', 'Google, Uber and Salesforce want to hear you think.', '/test', 'Practice interview'],
  ['Find the mean cases yourself', 'Microsoft and Salesforce want you to name them.', '/testpage', 'How to read the test page'],
  ['Hunt bugs calmly', 'Stripe makes a whole interview out of it.', '/debug', 'Debugging gym'],
  ['Be able to do it without AI', 'NVIDIA, IBM, LinkedIn and Cisco do not allow it in the interview, unless they tell you.', '/drill', 'Pattern training'],
];

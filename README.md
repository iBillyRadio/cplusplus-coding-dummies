# ABCplusplus

**C++ explained as if you are 8, from "Hello World" to the coding interview.**

Many people give up at data structures and algorithms. Many more finish a degree and still freeze in front of LeetCode or HackerRank. This app is for both.

## What is inside

- **56 lessons** in the order of a computer science degree, and then on to expert: Programming I, Programming II, Systems Programming, Project, Data Structures and Algorithms, Software Engineering, Expert C++ (smart pointers, undefined behavior, threads, Dijkstra). Every lesson has one story, small words, a quick question, and three steps of real code.
- **Moving pictures** for the hard ideas: sorting, recursion, pointers, linked lists, hash tables, trees, heaps, graphs and more. Go step by step, forward and back.
- **"You already know half of this"**: every lesson says what it is built from, and **How it all connects** shows the whole map.
- **Interview gym**: 37 problems in 18 patterns. Each one goes *spot the pattern → plan → pseudocode → fill the gaps → alone*. Solved problems come back after 1, 3, 7, 14 and 30 days.
- **The mistake coach**: when something goes wrong, the app says *what* happened, *why*, and in which line, shows your own code step by step with everything that is in the boxes, asks one question that leads to the repair, and links the lesson. It never writes the answer for you.
- **What does this error mean?**: the real words of the compiler stay on the screen, with a plain explanation next to them, an example that breaks, one that works, and the name in Python (`ValueError`, `IndexError`, ...). Paste any error to look it up.
- **Debugging gym**: small programs that are broken on purpose. Run it, read the real message, repair it.
- **Your own way counts**: a solution that works is accepted, and then the way of the lesson is shown next to it.
- **How fast is mine?** The gym runs your solved code with more and more things, counts the steps and names the Big O. If there is a quicker way, it asks the question that leads there.
- **Make it faster**: 12 answers that are right but slow. Find what hurts, choose the tool, see the difference.
- **The toolbox (STL)**: 25 library tools, when to take them, what they cost, and a training for reaching for the right one. The order is our advice; the "how often" numbers come from counting published solutions.
- **What the big companies want**: from their own pages, in small words, with links.
- **Take my progress with me**: everything is saved in the browser. A code or a file carries it to another device. Loading only adds, it never takes anything away.
- **Pattern training**: a few minutes a day. Which pattern is it, this one or that one, and write the shape from memory. Missed ones come back sooner. The lessons have a *pattern corner* that says which interview questions you can solve now.
- **IT certificates**: own lessons, hands-on labs and practice exams for CompTIA A+ (220-1201, 220-1202), Network+ (N10-009) and Security+ (SY0-801), built along CompTIA's public lists of topics, checked in December 2026.
- **Runs C++ in the browser**: on the website, a real C++ compiler (Clang) works inside the page, threads and exceptions included. It is loaded once (44 MB), and your code never leaves your computer. `tools/webcpp` builds it, `CPP_WEB=1` tries it without the compiler of your computer.
- **Where am I?**: an optional test for people who took a break or come from Python. It climbs from beginner to expert, sorts every topic into solid, rusty or new, tells you your level, and makes a list of what to look at again.
- **Pseudocode**: how to get from an example to a plan in normal words, and from the plan to C++, line by line.
- **Spot the pattern**: read a question, say which tool fits. No code. This is the part school does not train.
- **How to read the test page**: every part of a LeetCode or HackerRank kind of page explained, what the constraints give away, and what to do when it says Time Limit Exceeded.
- **Practice interview**: a random problem, 25 minutes, no hints about the pattern. Run, Submit and hidden tests like on a real test.
- **Your code really runs** against test cases, with a check for answers that are right but too slow.

The problems are told in our own words. "The real one" names a similar problem on LeetCode or HackerRank, so you can go and try it there.

## Start

You need [Node.js](https://nodejs.org) 20.19 or newer, and a C++ compiler: Visual Studio with "Desktop development with C++", or `g++` / `clang++`.

```bash
npm install
npm run dev
```

On Windows you can double-click `START.bat`. To open it like any other program, double-click `MAKE-SHORTCUT.bat` once: it puts **ABCplusplus** on the desktop and in the Start menu.

Without a compiler on your computer, the app uses the one inside the page (see above). Only very old browsers can not do that: there the lessons check the text of your code.

Your code is compiled and run on your own computer, as a normal program with a time limit but without a sandbox. Only run code you trust. Only the app itself, on the same computer, may use the runner.

## For people who change things

| Command | What it does |
| --- | --- |
| `npm test` | compiles the answers of the 16 newest lessons and of every problem, runs them, and checks that an untouched lesson is not accepted |
| `npm run test:coach` | really runs every typical mistake and checks that the coach recognizes it |
| `npm run test:calm` | checks that the coach never blames right code |
| `npm run test:ways` | other good ways count, wrong ones do not |
| `npm run test:tools` | runs the toolbox, checks that slow answers are slow and that the step counter tells the truth |
| `npm run test:bugs` | checks the debugging gym and the error words |
| `npm run test:trace` | checks that watching the code run does not change its answer |
| `npm run test:certs` | checks the exam lessons, questions and labs |
| `npm run lint` | looks for mistakes in the app's code |
| `npm run build` | builds the web page into `dist/` |

- `src/data/courses.ts`: order and names of the lessons
- `src/data/kid.ts`: the stories · `src/data/firstSteps.ts`, `newLessons.ts`: the code steps
- `src/data/visuals.ts`: the moving pictures · `src/data/practice.ts`: the interview gym
- `src/data/mistakes/`: typical mistakes · `src/data/errors.ts`: error words · `src/data/bugs.ts`: the debugging gym · `src/data/patterns.ts`: pattern corners and pairs
- `src/data/otherWays.ts`: other good ways for strict steps · `src/data/tools.ts`: the toolbox · `src/data/faster.ts`: slow answers · `src/data/speed.ts`, `src/utils/speed.ts`: the step counter · `src/data/companies.ts`: what companies say
- `src/data/certs/`: the IT certificates
- `tools/cppRunner.ts`: compiles and runs the code

The order of the lessons follows the public catalog of Full Sail University's Computer Science associate degree. This project is not made by, connected to or approved by Full Sail University, LeetCode, HackerRank or CompTIA. CompTIA, A+, Network+ and Security+ are trademarks of CompTIA. The practice questions are our own and not from real exams.

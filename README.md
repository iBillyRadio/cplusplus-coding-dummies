# CplusplusCodingDummies

**C++ explained as if you are 8, from "Hello World" to the coding interview.**

Many people give up at data structures and algorithms. Many more finish a degree and still freeze in front of LeetCode or HackerRank. This app is for both.

## What is inside

- **56 lessons** in the order of a computer science degree, and then on to expert: Programming I, Programming II, Systems Programming, Project, Data Structures and Algorithms, Software Engineering, Expert C++ (smart pointers, undefined behavior, threads, Dijkstra). Every lesson has one story, small words, a quick question, and three steps of real code.
- **Moving pictures** for the hard ideas: sorting, recursion, pointers, linked lists, hash tables, trees, heaps, graphs and more. Go step by step, forward and back.
- **"You already know half of this"**: every lesson says what it is built from, and **How it all connects** shows the whole map.
- **Interview gym**: 30 problems in 14 patterns. Each one goes *spot the pattern → plan → pseudocode → fill the gaps → alone*. Solved problems come back after 1, 3, 7, 14 and 30 days.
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

On Windows you can double-click `START.bat`. To open it like any other program, double-click `MAKE-SHORTCUT.bat` once: it puts **C++ for Dummies** on the desktop and in the Start menu.

Without a compiler on your computer, the app uses the one inside the page (see above). Only very old browsers can not do that: there the lessons check the text of your code.

Your code is compiled and run on your own computer, as a normal program with a time limit but without a sandbox. Only run code you trust. Only the app itself, on the same computer, may use the runner.

## For people who change things

| Command | What it does |
| --- | --- |
| `npm test` | compiles the answers of the 16 newest lessons and of every problem, runs them, and checks that an untouched lesson is not accepted |
| `npm run lint` | looks for mistakes in the app's code |
| `npm run build` | builds the web page into `dist/` |

- `src/data/courses.ts`: order and names of the lessons
- `src/data/kid.ts`: the stories · `src/data/firstSteps.ts`, `newLessons.ts`: the code steps
- `src/data/visuals.ts`: the moving pictures · `src/data/practice.ts`: the interview gym
- `tools/cppRunner.ts`: compiles and runs the code

The order of the lessons follows the public catalog of Full Sail University's Computer Science associate degree. This project is not made by, connected to or approved by Full Sail University, LeetCode or HackerRank.

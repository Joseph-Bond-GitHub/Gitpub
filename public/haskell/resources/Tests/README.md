# Functional Programming - Practice Tests

## Introduction

This directory contains a collection of programming exercises designed
to help you develop and revise your understanding of Haskell and
functional programming.

Each test involves building a program that solves a particular problem.
Rather than answering unrelated questions, you will implement a series
of functions that work together to create a complete program.

These tests are unofficial practice resources and do not contribute
towards your university module grade.

## Topics Covered

Across the tests, you will encounter topics including:

- Functions and function composition
- Pattern matching
- Guarded equations
- Recursion
- List comprehensions
- Higher-order functions
- Polymorphism
- Type classes and constraints
- Custom data types
- Recursive data types
- Lazy evaluation
- Functors
- Applicatives
- Monads
- Parsers

Different tests may focus on different topics and difficulty levels.

## Test Directory Structure

Each test is contained within its own folder:

    Tests/
        README.md
        test1/
        test2/
        test3/
        ...

Each test folder normally contains five files.

### README.md

Contains the instructions for the individual exercise.

Read this file before attempting the test. It explains:

- The purpose of the program.
- The background of the problem.
- The functions you must implement.
- The expected behaviour of each function.
- The available marks.
- Any optional extensions.

### Answer.hs

This is the file you are expected to complete.

It contains the names, type signatures and descriptions of the
functions you need to implement.

Uncompleted functions are marked with undefined.

You may add your own helper functions and imports, but you must
not change the names or type signatures of the required functions.

### Provided.hs

Contains definitions that have already been implemented for you.

These may include:

- Custom data types.
- Type synonyms.
- Example datasets.
- Predefined functions.
- Example inputs.
- Supporting definitions.

You should not need to modify this file.

The testing system automatically combines these definitions with
your answer file.

### Test.hs

Contains the supporting functions used by the marking system.

You do not need to run or modify this file yourself.

### cases.json

Contains the individual test cases, expected results and feedback
used to mark your implementations.

Avoid reading this file while attempting an exercise, as it contains
information that could help you answer the questions.

## Completing a Test

1. Open the folder of the test you wish to attempt.
2. Read its README.md file.
3. Examine the provided definitions in Provided.hs.
4. Open Answer.hs.
5. Implement the required functions.
6. Use the terminal to test your progress.
7. Review your mistakes and improve your implementations.
8. Repeat until you are satisfied with your result.

You do not need to complete every function before running the tests.

You are encouraged to test your work regularly.

## Testing Your Answers

There are two marking modes available.

Both modes run the same test cases against your current answers.
The difference is the amount of feedback that you receive.

### testSilent

Silent testing is intended for independent practice.

From the terminal, enter:

    testSilent test1

Replace test1 with the name of the test you are attempting.

For example:

    testSilent test2

Silent testing provides:

- Your marks for each function.
- Your overall mark.
- Your percentage.
- The numbers of the tests you failed.

It does not reveal the expected answers or provide corrective hints.

Example output:

    RESULTS

    Total: 32/40
    Percentage: 80%

    Failed tests: 4, 7, 13, 18, 24, 29, 35, 38

You should normally use this mode first.

### testInfo

Detailed testing is intended to help you understand and correct
your mistakes.

From the terminal, enter:

    testInfo test1

Detailed testing provides:

- The test expression.
- Whether the test passed or failed.
- The expected result for failed tests.
- The result returned by your implementation.
- A hint explaining what you should investigate.
- Your overall mark and percentage.

Example output:

    [FAIL] Test 7

    Function: countPositive
    Expression: countPositive [-2,0,3,4]
    Expected: 2
    Received: 3

    Hint:
    Zero is not a positive number.
    Check the condition used in your function.

The feedback is intended to guide you towards a solution rather
than provide a complete implementation.

Use this mode when you are unable to identify a mistake yourself.

### Running Tests From Within a Directory

You can also navigate directly into a test directory:

    cd Tests/test1

Then run either command without specifying the test name:

    testSilent

or:

    testInfo

You do not need to enter GHCi before using the testing commands.

## Understanding Your Results

Each test case is worth one mark.

Different exercises may contain different numbers of test cases.

A function may pass some tests while failing others.

This usually means that your implementation works for certain
inputs but does not correctly handle every situation.

Pay particular attention to:

- Empty lists.
- Single-element lists.
- Repeated values.
- Negative numbers and zero.
- Incorrect assumptions about input order.
- Missing base cases.
- Incorrect recursive calls.
- Different input types.
- Nested recursive data structures.
- Boundary conditions.

Remember that passing every test does not mathematically prove
that your implementation is correct.

The marking system only checks a finite collection of inputs.

An uncompleted function or a function that produces an error
may fail its associated test cases.

Because the browser compiles individual test expressions,
larger tests may take some time to complete.

## Saving Your Work

The original exercise files are shared resources.

Changes made to these files are temporary and will be restored
to their original contents when you refresh the website.

This allows you to attempt the same test again from scratch
without having to manually remove your previous answers.

However, this also means that refreshing the page will remove
your changes to Answer.hs.

If you want to keep your work, either:

- Download your completed Answer.hs file.
- Create a personal file and copy your implementation into it.

Personal files are stored locally in your browser and remain
available after refreshing the website.

Clearing your browser's website data may remove personal files,
so download important work as a backup.

## Rules and Recommendations

These exercises are intended to improve your understanding
of functional programming.

You are encouraged to:

- Attempt each function independently.
- Consult your lecture notes.
- Use Hoogle to investigate unfamiliar Haskell functions.
- Write your own additional test cases.
- Experiment with alternative implementations.
- Understand why your solution works.
- Discuss different approaches with other students.

Avoid:

- Changing required function names or type signatures.
- Modifying the marking system to obtain a higher score.
- Hardcoding answers for individual test cases.
- Reading cases.json before attempting an exercise.
- Copying solutions without understanding them.

## Optional Extensions

Some tests include optional extension tasks.

These are not included in the main mark but provide opportunities
to explore more advanced programming techniques.

You may design your own functions, types and implementations
when completing extensions.

## Browser Environment

This website uses a browser-based Haskell compiler.

Although the terminal provides commands similar to GHCi,
it is not a complete GHCi or Linux environment.

Some Haskell libraries, language extensions and commands
may not be supported.

If a program behaves unexpectedly, consider whether the problem
is caused by your implementation or by a compiler limitation.

## Final Note

The objective is not simply to achieve full marks.

The objective is to understand the problem, develop a correct
implementation and be able to explain how and why it works.

Good luck!

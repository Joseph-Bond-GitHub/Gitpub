# Programming Exercise: Student Database Analysis

In this exercise, you are given a database containing information
about students at a fictional university.

Unlike previous exercises, you are not required to build a complete
program. Instead, you will use Haskell expressions to retrieve,
filter and calculate information from an existing dataset.

You will practise:

- Working with lists and tuples.
- List comprehensions.
- Higher-order functions.
- Filtering and counting.
- Function composition.
- Pattern matching.
- Arithmetic operations.
- Combining multiple conditions.

## Getting Started

Open the terminal and enter:

    cd Tests/test2
    ghci Database.hs

The database is called students.

Each entry in the database is represented by a tuple containing
five pieces of information:

    (Name, Subject, Score, Attendance, Year)

For example, a fictional entry might look like:

    ("James", "Maths", 75, 90, 1)

This represents a first-year mathematics student with a score
of 75 and an attendance percentage of 90.

Scores and attendance are integers between 0 and 100.

A passing score is 40 or above.

A first-class score is 70 or above.

## Completing the Exercise

For each question:

1. Work out a suitable Haskell expression.
2. Execute the expression in the terminal.
3. Record the numerical result in answer.txt.

You must work out the Haskell expressions yourself.

You may use standard Haskell functions, list comprehensions,
lambda expressions and your own helper functions.

Each question must produce a single integer.

When a question asks for an average, round down to the nearest
whole number. Do not round to the nearest integer.

Do not change the question labels in answer.txt.

## Part 1: Retrieving Information (10 marks)

1. What is Alfie's score?

2. What is Amelia's attendance percentage?

3. What is Ben's score?

4. What is Chloe's year of study?

5. What is Daniel's attendance percentage?

6. What is Isla's score?

7. What is Oscar's score?

8. What is Poppy's attendance percentage?

9. What is Sophie's year of study?

10. How many students are in the database?

## Part 2: Filtering and Counting (10 marks)

11. How many students study Maths?

12. How many students study CS?

13. How many students study Physics?

14. How many students achieved a passing score?

15. How many students failed?

16. How many students achieved a first-class score?

17. How many students have attendance of at least 90%?

18. How many students have attendance below 75%?

19. How many students are in their first year?

20. How many students are in their second year?

## Part 3: Calculations and Aggregation (10 marks)

21. What is the sum of every student's score?

22. What is the sum of every student's attendance percentage?

23. What is the average score across all students?

24. What is the average attendance percentage across all students?

25. What is the highest score in the database?

26. What is the lowest score in the database?

27. What is the highest attendance percentage?

28. What is the lowest attendance percentage?

29. What is the combined score of all Maths students?

30. What is the combined score of all Physics students?

## Part 4: Advanced Queries (10 marks)

31. How many students achieved a first-class score AND have
    attendance of at least 90%?

32. How many students scored below 50 AND have attendance
    below 75%?

33. How many CS students achieved a first-class score?

34. How many first-year students achieved a passing score?

35. What is the combined score of all second-year students?

36. What is the highest score achieved by a first-year student?

37. What is the combined attendance percentage of all students
    who achieved a first-class score?

38. How many students achieved a first-class score OR have
    attendance of at least 90%?

    A student satisfying both conditions must only be counted once.

39. What is the average score of students with attendance
    of at least 90%?

40. How many distinct score values exist in the database?

## Marking

Each question is worth one mark.

The total available mark is 40.

To check your answers without revealing the correct values, run:

    testSilent test2

To receive the expected answers and feedback, run:

    testInfo test2

The marking system checks the numerical results in answer.txt.

You should ensure that every answer was obtained using Haskell
rather than by manually inspecting the database.

## Optional Extensions

Once you have completed the main exercise, try the following
additional challenges.

A. Produce a list of students ordered by their score, from
highest to lowest.

B. Find the name of the student with the highest score
in each subject.

C. Produce a list containing each subject and its average score.

D. Create a function that accepts any subject and returns
the students studying that subject.

E. Create a function that accepts a minimum score and
minimum attendance percentage, returning all students
who meet both requirements.

F. Investigate whether students with higher attendance
appear to achieve higher scores.

These extensions do not contribute towards your mark.

## Saving Your Work

The supplied files are restored when the webpage is refreshed.

Download your completed answer.txt file
if you wish to keep your work.

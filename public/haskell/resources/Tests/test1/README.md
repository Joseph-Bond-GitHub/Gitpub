# Programming Exercise: Railway Networks and Journey Planning

In this exercise you will write a small Haskell program that models a
railway network and allows passengers to plan journeys between stations.

Your program will be able to:

- Represent railway stations and connections.
- Calculate the duration and cost of a journey.
- Find possible routes between two stations.
- Avoid visiting the same station more than once.
- Find the cheapest and fastest available journeys.
- Produce a readable journey report.

You will practise:

- Recursion on lists and recursive data types.
- Higher-order functions (map, filter, concatMap, folds).
- List comprehensions.
- Polymorphism and type-class constraints.
- Pattern matching.
- The Maybe data type.
- Recursive functions that return multiple results.

## Marking

The exercise is marked out of 40.

Each of the four main parts is worth 10 marks.
The optional extensions do not contribute towards the mark.

There are no restrictions on which standard Haskell functions you may use.

Do not change the names or type signatures of the functions in Answer.hs.
You may add as many helper functions as you need.

## Getting started

You are given five files:

- README.md: the instructions for the exercise.
- Answer.hs: the file you must complete.
- Provided.hs: the data types and example railway networks.
- Test.hs: the functions used by the marking system.
- cases.json: the individual tests used to mark your work.

Only edit Answer.hs.

To test your progress, open the terminal and run:

    testSilent test1

This gives your score and identifies the tests you have failed,
without revealing their expected results.

For more detailed feedback, run:

    testInfo test1

This shows your results, the expected results and hints where appropriate.

You do not need to complete the entire exercise before testing it.

Passing every test does not prove that your functions are correct
for every possible input.

## Background

A railway network consists of stations connected by railway lines.

Each connection has four pieces of information:

    (departure, destination, duration, fare)

Duration is measured in minutes.
Fare is measured in pounds, using whole numbers for simplicity.

For example:

    ("London", "Oxford", 55, 25)

represents a train travelling from London to Oxford, taking 55 minutes
and costing 25 pounds.

Connections are directional. A connection from London to Oxford
does not necessarily mean that a connection from Oxford to London
exists.

Consider the following network:

                 B
                / \
               /   \
              A     D
               \   /
                \ /
                 C

There may be several possible journeys from A to D.

The shortest journey in terms of time is not necessarily the
cheapest journey.

Our task is to find and compare these journeys.

------------------------------------------------------------
## Part 1: Representing railway networks (10 marks)
------------------------------------------------------------

We represent connections and networks using the following types:

    type Connection a = (a, a, Int, Int)
    type Network a = [Connection a]

Notice that these types are polymorphic.

A station could be represented by a String, an Int, a Char,
or any other type that supports equality where required.

### 1. stations

    stations :: Eq a => Network a -> [a]

Return a list containing every station in the network.

Each station should appear exactly once.

Read the connections from left to right, considering the departure
station before the destination station.

Preserve the order in which stations are first encountered.

For example:

    stations [('A','B',4,5), ('B','C',2,3)]
    == "ABC"

An empty network contains no stations.

### 2. outgoing

    outgoing :: Eq a => Network a -> a -> [Connection a]

Return all connections whose departure station is the given station.

Preserve the original order of the connections.

Remember that connections are directional.

### 3. direct

    direct :: Eq a => Network a -> a -> a -> Bool

Determine whether a direct connection exists between two stations.

For example:

    direct [('A','B',4,5)] 'A' 'B' == True

    direct [('A','B',4,5)] 'B' 'A' == False

A station is not automatically connected to itself.

### 4. reverseNetwork

    reverseNetwork :: Network a -> Network a

Reverse the direction of every connection.

The duration and fare remain unchanged.

Preserve the order of the connections.

For example:

    reverseNetwork [('A','B',4,5)]
    == [('B','A',4,5)]

Why does this function not require an Eq constraint?

------------------------------------------------------------
## Part 2: Representing journeys (10 marks)
------------------------------------------------------------

A journey is represented using a recursive data type:

    data Journey a
        = End a
        | Leg a Int Int (Journey a)
        deriving (Eq, Show)

End represents the final station of a journey.

Leg represents the current station, the duration and fare of the
next connection, and the remainder of the journey.

For example:

    Leg 'A' 4 5
        (Leg 'B' 2 3
            (End 'C'))

represents the journey:

    A -> B -> C

The entire journey takes 6 minutes and costs 8 pounds.

### 5. stops

    stops :: Journey a -> [a]

Return all stations visited during a journey, in order.

Include the starting and finishing stations.

For example:

    stops (Leg 'A' 4 5 (End 'B')) == "AB"

### 6. duration

    duration :: Journey a -> Int

Calculate the total duration of a journey.

An End contains no further travelling time.

### 7. fare

    fare :: Journey a -> Int

Calculate the total cost of a journey.

An End contains no further travelling cost.

### 8. validJourney

    validJourney :: Eq a => Network a -> Journey a -> Bool

Determine whether every connection in a journey exists in the network.

The departure, destination, duration and fare must all match.

A connection with the correct stations but an incorrect fare
is not valid.

A journey consisting only of End is valid, even if that station
does not appear in the network.

Repeated stations are allowed by this function.
It only checks that the connections exist.

------------------------------------------------------------
## Part 3: Finding journeys (10 marks)
------------------------------------------------------------

There may be many possible journeys between two stations.

Some railway networks also contain cycles.

For example:

    A -> B -> C -> A

If we are not careful, our program could travel around this cycle
forever.

To prevent this, a journey must not visit the same station twice.

You may assume that all networks used in this part are finite.

### 9. journeysFrom

    journeysFrom :: Eq a
                 => Network a
                 -> a
                 -> a
                 -> [a]
                 -> [Journey a]

The arguments are:

    journeysFrom network current destination visited

The function returns every possible journey from current to destination,
without visiting any station in visited or repeating a station.

If current is already in visited, return an empty list.

Otherwise, if current is the destination, return:

    [End current]

When exploring further connections, remember to record the current
station as visited.

Explore outgoing connections in their original network order.
Completely explore the first connection before moving to the next.

This is called depth-first search.

Parallel connections should be treated separately, even when they
connect the same stations.

Think carefully about the base cases.

### 10. findJourneys

    findJourneys :: Eq a => Network a -> a -> a -> [Journey a]

Return every possible non-repeating journey between the two stations.

There are no previously visited stations when the search begins.

If the departure and destination are the same, the result is a
single journey consisting of End.

This function should be quite short.

### 11. reachable

    reachable :: Eq a => Network a -> a -> a -> Bool

Determine whether any possible journey exists between the two stations.

### 12. via

    via :: Eq a => a -> [Journey a] -> [Journey a]

Keep only journeys that visit the specified station.

The starting and finishing stations count as visited stations.

Preserve the order of the journeys.

### 13. withinTime

    withinTime :: Int -> [Journey a] -> [Journey a]

Keep only journeys whose total duration is less than or equal to
the given time limit.

Preserve the order of the journeys.

------------------------------------------------------------
## Part 4: Comparing and reporting journeys (10 marks)
------------------------------------------------------------

Different passengers have different priorities.

One passenger may want the cheapest journey, whilst another may
want to arrive as quickly as possible.

We can use the functions we have already written to compare journeys.

### 14. cheapest

    cheapest :: [Journey a] -> Maybe (Journey a)

Return the journey with the lowest total fare.

Return Nothing if the list is empty.

If two journeys have the same fare, select the one with the
shorter duration.

If they also have the same duration, select the first journey
in the list.

### 15. fastest

    fastest :: [Journey a] -> Maybe (Journey a)

Return the journey with the shortest total duration.

Return Nothing if the list is empty.

If two journeys have the same duration, select the cheaper journey.

If they also have the same fare, select the first journey
in the list.

### 16. report

    report :: Journey String -> String

Return a human-readable description of a journey.

The format must be exactly:

    London -> Oxford -> Reading | 80 min | GBP 35

Separate the station names with " -> ".

Then include the total duration and total fare.

For example:

    report (Leg "London" 55 25 (Leg "Oxford" 25 10 (End "Reading")))

should return:

    "London -> Oxford -> Reading | 80 min | GBP 35"

A journey consisting of a single station should return something like:

    "London | 0 min | GBP 0"

Do not include a trailing newline.

Hint: investigate intercalate from Data.List.

### 17. plan

    plan :: Eq a
         => Network a
         -> a
         -> a
         -> (Maybe (Journey a), Maybe (Journey a))

Return the cheapest and fastest journeys between the given stations.

The cheapest journey should appear first in the pair.

If no journey exists, return:

    (Nothing, Nothing)

Try to avoid performing the same route search twice.

------------------------------------------------------------
## Part 5: Extensions (optional)
------------------------------------------------------------

These extensions do not contribute towards your mark.

You may complete any of them once the four main parts are finished.

### A. Return journeys

Find a journey from a departure station to a destination and back.

Can the cheapest return journey be found by independently finding
the cheapest outward and return journeys?

### B. Changing trains

Introduce an additional cost for changing trains.

Modify the journey comparison functions to account for this cost.

### C. Railway closures

Write a function that removes a station and all connections involving
that station from the network.

Use this to investigate how railway closures affect available journeys.

### D. Journey constraints

Allow passengers to specify:

- A maximum fare.
- A maximum journey duration.
- Stations they must visit.
- Stations they must avoid.

Find all journeys that satisfy these conditions.

### E. Multi-objective optimisation

Find all journeys for which no alternative is both cheaper and faster,
or at least as good on both measures and strictly better on one.

Why might there be more than one such journey?

### F. Larger networks

Create your own railway network containing at least twenty stations.

Investigate how the number of possible journeys grows as you
introduce additional connections.

Can you improve the efficiency of your search?

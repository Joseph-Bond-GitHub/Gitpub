-- ============================================================
-- Railway Networks and Journey Planning
-- Provided definitions
--
-- You do not need to edit this file.
-- ============================================================

-- ------------------------------------------------------------
-- Data types
-- ------------------------------------------------------------

-- (departure, destination, duration, fare)

type Connection a = (a, a, Int, Int)

type Network a = [Connection a]


-- A recursive representation of a journey.

data Journey a
    = End a
    | Leg a Int Int (Journey a)
    deriving (Eq, Show)


-- ------------------------------------------------------------
-- Network 1: Small railway network
-- ------------------------------------------------------------

-- Connections:
--
-- A -> B : 4 minutes, GBP 5
-- A -> C : 2 minutes, GBP 8
-- B -> C : 1 minute,  GBP 2
-- B -> D : 5 minutes, GBP 4
-- C -> D : 3 minutes, GBP 3
-- C -> A : 2 minutes, GBP 8
--
-- Notice that A -> C -> A forms a cycle.

smallNetwork :: Network Char
smallNetwork =
    [ ('A', 'B', 4, 5)
    , ('A', 'C', 2, 8)
    , ('B', 'C', 1, 2)
    , ('B', 'D', 5, 4)
    , ('C', 'D', 3, 3)
    , ('C', 'A', 2, 8)
    ]


-- ------------------------------------------------------------
-- Network 2: Numeric stations
-- ------------------------------------------------------------

-- A network where stations are represented by integers.

numericNetwork :: Network Int
numericNetwork =
    [ (1, 2, 10, 3)
    , (2, 3, 15, 4)
    , (1, 3, 30, 5)
    , (3, 4, 10, 2)
    , (4, 2, 5, 1)
    , (5, 6, 8, 2)
    ]


-- ------------------------------------------------------------
-- Network 3: British railway stations
-- ------------------------------------------------------------

-- These durations and prices are fictional.
-- They are provided for programming practice only.

britishNetwork :: Network String
britishNetwork =
    [ ("London", "Oxford", 55, 25)
    , ("London", "Reading", 25, 20)
    , ("Reading", "Oxford", 25, 10)
    , ("Oxford", "Birmingham", 65, 30)
    , ("Reading", "Birmingham", 90, 40)
    , ("Birmingham", "Manchester", 85, 35)
    , ("Manchester", "Lancaster", 55, 18)
    , ("Birmingham", "Lancaster", 150, 45)
    , ("Oxford", "Reading", 25, 10)
    , ("Lancaster", "Manchester", 55, 18)
    , ("Manchester", "Liverpool", 50, 12)
    , ("Liverpool", "Lancaster", 70, 20)
    ]


-- ------------------------------------------------------------
-- Network 4: Custom station type
-- ------------------------------------------------------------

data Station
    = Central
    | North
    | South
    | Airport
    | University
    deriving (Eq, Show)

cityNetwork :: Network Station
cityNetwork =
    [ (Central, North, 10, 2)
    , (Central, South, 15, 3)
    , (North, Airport, 20, 5)
    , (South, University, 5, 1)
    , (University, Airport, 25, 4)
    , (Airport, Central, 30, 6)
    ]


-- ------------------------------------------------------------
-- Network 5: Parallel connections
-- ------------------------------------------------------------

parallelNetwork :: Network Char
parallelNetwork =
    [ ('X', 'Y', 5, 10)
    , ('X', 'Y', 10, 5)
    , ('Y', 'Z', 5, 2)
    ]


-- ------------------------------------------------------------
-- Example journeys
-- ------------------------------------------------------------

journey1 :: Journey Char
journey1 =
    Leg 'A' 4 5
        (Leg 'B' 5 4
            (End 'D'))


journey2 :: Journey Char
journey2 =
    Leg 'A' 2 8
        (Leg 'C' 3 3
            (End 'D'))


journey3 :: Journey Char
journey3 =
    Leg 'A' 4 5
        (Leg 'B' 1 2
            (Leg 'C' 3 3
                (End 'D')))


journey4 :: Journey Char
journey4 = End 'A'


-- A journey with an incorrect fare.

invalidJourney1 :: Journey Char
invalidJourney1 =
    Leg 'A' 4 100
        (End 'B')


-- A journey containing a connection that does not exist.

invalidJourney2 :: Journey Char
invalidJourney2 =
    Leg 'D' 4 5
        (End 'A')


-- A valid journey that visits a station twice.

cyclicJourney :: Journey Char
cyclicJourney =
    Leg 'A' 2 8
        (Leg 'C' 2 8
            (End 'A'))


-- ------------------------------------------------------------
-- Collections of example journeys
-- ------------------------------------------------------------

sampleJourneys :: [Journey Char]
sampleJourneys =
    [journey1, journey2, journey3]


-- Example journeys using full station names.

londonJourney :: Journey String
londonJourney =
    Leg "London" 55 25
        (Leg "Oxford" 25 10
            (End "Reading"))


northernJourney :: Journey String
northernJourney =
    Leg "Birmingham" 85 35
        (Leg "Manchester" 55 18
            (End "Lancaster"))

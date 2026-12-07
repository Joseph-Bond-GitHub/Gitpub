-- ============================================================
-- Railway Networks and Journey Planning
--
-- Complete the functions below.
--
-- Do not change the names or types of the functions.
-- You may add your own helper functions.
--
-- To test your work:
--
--     testSilent test1
--     testInfo test1
--
-- Data types and example networks are in Provided.hs.
-- ============================================================

import Data.List (intercalate, nub, sortBy)

-- ------------------------------------------------------------
-- Part 1: Representing railway networks
-- ------------------------------------------------------------

-- All stations in the network, without duplicates.
-- Preserve the order of their first occurrence.

stations :: Eq a => Network a -> [a]
stations = undefined


-- All connections departing from the specified station.
-- Preserve their original order.

outgoing :: Eq a => Network a -> a -> [Connection a]
outgoing = undefined


-- Does a direct connection exist between two stations?

direct :: Eq a => Network a -> a -> a -> Bool
direct = undefined


-- Reverse the direction of every connection.
-- The duration and fare remain unchanged.

reverseNetwork :: Network a -> Network a
reverseNetwork = undefined


-- ------------------------------------------------------------
-- Part 2: Representing journeys
-- ------------------------------------------------------------

-- Return every station visited during the journey.

stops :: Journey a -> [a]
stops = undefined


-- Calculate the total travelling time.

duration :: Journey a -> Int
duration = undefined


-- Calculate the total fare.

fare :: Journey a -> Int
fare = undefined


-- Does every connection used by the journey exist in the network?
-- Both the duration and fare must match.

validJourney :: Eq a => Network a -> Journey a -> Bool
validJourney = undefined


-- ------------------------------------------------------------
-- Part 3: Finding journeys
-- ------------------------------------------------------------

-- Find every non-repeating journey to the destination.
--
-- Arguments:
--   network
--   current station
--   destination station
--   previously visited stations
--
-- Explore connections in their original order.

journeysFrom :: Eq a
             => Network a
             -> a
             -> a
             -> [a]
             -> [Journey a]
journeysFrom = undefined


-- Find all journeys between two stations.

findJourneys :: Eq a => Network a -> a -> a -> [Journey a]
findJourneys = undefined


-- Is it possible to travel between two stations?

reachable :: Eq a => Network a -> a -> a -> Bool
reachable = undefined


-- Keep only journeys that visit a specified station.

via :: Eq a => a -> [Journey a] -> [Journey a]
via = undefined


-- Keep journeys that take no longer than the given time.

withinTime :: Int -> [Journey a] -> [Journey a]
withinTime = undefined


-- ------------------------------------------------------------
-- Part 4: Comparing and reporting journeys
-- ------------------------------------------------------------

-- Find the journey with the lowest fare.
-- Break ties using duration, then original list order.

cheapest :: [Journey a] -> Maybe (Journey a)
cheapest = undefined


-- Find the journey with the shortest duration.
-- Break ties using fare, then original list order.

fastest :: [Journey a] -> Maybe (Journey a)
fastest = undefined


-- Produce a readable journey description.
--
-- Example format:
-- London -> Oxford | 55 min | GBP 25

report :: Journey String -> String
report = undefined


-- Return the cheapest and fastest journeys.
-- Perform the route search only once if possible.

plan :: Eq a
     => Network a
     -> a
     -> a
     -> (Maybe (Journey a), Maybe (Journey a))
plan = undefined

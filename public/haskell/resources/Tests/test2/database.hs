-- ============================================================
-- Student Database Analysis
--
-- This database is provided for you.
-- Do not change any of its values.
--
-- Each student is represented by:
--
-- (Name, Subject, Score, Attendance, Year)
--
-- All students and results are fictional.
-- ============================================================

import Data.List

type Name = String
type Subject = String
type Score = Int
type Attendance = Int
type Year = Int

type Student =
    (Name, Subject, Score, Attendance, Year)

type Database = [Student]


-- ------------------------------------------------------------
-- Student records
-- ------------------------------------------------------------

students :: Database
students =
    [ ("Alfie",    "Maths",   78,  92, 1)
    , ("Amelia",   "CS",      91,  98, 2)
    , ("Ben",      "Physics", 64,  85, 1)
    , ("Chloe",    "Maths",   85,  96, 2)
    , ("Daniel",   "CS",      55,  70, 1)
    , ("Ella",     "Physics", 72,  88, 2)
    , ("Freddie",  "Maths",   43,  65, 1)
    , ("Grace",    "CS",      88,  94, 2)
    , ("Harry",    "Physics", 39,  60, 1)
    , ("Isla",     "Maths",   96, 100, 2)
    , ("Jack",     "CS",      67,  82, 1)
    , ("Lily",     "Physics", 81,  90, 2)
    , ("Mason",    "Maths",   50,  75, 1)
    , ("Mia",      "CS",      74,  89, 2)
    , ("Noah",     "Physics", 58,  78, 1)
    , ("Olivia",   "Maths",   92,  97, 2)
    , ("Oscar",    "CS",      40,  68, 1)
    , ("Poppy",    "Physics", 86,  95, 2)
    , ("Theo",     "Maths",   69,  84, 2)
    , ("Sophie",   "CS",      83,  91, 1)
    ]

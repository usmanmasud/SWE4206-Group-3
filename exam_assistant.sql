-- Exam Assistant database schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS courses (
    id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_code  TEXT NOT NULL UNIQUE
          CHECK (course_code <> '' AND course_code = UPPER(course_code) AND POSITION(' ' IN course_code) = 0),
    course_title TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS topics (
    id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    topic      TEXT NOT NULL,
    UNIQUE (course_id, topic)
);

CREATE TABLE IF NOT EXISTS exams (
    id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id INTEGER NOT NULL UNIQUE REFERENCES courses(id) ON DELETE CASCADE,
    exam_date DATE NOT NULL,  -- YYYY-MM-DD
    exam_time TEXT NOT NULL,
    exam_venue     TEXT NOT NULL
);

# Exam Assistant API

Node.js / Express service between the frontend, the exam data and the local GRAFT-1B-Agentic model.

## Run it

Needs Node.js 22.9 or newer.

```bash
cd backend
npm install
npm start        # http://localhost:3000   (npm run dev restarts on changes)
npm test         # no model needed
```

Settings are optional: copy `.env.example` to `.env` to change them.

### Start the model

Exam lookup works without the model. Study tips and study plans need it.

1. Download `GRAFT-1B-agentic-Q6_K.gguf` (about 970 MB) from
   <https://huggingface.co/SmallAICreator/GRAFT-1B-Agentic>. **Do not commit it.**
2. Download llama.cpp from <https://github.com/ggml-org/llama.cpp/releases>
   (Windows laptop without a graphics card: the `win-cpu-x64` zip) and unzip it.
3. Run:

```bash
llama-server -m path/to/GRAFT-1B-agentic-Q6_K.gguf --jinja -c 4096 -np 1 --host 127.0.0.1 --port 8080
```

## For the frontend

### `GET /api/health`

```json
{ "status": "ok", "model": "ready" }
```

`model` is `ready` or `offline`. Use it for the "Local AI Ready / Offline" badge.

### `POST /api/chat`

```json
{ "message": "When is SWE4206 examination?", "intent": "exam_lookup" }
```

- `message`: required, 1 to 500 characters.
- `intent`: optional, `exam_lookup`, `study_tips` or `study_plan`. Send it when the student pressed a use-case button.
  If the message itself clearly asks for something else, the message wins.

Every successful reply has `type` and `reply` (text to show). Choose the card from `type`:

| `type` | Meaning | Extra fields |
|---|---|---|
| `exam` | Exam found | `exam` |
| `study_tips` | Tips | `exam`, `tips.preparation[]`, `tips.revision[]`, `note` |
| `study_plan` | Plan | `exam`, `plan.daysRemaining`, `plan.days[]`, `note` |
| `course_needed` | No course code given | `intent` |
| `course_not_found` | Code not in the data | `intent`, `courseCode` |
| `exam_passed` | Plan asked for after the exam | `intent`, `exam` |
| `exam_today` | Plan asked for on exam day | `intent`, `exam` |
| `help` | Not one of the three use cases | |

After `course_needed`, send its `intent` back with the student's next message, so that a bare "SWE4206" continues the
same request. The API does not remember earlier messages.

`exam`:

```json
{
  "code": "SWE4206",
  "title": "Open-Source Software Development and Applications",
  "date": "2027-01-15",
  "dateLabel": "15 January 2027",
  "time": "10:00 AM",
  "venue": "Computer Science Hall",
  "topics": ["Version control & distributed Git workflows"]
}
```

One entry of `plan.days`:

```json
{ "day": 1, "date": "2027-01-10", "title": "Learn", "topics": ["..."], "activities": ["..."] }
```

Show `note` on tips and plans: it tells students to check them against their course materials.
Tips and plans can take a while on a laptop, so show the loading message until the reply arrives.

### Errors

```json
{ "error": { "code": "MODEL_UNAVAILABLE", "message": "Text that can be shown to the student." } }
```

| HTTP | `code` |
|---|---|
| 400 | `EMPTY_MESSAGE`, `MESSAGE_TOO_LONG`, `INVALID_REQUEST` |
| 404 | `NOT_FOUND` |
| 500 | `INTERNAL_ERROR` |
| 502 | `MODEL_BAD_RESPONSE` |
| 503 | `MODEL_UNAVAILABLE` |
| 504 | `MODEL_TIMEOUT` |

## Exam data

Without `DATABASE_URL`, the API uses the **sample data** in `data/exams.sample.json`. To use PostgreSQL:

1. Create an empty database, e.g. `CREATE DATABASE exam_assistant;`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`:
   `postgres://USER:PASSWORD@localhost:5432/exam_assistant`
   (write special characters in the password in URL form, e.g. `@` as `%40`).
3. Run `npm run db:setup`. It creates the tables from `exam_assistant.sql` and adds the sample exams.
   Courses that are already there are left alone.
4. Run `npm start`. It should print `Exam data from: PostgreSQL`.

When adding real exams:

- Store course codes in upper case with no spaces or hyphens (`SWE4206`), or they will not be found.
- A course needs a row in `exams`, otherwise students are told it was not found.
- Add topics where possible. Without them, tips and plans are based on the course title only.
- Time and venue are shown exactly as stored.

## How the model is used

The model only writes study advice. Exam facts come straight from the data, and the code sets the number of days in a
plan and which topics go on each day, so the model cannot invent a date or a venue in the exam card, or add extra days.

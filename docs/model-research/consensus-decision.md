# Consensus Model Decision

Meeting record: [`../meeting-minutes/group-consensus-meeting.md`](../meeting-minutes/group-consensus-meeting.md)

## 1. Language Model Selected

| Field | Details |
|---|---|
| Model | **GRAFT-1B-Agentic** |
| Overview | A ~1B-parameter instruction-tuned ("agentic") language model, derived from Qwen3-1.7B by shrinking and fine-tuning, distributed as a quantized GGUF file for llama.cpp. |
| Parameter size | ~1 billion (well under the 4B guideline) |
| Open-source license | Apache-2.0 (verified on the Hugging Face model card) |
| Source URL | <https://huggingface.co/SmallAICreator/GRAFT-1B-Agentic> |
| Originating organization | UltraLabs / SmallAICreator (Hugging Face); base model Qwen3 by the Qwen team, Alibaba Cloud |
| File used | `GRAFT-1B-agentic-Q6_K.gguf` (~970 MB) |

## 2. Evaluation & Justification

> **TODO (PM):** list every member's candidate in the table and adjust the paragraph to reflect the actual discussion. Keep it to 200 words or fewer, because it becomes Group Report Section 1.

| Candidate (submitted by) | License | Params | Runs on a CPU-only laptop? | Fit for our use cases | Notes |
|---|---|---|---|---|---|
| GRAFT-1B-Agentic | Apache-2.0 | ~1B | Yes (Q6_K, ~1 GB RAM) | Good: follows instructions, returns schema-valid JSON | **Selected** |
| | | | | | |

**Draft justification:** Each member presented one model. The group compared them on (1) an explicit OSI-approved license, (2) size, since the app has to run on members' CPU-only laptops, (3) instruction following and reliable structured (JSON) output for tips and plans, and (4) ease of local serving. GRAFT-1B-Agentic was chosen because it is Apache-2.0 licensed, small enough (~1B, ~970 MB quantized) to run offline through llama.cpp without a GPU, and tuned for agent-style instruction following. That gave dependable JSON output under a schema constraint in our tests. Being Apache-2.0 also lets us release our code under the same license.

## 3. Application Use Cases (max 3)

1. **Exam lookup**: students ask when and where a course exam is. The answer comes from the database, so it is always accurate.
2. **Study tips**: preparation and revision tips generated from the course's listed topics.
3. **Study plan**: a day-by-day schedule (learn / practise / recall) from today until the day before the exam.

## 4. Key Capabilities of the Language Model

- Instruction following through the model's chat template
- Structured JSON generation constrained by a JSON schema (validated, retried once on a bad reply)
- Grounded generation from supplied context (course title and topics)
- Fully offline CPU inference through llama.cpp's OpenAI-compatible local HTTP server

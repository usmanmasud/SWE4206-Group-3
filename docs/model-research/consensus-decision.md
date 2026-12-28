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

Members posted their research (name, parameters, license, source, capabilities, limitations, use-case ideas) to the group chat between 13 and 15 December 2026, after the kickoff Google Meet on 13 December. The selection discussion took place in the group chat on **18 December 2026 (about 5:05–7:33 PM)**.

| Candidate | Proposed by | Params | License | Notes |
|---|---|---|---|---|
| Qwen2.5-1.5B-Instruct | Mubaraq, Auwalu, Umar | 1.54B | Apache-2.0 | First choice (3 proposers, strong chatbot); dropped because the PM reported another group had already chosen it |
| GRAFT-1B | Yasir | ~1B | Apache-2.0 | Proposed as the replacement; the agentic variant was adopted |
| SmolLM3-3B | Adamu, Abdulhafiz | 3B | Apache-2.0 | Proposed with a CV-analyser idea, which members felt was too complex |
| Granite-4.0-Micro | Abdussalam | 3B | Apache-2.0 | Proposed for a code-security reviewer |
| Granite-3.1-1B-A400M-Instruct | Imran | 1.3B (400M active) | Apache-2.0 | Considered |
| Qwen3-1.7B | Abubakar | 1.7B | Apache-2.0 | Considered (GRAFT's base model) |
| H2O-Danube2-1.8B-Chat | Joshua | 1.8B | Apache-2.0 | Considered |
| OLMo-2-0425-1B-Instruct | Stephen | 1B | Apache-2.0 | Considered |
| HERO-4B | Ridwan | 4B | Apache-2.0 | Coding-agent model; at the size limit and needs an agent framework |
| FastChat-T5-3B-v1.0 | Rukayya | 3B | Apache-2.0 | Older encoder-decoder model; weaker reasoning |

**Justification.** The group first favoured Qwen2.5-1.5B-Instruct, which three members had proposed independently. When the PM reported that another group had already chosen it, Rukayya proposed GRAFT-1B-Agentic, the agentic variant of Yasir's submission, GRAFT-1B. It is derived from Qwen3, so it keeps the qualities the group liked in Qwen while avoiding a duplicate across groups. It is also smaller and faster (~1B parameters, runs on CPU-only laptops), follows system prompts well (keeping a university assistant on topic) and supports single-step tool calling (useful for looking up exam schedules). Rukayya confirmed the official Hugging Face source and its Apache-2.0 license, and the PM accepted it ("GRAFT is a perfect choice"). The use case (an exam assistant) was agreed in the chat on 22 December and confirmed at the Google Meet on 24 December.

## 3. Application Use Cases (max 3)

1. **Exam lookup**: students ask when and where a course exam is. The answer comes from the database, so it is always accurate.
2. **Study tips**: preparation and revision tips generated from the course's listed topics.
3. **Study plan**: a day-by-day schedule (learn / practise / recall) from today until the day before the exam.

## 4. Key Capabilities of the Language Model

- Instruction following through the model's chat template
- Structured JSON generation constrained by a JSON schema (validated, retried once on a bad reply)
- Grounded generation from supplied context (course title and topics)
- Fully offline CPU inference through llama.cpp's OpenAI-compatible local HTTP server

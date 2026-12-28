# WealthGenie AI Architecture & Safety Rules

This directory contains the system prompts, safety guardrails, and future retrieval-augmented generation (RAG) specifications for WealthGenie's AI Financial Literacy Tutor.

## Principles

1. **No Fake AI**: In Phase 0, client-side keyword matching and simulated bot responses have been completely removed.
2. **Backend-Mediated LLM**: The backend handles signed-in dashboard chat via POST /api/ai/chat and optional lesson generation via POST /api/learn/lesson. Frontend bundles never receive provider keys.
3. **Honest State**: If `GEMINI_API_KEY` is not present in the backend environment, the system gracefully and honestly declares that the AI tutor is unconfigured, providing clear setup instructions rather than pretending to generate answers.
4. **Compliance & Guardrails**:
   - WealthGenie is an educational platform, not a SEBI-registered Investment Adviser (RIA).
   - Prohibits specific stock recommendations, speculation, and guaranteed returns.
   - Grounded in Indian financial instruments (SIPs, Nifty 50, FD/RD, PPF/EPF, UPI safety).
5. **Future Grounding (RAG)**: In future phases, tutor responses will be grounded in verified documents from SEBI, RBI, AMFI, and Nifty Indices stored under `/data/processed/`.

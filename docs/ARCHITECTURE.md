# Detective Master — Architecture

## Overview

Detective Master is a monorepo with three packages:

- **shared** — TypeScript types, constants, and Zod validators used by both API and mobile
- **api** — Express REST API with Clean Architecture (controllers → services → repositories → models)
- **mobile** — Expo React Native app with feature-based folder structure

## Data Flow

```
Mobile App → REST API → Service Layer → Repository → MongoDB
                              ↓
                        OpenAI Service
```

## AI Engines

1. **Case Generator** — Creates full procedural cases on demand
2. **Interrogation Engine** — NPC dialogue with memory, lies, and knowledge limits
3. **Notebook Generator** — Auto-summarizes clues, contradictions, and suspects
4. **Resolution Evaluator** — Scores accusations and generates final reports

## Security

- JWT access (15m) + refresh (7d) tokens
- bcrypt password hashing (12 rounds)
- Prompt injection sanitization on interrogation messages
- Rate limiting on all routes; stricter limits on AI endpoints
- Case ownership verification on every protected route
- Server-only fields: `culpritId`, `isGuilty`, `alibi.isTrue`

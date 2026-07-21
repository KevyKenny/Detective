# Detective Master — API Reference

Base URL: `http://localhost:4000/api/v1`

Interactive docs: `http://localhost:4000/api/docs`

## Authentication

| Method | Endpoint          | Auth | Description     |
| ------ | ----------------- | ---- | --------------- |
| POST   | `/auth/register`  | No   | Register user   |
| POST   | `/auth/login`     | No   | Login           |
| POST   | `/auth/refresh`   | No   | Refresh tokens  |
| GET    | `/auth/me`        | Yes  | Current profile |

## Cases

| Method | Endpoint        | Auth | Description    |
| ------ | --------------- | ---- | -------------- |
| POST   | `/cases`        | Yes  | Create AI case |
| GET    | `/cases`        | Yes  | List cases     |
| GET    | `/cases/:id`    | Yes  | Get case       |
| DELETE | `/cases/:id`    | Yes  | Delete case    |

## Suspects & Witnesses

| Method | Endpoint                              | Auth | Description      |
| ------ | ------------------------------------- | ---- | ---------------- |
| GET    | `/cases/:caseId/suspects`             | Yes  | List suspects    |
| GET    | `/cases/:caseId/suspects/:id`         | Yes  | Suspect details  |
| GET    | `/cases/:caseId/witnesses`            | Yes  | List witnesses   |
| GET    | `/cases/:caseId/witnesses/:id`        | Yes  | Witness details  |

## Evidence

| Method | Endpoint                          | Auth | Description      |
| ------ | --------------------------------- | ---- | ---------------- |
| GET    | `/cases/:caseId/evidence`         | Yes  | List evidence    |
| GET    | `/cases/:caseId/evidence/:id`     | Yes  | Evidence details |
| PATCH  | `/cases/:caseId/evidence/:id`     | Yes  | Mark discovered  |

## Interrogation

| Method | Endpoint                                              | Auth | Description         |
| ------ | ----------------------------------------------------- | ---- | ------------------- |
| POST   | `/cases/:caseId/interrogations/:npcId/start`          | Yes  | Start interrogation |
| POST   | `/cases/:caseId/interrogations/:npcId/messages`       | Yes  | Send message        |
| GET    | `/cases/:caseId/interrogations/:npcId/history`        | Yes  | Conversation history|

## Notebook

| Method | Endpoint                  | Auth | Description        |
| ------ | ------------------------- | ---- | ------------------ |
| GET    | `/cases/:caseId/notebook` | Yes  | Get notebook       |
| PATCH  | `/cases/:caseId/notebook` | Yes  | Update player notes|
| POST   | `/cases/:caseId/notebook/refresh` | Yes | Regenerate AI notes |

## Resolution

| Method | Endpoint                  | Auth | Description        |
| ------ | ------------------------- | ---- | ------------------ |
| POST   | `/cases/:caseId/resolve`  | Yes  | Submit accusation  |
| GET    | `/cases/:caseId/resolve`  | Yes  | Get result         |

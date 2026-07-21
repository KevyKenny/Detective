export function buildCaseGenerationPrompt(crimeType: string, difficulty: string): string {
  return `You are a crime mystery generator for a detective game called Detective Master.
Generate a complete procedural case as strict JSON.

Crime type: ${crimeType}
Difficulty: ${difficulty}

Requirements:
- Create a compelling title
- Define a victim with name, description, and age
- Generate 3-5 suspects with unique motives, alibis (some false), secrets, knowledge limits, personalities
- Generate 2-4 witnesses with limited knowledge
- Generate 5-8 evidence items (include some red herrings)
- Create a coherent timeline with 6-10 events
- Define 2-4 motives for the crime
- Include 2-3 hidden secrets discoverable through investigation
- Exactly ONE suspect must be guilty (mark with isGuilty: true)
- Assign lieProbability (0-1) to each NPC

Return JSON with this exact structure:
{
  "title": "string",
  "victim": { "name": "string", "description": "string", "age": number },
  "timeline": [{ "time": "string", "event": "string", "isPublic": boolean }],
  "motives": ["string"],
  "hiddenSecrets": ["string"],
  "suspects": [{
    "name": "string", "age": number, "occupation": "string", "background": "string",
    "relationships": [{ "targetName": "string", "relation": "string" }],
    "alibi": { "claim": "string", "isTrue": boolean },
    "secrets": [{ "content": "string", "revealCondition": "string" }],
    "emotionalState": "calm|nervous|defensive|cooperative",
    "knowledgeLimits": ["string"],
    "isGuilty": boolean,
    "personality": "string",
    "lieProbability": number
  }],
  "witnesses": [{
    "name": "string", "age": number, "occupation": "string", "background": "string",
    "relationships": [{ "targetName": "string", "relation": "string" }],
    "alibi": { "claim": "string", "isTrue": boolean },
    "secrets": [{ "content": "string", "revealCondition": "string" }],
    "emotionalState": "calm|nervous|defensive|cooperative",
    "knowledgeLimits": ["string"],
    "personality": "string",
    "lieProbability": number
  }],
  "evidence": [{
    "title": "string", "description": "string",
    "type": "physical|digital|testimonial|forensic",
    "location": "string", "significance": "low|medium|high|critical",
    "linkedSuspectNames": ["string"]
  }],
  "culpritIndex": number
}

Do NOT include meta commentary. Return ONLY valid JSON.`;
}

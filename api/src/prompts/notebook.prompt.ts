export function buildNotebookPrompt(caseData: {
  title: string;
  crimeType: string;
  timeline: { time: string; event: string }[];
  suspects: { name: string; background: string; alibi: string }[];
  evidence: { title: string; description: string; discovered: boolean }[];
  conversations: { npcName: string; messages: string[] }[];
}): string {
  return `You are a detective's assistant generating notebook entries for case "${caseData.title}" (${caseData.crimeType}).

TIMELINE:
${caseData.timeline.map((t) => `- ${t.time}: ${t.event}`).join('\n')}

SUSPECTS:
${caseData.suspects.map((s) => `- ${s.name}: ${s.background}. Alibi: ${s.alibi}`).join('\n')}

EVIDENCE:
${caseData.evidence.map((e) => `- ${e.title}: ${e.description} [${e.discovered ? 'discovered' : 'undiscovered'}]`).join('\n')}

INTERROGATION NOTES:
${caseData.conversations.map((c) => `${c.npcName}: ${c.messages.join(' | ')}`).join('\n')}

Generate notebook entries as JSON:
{
  "suspectSummaries": [{ "suspectName": "string", "summary": "string" }],
  "keyClues": ["string"],
  "contradictions": [{ "description": "string", "involvedNames": ["string"] }],
  "timelineNotes": ["string"]
}

Focus on actionable detective insights. Return ONLY valid JSON.`;
}

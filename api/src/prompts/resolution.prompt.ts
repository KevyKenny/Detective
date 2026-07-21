export function buildResolutionPrompt(caseData: {
  title: string;
  crimeType: string;
  accusedName: string;
  actualCulpritName: string;
  isCorrect: boolean;
  evidenceFound: number;
  totalEvidence: number;
  contradictionsFound: number;
  reasoning?: string;
}): string {
  return `Generate a final detective case report for "${caseData.title}" (${caseData.crimeType}).

The detective accused: ${caseData.accusedName}
The actual culprit was: ${caseData.actualCulpritName}
Accusation ${caseData.isCorrect ? 'CORRECT' : 'INCORRECT'}
Evidence collected: ${caseData.evidenceFound}/${caseData.totalEvidence}
Contradictions found: ${caseData.contradictionsFound}
${caseData.reasoning ? `Detective's reasoning: ${caseData.reasoning}` : ''}

Write a dramatic 2-3 paragraph final report summarizing the investigation outcome.
If the accusation was wrong, explain who the real culprit was and how the evidence pointed to them.
If correct, congratulate the detective's deductive reasoning.

Return JSON: { "report": "string" }
Return ONLY valid JSON.`;
}

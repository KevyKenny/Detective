import mongoose from 'mongoose';
import { CreateCaseInput } from '@detective/shared';
import { openAIService } from './OpenAIService';
import { buildCaseGenerationPrompt } from '../../prompts/caseGeneration.prompt';
import { caseRepository } from '../../repositories/CaseRepository';
import { suspectRepository } from '../../repositories/SuspectRepository';
import { witnessRepository } from '../../repositories/WitnessRepository';
import { evidenceRepository } from '../../repositories/EvidenceRepository';
import { notebookRepository } from '../../repositories/NotebookRepository';
import { userRepository } from '../../repositories/UserRepository';
import { ApiError } from '../../utils/ApiError';
import { logger } from '../../utils/logger';

interface GeneratedCase {
  title: string;
  victim: { name: string; description: string; age?: number };
  timeline: { time: string; event: string; isPublic: boolean }[];
  motives: string[];
  hiddenSecrets: string[];
  suspects: {
    name: string;
    age?: number;
    occupation: string;
    background: string;
    relationships: { targetName: string; relation: string }[];
    alibi: { claim: string; isTrue: boolean };
    secrets: { content: string; revealCondition: string }[];
    emotionalState: string;
    knowledgeLimits: string[];
    isGuilty: boolean;
    personality: string;
    lieProbability: number;
  }[];
  witnesses: {
    name: string;
    age?: number;
    occupation: string;
    background: string;
    relationships: { targetName: string; relation: string }[];
    alibi: { claim: string; isTrue: boolean };
    secrets: { content: string; revealCondition: string }[];
    emotionalState: string;
    knowledgeLimits: string[];
    personality: string;
    lieProbability: number;
  }[];
  evidence: {
    title: string;
    description: string;
    type: string;
    location: string;
    significance: string;
    linkedSuspectNames: string[];
  }[];
  culpritIndex: number;
}

export class CaseGeneratorService {
  async generateCase(userId: string, input: CreateCaseInput) {
    const prompt = buildCaseGenerationPrompt(input.crimeType, input.difficulty);
    const raw = await openAIService.chatCompletion(
      'You are a crime mystery generator. Return only valid JSON.',
      prompt,
      { jsonMode: true, maxTokens: 4000 },
    );
    const generated = openAIService.parseJsonResponse<GeneratedCase>(raw);

    if (!generated.suspects?.length || generated.culpritIndex === undefined) {
      throw new ApiError(500, 'AI generated invalid case data');
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const newCase = await caseRepository.create({
        userId: new mongoose.Types.ObjectId(userId),
        title: generated.title,
        crimeType: input.crimeType,
        victim: generated.victim,
        timeline: generated.timeline,
        motives: generated.motives,
        hiddenSecrets: generated.hiddenSecrets,
        difficulty: input.difficulty,
        status: 'active',
      });

      const caseId = newCase._id.toString();

      const suspects = await suspectRepository.createMany(
        generated.suspects.map((s) => ({
          caseId: newCase._id,
          name: s.name,
          age: s.age,
          occupation: s.occupation,
          background: s.background,
          relationships: s.relationships,
          alibi: { claim: s.alibi.claim, isTrue: s.alibi.isTrue },
          secrets: s.secrets.map((sec) => ({ ...sec, revealed: false })),
          emotionalState: s.emotionalState,
          knowledgeLimits: s.knowledgeLimits,
          isGuilty: s.isGuilty,
          personality: s.personality,
          lieProbability: s.lieProbability,
        })),
      );

      const culpritId = suspects[generated.culpritIndex]?._id;
      if (culpritId) {
        await caseRepository.update(caseId, { culpritId });
      }

      const suspectNameMap = new Map(suspects.map((s) => [s.name, s._id]));

      await witnessRepository.createMany(
        generated.witnesses.map((w) => ({
          caseId: newCase._id,
          name: w.name,
          age: w.age,
          occupation: w.occupation,
          background: w.background,
          relationships: w.relationships,
          alibi: { claim: w.alibi.claim, isTrue: w.alibi.isTrue },
          secrets: w.secrets.map((sec) => ({ ...sec, revealed: false })),
          emotionalState: w.emotionalState,
          knowledgeLimits: w.knowledgeLimits,
          personality: w.personality,
          lieProbability: w.lieProbability,
        })),
      );

      await evidenceRepository.createMany(
        generated.evidence.map((e) => ({
          caseId: newCase._id,
          title: e.title,
          description: e.description,
          type: e.type,
          location: e.location,
          significance: e.significance,
          discovered: false,
          linkedSuspectIds: (e.linkedSuspectNames || [])
            .map((name) => suspectNameMap.get(name))
            .filter((id): id is NonNullable<typeof id> => id != null),
        })),
      );

      await notebookRepository.create({
        caseId: newCase._id,
        suspectSummaries: suspects.map((s) => ({
          suspectId: s._id,
          summary: `${s.name} - ${s.occupation}. ${s.background.slice(0, 100)}...`,
        })),
        keyClues: [],
        contradictions: [],
        timelineNotes: generated.timeline.map((t) => `${t.time}: ${t.event}`),
        playerNotes: '',
      });

      await userRepository.incrementStats(userId, 'played');
      await session.commitTransaction();

      logger.info(`Case generated: ${caseId} for user ${userId}`);
      return this.formatCaseResponse(newCase, suspects.length);
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  private formatCaseResponse(caseDoc: { _id: { toString(): string }; toObject(): object }, _suspectCount: number) {
    const obj = caseDoc.toObject() as Record<string, unknown>;
    delete obj.culpritId;
    delete obj.hiddenSecrets;
    return { ...obj, id: caseDoc._id.toString() };
  }
}

export const caseGeneratorService = new CaseGeneratorService();

import crypto from 'crypto';
import { GoogleGenAI, Type } from '@google/genai';
import type { AlternativeLifeInput, AlternativeLifeNarrative } from '../src/types/museum';

const SYSTEM_INSTRUCTION = `You write for The Museum of Unlived Lives.
Follow these language rules strictly:
- Short sentences. Everyday words. Reading level of a 12-year-old.
- Warm, calm, human tone. Like a friend speaking softly.
- Feelings come from small, simple details (a cold cup of tea, a missed train), not big dramatic words.
- Never claim to predict the visitor's real future. This is strictly a fictional story ("A story, not a prediction.").
- Include both quiet beauty and ordinary trouble so the story feels real, not like a fairy tale.`;

export async function generateAlternativeLife(
  input: AlternativeLifeInput
): Promise<AlternativeLifeNarrative> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `Visitor answers (some may be empty):
- Choice they still think about: ${input.decisionCrossesMind || 'Not shared'}
- Childhood dream: ${input.childhoodDream || 'Not shared'}
- Chance walked away from: ${input.walkedAwayFrom || 'Not shared'}
- Place they wanted to live: ${input.placeAlwaysWanted || 'Not shared'}
- What they would try if nobody was watching: ${input.pursueWithoutJudgment || 'Not shared'}

Write a short, simple, warm fictional story with 8 clear parts using plain everyday words.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Simple 4-6 word title for this story.' },
              timelineLabel: { type: Type.STRING, description: 'Short label like: A Story, Not a Prediction.' },
              place: { type: Type.STRING, description: '2 short, plain sentences about the street, weather, or home.' },
              pursuit: { type: Type.STRING, description: '2 short sentences about daily work or hobby.' },
              connection: { type: Type.STRING, description: '2 short sentences about one meaningful person.' },
              unexpectedEvent: { type: Type.STRING, description: '2 short sentences about a surprise turn.' },
              difficultConsequence: { type: Type.STRING, description: '2 short sentences about one hard or lonely part.' },
              ordinaryMoment: { type: Type.STRING, description: '2 short sentences about one simple afternoon.' },
              whatWasLost: { type: Type.STRING, description: '2 short sentences about what that life would have missed from real life.' },
              closingPassage: { type: Type.STRING, description: '1-2 short closing lines reminding the reader this is only a story.' },
            },
            required: [
              'title',
              'timelineLabel',
              'place',
              'pursuit',
              'connection',
              'unexpectedEvent',
              'difficultConsequence',
              'ordinaryMoment',
              'whatWasLost',
              'closingPassage',
            ],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      if (raw) {
        const parsed = JSON.parse(raw) as Omit<
          AlternativeLifeNarrative,
          'id' | 'generationProvider' | 'inputData' | 'createdAt'
        >;
        return {
          id: crypto.randomUUID(),
          ...parsed,
          generationProvider: 'gemini-4-hydrogen',
          inputData: input,
          createdAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn('Gemini generation unavailable, using template fallback:', err instanceof Error ? err.message : err);
    }
  }

  return buildCuratedFallbackNarrative(input);
}

export function buildCuratedFallbackNarrative(input: AlternativeLifeInput): AlternativeLifeNarrative {
  const placeSeed = input.placeAlwaysWanted?.trim() || 'a quiet town near gray water';
  const dreamSeed = input.childhoodDream?.trim() || input.pursueWithoutJudgment?.trim() || 'making small things by hand';
  const choiceSeed = input.decisionCrossesMind?.trim() || input.walkedAwayFrom?.trim() || 'the day you packed one bag instead of staying';

  return {
    id: crypto.randomUUID(),
    title: `The Room Where You Tried ${dreamSeed.slice(0, 32)}`,
    timelineLabel: 'A story, not a prediction',
    place: `In this story, you live in ${placeSeed}. The window rattles a little when buses pass below.`,
    pursuit: `Most mornings you spend working on ${dreamSeed}. Some days feel slow and plain, just like any job.`,
    connection: `Around the third winter, a neighbor starts leaving extra keys on your hook. You drink tea together when it rains.`,
    unexpectedEvent: `Five years after ${choiceSeed}, a letter arrives offering you a chance to move again. You sit at the table all night before answering.`,
    difficultConsequence: `That road still costs something real. You miss old birthdays back home, and some nights feel quiet in a heavy way.`,
    ordinaryMoment: `On a plain Thursday, you wash two apples at the sink while someone practices piano downstairs. Nothing big happens, and it feels good.`,
    whatWasLost: `That version of you never gets to meet the people you know today. Every road leaves another road behind.`,
    closingPassage: `This is only a story made from your words—not a prediction. You are still standing in your own life.`,
    generationProvider: 'curated-fallback',
    inputData: input,
    createdAt: new Date().toISOString(),
  };
}

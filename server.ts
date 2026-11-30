import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  if (message === 'MISSING_API_KEY') {
    return res.status(400).json({
      error: 'Gemini API key is not configured. Check the Settings > Secrets panel in Google AI Studio.',
    });
  }
  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
    return res.status(403).json({
      error: 'Your Gemini API key was rejected. Please verify it in the Settings > Secrets panel.',
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return res.status(429).json({
      error: 'Rate limit reached for the free tier. Wait a moment and try again.',
    });
  }
  return res.status(500).json({
    error: `AI request failed: ${message}`,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Tool 1: Idea-to-Spec Translator
  app.post('/api/architect/translate', async (req, res) => {
    try {
      const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim() : '';
      const goalContext = typeof req.body?.goalContext === 'string' ? req.body.goalContext.trim() : '';

      if (!idea || idea.length < 5) {
        return res.status(400).json({ error: 'Please describe your tool idea in at least a few words.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Rough idea: ${idea}${goalContext ? `\nPreferred style or audience: ${goalContext}` : ''}`,
        config: {
          systemInstruction:
            'You are Tool 1 (The Idea-to-Spec Translator), part of the AI Workspace Architect for complete beginners using $0 free tools. ' +
            'Take the user\'s rough 1-2 sentence idea and turn it into a clear, jargon-free, 4-part blueprint: Purpose, Inputs, Step-by-Step Logic, and Output Format. ' +
            'Also provide a clean, copy-paste-ready System Prompt they can drop into Google AI Studio or save in their Prompt Vault. Keep explanations practical, plain English, and encouraging.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              toolTitle: {
                type: Type.STRING,
                description: 'Short, clear name for the tool in title case.',
              },
              purpose: {
                type: Type.STRING,
                description: 'Plain-English 2-3 sentence summary of what the tool does and who it helps.',
              },
              inputs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    inputType: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['name', 'inputType', 'description'],
                },
                description: 'The 1 to 4 inputs the user provides.',
              },
              logicSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Ordered step-by-step plain-English instructions of how the tool transforms the inputs.',
              },
              outputFormat: {
                type: Type.STRING,
                description: 'Clear description of the exact final output format the user receives.',
              },
              systemPrompt: {
                type: Type.STRING,
                description: 'A complete, copy-paste-ready system prompt that turns an AI model into this exact tool.',
              },
              nextStepTip: {
                type: Type.STRING,
                description: 'One friendly sentence telling the beginner what to do next (e.g. save to Vault or build in Tool 5).',
              },
            },
            required: ['toolTitle', 'purpose', 'inputs', 'logicSteps', 'outputFormat', 'systemPrompt', 'nextStepTip'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // Tool 4: Plain-English Bug Fixer
  app.post('/api/architect/fix-bug', async (req, res) => {
    try {
      const codeBundle = typeof req.body?.codeBundle === 'string' ? req.body.codeBundle.trim() : '';
      const errorMessage = typeof req.body?.errorMessage === 'string' ? req.body.errorMessage.trim() : '';

      if (!codeBundle) {
        return res.status(400).json({ error: 'Please paste your code or bundled .txt file.' });
      }
      if (!errorMessage) {
        return res.status(400).json({ error: 'Please paste the error message or describe what went wrong.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `CODE OR BUNDLE:\n${codeBundle.slice(0, 60000)}\n\nERROR MESSAGE / PROBLEM:\n${errorMessage}`,
        config: {
          systemInstruction:
            'You are Tool 4 (The Plain-English Bug Fixer) for a complete beginner. ' +
            'Explain what broke in simple, everyday English without scary jargon. Explain why it happened, give 2-3 quick checks to verify the fix, ' +
            'and ALWAYS output the complete, copy-paste-ready replacement file (never partial diffs or "...rest of code...").',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              whatBroke: {
                type: Type.STRING,
                description: 'Simple 2-3 sentence plain-English explanation of what went wrong.',
              },
              whyItHappened: {
                type: Type.STRING,
                description: 'Beginner-friendly explanation of the root cause.',
              },
              howToVerify: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 simple checks to confirm the bug is gone.',
              },
              fixedFileName: {
                type: Type.STRING,
                description: 'Filename for the fixed replacement file, e.g. index.html or app.py.',
              },
              fixedCode: {
                type: Type.STRING,
                description: 'The complete, copy-paste-ready replacement file with the fix applied.',
              },
            },
            required: ['whatBroke', 'whyItHappened', 'howToVerify', 'fixedFileName', 'fixedCode'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // Tool 5: Instant App Skeleton Generator
  app.post('/api/architect/generate-skeleton', async (req, res) => {
    try {
      const blueprintText = typeof req.body?.blueprintText === 'string' ? req.body.blueprintText.trim() : '';
      const format = req.body?.format === 'python' ? 'python' : 'html';

      if (!blueprintText || blueprintText.length < 10) {
        return res.status(400).json({ error: 'Please paste a 4-part blueprint or load one from Tool 1.' });
      }

      const ai = getAiClient();
      const formatGuidance =
        format === 'html'
          ? 'Generate a complete, single-file index.html web application using clean inline CSS and vanilla JavaScript (no external CDN dependencies required so it works offline by double-clicking). Include clear placeholder/sample logic so every button and input works immediately in the browser.'
          : 'Generate a complete, zero-dependency Python 3 script (app.py) using only the Python standard library so it runs immediately with `python3 app.py` at $0 cost. Include clear comments for beginners.';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `BLUEPRINT:\n${blueprintText}\n\nTARGET FORMAT: ${format.toUpperCase()}`,
        config: {
          systemInstruction:
            `You are Tool 5 (The Instant App Skeleton Generator) for a beginner using $0 free tools. ${formatGuidance} ` +
            'Output the complete, working file ready for copy-paste.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fileName: {
                type: Type.STRING,
                description: 'Either index.html or app.py.',
              },
              summary: {
                type: Type.STRING,
                description: 'Plain-English 2-sentence overview of what the generated starter app does.',
              },
              howToRun: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 simple beginner steps to save and run this file on a computer.',
              },
              code: {
                type: Type.STRING,
                description: 'The complete, copy-paste-ready source file.',
              },
            },
            required: ['fileName', 'summary', 'howToRun', 'code'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // Tool 7: Live API-Connected Tool Sandbox
  app.post('/api/architect/test-prompt', async (req, res) => {
    try {
      const systemInstruction =
        typeof req.body?.systemInstruction === 'string' ? req.body.systemInstruction.trim() : '';
      const userPrompt = typeof req.body?.userPrompt === 'string' ? req.body.userPrompt.trim() : '';

      if (!userPrompt) {
        return res.status(400).json({ error: 'Please enter a test prompt to send.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: systemInstruction ? { systemInstruction } : undefined,
      });

      return res.json({
        text: response.text ?? '',
        model: MODEL_NAME,
      });
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // Skill Builder: Generate reusable SKILL.md specification
  app.post('/api/architect/build-skill', async (req, res) => {
    try {
      const goal = typeof req.body?.goal === 'string' ? req.body.goal.trim() : '';
      const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Workflows';

      if (!goal || goal.length < 5) {
        return res.status(400).json({ error: 'Please describe what this skill should do in at least a few words.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Skill goal or workflow: ${goal}\nCategory: ${category}`,
        config: {
          systemInstruction:
            'You are a Skill Architect helping a beginner create reusable SKILL.md instruction modules for AI tools. ' +
            'Generate a crisp, structured, zero-jargon skill definition with clear trigger conditions, numbered step-by-step rules, ' +
            'a concrete output template, and a complete SKILL.md file starting with YAML frontmatter (--- name and description ---).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              slug: {
                type: Type.STRING,
                description: 'Lowercase hyphenated skill identifier, e.g. meeting-notes-cleaner.',
              },
              title: {
                type: Type.STRING,
                description: 'Human-readable title in title case.',
              },
              description: {
                type: Type.STRING,
                description: '1-2 sentence trigger description explaining what the skill does and when to load it.',
              },
              whenToUse: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 concrete trigger scenarios when this skill applies.',
              },
              rules: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '4 to 6 clear numbered rules the AI must follow whenever this skill is active.',
              },
              outputTemplate: {
                type: Type.STRING,
                description: 'A clean example or template showing the exact output format expected.',
              },
            },
            required: ['slug', 'title', 'description', 'whenToUse', 'rules', 'outputTemplate'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Workspace Architect listening on http://localhost:${PORT}`);
  });
}

startServer();

import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Loader2, Send } from 'lucide-react';
import type { BlueprintSpec } from '../types/workspace';
import { downloadTextFile } from '../utils/exportGenerators';

interface Tool7ApiToolProps {
  blueprints: BlueprintSpec[];
  initialSystemInstruction?: string;
  onMarkComplete: () => void;
}

export default function Tool7ApiTool({
  blueprints,
  initialSystemInstruction,
  onMarkComplete,
}: Tool7ApiToolProps) {
  const [systemInstruction, setSystemInstruction] = useState(
    initialSystemInstruction ||
      blueprints[0]?.systemPrompt ||
      'You are a helpful, concise plain-English assistant for a beginner builder. Answer clearly in 3 bullet points.',
  );

  useEffect(() => {
    if (initialSystemInstruction) {
      setSystemInstruction(initialSystemInstruction);
    }
  }, [initialSystemInstruction]);
  const [userPrompt, setUserPrompt] = useState(
    'Give me 3 practical tips for organizing my first small coding project folder.',
  );
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scriptLang, setScriptLang] = useState<'python' | 'node'>('python');
  const [copied, setCopied] = useState(false);

  async function handleRunSandbox(e: React.FormEvent) {
    e.preventDefault();
    if (!userPrompt.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/architect/test-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction, userPrompt }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not run Gemini request.');
      }
      setOutput(data.text);
      onMarkComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const starterScript = useMemo(() => {
    const safeSys = systemInstruction.replaceAll('"""', '\\"\\"\\"').replaceAll('`', '\\`');
    if (scriptLang === 'python') {
      return `# Save as: my_tool.py
# Install once: pip install google-genai
# Set your free AI Studio key in your terminal:
#   export GEMINI_API_KEY="your-key-from-aistudio"
# Run: python3 my_tool.py

import os
from google import genai
from google.genai import types

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

system_prompt = """${safeSys}"""

user_input = input("Enter your input: ")

response = client.models.generate_content(
    model="gemini-4-hydrogen",
    contents=user_input,
    config=types.GenerateContentConfig(
        system_instruction=system_prompt
    ),
)

print("\\n--- RESULT ---")
print(response.text)
`;
    }
    return `// Save as: my_tool.mjs
// Install once: npm install @google/genai
// Set your free AI Studio key in your terminal:
//   export GEMINI_API_KEY="your-key-from-aistudio"
// Run: node my_tool.mjs

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const systemInstruction = \`${safeSys}\`;
const userInput = process.argv.slice(2).join(" ") || "Hello! Help me plan my next small tool.";

const response = await ai.models.generateContent({
  model: "gemini-4-hydrogen",
  contents: userInput,
  config: { systemInstruction },
});

console.log(response.text);
`;
  }, [scriptLang, systemInstruction]);

  function handleCopyScript() {
    navigator.clipboard.writeText(starterScript);
    setCopied(true);
    onMarkComplete();
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Test Your Prompt Live & Export a Local Script</h2>
          <p className="text-sm text-slate-600 mt-1">
            Run any System Instruction live right here using Gemini, then download the matching Python or Node.js script to run directly from your computer.
          </p>
        </div>

        {blueprints.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Load System Prompt from Tool 1:</span>
            {blueprints.map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => setSystemInstruction(bp.systemPrompt)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {bp.toolTitle}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleRunSandbox} className="space-y-4">
          <div>
            <label htmlFor="api-sys" className="block text-xs font-medium text-slate-700 mb-1.5">
              System Instruction (The tool&apos;s permanent rules)
            </label>
            <textarea
              id="api-sys"
              rows={3}
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="api-user" className="block text-xs font-medium text-slate-700 mb-1.5">
              Test Input
            </label>
            <textarea
              id="api-user"
              rows={2}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Running Gemini...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Test Live with Gemini</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {output && (
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="text-xs font-semibold text-slate-500">Live Output</div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {output}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Ready-to-Run Local Script</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Uses your System Instruction above with <code className="bg-slate-100 px-1 py-0.5 rounded">gemini-4-hydrogen</code>. Never shares keys in code—reads from your terminal environment variable.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setScriptLang('python')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  scriptLang === 'python' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Python
              </button>
              <button
                type="button"
                onClick={() => setScriptLang('node')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  scriptLang === 'node' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Node.js
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyScript}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadTextFile(scriptLang === 'python' ? 'my_tool.py' : 'my_tool.mjs', starterScript);
                onMarkComplete();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <pre className="overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre">
          {starterScript}
        </pre>
      </div>
    </div>
  );
}

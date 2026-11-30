import { X } from 'lucide-react';
import { ROADMAP_TOOLS } from '../data/starterKitData';
import type { ToolId } from '../types/workspace';

interface StarterKitModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToTool: (id: ToolId) => void;
}

export default function StarterKitModal({ open, onClose, onJumpToTool }: StarterKitModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kit-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="kit-modal-title" className="text-base font-semibold text-slate-900">
              AI Workspace Architect Starter Kit
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Zero-cost workflow guide · 4 Phases · 8 Tools
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close starter kit guide"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6 text-sm text-slate-700">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Core Rules for Beginners</h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li>
                <strong className="text-slate-900">1. Zero-Cost First:</strong> Every tool exports single-file HTML pages or zero-dependency Python scripts that run locally without a credit card.
              </li>
              <li>
                <strong className="text-slate-900">2. Beginner Clarity:</strong> Plain-English explanations and step-by-step instructions with zero assumed setup knowledge.
              </li>
              <li>
                <strong className="text-slate-900">3. One Tool at a Time:</strong> Start with Tool 1, confirm it works, then move to the next tool in order.
              </li>
              <li>
                <strong className="text-slate-900">4. Copy-Paste Ready:</strong> All generated code and prompts output as complete files so you never have to guess where snippets go.
              </li>
            </ul>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">The 4-Phase Tool-Building Roadmap</h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {ROADMAP_TOOLS.map((tool) => (
                <div key={tool.id} className="p-3.5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500">{tool.phaseTitle}</div>
                    <div className="text-sm font-medium text-slate-900">
                      {tool.number}. {tool.title}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{tool.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToTool(tool.id);
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

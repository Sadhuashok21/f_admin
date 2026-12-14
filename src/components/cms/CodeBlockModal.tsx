import React, { useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-markup-templating';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-php';
import { Modal } from '../common/Modal';
import { Code, Copy, Check } from 'lucide-react';

interface CodeBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (codeHtml: string) => void;
  defaultLanguage?: string;
}

const COMPILER_SUPPORTED_LANGS = new Set([
  'c', 'cpp', 'java', 'python', 'javascript', 'typescript',
  'sql', 'html', 'css', 'go', 'rust', 'php', 'ruby', 'csharp', 'kotlin', 'swift',
]);

export const CodeBlockModal: React.FC<CodeBlockModalProps> = ({ isOpen, onClose, onInsert, defaultLanguage }) => {
  const [title, setTitle] = useState('Code Example');
  const [language, setLanguage] = useState(defaultLanguage || 'c');
  const [code, setCode] = useState(`#include <stdio.h>\n\nint main() {\n    int age = 21;\n    printf("Age: %d\\n", age);\n    return 0;\n}`);
  const [output, setOutput] = useState('Age: 21');
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [includeOpenInCodeLab, setIncludeOpenInCodeLab] = useState(true);
  const [launchTarget, setLaunchTarget] = useState<'compiler' | 'codelab'>('compiler');
  const [heightMode, setHeightMode] = useState<'auto' | '260' | '360' | '420' | '560' | 'custom'>('420');
  const [customHeightPx, setCustomHeightPx] = useState('450');

  React.useEffect(() => {
    if (isOpen && defaultLanguage) {
      setLanguage(defaultLanguage);
    }
  }, [isOpen, defaultLanguage]);

  const handleInsert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    const prismLang = language === 'html' || language === 'xml' ? 'markup' : language;
    const grammar = Prism.languages[prismLang] || Prism.languages.clike;
    const highlightedCode = grammar
      ? Prism.highlight(code, grammar, prismLang)
      : code
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');

    const escapedOutput = output
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const lines = code.trim().split('\n');
    const lineNumbersHtml = showLineNumbers
      ? `<div class="code-line-numbers" style="user-select: none; opacity: 0.4; padding-right: 12px; border-right: 1px solid rgba(255,255,255,0.1); margin-right: 12px; text-align: right;">${lines.map((_, i) => `<div>${i + 1}</div>`).join('')}</div>`
      : '';

    const outputBlock = output.trim()
      ? `
        <div class="code-output-container" style="background: #020617; border-top: 1px solid #1e293b; padding: 12px 16px; font-family: monospace; font-size: 13px; color: #38bdf8;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; margin-bottom: 4px;">Output:</div>
          <pre style="margin: 0; white-space: pre-wrap;">${escapedOutput}</pre>
        </div>
      `
      : '';

    const safeTitle = (title || language.toUpperCase()).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const resolvedMaxHeight =
      heightMode === 'auto'
        ? ''
        : `max-height: ${Math.max(120, Number(heightMode === 'custom' ? customHeightPx : heightMode) || 420)}px; overflow-y: auto;`;
    const canRunInCompiler = includeOpenInCodeLab && COMPILER_SUPPORTED_LANGS.has(language.toLowerCase());
    const openBtnLabel = launchTarget === 'codelab' ? 'Open in CodeLab' : `Run in ${language.toUpperCase()} Compiler`;
    const openBtnHtml = canRunInCompiler
      ? `<span class="open-codelab-btn" data-lang="${language}" data-target="${launchTarget}" role="button" tabindex="0" style="background: rgba(59, 130, 246, 0.2); border: 1px solid rgba(59, 130, 246, 0.45); color: #60a5fa; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer; user-select: none;">▶ ${openBtnLabel}</span>`
      : '';

    const htmlSnippet = `
      <div class="cms-code-block" data-lang="${language}" style="margin: 24px 0; border-radius: 10px; overflow: hidden; background: #0f172a; border: 1px solid #334155; box-shadow: 0 4px 16px rgba(0,0,0,0.3);">
        <div class="code-header" style="display: flex; justify-content: space-between; align-items: center; background: #1e293b; padding: 10px 16px; border-bottom: 1px solid #334155; gap: 8px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-weight: 600; font-size: 13px; color: #f1f5f9;">${safeTitle}</span>
            <span style="font-size: 11px; padding: 2px 8px; border-radius: 4px; background: rgba(56, 189, 248, 0.15); color: #38bdf8; text-transform: uppercase; font-weight: 700;">${language}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            ${openBtnHtml}
            <span class="copy-code-btn" role="button" tabindex="0" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); color: #f8fafc; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer; user-select: none;">Copy</span>
          </div>
        </div>
        <div class="code-body" style="display: flex; align-items: flex-start; padding: 16px; font-family: 'Aptos Mono', monospace; font-size: 14px; line-height: 1.6; color: #e2e8f0; overflow-x: auto; ${resolvedMaxHeight} background: #0f172a;">
          ${lineNumbersHtml}
          <pre style="margin: 0; padding: 0; white-space: pre; flex: 1; background: transparent; border: none; color: #e2e8f0;"><code class="language-${language}" style="background: transparent; color: #e2e8f0; padding: 0;">${highlightedCode}</code></pre>
        </div>
        ${outputBlock}
      </div>
    `.trim();

    onInsert(htmlSnippet);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Insert Advanced Code Block">
      <form onSubmit={handleInsert} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
          <div>
            <label className="form-label">Code Block Title</label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. C Variables Example"
            />
          </div>
          <div>
            <label className="form-label">Language</label>
            <select
              className="form-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="sql">SQL</option>
              <option value="html">HTML</option>
              <option value="xml">XML</option>
              <option value="css">CSS</option>
              <option value="bash">Bash / Shell</option>
              <option value="go">Go</option>
              <option value="rust">Rust</option>
              <option value="php">PHP</option>
              <option value="ruby">Ruby</option>
              <option value="csharp">C#</option>
              <option value="kotlin">Kotlin</option>
              <option value="swift">Swift</option>
            </select>
          </div>
        </div>

        <div>
          <label className="form-label">Source Code</label>
          <textarea
            className="form-input"
            rows={7}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{ fontFamily: 'monospace', fontSize: '13px' }}
            placeholder="Type or paste source code here..."
            required
          />
        </div>

        <div>
          <label className="form-label">Execution Output (Optional)</label>
          <textarea
            className="form-input"
            rows={2}
            value={output}
            onChange={(e) => setOutput(e.target.value)}
            style={{ fontFamily: 'monospace', fontSize: '13px' }}
            placeholder="Expected console output when compiled/run..."
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: heightMode === 'custom' ? '1fr 120px' : '1fr', gap: '12px', alignItems: 'end' }}>
          <div>
            <label className="form-label">Code Box Height (Scrollbar for Heavy Code)</label>
            <select
              className="form-select"
              value={heightMode}
              onChange={(e) => setHeightMode(e.target.value as any)}
            >
              <option value="420">Fixed 420px (Scrollable — Recommended)</option>
              <option value="260">Fixed 260px (Compact Scrollable)</option>
              <option value="360">Fixed 360px (Medium Scrollable)</option>
              <option value="560">Fixed 560px (Tall Scrollable)</option>
              <option value="custom">Custom Height (px)...</option>
              <option value="auto">Auto / Full Height (No Vertical Scroll)</option>
            </select>
          </div>
          {heightMode === 'custom' && (
            <div>
              <label className="form-label">Height (px)</label>
              <input
                type="number"
                min={120}
                max={1600}
                className="form-input"
                value={customHeightPx}
                onChange={(e) => setCustomHeightPx(e.target.value)}
              />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="show_line_nums"
              checked={showLineNumbers}
              onChange={(e) => setShowLineNumbers(e.target.checked)}
            />
            <label htmlFor="show_line_nums" style={{ fontSize: '0.85rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
              Include line numbers in code container
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="include_open_codelab"
                checked={includeOpenInCodeLab}
                onChange={(e) => setIncludeOpenInCodeLab(e.target.checked)}
              />
              <label htmlFor="include_open_codelab" style={{ fontSize: '0.85rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                Add "Open in CodeLab / Compiler" execute button
              </label>
            </div>
            {includeOpenInCodeLab && (
              <select
                className="form-select"
                value={launchTarget}
                onChange={(e) => setLaunchTarget(e.target.value as 'compiler' | 'codelab')}
                style={{ width: 'auto', minWidth: '190px', fontSize: '0.82rem' }}
              >
                <option value="compiler">Open in Language Compiler</option>
                <option value="codelab">Open in CodeLab IDE</option>
              </select>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Insert Code Block
          </button>
        </div>
      </form>
    </Modal>
  );
};

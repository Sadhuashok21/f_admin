import React, { useEffect, useRef } from 'react';
import { Monitor, Tablet, Smartphone, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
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
import 'prismjs/components/prism-kotlin';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-markdown';

interface LivePreviewFrameProps {
  title: string;
  courseTitle?: string;
  breadcrumbs?: Array<{ label: string; to?: string }>;
  htmlContent: string;
  customCss?: string;
  videoData?: {
    url?: string;
    thumbnail?: string;
    title?: string;
    isHeroBanner?: boolean;
  };
  deviceMode: 'desktop' | 'tablet' | 'mobile';
  onChangeDeviceMode: (mode: 'desktop' | 'tablet' | 'mobile') => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const LivePreviewFrame: React.FC<LivePreviewFrameProps> = ({
  title,
  courseTitle = 'C Programming',
  breadcrumbs,
  htmlContent,
  customCss = '',
  videoData,
  deviceMode,
  onChangeDeviceMode,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const previewContentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = previewContentRef.current;
    if (!container) return;

    const detectLanguage = (codeText: string, existingClass = '', dataLang = ''): string => {
      const trimmed = codeText.trim();
      if (/^\s*<\?xml\b/i.test(trimmed)) return 'markup';
      const normalizedDataLang = dataLang.trim().toLowerCase();
      if (normalizedDataLang) {
        if (normalizedDataLang === 'py') return 'python';
        if (normalizedDataLang === 'js') return 'javascript';
        if (normalizedDataLang === 'ts') return 'typescript';
        if (normalizedDataLang === 'c++') return 'cpp';
        if (normalizedDataLang === 'html' || normalizedDataLang === 'xml') return 'markup';
        if (normalizedDataLang === 'sh' || normalizedDataLang === 'shell') return 'bash';
        if (Prism.languages[normalizedDataLang]) return normalizedDataLang;
      }
      const match = existingClass.match(/language-([a-z0-9_+-]+)/i);
      if (match) {
        const raw = match[1].toLowerCase();
        if (raw === 'py') return 'python';
        if (raw === 'js') return 'javascript';
        if (raw === 'ts') return 'typescript';
        if (raw === 'c++') return 'cpp';
        if (raw === 'html' || raw === 'xml') return 'markup';
        if (raw === 'sh' || raw === 'shell') return 'bash';
        if (raw !== 'plaintext' && raw !== 'none' && raw !== 'text' && Prism.languages[raw]) return raw;
      }
      if (/^\s*#include\s*[<"]/.test(trimmed)) return /\b(std::|cout|cin|vector<|namespace\s+std)\b/.test(trimmed) ? 'cpp' : 'c';
      if (/\b(public\s+class|System\.out\.println|public\s+static\s+void\s+main)\b/.test(trimmed)) return 'java';
      if (/^\s*(def\s+\w+|class\s+\w+.*:|from\s+\S+\s+import\s+|import\s+\w+)/m.test(trimmed) || /\bprint\s*\(/.test(trimmed)) return 'python';
      if (/^\s*(SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)\b/im.test(trimmed)) return 'sql';
      if (/^\s*[{[]/.test(trimmed) && /"\w+"\s*:/.test(trimmed)) return 'json';
      if (/^\s*<(?:!DOCTYPE|html|div|section|p|h[1-6]|ul|ol|table|script|style|\?xml|androidx\.|LinearLayout|RelativeLayout|ConstraintLayout|TextView|Button|ImageView)\b/i.test(trimmed)) return 'markup';
      if (/\b(const|let|var|function|=>|console\.log|export\s+(?:default|const))\b/.test(trimmed)) return 'javascript';
      if (/^\s*(?:\$|npm|pip|python|manage\.py|git|docker|cd|mkdir)\b/m.test(trimmed)) return 'bash';
      return 'clike';
    };

    const extractRawCode = (el: HTMLElement): string => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('br').forEach((br) => {
        const nextText = br.nextSibling?.nodeType === Node.TEXT_NODE ? (br.nextSibling.textContent || '') : '';
        if (nextText.startsWith('\n') || nextText.startsWith('\r\n')) {
          br.remove();
        } else {
          br.replaceWith('\n');
        }
      });
      let text = (clone.textContent || '').replace(/\r\n/g, '\n').replace(/\n$/, '');
      const rawLines = text.split('\n');
      if (rawLines.length >= 6) {
        let alternatingEmpty = 0;
        for (let i = 1; i < rawLines.length; i += 2) {
          if (rawLines[i].trim() === '') alternatingEmpty++;
        }
        const pairs = Math.floor(rawLines.length / 2);
        if (pairs >= 3 && alternatingEmpty / pairs >= 0.75) {
          text = rawLines.filter((_, idx) => idx % 2 === 0 || rawLines[idx].trim() !== '').join('\n');
        }
      }
      return text;
    };

    const LANG_META: Record<string, { ext: string; label: string }> = {
      python: { ext: 'example.py', label: 'PYTHON' },
      sql: { ext: 'example.sql', label: 'SQL' },
      c: { ext: 'main.c', label: 'C' },
      cpp: { ext: 'main.cpp', label: 'C++' },
      java: { ext: 'Main.java', label: 'JAVA' },
      javascript: { ext: 'script.js', label: 'JS' },
      typescript: { ext: 'index.ts', label: 'TS' },
      markup: { ext: 'index.html', label: 'HTML / XML' },
      css: { ext: 'styles.css', label: 'CSS' },
      json: { ext: 'data.json', label: 'JSON' },
      bash: { ext: 'script.sh', label: 'BASH' },
      clike: { ext: 'code.txt', label: 'CODE' },
    };

    Array.from(container.querySelectorAll('pre')).forEach((pre) => {
      if (pre.closest('.cms-auto-ide-block')) return;

      const cmsBlock = pre.closest('.cms-code-block') as HTMLElement | null;
      if (cmsBlock) {
        let codeEl = pre.querySelector('code');
        if (!codeEl) {
          codeEl = document.createElement('code');
          codeEl.innerHTML = pre.innerHTML;
          pre.textContent = '';
          pre.appendChild(codeEl);
        }
        const hasCustomColor = Boolean(codeEl.querySelector('[style*="color"], [style*="background-color"]'));
        const rawCode = extractRawCode(codeEl);
        const combinedClass = `${pre.className || ''} ${codeEl.className || ''}`;
        const dataLang = cmsBlock.getAttribute('data-lang') || '';
        const lang = detectLanguage(rawCode, combinedClass, dataLang);
        const langClass = `language-${lang}`;
        codeEl.className = langClass;
        pre.className = `${pre.className.replace(/\blanguage-[a-z0-9_+-]+/gi, '').trim()} ${langClass}`.trim();
        if (!hasCustomColor) {
          const grammar = Prism.languages[lang] || Prism.languages.clike;
          if (grammar) {
            codeEl.innerHTML = Prism.highlight(rawCode, grammar, lang);
          } else {
            codeEl.textContent = rawCode;
          }
        }
        return;
      }

      const hasCustomColor = Boolean(pre.querySelector('[style*="color"], [style*="background-color"]'));
      const rawCode = extractRawCode(pre);
      const existingClass = `${pre.className || ''} ${pre.querySelector('code')?.className || ''}`;
      const isXml = /language-xml/i.test(existingClass) || /^\s*<\?xml/i.test(rawCode);
      const lang = detectLanguage(rawCode, existingClass);
      const meta = LANG_META[lang] || LANG_META.clike;
      const fileLabel = isXml ? 'config.xml' : meta.ext;
      const badgeLabel = isXml ? 'XML' : meta.label;

      const wrapper = document.createElement('div');
      wrapper.className = 'cms-code-block cms-auto-ide-block';
      wrapper.style.cssText =
        'margin: 20px 0; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b; background: #060b16; box-shadow: 0 10px 25px rgba(0,0,0,0.45);';

      const header = document.createElement('div');
      header.style.cssText =
        'display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: #0f172a; border-bottom: 1px solid #1e293b; font-size: 12px;';

      const leftGroup = document.createElement('div');
      leftGroup.style.cssText = 'display: flex; align-items: center; gap: 10px;';

      const dots = document.createElement('div');
      dots.style.cssText = 'display: flex; align-items: center; gap: 6px; margin-right: 4px;';
      ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c) => {
        const dot = document.createElement('span');
        dot.style.cssText = `width: 10px; height: 10px; border-radius: 50%; background: ${c}; display: inline-block;`;
        dots.appendChild(dot);
      });

      const titleSpan = document.createElement('span');
      titleSpan.textContent = fileLabel;
      titleSpan.style.cssText = 'color: #94a3b8; font-family: "Aptos Mono", monospace; font-weight: 600;';

      const badge = document.createElement('span');
      badge.textContent = badgeLabel;
      badge.style.cssText =
        'padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; background: rgba(56, 189, 248, 0.12); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.25);';

      leftGroup.appendChild(dots);
      leftGroup.appendChild(titleSpan);
      leftGroup.appendChild(badge);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = 'Copy';
      copyBtn.style.cssText =
        'background: rgba(255,255,255,0.06); border: 1px solid rgba(148,163,184,0.22); color: #cbd5e1; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 6px; cursor: pointer;';
      copyBtn.onclick = () => {
        navigator.clipboard?.writeText(rawCode);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
      };

      header.appendChild(leftGroup);
      header.appendChild(copyBtn);

      const body = document.createElement('div');
      body.style.cssText = 'display: flex; align-items: flex-start; padding: 14px 16px; background: #060b16; overflow-x: auto;';

      const lines = rawCode.split('\n');
      const lineNums = document.createElement('div');
      lineNums.style.cssText =
        'flex-shrink: 0; user-select: none; color: #475569; padding-right: 14px; margin-right: 14px; border-right: 1px solid rgba(148,163,184,0.16); text-align: right; font-family: "Aptos Mono", Consolas, monospace; font-size: 13px; line-height: 1.55;';
      lines.forEach((_, idx) => {
        const d = document.createElement('div');
        d.textContent = String(idx + 1);
        lineNums.appendChild(d);
      });

      const newPre = document.createElement('pre');
      newPre.className = `language-${lang}`;
      newPre.style.cssText =
        'margin: 0; padding: 0; background: transparent; border: none; flex: 1; font-family: "Aptos Mono", Consolas, monospace; font-size: 13px; line-height: 1.55; color: #e2e8f0; overflow: visible;';

      const newCode = document.createElement('code');
      newCode.className = `language-${lang}`;
      if (hasCustomColor) {
        const innerCode = pre.querySelector('code');
        newCode.innerHTML = innerCode ? innerCode.innerHTML : pre.innerHTML;
      } else {
        const grammar = Prism.languages[lang] || Prism.languages.clike;
        if (grammar) {
          newCode.innerHTML = Prism.highlight(rawCode, grammar, lang);
        } else {
          newCode.textContent = rawCode;
        }
      }

      newPre.appendChild(newCode);
      body.appendChild(lineNums);
      body.appendChild(newPre);
      wrapper.appendChild(header);
      wrapper.appendChild(body);
      pre.parentNode?.replaceChild(wrapper, pre);
    });
  }, [htmlContent, deviceMode]);

  const getContainerWidth = () => {
    switch (deviceMode) {
      case 'mobile':
        return '375px';
      case 'tablet':
        return '768px';
      case 'desktop':
      default:
        return '100%';
    }
  };

  const videoHtml = videoData?.url
    ? `
      <div style="margin: 20px 0; border-radius: 12px; overflow: hidden; background: #070b13; border: 1px solid #1e293b;">
        <a href="${videoData.url}" target="_blank" rel="noopener noreferrer" style="display: block; position: relative; text-decoration: none;">
          <div style="position: relative; padding-top: 56.25%; width: 100%; background: #020617;">
            <img src="${videoData.thumbnail || '/yt_img.jpg'}" alt="Preview" style="position: absolute; top:0; left:0; width:100%; height:100%; object-fit: cover;" />
            <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center;">
              <div style="width: 54px; height: 54px; border-radius: 50%; background: #ef4444; display: flex; align-items: center; justify-content: center;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff" style="margin-left: 2px;">
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
              </div>
            </div>
          </div>
          ${videoData.title ? `<div style="padding: 10px 14px; font-weight: 600; font-size: 13px; color: #f8fafc; background: #0f172a;">${videoData.title}</div>` : ''}
        </a>
      </div>
    `
    : '';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#030712',
        border: '1px solid #1e293b',
        borderRadius: '10px',
        overflow: 'hidden'
      }}
    >
      {/* Viewport Control Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 14px',
          background: '#0b0f19',
          borderBottom: '1px solid #1e293b'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Live Preview
          </span>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            ({deviceMode === 'desktop' ? 'Desktop Full Width' : deviceMode === 'tablet' ? 'Tablet 768px' : 'Mobile 375px'})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            className={`btn btn-sm ${deviceMode === 'desktop' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onChangeDeviceMode('desktop')}
            title="Desktop View"
            style={{ padding: '4px 8px' }}
          >
            <Monitor size={14} />
          </button>
          <button
            type="button"
            className={`btn btn-sm ${deviceMode === 'tablet' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onChangeDeviceMode('tablet')}
            title="Tablet View (768px)"
            style={{ padding: '4px 8px' }}
          >
            <Tablet size={14} />
          </button>
          <button
            type="button"
            className={`btn btn-sm ${deviceMode === 'mobile' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onChangeDeviceMode('mobile')}
            title="Mobile View (375px)"
            style={{ padding: '4px 8px' }}
          >
            <Smartphone size={14} />
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
              style={{ padding: '4px 8px', marginLeft: '6px' }}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          )}
        </div>
      </div>

      {/* Frame Container */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          justifyContent: 'center',
          padding: deviceMode === 'desktop' ? '0' : '20px 10px',
          background: '#050811'
        }}
      >
        <div
          style={{
            width: getContainerWidth(),
            minHeight: '100%',
            background: '#070b13',
            border: deviceMode === 'desktop' ? 'none' : '2px solid #1e293b',
            borderRadius: deviceMode === 'desktop' ? '0' : '16px',
            boxShadow: deviceMode === 'desktop' ? 'none' : '0 20px 40px rgba(0,0,0,0.7)',
            padding: '24px 28px',
            boxSizing: 'border-box',
            transition: 'width 0.25s ease',
            color: '#f8fafc',
            fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
          }}
        >
          {/* Breadcrumbs Preview */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
            <span>Courses</span>
            <span>&gt;</span>
            <span style={{ color: '#94a3b8' }}>{courseTitle}</span>
            <span>&gt;</span>
            <span style={{ color: '#38bdf8', fontWeight: 600 }}>{title || 'Untitled Page'}</span>
          </div>

          {/* Page Heading */}
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ffffff', marginBottom: '8px' }}>
            {title || 'Untitled Educational Topic'}
          </h1>

          {/* Optional Hero Header Video (only shown if explicitly designated as Hero Banner) */}
          {videoData?.isHeroBanner && videoHtml && <div dangerouslySetInnerHTML={{ __html: videoHtml }} />}

          {/* Injected Scoped CSS */}
          <style>{`
            .live-preview-content ul { list-style-type: disc; padding-left: 1.65rem; margin: 0.85rem 0; }
            .live-preview-content ol { list-style-type: decimal; padding-left: 1.65rem; margin: 0.85rem 0; }
            .live-preview-content li { display: list-item; margin: 0.35rem 0; line-height: 1.7; }
            .live-preview-content pre { background: #0d1117; color: #e2e8f0; border: 1px solid #334155; border-radius: 8px; padding: 14px 16px; overflow-x: auto; font-family: 'Aptos Mono', 'Fira Code', Consolas, monospace; font-size: 13.5px; }
            .live-preview-content .cms-code-block pre { background: transparent !important; border: none !important; padding: 0 !important; margin: 0 !important; }
            .live-preview-content pre code { background: transparent !important; padding: 0 !important; }
            .live-preview-content pre code .token.comment,
            .live-preview-content pre code .token.prolog,
            .live-preview-content pre code .token.doctype,
            .live-preview-content pre code .token.cdata { color: #6a9955 !important; font-style: italic; }
            .live-preview-content pre code .token.punctuation { color: #94a3b8 !important; }
            .live-preview-content pre code .token.property,
            .live-preview-content pre code .token.tag,
            .live-preview-content pre code .token.boolean,
            .live-preview-content pre code .token.number,
            .live-preview-content pre code .token.constant,
            .live-preview-content pre code .token.symbol,
            .live-preview-content pre code .token.deleted { color: #f97316 !important; }
            .live-preview-content pre code .token.selector,
            .live-preview-content pre code .token.attr-name,
            .live-preview-content pre code .token.string,
            .live-preview-content pre code .token.char,
            .live-preview-content pre code .token.builtin,
            .live-preview-content pre code .token.inserted { color: #4ade80 !important; }
            .live-preview-content pre code .token.operator,
            .live-preview-content pre code .token.entity,
            .live-preview-content pre code .token.url { color: #38bdf8 !important; }
            .live-preview-content pre code .token.atrule,
            .live-preview-content pre code .token.attr-value,
            .live-preview-content pre code .token.keyword { color: #c084fc !important; font-weight: 600; }
            .live-preview-content pre code .token.function,
            .live-preview-content pre code .token.class-name { color: #60a5fa !important; }
            .live-preview-content pre code .token.regex,
            .live-preview-content pre code .token.important,
            .live-preview-content pre code .token.variable { color: #facc15 !important; }
            ${customCss || ''}
          `}</style>

          {/* Educational Content with Custom Inline Videos, Code Blocks, and Elements */}
          <div
            ref={previewContentRef}
            className="generated-content live-preview-content"
            style={{ lineHeight: 1.7, fontSize: '15px', color: '#cbd5e1' }}
            dangerouslySetInnerHTML={{ __html: htmlContent || '<p style="color: #64748b; font-style: italic;">No content written yet. Type in the editor or insert videos, code blocks, and components to see live preview...</p>' }}
          />

          {/* Next/Prev Navigation Mock */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '48px', paddingTop: '20px', borderTop: '1px solid #1e293b' }}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>
              &larr; Previous Topic
            </div>
            <div style={{ fontSize: '13px', color: '#38bdf8', fontWeight: 600 }}>
              Next Topic &rarr;
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

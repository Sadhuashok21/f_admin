import React, { useEffect, useMemo, useRef } from 'react';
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
import 'prismjs/components/prism-kotlin';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
  ClassicEditor,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  Heading,
  Paragraph,
  BlockQuote,
  Alignment,
  FontFamily,
  FontSize,
  FontColor,
  FontBackgroundColor,
  List,
  ListProperties,
  Table,
  TableToolbar,
  TableProperties,
  TableCellProperties,
  TableColumnResize,
  Link,
  AutoLink,
  Code,
  CodeBlock,
  HorizontalLine,
  Indent,
  IndentBlock,
  Essentials,
  SourceEditing,
  GeneralHtmlSupport,
  Image,
  ImageToolbar,
  ImageCaption,
  ImageStyle,
  ImageResize,
  LinkImage
} from 'ckeditor5';

import 'ckeditor5/ckeditor5.css';

interface CKEditorWrapperProps {
  value: string;
  onChange: (data: string) => void;
  placeholder?: string;
  onReady?: (editor: any) => void;
  canvasTheme?: 'light' | 'dark';
}

export const CKEditorWrapper: React.FC<CKEditorWrapperProps> = ({
  value,
  onChange,
  placeholder = 'Write or design educational course content here...',
  onReady,
  canvasTheme = 'dark'
}) => {
  const editorInstanceRef = useRef<any>(null);
  const lastEmittedRef = useRef<string>(value || '');
  const initialDataRef = useRef<string>(value || '');

  useEffect(() => {
    const ed = editorInstanceRef.current;
    if (!ed) return;
    if (value !== lastEmittedRef.current) {
      lastEmittedRef.current = value || '';
      ed.setData(value || '');
    }
  }, [value]);

  const editorConfig: any = useMemo(() => ({
    licenseKey: 'GPL', // Open source GPL license key for CKEditor 5 v41+
    plugins: [
      Essentials,
      Paragraph,
      Heading,
      Bold,
      Italic,
      Underline,
      Strikethrough,
      Subscript,
      Superscript,
      BlockQuote,
      Alignment,
      FontFamily,
      FontSize,
      FontColor,
      FontBackgroundColor,
      List,
      ListProperties,
      Table,
      TableToolbar,
      TableProperties,
      TableCellProperties,
      TableColumnResize,
      Link,
      AutoLink,
      Code,
      CodeBlock,
      HorizontalLine,
      Indent,
      IndentBlock,
      SourceEditing,
      GeneralHtmlSupport,
      Image,
      ImageToolbar,
      ImageCaption,
      ImageStyle,
      ImageResize,
      LinkImage
    ],
    toolbar: {
      items: [
        'undo', 'redo', '|',
        'bold', 'italic', 'underline', 'strikethrough', 'subscript', 'superscript', '|',
        'numberedList', 'bulletedList', '|',
        'alignment', '|',
        'fontFamily', 'fontSize', '|',
        'link', '|',
        'heading', 'fontColor', 'fontBackgroundColor', '|',
        'insertTable', 'codeBlock', 'blockQuote', 'horizontalLine', '|',
        'sourceEditing'
      ],
      shouldNotGroupWhenFull: true
    },
    // Preserve all HTML tags, classes, and inline styles (including iframes and embedded video widgets)
    htmlSupport: {
      allow: [
        {
          name: /.*/,
          attributes: true,
          classes: true,
          styles: true
        },
        {
          name: 'iframe',
          attributes: [
            'src', 'width', 'height', 'title', 'frameborder', 'allow',
            'allowfullscreen', 'style', 'class', 'loading', 'referrerpolicy'
          ],
          classes: true,
          styles: true
        }
      ]
    },
    fontFamily: {
      options: [
        'default',
        'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        'Aptos, "Aptos Display", "Segoe UI", system-ui, sans-serif',
        'Sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        'Serif, Georgia, Cambria, "Times New Roman", Times, serif',
        'Monospace, "Courier New", Courier, monospace',
        'Arial, Helvetica, sans-serif',
        'Courier New, Courier, monospace',
        'Georgia, serif',
        'Times New Roman, Times, serif',
        'Verdana, Geneva, sans-serif',
        'Trebuchet MS, Helvetica, sans-serif'
      ],
      supportAllValues: true
    },
    fontSize: {
      options: [
        10,
        12,
        14,
        'default', // 16px
        18,
        20,
        24,
        28,
        32,
        36
      ],
      supportAllValues: true
    },
    heading: {
      options: [
        { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
        { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
        { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
        { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
        { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
        { model: 'heading5', view: 'h5', title: 'Heading 5', class: 'ck-heading_heading5' },
        { model: 'heading6', view: 'h6', title: 'Heading 6', class: 'ck-heading_heading6' },
      ]
    },
    table: {
      contentToolbar: [
        'tableColumn', 'tableRow', 'mergeTableCells',
        'tableProperties', 'tableCellProperties'
      ]
    },
    image: {
      toolbar: [
        'imageTextAlternative', 'toggleImageCaption', '|',
        'imageStyle:inline', 'imageStyle:block', 'imageStyle:side', '|',
        'linkImage'
      ]
    },
    codeBlock: {
      languages: [
        { language: 'c', label: 'C' },
        { language: 'cpp', label: 'C++' },
        { language: 'java', label: 'Java' },
        { language: 'python', label: 'Python' },
        { language: 'javascript', label: 'JavaScript' },
        { language: 'typescript', label: 'TypeScript' },
        { language: 'sql', label: 'SQL' },
        { language: 'html', label: 'HTML' },
        { language: 'xml', label: 'XML' },
        { language: 'css', label: 'CSS' },
        { language: 'bash', label: 'Bash / Shell' },
        { language: 'go', label: 'Go' },
        { language: 'rust', label: 'Rust' },
        { language: 'php', label: 'PHP' },
      ]
    },
    fontColor: {
      colorPicker: {
        format: 'hex'
      }
    },
    fontBackgroundColor: {
      colorPicker: {
        format: 'hex'
      }
    },
    placeholder
  }), [placeholder]);

  return (
    <div
      className={`blogger-ckeditor-canvas ${canvasTheme === 'light' ? 'canvas-light' : 'canvas-dark'}`}
      style={{ width: '100%', height: '100%', fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif" }}
      onKeyDownCapture={(e) => {
        const key = (e.code || '').toLowerCase();
        const isD = key === 'keyd' || e.key.toLowerCase() === 'd';
        if ((e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && isD) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && isD)) {
          e.preventDefault();
        }
      }}
    >
      <CKEditor
        editor={ClassicEditor}
        config={editorConfig}
        data={initialDataRef.current}
        onReady={(editor) => {
          editorInstanceRef.current = editor;
          if (value && value !== editor.getData()) {
            lastEmittedRef.current = value;
            editor.setData(value);
          }
          // Visual highlight for VS Code-style multi-cursor matches
          editor.conversion.for('editingDowncast').markerToHighlight({
            model: 'multiCursor',
            view: {
              classes: 'ck-multi-cursor-match'
            }
          });

          const MULTI_PREFIX = 'multiCursor:';
          let multiMatchIndex = 0;

          const getMultiMarkers = () => {
            const list: any[] = [];
            for (const m of editor.model.markers) {
              if (m.name.startsWith(MULTI_PREFIX)) {
                list.push(m);
              }
            }
            return list.sort((a, b) => a.getRange().start.compareWith(b.getRange().start) === 'before' ? -1 : 1);
          };

          const clearMultiCursors = () => {
            const existing = getMultiMarkers();
            if (existing.length === 0) return;
            editor.model.change((writer: any) => {
              existing.forEach((m) => writer.removeMarker(m.name));
            });
            multiMatchIndex = 0;
          };

          const extractRangeText = (range: any): string => {
            let text = '';
            for (const item of range.getItems()) {
              if (item.is('$text') || item.is('$textProxy')) {
                text += item.data;
              }
            }
            return text;
          };

          const findAllOccurrencesInRoot = (needle: string) => {
            const results: any[] = [];
            if (!needle) return results;
            const root = editor.model.document.getRoot();
            if (!root) return results;
            const range = editor.model.createRangeIn(root);
            // Walk block elements so matches don't span across separate paragraphs
            const blocks = new Set<any>();
            for (const item of range.getItems()) {
              if (item.is('$text') || item.is('$textProxy')) {
                blocks.add(item.parent);
              }
            }
            blocks.forEach((block) => {
              let blockText = '';
              const segments: Array<{ startOffset: number; endOffset: number; textOffset: number }> = [];
              for (const child of block.getChildren()) {
                if (child.is('$text')) {
                  segments.push({
                    startOffset: child.startOffset,
                    endOffset: child.endOffset,
                    textOffset: blockText.length
                  });
                  blockText += child.data;
                } else if (child.is('element', 'softBreak')) {
                  blockText += '\n';
                }
              }
              if (!blockText) return;
              let searchFrom = 0;
              while (true) {
                const idx = blockText.indexOf(needle, searchFrom);
                if (idx === -1) break;
                const startPos = editor.model.createPositionAt(block, idx);
                const endPos = editor.model.createPositionAt(block, idx + needle.length);
                results.push(editor.model.createRange(startPos, endPos));
                searchFrom = idx + needle.length;
              }
            });
            return results;
          };

          const addNextMultiCursorMatch = () => {
            const sel = editor.model.document.selection;
            const currentMarkers = getMultiMarkers();

            // Determine search text: from existing markers, current selection, or word under cursor
            let needle = '';
            if (currentMarkers.length > 0) {
              needle = extractRangeText(currentMarkers[0].getRange());
            } else {
              const firstRange = sel.getFirstRange();
              if (firstRange && !firstRange.isCollapsed) {
                needle = extractRangeText(firstRange);
              } else if (firstRange) {
                const pos = firstRange.start;
                const parent = pos.parent;
                let blockText = '';
                for (const child of parent.getChildren()) {
                  if (child.is('$text')) blockText += child.data;
                  else if (child.is('element', 'softBreak')) blockText += '\n';
                }
                const offset = pos.offset;
                let left = offset;
                let right = offset;
                while (left > 0 && /[\w$-]/.test(blockText[left - 1])) left--;
                while (right < blockText.length && /[\w$-]/.test(blockText[right])) right++;
                if (right > left) {
                  const wordRange = editor.model.createRange(
                    editor.model.createPositionAt(parent, left),
                    editor.model.createPositionAt(parent, right)
                  );
                  editor.model.change((writer: any) => {
                    writer.setSelection(wordRange);
                    writer.addMarker(`${MULTI_PREFIX}${multiMatchIndex++}`, {
                      range: wordRange,
                      usingOperation: false,
                      affectsData: false
                    });
                  });
                  return;
                }
              }
            }

            if (!needle) return;

            const allMatches = findAllOccurrencesInRoot(needle);
            if (allMatches.length === 0) return;

            // Ensure current selection is registered as the first marker if none yet
            let activeMarkers = currentMarkers;
            if (activeMarkers.length === 0) {
              const firstRange = sel.getFirstRange();
              if (firstRange && !firstRange.isCollapsed) {
                editor.model.change((writer: any) => {
                  writer.addMarker(`${MULTI_PREFIX}${multiMatchIndex++}`, {
                    range: firstRange,
                    usingOperation: false,
                    affectsData: false
                  });
                });
                activeMarkers = getMultiMarkers();
              }
            }

            const alreadyMatched = (candidate: any) =>
              activeMarkers.some((m) => {
                const r = m.getRange();
                return r.start.isEqual(candidate.start) && r.end.isEqual(candidate.end);
              });

            const lastEnd = activeMarkers.length > 0
              ? activeMarkers[activeMarkers.length - 1].getRange().end
              : sel.getFirstPosition();

            // Prefer next match after lastEnd, otherwise wrap around
            let nextMatch = allMatches.find(
              (m) => !alreadyMatched(m) && lastEnd && m.start.compareWith(lastEnd) !== 'before'
            );
            if (!nextMatch) {
              nextMatch = allMatches.find((m) => !alreadyMatched(m));
            }
            if (!nextMatch) return;

            editor.model.change((writer: any) => {
              writer.addMarker(`${MULTI_PREFIX}${multiMatchIndex++}`, {
                range: nextMatch,
                usingOperation: false,
                affectsData: false
              });
            });
          };

          // Handle Alt+Shift+D / Ctrl+D and multi-cursor typing/backspace/delete/escape
          editor.editing.view.document.on(
            'keydown',
            (evt: any, data: any) => {
              const domEvt: KeyboardEvent | undefined = data?.domEvent;
              if (!domEvt) return;

              const isKeyD = (domEvt.code || '').toLowerCase() === 'keyd' || domEvt.key.toLowerCase() === 'd';
              const isAltShiftD = domEvt.altKey && domEvt.shiftKey && !domEvt.ctrlKey && !domEvt.metaKey && isKeyD;
              const isCtrlD = (domEvt.ctrlKey || domEvt.metaKey) && !domEvt.shiftKey && !domEvt.altKey && isKeyD;

              if (isAltShiftD || isCtrlD) {
                domEvt.preventDefault();
                domEvt.stopPropagation();
                evt.stop();
                data.preventDefault();
                addNextMultiCursorMatch();
                return;
              }

              const markers = getMultiMarkers();
              if (markers.length <= 1) {
                if (markers.length === 1 && (domEvt.key === 'Escape' || domEvt.key.startsWith('Arrow'))) {
                  clearMultiCursors();
                }
                return;
              }

              if (domEvt.key === 'Escape' || domEvt.key.startsWith('Arrow')) {
                clearMultiCursors();
                return;
              }

              if (domEvt.key === 'Backspace' || domEvt.key === 'Delete') {
                domEvt.preventDefault();
                evt.stop();
                data.preventDefault();
                const isBackspace = domEvt.key === 'Backspace';
                editor.model.change((writer: any) => {
                  const sorted = [...markers].reverse();
                  let primaryPos: any = null;
                  sorted.forEach((m) => {
                    const r = m.getRange();
                    let nextPos = r.start;
                    if (!r.isCollapsed) {
                      writer.remove(r);
                      nextPos = r.start;
                    } else if (isBackspace && r.start.offset > 0) {
                      const delRange = writer.createRange(r.start.getShiftedBy(-1), r.start);
                      writer.remove(delRange);
                      nextPos = delRange.start;
                    } else if (!isBackspace && r.end.offset < r.end.parent.maxOffset) {
                      const delRange = writer.createRange(r.end, r.end.getShiftedBy(1));
                      writer.remove(delRange);
                      nextPos = r.end;
                    }
                    const collapsed = writer.createRange(nextPos, nextPos);
                    writer.updateMarker(m.name, { range: collapsed });
                    primaryPos = nextPos;
                  });
                  if (primaryPos) {
                    writer.setSelection(primaryPos);
                  }
                });
                return;
              }

              // Printable single-character key input across all active cursors
              if (domEvt.key.length === 1 && !domEvt.ctrlKey && !domEvt.metaKey && !domEvt.altKey) {
                domEvt.preventDefault();
                evt.stop();
                data.preventDefault();
                const ch = domEvt.key;
                editor.model.change((writer: any) => {
                  const sorted = [...markers].reverse();
                  let primaryPos: any = null;
                  const selAttrs = Array.from(editor.model.document.selection.getAttributes()).reduce(
                    (acc: Record<string, any>, [k, v]: any) => {
                      acc[k] = v;
                      return acc;
                    },
                    {}
                  );
                  sorted.forEach((m) => {
                    const r = m.getRange();
                    const insertPos = r.start;
                    if (!r.isCollapsed) {
                      writer.remove(r);
                    }
                    writer.insertText(ch, selAttrs, insertPos);
                    const afterPos = editor.model.createPositionAt(insertPos.parent, insertPos.offset + ch.length);
                    writer.updateMarker(m.name, { range: writer.createRange(afterPos, afterPos) });
                    primaryPos = afterPos;
                  });
                  if (primaryPos) {
                    writer.setSelection(primaryPos);
                  }
                });
              }
            },
            { priority: 'highest' }
          );

          editor.editing.view.document.on('mousedown', () => {
            clearMultiCursors();
          });

          // Live automatic Prism syntax highlighting inside CKEditor codeBlocks (non-destructive markers)
          const SYNTAX_GROUPS = [
            'comment', 'prolog', 'doctype', 'cdata', 'punctuation',
            'property', 'tag', 'boolean', 'number', 'constant', 'symbol', 'deleted',
            'selector', 'attr-name', 'string', 'char', 'builtin', 'inserted',
            'operator', 'entity', 'url', 'atrule', 'attr-value', 'keyword',
            'function', 'class-name', 'regex', 'important', 'variable'
          ];

          SYNTAX_GROUPS.forEach((group) => {
            editor.conversion.for('editingDowncast').markerToHighlight({
              model: `syntax_${group}`,
              view: { classes: `ck-syntax-${group}` }
            });
          });

          const resolvePrismLang = (rawLang: string, codeText: string): string => {
            const trimmed = codeText.trim();
            if (/^\s*<\?xml\b/i.test(trimmed)) return 'markup';
            const l = (rawLang || '').toLowerCase().trim();
            if (l === 'py') return 'python';
            if (l === 'js') return 'javascript';
            if (l === 'ts') return 'typescript';
            if (l === 'c++') return 'cpp';
            if (l === 'html' || l === 'xml') return 'markup';
            if (l === 'sh' || l === 'shell') return 'bash';
            if (l && l !== 'plaintext' && l !== 'text' && l !== 'none' && Prism.languages[l]) return l;
            if (/^\s*#include\s*[<"]/.test(trimmed)) return /\b(std::|cout|cin|vector<|namespace\s+std)\b/.test(trimmed) ? 'cpp' : 'c';
            if (/\b(public\s+class|System\.out\.println|public\s+static\s+void\s+main)\b/.test(trimmed)) return 'java';
            if (/^\s*(def\s+\w+|class\s+\w+.*:|from\s+\S+\s+import\s+|import\s+\w+)/m.test(trimmed) || /\bprint\s*\(/.test(trimmed)) return 'python';
            if (/^\s*(SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)\b/im.test(trimmed)) return 'sql';
            if (/^\s*[{[]/.test(trimmed) && /"\w+"\s*:/.test(trimmed)) return 'json';
            if (/^\s*<(?:!DOCTYPE|html|div|section|p|h[1-6]|ul|ol|table|script|style|androidx\.|LinearLayout|ConstraintLayout)\b/i.test(trimmed)) return 'markup';
            if (/\b(const|let|var|function|=>|console\.log|interface\s+\w+|type\s+\w+\s*=)\b/.test(trimmed)) return 'typescript';
            if (/^\s*(?:\$|npm|pip|python|manage\.py|git|docker|cd|mkdir)\b/m.test(trimmed)) return 'bash';
            return 'clike';
          };

          const collectTokenSpans = (
            tokens: Array<string | Prism.Token>,
            offsetRef: { pos: number },
            out: Array<{ start: number; end: number; type: string }>
          ) => {
            for (const tok of tokens) {
              if (typeof tok === 'string') {
                offsetRef.pos += tok.length;
              } else if (Array.isArray(tok.content)) {
                const start = offsetRef.pos;
                collectTokenSpans(tok.content as Array<string | Prism.Token>, offsetRef, out);
                const end = offsetRef.pos;
                if (end > start && SYNTAX_GROUPS.includes(tok.type)) {
                  out.push({ start, end, type: tok.type });
                }
              } else if (typeof tok.content === 'string') {
                const start = offsetRef.pos;
                const end = start + tok.content.length;
                offsetRef.pos = end;
                if (end > start && SYNTAX_GROUPS.includes(tok.type)) {
                  out.push({ start, end, type: tok.type });
                }
              } else {
                const str = String(tok.content || '');
                const start = offsetRef.pos;
                const end = start + str.length;
                offsetRef.pos = end;
                if (end > start && SYNTAX_GROUPS.includes(tok.type)) {
                  out.push({ start, end, type: tok.type });
                }
              }
            }
          };

          let syntaxTimer: ReturnType<typeof setTimeout> | null = null;
          const applyLiveSyntaxHighlighting = () => {
            const root = editor.model.document.getRoot();
            if (!root) return;

            editor.model.change((writer: any) => {
              // Remove old syntax_* markers
              for (const m of Array.from(editor.model.markers) as any[]) {
                if (typeof m.name === 'string' && m.name.startsWith('syntax_')) {
                  writer.removeMarker(m.name);
                }
              }

              let markerUid = 0;
              const walkCodeBlocks = (parent: any) => {
                for (const child of parent.getChildren()) {
                  if (child.is('element', 'codeBlock')) {
                    let codeText = '';
                    for (const node of child.getChildren()) {
                      if (node.is('$text')) {
                        codeText += node.data;
                      } else if (node.is('element', 'softBreak')) {
                        codeText += '\n';
                      }
                    }
                    if (!codeText) continue;

                    const rawLang = String(child.getAttribute('language') || '');
                    const lang = resolvePrismLang(rawLang, codeText);
                    const grammar = Prism.languages[lang] || Prism.languages.clike;
                    if (!grammar) continue;

                    const tokens = Prism.tokenize(codeText, grammar);
                    const spans: Array<{ start: number; end: number; type: string }> = [];
                    collectTokenSpans(tokens, { pos: 0 }, spans);

                    const maxOffset = child.maxOffset;
                    spans.forEach((sp) => {
                      if (sp.start < 0 || sp.end > maxOffset || sp.end <= sp.start) return;
                      const range = writer.createRange(
                        writer.createPositionAt(child, sp.start),
                        writer.createPositionAt(child, sp.end)
                      );
                      writer.addMarker(`syntax_${sp.type}:${markerUid++}`, {
                        range,
                        usingOperation: false,
                        affectsData: false
                      });
                    });
                  } else if (child.is('element')) {
                    walkCodeBlocks(child);
                  }
                }
              };

              walkCodeBlocks(root);
            });
          };

          const scheduleSyntaxHighlight = () => {
            if (syntaxTimer) clearTimeout(syntaxTimer);
            syntaxTimer = setTimeout(() => {
              try {
                applyLiveSyntaxHighlighting();
              } catch {}
            }, 80);
          };

          scheduleSyntaxHighlight();
          editor.model.document.on('change:data', scheduleSyntaxHighlight);

          // Allow fontColor and fontBackgroundColor inside CKEditor codeBlocks too
          editor.model.schema.on(
            'checkAttribute',
            (evt: any, args: any[]) => {
              const [context, attributeName] = args;
              if (attributeName === 'fontColor' || attributeName === 'fontBackgroundColor') {
                const parent = context?.getItem?.(context.length - 2);
                if (parent && parent.name === 'codeBlock') {
                  evt.return = true;
                  evt.stop();
                }
              }
            },
            { priority: 'high' }
          );

          const LOCKED_CONTAINER_CLASSES = [
            'cms-youtube-card',
            'cms-video-embed',
            'cms-code-block'
          ];

          const isContainerBlock = (node: any): boolean => {
            if (!node || typeof node.is !== 'function') return false;
            return (
              node.is('element', 'htmlDiv') ||
              node.is('element', 'codeBlock') ||
              node.is('element', 'table') ||
              node.is('element', 'blockQuote')
            );
          };

          const hasLockedClass = (node: any): boolean => {
            if (!node) return false;
            const ghsAttrs = node.getAttribute?.('htmlDivAttributes') || node.getAttribute?.('htmlAttributes');
            const classes = ghsAttrs?.classes || [];
            if (Array.isArray(classes) && classes.some((c: string) => LOCKED_CONTAINER_CLASSES.includes(c))) {
              return true;
            }
            const rawClass = String(ghsAttrs?.class || '');
            return LOCKED_CONTAINER_CLASSES.some((cls) => rawClass.includes(cls));
          };

          const viewHasLockedClass = (viewSelection: any): boolean => {
            const pos = viewSelection?.getFirstPosition?.();
            let vNode: any = pos?.parent;
            while (vNode) {
              if (typeof vNode.hasClass === 'function' && LOCKED_CONTAINER_CLASSES.some((cls) => vNode.hasClass(cls))) {
                return true;
              }
              vNode = vNode.parent;
            }
            return false;
          };

          // Ensure editable plain paragraphs exist before, between, and after container blocks
          editor.model.enqueueChange({ isUndoable: false }, (writer: any) => {
            const root = editor.model.document.getRoot();
            if (!root || root.childCount === 0) return;

            const children = Array.from(root.getChildren());
            for (let i = children.length - 1; i >= 0; i--) {
              const cur = children[i];
              const next = children[i + 1];
              if (next && isContainerBlock(cur) && isContainerBlock(next)) {
                writer.insert(writer.createElement('paragraph'), writer.createPositionAfter(cur));
              }
            }

            const firstChild = root.getChild(0);
            if (firstChild && isContainerBlock(firstChild)) {
              writer.insert(writer.createElement('paragraph'), writer.createPositionAt(root, 0));
            }
            const lastChild = root.getChild(root.childCount - 1);
            if (lastChild && isContainerBlock(lastChild)) {
              const p = writer.createElement('paragraph');
              writer.insert(p, writer.createPositionAt(root, 'end'));
              if (hasLockedClass(lastChild)) {
                writer.setSelection(p, 0);
              }
            }
          });

          // Ctrl+Enter anywhere inside a container/callout/codeBlock exits to a fresh plain paragraph below
          editor.keystrokes.set('Ctrl+Enter', (data: any, cancel: any) => {
            const root = editor.model.document.getRoot();
            const pos = editor.model.document.selection.getFirstPosition();
            if (!pos) return;
            let topBlock: any = pos.parent;
            while (topBlock && topBlock.parent !== root) {
              topBlock = topBlock.parent;
            }
            if (topBlock && topBlock.parent === root) {
              cancel();
              editor.model.change((writer: any) => {
                const newPara = writer.createElement('paragraph');
                writer.insert(newPara, writer.createPositionAfter(topBlock));
                for (const attr of Array.from(editor.model.document.selection.getAttributeKeys())) {
                  writer.removeSelectionAttribute(attr);
                }
                writer.setSelection(newPara, 0);
              });
            }
          });

          // Prevent Enter key from keeping new text trapped inside video/code/card blocks
          editor.editing.view.document.on(
            'enter',
            (evt: any, data: any) => {
              const root = editor.model.document.getRoot();
              const sel = editor.model.document.selection;
              const pos = sel.getFirstPosition();
              if (!pos) return;

              let curr: any = pos.parent;
              let matchedContainer: any = null;
              let topBlock: any = null;
              while (curr && curr !== root) {
                if (hasLockedClass(curr)) {
                  matchedContainer = curr;
                }
                if (curr.parent === root) {
                  topBlock = curr;
                }
                curr = curr.parent;
              }

              if ((matchedContainer || viewHasLockedClass(editor.editing.view.document.selection)) && topBlock) {
                evt.stop();
                data.preventDefault();
                editor.model.change((writer: any) => {
                  const newPara = writer.createElement('paragraph');
                  writer.insert(newPara, writer.createPositionAfter(topBlock));
                  for (const attr of Array.from(editor.model.document.selection.getAttributeKeys())) {
                    writer.removeSelectionAttribute(attr);
                  }
                  writer.setSelection(newPara, 0);
                });
              }
            },
            { priority: 'high' }
          );

          if (onReady) onReady(editor);
        }}
        onChange={(_, editor) => {
          const data = editor.getData();
          lastEmittedRef.current = data;
          onChange(data);
        }}
      />
    </div>
  );
};

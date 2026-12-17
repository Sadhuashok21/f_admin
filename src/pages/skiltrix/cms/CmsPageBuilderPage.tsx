import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';

loader.config({ monaco });
import {
  Save,
  Send,
  Eye,
  ArrowLeft,
  Settings,
  Code2,
  PenTool,
  Sparkles,
  Video,
  CheckCircle,
  Clock,
  Loader2,
  X,
  FileCode,
  Copy,
  Check,
  ChevronDown,
  FolderTree,
  Sun,
  Moon,
  Info,
  AlertTriangle,
  Table as TableIcon,
  BookOpen,
  FileText,
  ExternalLink
} from 'lucide-react';
import { cmsApi } from '../../../services/cmsApi';
import { api } from '../../../services/api';
import { CmsCourse, CmsPage } from '../../../types/cms';
import { CKEditorWrapper } from '../../../components/cms/CKEditorWrapper';
import { LivePreviewFrame } from '../../../components/cms/LivePreviewFrame';
import { CodeBlockModal } from '../../../components/cms/CodeBlockModal';
import { YouTubeModal } from '../../../components/cms/YouTubeModal';
import { DefinitionBoxModal } from '../../../components/cms/DefinitionBoxModal';
import { MediaPickerModal } from '../../../components/cms/MediaPickerModal';
import { Modal } from '../../../components/common/Modal';

export const CmsPageBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const { pageId } = useParams<{ pageId?: string }>();
  const [searchParams] = useSearchParams();
  const initialCourseId = searchParams.get('course_id') || '';

  // Core metadata states
  const [courses, setCourses] = useState<CmsCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseId);
  const [siblingPages, setSiblingPages] = useState<CmsPage[]>([]);
  const [page, setPage] = useState<CmsPage | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [parentId, setParentId] = useState<string | null>(null);
  const [pageOrder, setPageOrder] = useState<number>(1);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  // Educational Content states
  const [contentHtml, setContentHtml] = useState<string>('');
  const [customCss, setCustomCss] = useState<string>('');
  const [customJs, setCustomJs] = useState<string>('');

  // Video states
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [videoThumbnail, setVideoThumbnail] = useState<string>('');
  const [videoTitle, setVideoTitle] = useState<string>('');
  const [videoTarget, setVideoTarget] = useState<'_blank' | '_self'>('_blank');

  // Navigation states
  const [prevPageId, setPrevPageId] = useState<string | null>(null);
  const [nextPageId, setNextPageId] = useState<string | null>(null);

  // SEO states
  const [seoTitle, setSeoTitle] = useState<string>('');
  const [seoDescription, setSeoDescription] = useState<string>('');

  // Ecosystem Placement & Relationships (Course / Projects / Both + Techs + Paths)
  const [pageType, setPageType] = useState<'theory' | 'project' | 'both'>('theory');
  const [ecoCategory, setEcoCategory] = useState<string>('Game Development');
  const [ecoDifficulty, setEcoDifficulty] = useState<string>('intermediate');
  const [ecoTechs, setEcoTechs] = useState<any[]>([]);
  const [ecoPaths, setEcoPaths] = useState<any[]>([]);
  const [selectedTechIds, setSelectedTechIds] = useState<string[]>([]);
  const [selectedPathIds, setSelectedPathIds] = useState<string[]>([]);
  const [ecoProjects, setEcoProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [newTechName, setNewTechName] = useState<string>('');

  // Multi-course Mapping ("Where Used") & Version History
  const [pageUsage, setPageUsage] = useState<any[]>([]);
  const [pageVersions, setPageVersions] = useState<any[]>([]);
  const [attachCourseId, setAttachCourseId] = useState<string>('');
  const [attachModules, setAttachModules] = useState<any[]>([]);
  const [attachModuleId, setAttachModuleId] = useState<string>('');
  const [newModuleTitle, setNewModuleTitle] = useState<string>('');
  const [attachTitleOverride, setAttachTitleOverride] = useState<string>('');

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Blogger-Style Mode: 'normal' (Compose) vs 'code' (HTML source)
  const [editorMode, setEditorMode] = useState<'normal' | 'code'>('normal');

  // Canvas Theme: 'dark' vs 'light'
  const [canvasTheme, setCanvasTheme] = useState<'dark' | 'light'>('dark');

  // Drawers and Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isBlockMenuOpen, setIsBlockMenuOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPageUrl, setCopiedPageUrl] = useState(false);

  // Educational Block Modals
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [youtubeModalOpen, setYoutubeModalOpen] = useState(false);
  const [definitionModalOpen, setDefinitionModalOpen] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);

  // Device mode for Preview
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // CKEditor & Monaco references
  const editorRef = useRef<any>(null);
  const monacoEditorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const slugManuallyEditedRef = useRef(false);

  const toSlug = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  // Load courses and initial page details
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    cmsApi
      .getCourses()
      .then((cList) => {
        if (!mounted) return;
        setCourses(cList);
        if (!selectedCourseId && cList.length > 0) {
          setSelectedCourseId(cList[0].course_id);
        }
      })
      .catch((err) => console.error('Failed to load courses:', err));

    Promise.all([api.getEcoTechnologies(), api.getEcoProjects()])
      .then(([tRes, prRes]) => {
        if (!mounted) return;
        if (tRes?.status) setEcoTechs(tRes.technologies || []);
        if (prRes?.status) setEcoProjects(prRes.projects || []);
      })
      .catch(() => {});

    if (pageId && pageId !== 'create') {
      cmsApi
        .getPageDetail(pageId)
        .then((p) => {
          if (!mounted) return;
          setPage(p);
          setTitle(p.title);
          setSlug(p.slug);
          slugManuallyEditedRef.current = Boolean(
            p.slug && p.slug !== 'untitled-page' && p.slug !== toSlug(p.title || '')
          );
          setSelectedCourseId(p.course_id);
          setParentId(p.parent_id || null);
          setPageOrder(p.page_order);
          setStatus(p.status);
          setContentHtml(p.content_html || '');
          setCustomCss(p.content_css || '');
          setCustomJs(p.content_js || '');
          setVideoUrl(p.video_url || '');
          setVideoThumbnail(p.video_thumbnail || '');
          setVideoTitle(p.video_title || '');
          setVideoTarget((p.video_target as any) || '_blank');
          setPrevPageId(p.prev_page_id || null);
          setNextPageId(p.next_page_id || null);
          setSeoTitle(p.seo_title || '');
          setSeoDescription(p.seo_description || '');
          setPageType(((p as any).page_type as 'theory' | 'project' | 'both') || 'theory');
          const lp = (p as any).linked_project;
          if (lp) {
            if (lp.project_id) setSelectedProjectId(lp.project_id);
            if (lp.category) setEcoCategory(lp.category);
            if (lp.difficulty) setEcoDifficulty(lp.difficulty);
            if (Array.isArray(lp.tech_ids)) setSelectedTechIds(lp.tech_ids);
            if (Array.isArray(lp.path_ids)) setSelectedPathIds(lp.path_ids);
          }
          void cmsApi.getPageUsage(pageId).then((u) => {
            if (mounted) setPageUsage(u.usage || []);
          }).catch(() => {});
          void cmsApi.getPageVersions(pageId).then((v) => {
            if (mounted) setPageVersions(v || []);
          }).catch(() => {});
        })
        .catch((err) => console.error('Failed to fetch page:', err))
        .finally(() => {
          if (mounted) setLoading(false);
        });
    } else {
      slugManuallyEditedRef.current = false;
      setTitle('');
      setSlug('');
      setContentHtml(
        `<h2>Welcome to Course Page</h2><p>Start writing your educational content, or insert code blocks, tables, and callouts from the top toolbar.</p>`
      );
      setLoading(false);
    }

    return () => {
      mounted = false;
    };
  }, [pageId]);

  useEffect(() => {
    if (!attachCourseId) {
      setAttachModules([]);
      setAttachModuleId('');
      return;
    }
    void cmsApi.getCourseModules(attachCourseId).then((mods) => {
      setAttachModules(mods || []);
      setAttachModuleId(mods?.[0]?.module_id || '');
    }).catch(() => {});
  }, [attachCourseId]);

  // Load sibling pages for parent selection and navigation
  useEffect(() => {
    if (!selectedCourseId) return;
    cmsApi
      .getPages({ course_id: selectedCourseId })
      .then((pList) => {
        setSiblingPages(pList.filter((p) => p.page_id !== pageId));
      })
      .catch((err) => console.error('Failed to load siblings:', err));
  }, [selectedCourseId, pageId]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!slugManuallyEditedRef.current || !slug || slug === 'untitled-page') {
      setSlug(toSlug(nextTitle));
    }
  };

  // Handle Switch to Code (Normal -> Code)
  const handleSwitchToCode = () => {
    if (editorRef.current) {
      const currentData = editorRef.current.getData();
      setContentHtml(currentData);
    }
    setEditorMode('code');
  };

  // Handle Switch to Normal (Code -> Normal)
  const handleSwitchToNormal = () => {
    setEditorMode('normal');
    if (editorRef.current) {
      editorRef.current.setData(contentHtml);
    }
  };

  // Insert HTML at Cursor / Append (always top-level with trailing paragraph so cursor never gets trapped inside video/card blocks)
  const insertHtmlSnippet = (html: string) => {
    if (editorMode === 'normal') {
      if (editorRef.current) {
        const editor = editorRef.current;
        try {
          editor.model.change((writer: any) => {
            const root = editor.model.document.getRoot();
            const sel = editor.model.document.selection;

            let anchorNode: any = sel.getFirstPosition()?.parent;
            while (anchorNode && anchorNode.parent && anchorNode.parent !== root) {
              anchorNode = anchorNode.parent;
            }

            const viewFragment = editor.data.processor.toView(html);
            const modelFragment = editor.data.toModel(viewFragment);

            const isEmptyPara =
              anchorNode &&
              anchorNode.parent === root &&
              anchorNode.is('element', 'paragraph') &&
              anchorNode.isEmpty;

            const insertPos =
              anchorNode && anchorNode.parent === root
                ? isEmptyPara
                  ? writer.createPositionBefore(anchorNode)
                  : writer.createPositionAfter(anchorNode)
                : writer.createPositionAt(root, 'end');

            const insertedRange = editor.model.insertContent(modelFragment, insertPos);
            if (isEmptyPara && anchorNode.parent) {
              writer.remove(anchorNode);
            }

            let topAfterBlock: any = insertedRange?.end?.parent;
            while (topAfterBlock && topAfterBlock.parent && topAfterBlock.parent !== root) {
              topAfterBlock = topAfterBlock.parent;
            }

            const trailingParagraph = writer.createElement('paragraph');
            if (topAfterBlock && topAfterBlock.parent === root) {
              writer.insert(trailingParagraph, writer.createPositionAfter(topAfterBlock));
            } else {
              writer.insert(trailingParagraph, writer.createPositionAt(root, 'end'));
            }

            if (
              root.childCount > 0 &&
              root.getChild(0).name !== 'paragraph' &&
              !String(root.getChild(0).name).startsWith('heading')
            ) {
              writer.insert(writer.createElement('paragraph'), writer.createPositionAt(root, 0));
            }

            for (const attr of Array.from(editor.model.document.selection.getAttributeKeys())) {
              writer.removeSelectionAttribute(attr);
            }
            writer.setSelection(trailingParagraph, 0);
          });
          editor.editing.view.focus();
          setContentHtml(editor.getData());
        } catch {
          const currentData = editor.getData();
          const updated = currentData ? `${currentData}\n${html}\n<p>&nbsp;</p>` : `${html}\n<p>&nbsp;</p>`;
          editor.setData(updated);
          setContentHtml(updated);
        }
      } else {
        setContentHtml((prev) => (prev ? `${prev}\n${html}\n<p>&nbsp;</p>` : `${html}\n<p>&nbsp;</p>`));
      }
    } else {
      setContentHtml((prev) => (prev ? `${prev}\n\n${html}\n<p></p>` : `${html}\n<p></p>`));
    }
    setIsBlockMenuOpen(false);
  };

  // Format HTML (Beautify)
  const handleBeautifyHtml = () => {
    try {
      let formatted = '';
      let indent = 0;
      const tab = '  ';
      const clean = contentHtml.replace(/>\s*</g, '><').trim();
      const tags = clean.split(/(<[^>]+>)/g).filter(Boolean);

      for (let i = 0; i < tags.length; i++) {
        const t = tags[i];
        if (t.startsWith('</')) {
          indent = Math.max(0, indent - 1);
          formatted += tab.repeat(indent) + t + '\n';
        } else if (t.startsWith('<') && !t.endsWith('/>') && !t.startsWith('<!') && !t.startsWith('<?')) {
          const isVoid = /<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)[ >]/i.test(t);
          formatted += tab.repeat(indent) + t + '\n';
          if (!isVoid) indent++;
        } else {
          const text = t.trim();
          if (text) formatted += tab.repeat(indent) + text + '\n';
        }
      }
      setContentHtml(formatted.trim());
    } catch {
      // Keep as-is if parsing fails
    }
  };

  // Quick HTML Tag Inserter for Code Mode (inserts at Monaco cursor if active)
  const insertTagInCode = (tag: string) => {
    const snippet = `<${tag}></${tag}>`;
    const mEditor = monacoEditorRef.current;
    if (mEditor) {
      const sel = mEditor.getSelection();
      if (sel) {
        mEditor.executeEdits('insert-tag', [{ range: sel, text: snippet, forceMoveMarkers: true }]);
        mEditor.focus();
        return;
      }
    }
    setContentHtml((prev) => `${prev}\n${snippet}`);
  };

  // Copy HTML Code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(contentHtml);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Save Draft Handler
  const handleSaveDraft = async () => {
    let finalHtml = contentHtml;
    if (editorMode === 'normal' && editorRef.current) {
      finalHtml = editorRef.current.getData();
      setContentHtml(finalHtml);
    }

    if (!title.trim()) {
      alert('Please enter a page title.');
      return;
    }
    if (!selectedCourseId) {
      alert('Please select a course for this page in Page Settings.');
      setIsSettingsOpen(true);
      return;
    }

    setSaving(true);
    try {
      const resolvedSlug = (slug.trim() || toSlug(title.trim()) || 'page');
      const metadataPayload: Partial<CmsPage> = {
        course_id: selectedCourseId,
        title: title.trim(),
        slug: resolvedSlug,
        parent_id: parentId || null,
        page_order: pageOrder,
        status: 'draft',
        content_html: finalHtml,
        content_css: customCss,
        content_js: customJs,
        video_url: videoUrl,
        video_thumbnail: videoThumbnail,
        video_title: videoTitle,
        video_target: videoTarget,
        prev_page_id: prevPageId || null,
        next_page_id: nextPageId || null,
        seo_title: seoTitle,
        seo_description: seoDescription
      };

      if (!pageId || pageId === 'create') {
        const created = await cmsApi.createPage({
          course_id: selectedCourseId,
          title: title.trim(),
          slug: slug.trim(),
          parent_id: parentId,
          page_order: pageOrder
        });
        await cmsApi.updatePageMetadata(created.page_id, metadataPayload);
        await api.moveCmsPageToProjects(created.page_id, {
          page_type: pageType,
          project_id: selectedProjectId || undefined,
          category: ecoCategory,
          difficulty: ecoDifficulty,
          tech_ids: selectedTechIds,
          path_ids: selectedPathIds,
        });
        setStatus('draft');
        setLastSaved(new Date().toLocaleTimeString());
        setSaveMessage('Draft page saved successfully!');
        navigate(`/skiltrix/cms/pages/${created.page_id}`, { replace: true });
      } else {
        await cmsApi.updatePageMetadata(pageId, metadataPayload);
        await api.moveCmsPageToProjects(pageId, {
          page_type: pageType,
          project_id: selectedProjectId || undefined,
          category: ecoCategory,
          difficulty: ecoDifficulty,
          tech_ids: selectedTechIds,
          path_ids: selectedPathIds,
        });
        setStatus('draft');
        setLastSaved(new Date().toLocaleTimeString());
        setSaveMessage('Draft page updated successfully!');
      }
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err: any) {
      alert(err.message || 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  };

  // Publish / Recompile Handler
  const handlePublish = async () => {
    let finalHtml = contentHtml;
    if (editorMode === 'normal' && editorRef.current) {
      finalHtml = editorRef.current.getData();
      setContentHtml(finalHtml);
    }

    if (!title.trim()) {
      alert('Please enter a page title before publishing.');
      return;
    }
    if (!selectedCourseId) {
      alert('Please select a course in Page Settings.');
      setIsSettingsOpen(true);
      return;
    }

    setPublishing(true);
    try {
      let activeId = pageId;
      if (!activeId || activeId === 'create') {
        const created = await cmsApi.createPage({
          course_id: selectedCourseId,
          title: title.trim(),
          slug: slug.trim(),
          parent_id: parentId,
          page_order: pageOrder
        });
        activeId = created.page_id;
        navigate(`/skiltrix/cms/pages/${created.page_id}`, { replace: true });
      }

      const resolvedSlug = (slug.trim() || toSlug(title.trim()) || 'page');
      await cmsApi.updatePageMetadata(activeId, {
        course_id: selectedCourseId,
        title: title.trim(),
        slug: resolvedSlug,
        parent_id: parentId,
        page_order: pageOrder,
        seo_title: seoTitle,
        seo_description: seoDescription
      });

      const pubRes = await cmsApi.publishPage(activeId, {
        html_content: finalHtml,
        custom_css: customCss,
        custom_js: customJs,
        title: title.trim(),
        slug: resolvedSlug,
        seo_title: seoTitle,
        seo_description: seoDescription,
        video_url: videoUrl,
        video_thumbnail: videoThumbnail,
        video_title: videoTitle,
        video_target: videoTarget,
        prev_page_id: prevPageId,
        next_page_id: nextPageId
      });

      if (pubRes.slug) {
        setSlug(pubRes.slug);
      }
      await api.moveCmsPageToProjects(activeId, {
        page_type: pageType,
        project_id: selectedProjectId || undefined,
        category: ecoCategory,
        difficulty: ecoDifficulty,
        tech_ids: selectedTechIds,
        path_ids: selectedPathIds,
      });
      setStatus('published');
      setLastSaved(new Date().toLocaleTimeString());
      setSaveMessage(`Page compiled & published live to ${pubRes.url_path}!`);
      setTimeout(() => setSaveMessage(null), 4500);
    } catch (err: any) {
      alert(err.message || 'Failed to publish page.');
    } finally {
      setPublishing(false);
    }
  };

  // Insert Callout Presets
  const insertCallout = (type: 'info' | 'warning' | 'success' | 'danger') => {
    const config = {
      info: { title: 'Information Note', bg: 'rgba(30, 58, 138, 0.22)', border: '#3b82f6', text: '#60a5fa' },
      warning: { title: 'Important Warning', bg: 'rgba(180, 83, 9, 0.22)', border: '#f59e0b', text: '#fbbf24' },
      success: { title: 'Best Practice', bg: 'rgba(22, 101, 52, 0.22)', border: '#22c55e', text: '#4ade80' },
      danger: { title: 'Critical Alert', bg: 'rgba(185, 28, 28, 0.22)', border: '#ef4444', text: '#f87171' }
    }[type];

    const html = `
      <div class="cms-callout-box cms-callout-${type}" style="background: ${config.bg}; border-left: 4px solid ${config.border}; padding: 16px 20px; border-radius: 8px; margin: 20px 0;">
        <h4 style="color: ${config.text}; margin: 0 0 6px 0; font-weight: 700;">${config.title}</h4>
        <p style="margin: 0; color: #e2e8f0; font-size: 15px; line-height: 1.6;">Enter important educational insight, explanation, or syntax rule here...</p>
      </div>
    `;
    insertHtmlSnippet(html);
  };

  const insertComparisonTable = () => {
    const html = `
      <div style="overflow-x: auto; margin: 24px 0;">
        <table class="cms-comparison-table" style="width: 100%; border-collapse: collapse; background: #0f172a; border: 1px solid #334155; border-radius: 8px;">
          <thead>
            <tr style="background: #1e293b; color: #f8fafc;">
              <th style="padding: 12px 16px; border: 1px solid #334155; text-align: left;">Feature / Concept</th>
              <th style="padding: 12px 16px; border: 1px solid #334155; text-align: left;">Approach A</th>
              <th style="padding: 12px 16px; border: 1px solid #334155; text-align: left;">Approach B</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 12px 16px; border: 1px solid #334155; font-weight: 600; color: #94a3b8;">Memory Size</td>
              <td style="padding: 12px 16px; border: 1px solid #334155; color: #cbd5e1;">4 Bytes</td>
              <td style="padding: 12px 16px; border: 1px solid #334155; color: #cbd5e1;">8 Bytes</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
    insertHtmlSnippet(html);
  };

  const currentCourse = courses.find((c) => c.course_id === selectedCourseId);

  const detectCourseLanguage = (courseTitle?: string): string => {
    const t = (courseTitle || '').toLowerCase();
    if (t.includes('java') && !t.includes('javascript')) return 'java';
    if (t.includes('python')) return 'python';
    if (t.includes('c++') || t.includes('cpp')) return 'cpp';
    if (t.includes('c#') || t.includes('csharp')) return 'csharp';
    if (t.includes('javascript')) return 'javascript';
    if (t.includes('typescript')) return 'typescript';
    if (t.includes('php')) return 'php';
    if (t.includes('rust')) return 'rust';
    if (t.includes('kotlin')) return 'kotlin';
    if (t.includes('swift')) return 'swift';
    if (t.includes('ruby')) return 'ruby';
    if (t.includes('sql')) return 'sql';
    if (t.includes('html')) return 'html';
    if (t.includes('css')) return 'css';
    if (/\bgo\b|golang/.test(t)) return 'go';
    if (/\bc\b/.test(t)) return 'c';
    return 'python';
  };

  const detectedCourseLang = detectCourseLanguage(currentCourse?.title);

  const insertOpenInCodeLabBlock = () => {
    const lang = detectedCourseLang;
    const langLabel = lang === 'cpp' ? 'C++' : lang === 'csharp' ? 'C#' : lang.charAt(0).toUpperCase() + lang.slice(1);
    const html = `
      <div class="cms-codelab-cta" data-lang="${lang}" style="margin: 24px 0; padding: 18px 20px; border-radius: 12px; background: linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.96)); border: 1px solid rgba(59, 130, 246, 0.35); display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
        <div>
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #60a5fa; font-weight: 700; margin-bottom: 4px;">Interactive Practice</div>
          <div style="font-size: 16px; font-weight: 700; color: #f8fafc;">Practice ${langLabel} Live in SkilTrix Compiler &amp; CodeLab</div>
          <div style="font-size: 13px; color: #94a3b8; margin-top: 2px;">Write, compile, and execute ${langLabel} programs directly in your browser.</div>
        </div>
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <span class="open-codelab-btn" data-lang="${lang}" data-target="compiler" role="button" tabindex="0" style="background: #2563eb; color: #ffffff; font-size: 13px; font-weight: 600; padding: 8px 16px; border-radius: 8px; cursor: pointer; user-select: none;">▶ Open ${langLabel} Compiler</span>
          <span class="open-codelab-btn" data-lang="${lang}" data-target="codelab" role="button" tabindex="0" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(148,163,184,0.3); color: #e2e8f0; font-size: 13px; font-weight: 600; padding: 8px 14px; border-radius: 8px; cursor: pointer; user-select: none;">Open in CodeLab</span>
        </div>
      </div>
    `.trim();
    insertHtmlSnippet(html);
  };
  const resolvedPageSlug = slug.trim() || toSlug(title.trim()) || 'page';
  const parentUrlBase = (
    siblingPages.find((sp) => sp.page_id === parentId)?.url_path ||
    `/courses/${currentCourse?.slug || 'course'}/`
  ).replace(/\/$/, '');
  const computedPagePath = `${parentUrlBase}/${resolvedPageSlug}/`;
  const skiltrixBaseHost =
    import.meta.env.VITE_FRONTEND_URL ||
    (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? 'http://localhost:8443'
      : 'https://skiltrix.ascentracoresolutions.com');
  const fullLivePageUrl = `${skiltrixBaseHost}${computedPagePath}`;

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
        <Loader2 size={32} className="animate-spin" style={{ marginRight: '12px' }} />
        <span>Loading Blogger Course Editor...</span>
      </div>
    );
  }

  return (
    <div className="blogger-editor-page">
      {/* ── Top Header Bar (Blogger Post Style) ────────────────────────────────── */}
      <header
        className="blogger-top-header"
        style={{ flexWrap: 'wrap', gap: '10px', height: 'auto', minHeight: '60px', padding: '10px 16px' }}
      >
        {/* Left: Back & Title Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 240px', minWidth: '180px' }}>
          <button
            type="button"
            onClick={() => {
              const returnParam = searchParams.get('return') || (() => {
                try {
                  return sessionStorage.getItem('cms_pages_return_query') || '';
                } catch {
                  return '';
                }
              })();

              if (returnParam) {
                navigate(`/skiltrix/cms/pages?${returnParam}`);
                return;
              }

              const targetCourseId = selectedCourseId || page?.course_id || initialCourseId;
              navigate(
                targetCourseId
                  ? `/skiltrix/cms/pages?course_id=${encodeURIComponent(targetCourseId)}`
                  : '/skiltrix/cms/pages'
              );
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '6px',
              borderRadius: '6px'
            }}
            title={selectedCourseId || page?.course_id ? 'Back to Course Pages' : 'Back to All Pages'}
          >
            <ArrowLeft size={18} />
          </button>

          {/* Large Blogger Title Input */}
          <input
            type="text"
            className="blogger-title-input"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Page Title (e.g. Introduction to Cyber Security)"
          />
        </div>

        {/* Center: Normal <-> Code Mode Switcher */}
        <div className="blogger-mode-pill">
          <button
            type="button"
            className={editorMode === 'normal' ? 'active' : ''}
            onClick={handleSwitchToNormal}
            title="Visual WYSIWYG Compose View (Normal)"
          >
            <PenTool size={14} />
            <span>Compose (Normal)</span>
          </button>

          <button
            type="button"
            className={editorMode === 'code' ? 'active' : ''}
            onClick={handleSwitchToCode}
            title="Raw HTML Source Editor (Code)"
          >
            <Code2 size={14} />
            <span>HTML (Code)</span>
          </button>
        </div>

        {/* Right Actions: Theme, Inserter, Preview, Save, Publish, Settings */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' }}>
          {/* Canvas Theme Switcher */}
          <button
            type="button"
            onClick={() => setCanvasTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            style={{
              background: '#030712',
              border: '1px solid #1e293b',
              color: canvasTheme === 'dark' ? '#fbbf24' : '#60a5fa',
              borderRadius: '8px',
              padding: '7px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px'
            }}
            title={canvasTheme === 'dark' ? 'Switch to Classic White Document Sheet' : 'Switch to Midnight Dark Sheet'}
          >
            {canvasTheme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
            <span style={{ fontSize: '11px', fontWeight: 600 }}>{canvasTheme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>

          {/* Quick Insert Video Button (Custom Place & Custom Number of Videos) */}
          <button
            type="button"
            onClick={() => setYoutubeModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.12)',
              color: '#f87171',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
            title="Insert YouTube Video Card or Embedded Player at current cursor position"
          >
            <Video size={14} color="#ef4444" />
            <span>+ Video</span>
          </button>

          {/* Quick Insert Code Block Button */}
          <button
            type="button"
            onClick={() => setCodeModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              background: 'rgba(56, 189, 248, 0.12)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
            title="Insert Syntax Highlighted Code Block at current cursor position"
          >
            <Code2 size={14} color="#38bdf8" />
            <span>+ Code</span>
          </button>

          {/* Quick Insert Open in CodeLab / Compiler CTA */}
          <button
            type="button"
            onClick={insertOpenInCodeLabBlock}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              background: 'rgba(37, 99, 235, 0.15)',
              color: '#60a5fa',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
            title={`Insert interactive Open in CodeLab / ${detectedCourseLang.toUpperCase()} Compiler block`}
          >
            <Code2 size={14} color="#60a5fa" />
            <span>+ Open in CodeLab</span>
          </button>

          {/* Insert Plain Paragraph Line Button (Normal Mode) */}
          {editorMode === 'normal' && (
            <button
              type="button"
              onClick={() => {
                const ed = editorRef.current;
                if (!ed) return;
                ed.model.change((writer: any) => {
                  const root = ed.model.document.getRoot();
                  const pos = ed.model.document.selection.getFirstPosition();
                  let topBlock: any = pos?.parent;
                  while (topBlock && topBlock.parent && topBlock.parent !== root) {
                    topBlock = topBlock.parent;
                  }
                  const newPara = writer.createElement('paragraph');
                  if (topBlock && topBlock.parent === root) {
                    writer.insert(newPara, writer.createPositionAfter(topBlock));
                  } else {
                    writer.insert(newPara, writer.createPositionAt(root, 'end'));
                  }
                  for (const attr of Array.from(ed.model.document.selection.getAttributeKeys())) {
                    writer.removeSelectionAttribute(attr);
                  }
                  writer.setSelection(newPara, 0);
                });
                ed.editing.view.focus();
              }}
              title="Insert a normal plain text line below current block (Shortcut: Ctrl+Enter)"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 11px',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#34d399',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '12px'
              }}
            >
              <FileText size={14} />
              <span>+ Plain Line</span>
            </button>
          )}

          {/* Educational Block Inserter Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setIsBlockMenuOpen(!isBlockMenuOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '8px',
                background: 'rgba(99, 102, 241, 0.12)',
                color: '#818cf8',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '12px'
              }}
            >
              <Sparkles size={14} />
              <span>+ Components</span>
              <ChevronDown size={13} />
            </button>

            {isBlockMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  width: '260px',
                  background: '#090e1a',
                  border: '1px solid #1e293b',
                  borderRadius: '10px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
                  padding: '8px 0',
                  zIndex: 50
                }}
              >
                <div style={{ padding: '4px 14px 6px', fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Educational Blocks
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCodeModalOpen(true);
                    setIsBlockMenuOpen(false);
                  }}
                  style={{ width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', color: '#f8fafc', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Code2 size={15} color="#38bdf8" />
                  <span>Code Block (Syntax Highlighted)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setYoutubeModalOpen(true);
                    setIsBlockMenuOpen(false);
                  }}
                  style={{ width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', color: '#f8fafc', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Video size={15} color="#ef4444" />
                  <span>YouTube Video Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDefinitionModalOpen(true);
                    setIsBlockMenuOpen(false);
                  }}
                  style={{ width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', color: '#f8fafc', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <BookOpen size={15} color="#34d399" />
                  <span>Definition Box</span>
                </button>

                <div style={{ borderTop: '1px solid #1e293b', margin: '6px 0' }} />
                <div style={{ padding: '4px 14px 6px', fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Callout Notes
                </div>

                <button
                  type="button"
                  onClick={() => insertCallout('info')}
                  style={{ width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', color: '#60a5fa', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <Info size={15} color="#3b82f6" />
                  <span>Info Note</span>
                </button>

                <button
                  type="button"
                  onClick={() => insertCallout('warning')}
                  style={{ width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', color: '#fbbf24', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <AlertTriangle size={15} color="#f59e0b" />
                  <span>Warning Note</span>
                </button>

                <button
                  type="button"
                  onClick={() => insertComparisonTable()}
                  style={{ width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', color: '#f8fafc', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <TableIcon size={15} color="#94a3b8" />
                  <span>Comparison Table</span>
                </button>
              </div>
            )}
          </div>

          {/* Live Preview Modal Button */}
          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              background: '#030712',
              color: '#38bdf8',
              border: '1px solid #1e293b',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>

          {/* Save Draft Button */}
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving || publishing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '8px',
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            <span>Save Draft</span>
          </button>

          {/* Publish / Update Button */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={saving || publishing}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)'
            }}
          >
            {publishing ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
            <span>{status === 'published' ? 'Update & Compile' : 'Publish'}</span>
          </button>

          {/* Toggle Slide-Over Page Settings */}
          <button
            type="button"
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            style={{
              padding: '7px 9px',
              borderRadius: '8px',
              background: isSettingsOpen ? '#1e293b' : '#030712',
              color: isSettingsOpen ? '#38bdf8' : '#94a3b8',
              border: '1px solid #1e293b',
              cursor: 'pointer'
            }}
            title="Page Settings (Course, Slug, SEO, CSS)"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Save Notification Toast */}
      {saveMessage && (
        <div
          style={{
            position: 'absolute',
            top: '64px',
            right: '24px',
            zIndex: 99,
            background: '#064e3b',
            color: '#a7f3d0',
            border: '1px solid #059669',
            borderRadius: '8px',
            padding: '10px 16px',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
          }}
        >
          <CheckCircle size={16} color="#34d399" />
          <span>{saveMessage}</span>
          <button onClick={() => setSaveMessage(null)} style={{ background: 'transparent', border: 'none', color: '#a7f3d0', cursor: 'pointer' }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Main Blogger Workspace (Full Blank Screen) ────────────────────────── */}
      <div className="blogger-workspace">
        {/* Canvas Area: Full Screen Sheet */}
        <div className="blogger-canvas-area">
          <div className="blogger-canvas-sheet">
            {/* ── Normal / Visual Mode: CKEditor 5 Full Canvas ─────────────────── */}
            <div
              style={{
                display: editorMode === 'normal' ? 'flex' : 'none',
                width: '100%',
                flex: 1,
                flexDirection: 'column'
              }}
            >
              {loading ? (
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted, #94a3b8)',
                  fontSize: '0.9rem',
                  gap: '8px'
                }}>
                  <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  Loading content…
                </div>
              ) : (
                <CKEditorWrapper
                  key={`editor-${pageId ?? 'create'}`}
                  value={contentHtml}
                  onChange={(data) => setContentHtml(data)}
                  onReady={(editor) => {
                    editorRef.current = editor;
                  }}
                  canvasTheme={canvasTheme}
                />
              )}
            </div>

            {/* ── Code / HTML Mode: Raw HTML Source Editor ─────────────────────── */}
            <div
              style={{
                display: editorMode === 'code' ? 'flex' : 'none',
                width: '100%',
                flex: 1,
                flexDirection: 'column'
              }}
            >
              <div className="blogger-code-workspace">
                <div className="blogger-code-toolbar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileCode size={16} color="#38bdf8" />
                    <span style={{ fontWeight: 700, color: '#f8fafc' }}>HTML Source Editor</span>
                    <span style={{ color: '#64748b', fontSize: '11px' }}>
                      (VS Code Editor — Alt+Shift+D / Ctrl+D: Multi-cursor • Ctrl+Space: Suggestions • F1: Commands)
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Quick Tag Chips */}
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {['h2', 'p', 'div', 'code', 'table'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => insertTagInCode(t)}
                          style={{
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: '#1e293b',
                            border: '1px solid #334155',
                            color: '#94a3b8',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          &lt;{t}&gt;
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleBeautifyHtml}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: '#1e293b',
                        border: '1px solid #334155',
                        color: '#cbd5e1',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      Format HTML
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyCode}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: '#1e293b',
                        border: '1px solid #334155',
                        color: copiedCode ? '#34d399' : '#cbd5e1',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      {copiedCode ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                  </div>
                </div>

                <div
                  style={{ flex: 1, minHeight: '520px', width: '100%' }}
                  onKeyDownCapture={(e) => {
                    const key = (e.code || '').toLowerCase();
                    const isCtrlD = (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (key === 'keyd' || e.key.toLowerCase() === 'd');
                    const isAltShiftD = e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && (key === 'keyd' || e.key.toLowerCase() === 'd');
                    if (isCtrlD || isAltShiftD) {
                      e.preventDefault();
                      e.stopPropagation();
                      monacoEditorRef.current?.focus();
                      monacoEditorRef.current?.trigger('keyboard', 'editor.action.addSelectionToNextFindMatch', null);
                      return;
                    }
                    if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'ArrowDown') {
                      e.preventDefault();
                      e.stopPropagation();
                      monacoEditorRef.current?.trigger('keyboard', 'editor.action.insertCursorBelow', null);
                      return;
                    }
                    if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'ArrowUp') {
                      e.preventDefault();
                      e.stopPropagation();
                      monacoEditorRef.current?.trigger('keyboard', 'editor.action.insertCursorAbove', null);
                    }
                  }}
                >
                  <Editor
                    height="100%"
                    defaultLanguage="html"
                    language="html"
                    theme={canvasTheme === 'dark' ? 'vs-dark' : 'light'}
                    value={contentHtml}
                    onChange={(val) => setContentHtml(val ?? '')}
                    onMount={(editorInstance, monacoApi) => {
                      monacoEditorRef.current = editorInstance;
                      editorInstance.addCommand(
                        monacoApi.KeyMod.Alt | monacoApi.KeyMod.Shift | monacoApi.KeyCode.KeyD,
                        () => {
                          editorInstance.trigger('keyboard', 'editor.action.addSelectionToNextFindMatch', null);
                        }
                      );
                      editorInstance.addCommand(
                        monacoApi.KeyMod.CtrlCmd | monacoApi.KeyCode.KeyD,
                        () => {
                          editorInstance.trigger('keyboard', 'editor.action.addSelectionToNextFindMatch', null);
                        }
                      );
                      editorInstance.addCommand(
                        monacoApi.KeyMod.CtrlCmd | monacoApi.KeyMod.Alt | monacoApi.KeyCode.DownArrow,
                        () => {
                          editorInstance.trigger('keyboard', 'editor.action.insertCursorBelow', null);
                        }
                      );
                      editorInstance.addCommand(
                        monacoApi.KeyMod.CtrlCmd | monacoApi.KeyMod.Alt | monacoApi.KeyCode.UpArrow,
                        () => {
                          editorInstance.trigger('keyboard', 'editor.action.insertCursorAbove', null);
                        }
                      );
                    }}
                    options={{
                      fontFamily: "'Aptos Mono', 'Aptos', 'Fira Code', 'JetBrains Mono', Consolas, monospace",
                      fontSize: 14,
                      lineHeight: 22,
                      tabSize: 2,
                      wordWrap: 'on',
                      minimap: { enabled: true },
                      automaticLayout: true,
                      multiCursorModifier: 'alt',
                      find: {
                        seedSearchStringFromSelection: 'always',
                        autoFindInSelection: 'never',
                      },
                      quickSuggestions: { other: true, comments: true, strings: true },
                      suggestOnTriggerCharacters: true,
                      acceptSuggestionOnEnter: 'on',
                      autoClosingBrackets: 'always',
                      autoClosingQuotes: 'always',
                      autoClosingDelete: 'always',
                      formatOnPaste: true,
                      smoothScrolling: true,
                      cursorSmoothCaretAnimation: 'on',
                      scrollBeyondLastLine: false,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Slide-Over Page Settings Drawer (Collapsible) ───────────────────── */}
        <aside className={`blogger-slide-drawer ${isSettingsOpen ? '' : 'drawer-closed'}`}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={18} color="#38bdf8" />
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc' }}>
                Page Settings
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(false)}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Course Selector */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Assigned Course
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              >
                {courses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Parent Topic */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Parent Section / Topic
              </label>
              <select
                value={parentId || ''}
                onChange={(e) => setParentId(e.target.value || null)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              >
                <option value="">(None - Top Level Chapter)</option>
                {siblingPages.map((sp) => (
                  <option key={sp.page_id} value={sp.page_id}>
                    {sp.title}
                  </option>
                ))}
              </select>
            </div>

            {/* URL Slug */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#94a3b8' }}>
                  URL Slug
                </label>
                <button
                  type="button"
                  onClick={() => {
                    slugManuallyEditedRef.current = false;
                    setSlug(toSlug(title));
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#38bdf8',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  Sync from title
                </button>
              </div>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  const val = e.target.value;
                  slugManuallyEditedRef.current = Boolean(val.trim());
                  setSlug(val);
                }}
                placeholder="e.g. introduction-to-cyber-security"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              />
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                Path: {computedPagePath}
              </div>
            </div>

            {/* Direct Page Link & Preview URL */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Page Link
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#030712',
                border: '1px solid #1e293b',
                borderRadius: '6px',
                padding: '6px 8px'
              }}>
                <input
                  type="text"
                  readOnly
                  value={fullLivePageUrl}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    color: '#38bdf8',
                    fontSize: '11.5px',
                    fontFamily: 'monospace',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(fullLivePageUrl);
                    setCopiedPageUrl(true);
                    setTimeout(() => setCopiedPageUrl(false), 1800);
                  }}
                  title="Copy page link"
                  style={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '4px',
                    color: copiedPageUrl ? '#34d399' : '#cbd5e1',
                    padding: '4px 6px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  {copiedPageUrl ? <Check size={13} /> : <Copy size={13} />}
                </button>
                <a
                  href={fullLivePageUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Open page on SkilTrix"
                  style={{
                    background: 'rgba(16, 185, 129, 0.14)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '4px',
                    color: '#34d399',
                    padding: '4px 6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    textDecoration: 'none'
                  }}
                >
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>

            {/* Ordering */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={pageOrder}
                onChange={(e) => setPageOrder(parseInt(e.target.value) || 1)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              />
            </div>

            {/* Previous Topic Link */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Previous Topic Link
              </label>
              <select
                value={prevPageId || ''}
                onChange={(e) => setPrevPageId(e.target.value || null)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              >
                <option value="">(Auto / None)</option>
                {siblingPages.map((sp) => (
                  <option key={sp.page_id} value={sp.page_id}>
                    {sp.title} ({sp.url_path})
                  </option>
                ))}
              </select>
            </div>

            {/* Next Topic Link */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Next Topic Link
              </label>
              <select
                value={nextPageId || ''}
                onChange={(e) => setNextPageId(e.target.value || null)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              >
                <option value="">(Auto / None)</option>
                {siblingPages.map((sp) => (
                  <option key={sp.page_id} value={sp.page_id}>
                    {sp.title} ({sp.url_path})
                  </option>
                ))}
              </select>
            </div>

            {/* Scoped Custom CSS */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Page-Specific Scoped CSS (.css)
              </label>
              <textarea
                rows={4}
                value={customCss}
                onChange={(e) => setCustomCss(e.target.value)}
                placeholder="/* Specific CSS rules compiled into this page's .css file */"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#38bdf8', fontFamily: 'monospace', fontSize: '12px' }}
              />
            </div>

            {/* Scoped Custom JS */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Page-Specific Custom JS (.js)
              </label>
              <textarea
                rows={3}
                value={customJs}
                onChange={(e) => setCustomJs(e.target.value)}
                placeholder="// Scoped client logic compiled into this page's .js file"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#38bdf8', fontFamily: 'monospace', fontSize: '12px' }}
              />
            </div>

            {/* SEO Settings */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                SEO Meta Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="e.g. Master C Variables - Complete Course"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Brief meta description for search engines..."
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
              />
            </div>

            {/* Ecosystem Placement & Relationships */}
            <div style={{ paddingTop: '12px', borderTop: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Ecosystem &amp; Placement
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                  Where should this page appear?
                </label>
                <select
                  value={pageType}
                  onChange={(e) => setPageType(e.target.value as 'theory' | 'project' | 'both')}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
                >
                  <option value="theory">Course Syllabus Only (Theory)</option>
                  <option value="both">Both Places (Course + Projects)</option>
                  <option value="project">Projects Marketplace Only</option>
                </select>
              </div>

              {(pageType === 'project' || pageType === 'both') && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input
                      type="text"
                      value={ecoCategory}
                      onChange={(e) => setEcoCategory(e.target.value)}
                      placeholder="Category (e.g. Game Development)"
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
                    />
                    <select
                      value={ecoDifficulty}
                      onChange={(e) => setEcoDifficulty(e.target.value)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>
                      Technologies (e.g., C#, XML, Physics)
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                      {ecoTechs.map((t) => (
                        <label key={t.tech_id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#cbd5e1' }}>
                          <input
                            type="checkbox"
                            checked={selectedTechIds.includes(t.tech_id)}
                            onChange={() =>
                              setSelectedTechIds((prev) =>
                                prev.includes(t.tech_id) ? prev.filter((x) => x !== t.tech_id) : [...prev, t.tech_id]
                              )
                            }
                          />
                          {t.name}
                        </label>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="text"
                        value={newTechName}
                        onChange={(e) => setNewTechName(e.target.value)}
                        placeholder="+ Add tech (e.g. C#)"
                        style={{ flex: 1, padding: '5px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '11px' }}
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const nm = newTechName.trim();
                          if (!nm) return;
                          const res = await api.createEcoTechnology({ name: nm, category: 'Language' });
                          if (res?.status && res.technology) {
                            setEcoTechs((prev) => [...prev, res.technology]);
                            setSelectedTechIds((prev) => [...prev, res.technology.tech_id]);
                            setNewTechName('');
                          }
                        }}
                        style={{ padding: '5px 10px', borderRadius: '6px', background: '#2563eb', color: '#fff', border: 'none', fontSize: '11px', cursor: 'pointer' }}
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#94a3b8', marginBottom: '4px' }}>
                      Link to Created Project ({ecoProjects.length})
                    </label>
                    <select
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '8px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
                    >
                      <option value="">+ Auto-create / Sync from this page</option>
                      {ecoProjects.map((pr) => (
                        <option key={pr.project_id} value={pr.project_id}>
                          {pr.title} ({pr.category})
                        </option>
                      ))}
                    </select>
                  </div>

                </>
              )}

              {/* Multi-Course Page Mapping ("Where Used" & Attach to Courses/Modules) */}
              {pageId && pageId !== 'create' && (
                <div style={{ paddingTop: '10px', borderTop: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#34d399', textTransform: 'uppercase' }}>
                    Where This Page Is Used ({pageUsage.length})
                  </div>
                  {pageUsage.length === 0 ? (
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                      Currently only in its primary course ({currentCourse?.title || 'CMS'}). Attach below to reuse in other courses without duplicating!
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {pageUsage.map((u) => (
                        <div key={u.item_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', background: '#030712', padding: '5px 8px', borderRadius: '6px', border: '1px solid #1e293b' }}>
                          <span style={{ color: '#e2e8f0' }}>
                            {u.course_title} → <strong>{u.module_title}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await cmsApi.detachLearningItem(u.item_id);
                              const refreshed = await cmsApi.getPageUsage(pageId);
                              setPageUsage(refreshed.usage || []);
                            }}
                            style={{ background: 'transparent', border: 'none', color: '#f87171', fontSize: '11px', cursor: 'pointer' }}
                          >
                            Detach
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', marginTop: '4px' }}>
                    Attach to Another Course / Module
                  </div>
                  <select
                    value={attachCourseId}
                    onChange={(e) => setAttachCourseId(e.target.value)}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
                  >
                    <option value="">— Select Target Course —</option>
                    {courses.map((c) => (
                      <option key={c.course_id} value={c.course_id}>{c.title}</option>
                    ))}
                  </select>

                  {attachCourseId && (
                    <>
                      <select
                        value={attachModuleId}
                        onChange={(e) => setAttachModuleId(e.target.value)}
                        style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '12px' }}
                      >
                        <option value="">General (No Module)</option>
                        {attachModules.map((m) => (
                          <option key={m.module_id} value={m.module_id}>
                            Module {m.sequence_number}: {m.title}
                          </option>
                        ))}
                      </select>

                      <div style={{ display: 'flex', gap: '4px' }}>
                        <input
                          type="text"
                          value={newModuleTitle}
                          onChange={(e) => setNewModuleTitle(e.target.value)}
                          placeholder="+ New Module (e.g. Math & Physics)"
                          style={{ flex: 1, padding: '5px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '11px' }}
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!newModuleTitle.trim()) return;
                            const res = await cmsApi.createCourseModule(attachCourseId, { title: newModuleTitle.trim() });
                            if (res?.status && res.module) {
                              setAttachModules((prev) => [...prev, res.module]);
                              setAttachModuleId(res.module.module_id);
                              setNewModuleTitle('');
                            }
                          }}
                          style={{ padding: '5px 8px', borderRadius: '6px', background: '#334155', color: '#fff', border: 'none', fontSize: '11px', cursor: 'pointer' }}
                        >
                          + Mod
                        </button>
                      </div>

                      <input
                        type="text"
                        value={attachTitleOverride}
                        onChange={(e) => setAttachTitleOverride(e.target.value)}
                        placeholder="Optional display title override"
                        style={{ width: '100%', padding: '5px 8px', borderRadius: '6px', background: '#030712', border: '1px solid #1e293b', color: '#f8fafc', fontSize: '11px' }}
                      />

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await cmsApi.attachPageToCourse(pageId, {
                            course_id: attachCourseId,
                            module_id: attachModuleId || undefined,
                            display_title_override: attachTitleOverride.trim() || undefined,
                          });
                          if (res?.status) {
                            setAttachTitleOverride('');
                            const refreshed = await cmsApi.getPageUsage(pageId);
                            setPageUsage(refreshed.usage || []);
                            setSaveMessage('Page attached to course module without duplication!');
                            setTimeout(() => setSaveMessage(null), 3000);
                          } else {
                            alert(res?.message || 'Could not attach page.');
                          }
                        }}
                        style={{ width: '100%', padding: '7px', borderRadius: '6px', background: '#059669', color: '#fff', border: 'none', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Attach to Course (No Duplicate)
                      </button>
                    </>
                  )}

                  {pageVersions.length > 0 && (
                    <div style={{ paddingTop: '8px', borderTop: '1px solid #1e293b' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', marginBottom: '4px' }}>
                        Version History ({pageVersions.length})
                      </div>
                      <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {pageVersions.slice(0, 6).map((v) => (
                          <div key={v.version_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#cbd5e1' }}>
                            <span>v{v.version_number} • {v.change_note}</span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Restore version v${v.version_number}?`)) return;
                                await cmsApi.rollbackPageVersion(pageId, v.version_id);
                                window.location.reload();
                              }}
                              style={{ background: 'transparent', border: 'none', color: '#60a5fa', fontSize: '11px', cursor: 'pointer' }}
                            >
                              Restore
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* ── Modal Live Preview ─────────────────────────────────────────────────── */}
      <Modal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        title={`Live Preview: ${title || 'Untitled'}`}
        maxWidth="1200px"
      >
        <div style={{ height: '75vh', display: 'flex', flexDirection: 'column' }}>
          <LivePreviewFrame
            title={title}
            courseTitle={currentCourse?.title}
            htmlContent={contentHtml}
            customCss={customCss}
            videoData={{
              url: videoUrl,
              thumbnail: videoThumbnail || '/as_logo.webp',
              title: videoTitle,
              isHeroBanner: false
            }}
            deviceMode={deviceMode}
            onChangeDeviceMode={setDeviceMode}
          />
        </div>
      </Modal>

      {/* ── Educational Block Modals ───────────────────────────────────────────── */}
      <CodeBlockModal
        isOpen={codeModalOpen}
        onClose={() => setCodeModalOpen(false)}
        onInsert={(codeHtml) => insertHtmlSnippet(codeHtml)}
        defaultLanguage={detectedCourseLang}
      />

      <YouTubeModal
        isOpen={youtubeModalOpen}
        onClose={() => setYoutubeModalOpen(false)}
        onInsert={(videoHtml) => insertHtmlSnippet(videoHtml)}
        onOpenMediaPicker={() => {
          setYoutubeModalOpen(false);
          setMediaModalOpen(true);
        }}
      />

      <DefinitionBoxModal
        isOpen={definitionModalOpen}
        onClose={() => setDefinitionModalOpen(false)}
        onInsert={(defHtml) => insertHtmlSnippet(defHtml)}
      />

      <MediaPickerModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelectMedia={(mediaUrl: string, altText?: string) => {
          const imgHtml = `<img src="${mediaUrl}" alt="${altText || 'Course Illustration'}" style="max-width: 100%; border-radius: 8px; margin: 16px 0;" />`;
          insertHtmlSnippet(imgHtml);
          setMediaModalOpen(false);
        }}
      />
    </div>
  );
};

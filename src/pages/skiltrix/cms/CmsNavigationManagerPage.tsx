import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FolderTree,
  ArrowUp,
  ArrowDown,
  Save,
  CheckCircle2,
  Clock,
  Layers,
  FilePlus,
  Edit,
  ExternalLink,
  RefreshCw,
  CornerDownRight,
  ChevronRight,
  ChevronDown,
  GripVertical,
  Plus,
  FolderPlus,
  FolderGit2,
  Search,
  X,
  Trash2
} from 'lucide-react';
import { cmsApi } from '../../../services/cmsApi';
import { api } from '../../../services/api';
import { CmsCourse, CmsNavNode } from '../../../types/cms';

interface FlatNode {
  page_id: string;
  title: string;
  slug: string;
  url_path: string;
  status: string;
  page_order: number;
  parent_id: string | null;
  level: number;
}

export const CmsNavigationManagerPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<CmsCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(searchParams.get('course_id') || '');
  const [courseTitle, setCourseTitle] = useState<string>('');
  const [nodes, setNodes] = useState<FlatNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Course Folders (Modules) & Reused Pages / Projects
  const [folderModules, setFolderModules] = useState<any[]>([]);
  const [newFolderTitle, setNewFolderTitle] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);

  // "Add Existing Page" Modal
  const [showAddPageModal, setShowAddPageModal] = useState(false);
  const [allCmsPages, setAllCmsPages] = useState<any[]>([]);
  const [pageSearch, setPageSearch] = useState('');
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [targetFolderForAdd, setTargetFolderForAdd] = useState<string>('');
  const [previewPage, setPreviewPage] = useState<any | null>(null);

  // "Add Existing Project" Modal
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [projectSearch, setProjectSearch] = useState('');
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [previewProject, setPreviewProject] = useState<any | null>(null);

  // Fetch all courses
  useEffect(() => {
    cmsApi.getCourses().then(data => {
      setCourses(data);
      if (!selectedCourseId && data.length > 0) {
        setSelectedCourseId(data[0].course_id);
        setSearchParams({ course_id: data[0].course_id });
      }
    });
  }, []);

  // Fetch tree for selected course
  const fetchTree = async (cid: string) => {
    if (!cid) return;
    setLoading(true);
    try {
      const data = await cmsApi.getNavigationTree(cid);
      setCourseTitle(data.course?.title || '');

      // Flatten the hierarchical tree for easy reordering and nesting
      const flattened: FlatNode[] = [];
      function walk(items: CmsNavNode[], level: number, parentId: string | null) {
        items.forEach((it, idx) => {
          flattened.push({
            page_id: it.page_id,
            title: it.title,
            slug: it.slug,
            url_path: it.url_path,
            status: it.status,
            page_order: idx,
            parent_id: parentId,
            level
          });
          if (it.children && it.children.length > 0) {
            walk(it.children, level + 1, it.page_id);
          }
        });
      }
      walk(data.tree, 0, null);
      setNodes(flattened);
      setFolderModules(Array.isArray(data.modules) ? data.modules : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCourseId) {
      fetchTree(selectedCourseId);
    }
  }, [selectedCourseId]);

  const handleCourseChange = (cid: string) => {
    setSelectedCourseId(cid);
    setSearchParams({ course_id: cid });
  };

  const moveNode = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= nodes.length) return;

    const newNodes = [...nodes];
    const temp = newNodes[index];
    newNodes[index] = newNodes[targetIdx];
    newNodes[targetIdx] = temp;
    setNodes(newNodes);
  };

  const toggleNesting = (index: number) => {
    if (index === 0) return; // Cannot indent the very first item
    const newNodes = [...nodes];
    const current = newNodes[index];
    const prev = newNodes[index - 1];

    if (current.level === 0) {
      // Indent under previous item
      current.level = 1;
      current.parent_id = prev.level === 0 ? prev.page_id : prev.parent_id;
    } else {
      // Outdent back to top level
      current.level = 0;
      current.parent_id = null;
    }
    setNodes(newNodes);
  };

  const handleDropNode = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const updated = [...nodes];
    const [moved] = updated.splice(dragIndex, 1);
    updated.splice(targetIdx, 0, moved);

    // Ensure first item is always top-level
    if (updated[0] && updated[0].level > 0) {
      updated[0] = { ...updated[0], level: 0, parent_id: null };
    }
    setNodes(updated);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleSaveOrder = async () => {
    if (!selectedCourseId) return;
    setSaving(true);
    setSaveSuccess(false);
    try {
      const payload = nodes.map((n, i) => ({
        page_id: n.page_id,
        order: i,
        parent_id: n.parent_id
      }));
      await cmsApi.reorderNavigation(selectedCourseId, payload);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      await fetchTree(selectedCourseId);
    } catch (err: any) {
      alert(err.message || 'Failed to reorder navigation');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1200px', margin: '0 auto', color: 'var(--text-main, #f1f5f9)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderTree size={24} color="#6366f1" />
            <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>Course Navigation Hierarchy</h1>
          </div>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted, #94a3b8)', fontSize: '0.9rem' }}>
            Arrange chapters, sections, and nested subtopics. The order set here powers the learner course sidebar.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleSaveOrder}
            disabled={saving || nodes.length === 0}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.6rem 1.25rem',
              backgroundColor: saveSuccess ? '#10b981' : '#4f46e5',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            {saveSuccess ? <CheckCircle2 size={16} /> : <Save size={16} />}
            {saveSuccess ? 'Saved!' : saving ? 'Saving...' : 'Save Order'}
          </button>
        </div>
      </div>

      {/* Course Selector Toolbar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--card-bg, #1e293b)',
        padding: '0.85rem 1.2rem',
        borderRadius: '10px',
        marginBottom: '1.5rem',
        border: '1px solid var(--border-color, #334155)',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Layers size={18} color="#818cf8" />
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Active Course:</span>
          <select
            value={selectedCourseId}
            onChange={e => handleCourseChange(e.target.value)}
            style={{
              backgroundColor: '#0f172a',
              color: 'inherit',
              border: '1px solid var(--border-color, #334155)',
              padding: '0.5rem 0.85rem',
              borderRadius: '6px',
              fontSize: '0.88rem',
              outline: 'none'
            }}
          >
            {courses.map(c => (
              <option key={c.course_id} value={c.course_id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(`/skiltrix/cms/pages/create?course_id=${selectedCourseId}`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.45rem 0.85rem',
              backgroundColor: 'rgba(99, 102, 241, 0.15)',
              color: '#818cf8',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <FilePlus size={14} />
            Create New Page
          </button>

          <button
            onClick={async () => {
              setSelectedPageIds([]);
              setPageSearch('');
              setPreviewPage(null);
              setShowAddPageModal(true);
              const list = await cmsApi.getPages().catch(() => []);
              setAllCmsPages(list);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.45rem 0.85rem',
              backgroundColor: '#10b981',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Plus size={14} />
            Add Existing Page
          </button>

          <button
            onClick={() => navigate('/skiltrix/ecosystem')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.45rem 0.85rem',
              backgroundColor: 'rgba(59, 130, 246, 0.15)',
              color: '#60a5fa',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <FolderGit2 size={14} />
            Create New Project
          </button>

          <button
            onClick={async () => {
              setSelectedProjectIds([]);
              setProjectSearch('');
              setPreviewProject(null);
              setShowAddProjectModal(true);
              const res = await api.getEcoProjects().catch(() => ({ projects: [] }));
              setAllProjects(res?.projects || []);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.45rem 0.85rem',
              backgroundColor: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Plus size={14} />
            Add Existing Project
          </button>

          <button
            onClick={() => fetchTree(selectedCourseId)}
            title="Refresh"
            style={{ background: 'none', border: 'none', color: 'var(--text-muted, #94a3b8)', cursor: 'pointer' }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Hierarchy List */}
      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted, #94a3b8)' }}>
          <RefreshCw size={24} className="spin" style={{ marginBottom: '8px' }} />
          <div>Loading navigation hierarchy...</div>
        </div>
      ) : nodes.length === 0 ? (
        <div style={{
          padding: '3rem',
          textAlign: 'center',
          background: 'var(--card-bg, #1e293b)',
          borderRadius: '12px',
          border: '1px dashed var(--border-color, #334155)'
        }}>
          <FolderTree size={40} color="#64748b" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem' }}>No Pages in Course Hierarchy</h3>
          <p style={{ margin: '0 0 16px', color: 'var(--text-muted, #94a3b8)', fontSize: '0.88rem' }}>
            Create some pages under this course to build your syllabus hierarchy.
          </p>
          <button
            onClick={() => navigate(`/skiltrix/cms/pages/create?course_id=${selectedCourseId}`)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.6rem 1.2rem',
              backgroundColor: '#4f46e5',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <FilePlus size={16} />
            Create First Page
          </button>
        </div>
      ) : (
        <div style={{
          background: 'var(--card-bg, #1e293b)',
          borderRadius: '12px',
          border: '1px solid var(--border-color, #334155)',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {nodes.map((node, idx) => (
            <div
              key={node.page_id}
              draggable
              onDragStart={(e) => {
                setDragIndex(idx);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', node.page_id);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverIndex !== idx) setDragOverIndex(idx);
              }}
              onDragLeave={() => {
                if (dragOverIndex === idx) setDragOverIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDropNode(idx);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                backgroundColor: dragOverIndex === idx ? 'rgba(26, 86, 219, 0.14)' : 'rgba(15, 23, 42, 0.6)',
                borderRadius: '8px',
                border: dragOverIndex === idx ? '2px dashed var(--primary, #1a56db)' : '1px solid var(--border-color, #334155)',
                marginLeft: `${node.level * 28}px`,
                opacity: dragIndex === idx ? 0.45 : 1,
                cursor: 'grab',
                transition: 'margin 0.15s ease, background-color 0.15s ease, opacity 0.15s ease'
              }}
            >
              {/* Left Title & Hierarchy indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <GripVertical size={16} color="#64748b" style={{ flexShrink: 0, cursor: 'grab' }} />
                {node.level > 0 && <CornerDownRight size={16} color="#818cf8" />}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.92rem', color: '#f8fafc' }}>
                      {node.title}
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      padding: '2px 6px',
                      borderRadius: '10px',
                      backgroundColor: node.status === 'published' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                      color: node.status === 'published' ? '#34d399' : '#facc15'
                    }}>
                      {node.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {node.url_path}
                  </div>
                </div>
              </div>

              {/* Right Order & Nesting Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  onClick={() => toggleNesting(idx)}
                  title={node.level === 0 ? 'Nest as Sub-page' : 'Move to Top-level'}
                  style={{
                    padding: '0.35rem 0.6rem',
                    backgroundColor: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {node.level === 0 ? 'Nest' : 'Outdent'}
                </button>

                <button
                  disabled={idx === 0}
                  onClick={() => moveNode(idx, 'up')}
                  title="Move Up"
                  style={{
                    padding: '0.35rem 0.5rem',
                    backgroundColor: 'rgba(148, 163, 184, 0.1)',
                    color: idx === 0 ? '#475569' : '#cbd5e1',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    cursor: idx === 0 ? 'not-allowed' : 'pointer',
                    display: 'flex'
                  }}
                >
                  <ArrowUp size={14} />
                </button>

                <button
                  disabled={idx === nodes.length - 1}
                  onClick={() => moveNode(idx, 'down')}
                  title="Move Down"
                  style={{
                    padding: '0.35rem 0.5rem',
                    backgroundColor: 'rgba(148, 163, 184, 0.1)',
                    color: idx === nodes.length - 1 ? '#475569' : '#cbd5e1',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    cursor: idx === nodes.length - 1 ? 'not-allowed' : 'pointer',
                    display: 'flex'
                  }}
                >
                  <ArrowDown size={14} />
                </button>

                <button
                  onClick={() => navigate(`/skiltrix/cms/pages/${node.page_id}`)}
                  title="Edit Page"
                  style={{
                    padding: '0.35rem 0.55rem',
                    backgroundColor: 'rgba(99, 102, 241, 0.15)',
                    color: '#a5b4fc',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex'
                  }}
                >
                  <Edit size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Folders & Reused Content (Pages + Projects) */}
      <div style={{ marginTop: '2rem', background: 'var(--card-bg, #1e293b)', border: '1px solid var(--border-color, #334155)', borderRadius: '12px', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FolderPlus size={18} color="#34d399" />
              Course Folders &amp; Reused Content
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
              Organize existing CMS pages and projects into folders. Removing an item only removes its course relationship — never deletes the original content.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <input
              type="text"
              value={newFolderTitle}
              onChange={(e) => setNewFolderTitle(e.target.value)}
              placeholder="New Folder (e.g., Programming, Physics, Projects)"
              style={{ padding: '0.45rem 0.75rem', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#f8fafc', fontSize: '0.82rem', minWidth: '240px' }}
            />
            <button
              type="button"
              disabled={creatingFolder || !newFolderTitle.trim()}
              onClick={async () => {
                if (!selectedCourseId || !newFolderTitle.trim()) return;
                setCreatingFolder(true);
                try {
                  await cmsApi.createCourseModule(selectedCourseId, { title: newFolderTitle.trim() });
                  setNewFolderTitle('');
                  await fetchTree(selectedCourseId);
                } finally {
                  setCreatingFolder(false);
                }
              }}
              style={{ padding: '0.45rem 0.9rem', borderRadius: '6px', border: 'none', background: '#10b981', color: '#fff', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
            >
              {creatingFolder ? 'Creating...' : 'Create Folder'}
            </button>
          </div>
        </div>

        {folderModules.length === 0 ? (
          <div style={{ padding: '1rem', borderRadius: '8px', background: '#0f172a', color: '#94a3b8', fontSize: '0.85rem' }}>
            No folders created yet. Click <strong>Create Folder</strong> above or use <strong>Add Existing Page</strong> / <strong>Add Existing Project</strong>.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {folderModules.map((mod) => (
              <div key={mod.module_id} style={{ border: '1px solid #334155', borderRadius: '10px', background: '#0f172a', padding: '0.9rem 1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>
                    Folder: {mod.title}
                    <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>
                      ({(mod.items || []).length} pages, {(mod.projects || []).length} projects)
                    </span>
                  </div>
                </div>

                {(mod.items || []).length === 0 && (mod.projects || []).length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Empty folder — add existing pages or projects to it.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {(mod.items || []).map((it: any) => (
                      <div key={it.item_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '0.5rem 0.75rem', borderRadius: '6px', background: '#1e293b', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', fontWeight: 600 }}>PAGE</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>{it.title}</span>
                          {it.is_shared && (
                            <span style={{ fontSize: '0.7rem', color: '#34d399' }}>(Shared from {it.source_course_title})</span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <select
                            value={mod.module_id === '__general__' ? '' : mod.module_id}
                            onChange={async (e) => {
                              await cmsApi.moveLearningItemToFolder(it.item_id, e.target.value);
                              await fetchTree(selectedCourseId);
                            }}
                            title="Move to Folder"
                            style={{ padding: '4px 8px', borderRadius: '5px', background: '#0f172a', border: '1px solid #334155', color: '#cbd5e1', fontSize: '0.75rem' }}
                          >
                            <option value="">Move to General</option>
                            {folderModules.filter((m) => m.module_id !== '__general__').map((m) => (
                              <option key={m.module_id} value={m.module_id}>Folder: {m.title}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await cmsApi.detachLearningItem(it.item_id);
                              await fetchTree(selectedCourseId);
                            }}
                            title="Remove from Course (keeps original page)"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: '5px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: '0.75rem', cursor: 'pointer' }}
                          >
                            <Trash2 size={12} /> Remove from Course
                          </button>
                        </div>
                      </div>
                    ))}

                    {(mod.projects || []).map((pr: any) => (
                      <div key={pr.item_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '0.5rem 0.75rem', borderRadius: '6px', background: '#1e293b', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(37,99,235,0.25)', color: '#93c5fd', fontWeight: 600 }}>PROJECT</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>{pr.title}</span>
                          <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>({pr.category})</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <select
                            value={mod.module_id === '__general__' ? '' : mod.module_id}
                            onChange={async (e) => {
                              await cmsApi.moveProjectItemToFolder(pr.item_id, e.target.value);
                              await fetchTree(selectedCourseId);
                            }}
                            title="Move to Folder"
                            style={{ padding: '4px 8px', borderRadius: '5px', background: '#0f172a', border: '1px solid #334155', color: '#cbd5e1', fontSize: '0.75rem' }}
                          >
                            <option value="">Move to General</option>
                            {folderModules.filter((m) => m.module_id !== '__general__').map((m) => (
                              <option key={m.module_id} value={m.module_id}>Folder: {m.title}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await cmsApi.removeProjectFromCourse(pr.item_id);
                              await fetchTree(selectedCourseId);
                            }}
                            title="Remove from Course (keeps original project)"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 8px', borderRadius: '5px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: '0.75rem', cursor: 'pointer' }}
                          >
                            <Trash2 size={12} /> Remove from Course
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADD EXISTING PAGE MODAL (Never calls createPage) */}
      {showAddPageModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 120, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <div style={{ width: '100%', maxWidth: '780px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', background: '#0f172a', border: '1px solid #334155', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Add Existing CMS Pages to {courseTitle || 'Course'}</h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>Select existing pages to reference. No duplicate pages will be created.</p>
              </div>
              <button type="button" onClick={() => setShowAddPageModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            <div style={{ padding: '0.85rem 1.25rem', display: 'flex', gap: '10px', borderBottom: '1px solid #1e293b', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={pageSearch}
                  onChange={(e) => setPageSearch(e.target.value)}
                  placeholder="Search existing CMS pages by title, course, or category..."
                  style={{ width: '100%', padding: '0.45rem 0.75rem 0.45rem 2rem', borderRadius: '6px', border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontSize: '0.84rem' }}
                />
              </div>
              <select
                value={targetFolderForAdd}
                onChange={(e) => setTargetFolderForAdd(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', borderRadius: '6px', border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontSize: '0.84rem' }}
              >
                <option value="">Target Folder: General</option>
                {folderModules.filter((m) => m.module_id !== '__general__').map((m) => (
                  <option key={m.module_id} value={m.module_id}>Folder: {m.title}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {allCmsPages
                .filter((p) => {
                  const q = pageSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (p.title || '').toLowerCase().includes(q) || (p.course_title || '').toLowerCase().includes(q) || (p.category_name || '').toLowerCase().includes(q);
                })
                .map((p) => {
                  const checked = selectedPageIds.includes(p.page_id);
                  return (
                    <div key={p.page_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '0.65rem 0.85rem', borderRadius: '8px', border: checked ? '1px solid #10b981' : '1px solid #1e293b', background: checked ? 'rgba(16,185,129,0.08)' : '#1e293b' }}>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: 1, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedPageIds((prev) =>
                              prev.includes(p.page_id) ? prev.filter((x) => x !== p.page_id) : [...prev, p.page_id]
                            )
                          }
                          style={{ marginTop: '3px' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc' }}>{p.title}</div>
                          <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                            <span>Category: {p.category_name || 'Programming'}</span>
                            <span>• Type: {p.page_type || 'theory'}</span>
                            <span>• Status: {p.status}</span>
                            <span>• Used in {p.usage_count || 0} course(s)</span>
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => setPreviewPage(previewPage?.page_id === p.page_id ? null : p)}
                        style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#cbd5e1', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        {previewPage?.page_id === p.page_id ? 'Hide Preview' : 'Preview'}
                      </button>
                    </div>
                  );
                })}
              {previewPage && (
                <div style={{ marginTop: '8px', padding: '0.85rem', borderRadius: '8px', background: '#020617', border: '1px solid #334155', fontSize: '0.8rem', color: '#cbd5e1' }}>
                  <strong>Preview: {previewPage.title}</strong> ({previewPage.url_path}) — Primary Course: {previewPage.course_title}
                </div>
              )}
            </div>

            <div style={{ padding: '0.85rem 1.25rem', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setShowAddPageModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #334155', background: 'transparent', color: '#cbd5e1', cursor: 'pointer' }}>
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedPageIds.length === 0}
                onClick={async () => {
                  await cmsApi.attachPagesToCourse(selectedCourseId, selectedPageIds, targetFolderForAdd);
                  setShowAddPageModal(false);
                  await fetchTree(selectedCourseId);
                }}
                style={{ padding: '0.5rem 1.1rem', borderRadius: '6px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 600, cursor: selectedPageIds.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                Add Selected ({selectedPageIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD EXISTING PROJECT MODAL (Never calls createEcoProject) */}
      {showAddProjectModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 120, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <div style={{ width: '100%', maxWidth: '780px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', background: '#0f172a', border: '1px solid #334155', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>Add Existing Projects to {courseTitle || 'Course'}</h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>Select existing Marketplace Projects to attach. Submissions and progress stay linked to the original project.</p>
              </div>
              <button type="button" onClick={() => setShowAddProjectModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
            </div>

            <div style={{ padding: '0.85rem 1.25rem', display: 'flex', gap: '10px', borderBottom: '1px solid #1e293b', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search existing projects by title or category..."
                  style={{ width: '100%', padding: '0.45rem 0.75rem 0.45rem 2rem', borderRadius: '6px', border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontSize: '0.84rem' }}
                />
              </div>
              <select
                value={targetFolderForAdd}
                onChange={(e) => setTargetFolderForAdd(e.target.value)}
                style={{ padding: '0.45rem 0.75rem', borderRadius: '6px', border: '1px solid #334155', background: '#1e293b', color: '#f8fafc', fontSize: '0.84rem' }}
              >
                <option value="">Target Folder: General</option>
                {folderModules.filter((m) => m.module_id !== '__general__').map((m) => (
                  <option key={m.module_id} value={m.module_id}>Folder: {m.title}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {allProjects
                .filter((pr) => {
                  const q = projectSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (pr.title || '').toLowerCase().includes(q) || (pr.category || '').toLowerCase().includes(q);
                })
                .map((pr) => {
                  const checked = selectedProjectIds.includes(pr.project_id);
                  return (
                    <div key={pr.project_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '0.65rem 0.85rem', borderRadius: '8px', border: checked ? '1px solid #2563eb' : '1px solid #1e293b', background: checked ? 'rgba(37,99,235,0.1)' : '#1e293b' }}>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: 1, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedProjectIds((prev) =>
                              prev.includes(pr.project_id) ? prev.filter((x) => x !== pr.project_id) : [...prev, pr.project_id]
                            )
                          }
                          style={{ marginTop: '3px' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc' }}>{pr.title}</div>
                          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                            Category: {pr.category} • Difficulty: {pr.difficulty} • {pr.is_published ? 'Published' : 'Draft'}
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => setPreviewProject(previewProject?.project_id === pr.project_id ? null : pr)}
                        style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#cbd5e1', fontSize: '0.75rem', cursor: 'pointer' }}
                      >
                        {previewProject?.project_id === pr.project_id ? 'Hide Preview' : 'Preview'}
                      </button>
                    </div>
                  );
                })}
              {previewProject && (
                <div style={{ marginTop: '8px', padding: '0.85rem', borderRadius: '8px', background: '#020617', border: '1px solid #334155', fontSize: '0.8rem', color: '#cbd5e1' }}>
                  <strong>Preview: {previewProject.title}</strong> — {previewProject.short_description || 'No description'}
                </div>
              )}
            </div>

            <div style={{ padding: '0.85rem 1.25rem', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setShowAddProjectModal(false)} style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #334155', background: 'transparent', color: '#cbd5e1', cursor: 'pointer' }}>
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedProjectIds.length === 0}
                onClick={async () => {
                  await cmsApi.attachProjectsToCourse(selectedCourseId, selectedProjectIds, targetFolderForAdd);
                  setShowAddProjectModal(false);
                  await fetchTree(selectedCourseId);
                }}
                style={{ padding: '0.5rem 1.1rem', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 600, cursor: selectedProjectIds.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                Add Selected ({selectedProjectIds.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default CmsNavigationManagerPage;

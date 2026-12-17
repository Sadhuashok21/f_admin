import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Search,
  ExternalLink,
  Edit,
  Trash2,
  FolderTree,
  FilePlus,
  RefreshCw,
  CheckCircle2,
  Layers,
  ArrowRight,
  Image as ImageIcon,
  Upload,
  X
} from 'lucide-react';
import { cmsApi } from '../../../services/cmsApi';
import { api } from '../../../services/api';
import { getStImageUrl } from '../../../utils/cdn';
import { CmsCourse } from '../../../types/cms';

export const CmsCoursesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CmsCourse[]>([]);
  const [videoCourses, setVideoCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CmsCourse | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('Programming');
  const [formImage, setFormImage] = useState('');
  const [formLinkedCourseId, setFormLinkedCourseId] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formStatus, setFormStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const [cmsData, vidCourses] = await Promise.all([
        cmsApi.getCourses(),
        api.getCourses().catch(() => []),
      ]);
      setCourses(cmsData);
      setVideoCourses(Array.isArray(vidCourses) ? vidCourses : []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openCreateModal = () => {
    setEditingCourse(null);
    setFormTitle('');
    setFormSlug('');
    setFormDescription('');
    setFormCategory('Programming');
    setFormImage('');
    setFormLinkedCourseId('');
    setImageUploading(false);
    setUploadProgress(0);
    setFormStatus('published');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (c: CmsCourse) => {
    setEditingCourse(c);
    setFormTitle(c.title);
    setFormSlug(c.slug);
    setFormDescription(c.description || '');
    setFormCategory(c.category || 'Programming');
    setFormImage(c.image || '');
    setFormLinkedCourseId(c.linked_course_id || '');
    setImageUploading(false);
    setUploadProgress(0);
    setFormStatus(c.status);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    setUploadProgress(10);
    setErrorMsg('');
    try {
      const uploadRes = await api.uploadCdnAsset(file, 'st_image', (pct) => {
        setUploadProgress(Math.max(15, Math.min(95, pct)));
      });
      setFormImage(uploadRes.url || uploadRes.filename);
      setUploadProgress(100);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to upload course image');
    } finally {
      setImageUploading(false);
      e.target.value = '';
    }
  };

  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (!editingCourse) {
      const slugVal = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormSlug(slugVal);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formSlug.trim()) {
      setErrorMsg('Title and slug are required');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      if (editingCourse) {
        await cmsApi.updateCourse(editingCourse.course_id, {
          title: formTitle.trim(),
          slug: formSlug.trim(),
          description: formDescription.trim(),
          category: formCategory.trim(),
          image: formImage.trim(),
          linked_course_id: formLinkedCourseId.trim(),
          status: formStatus
        });
      } else {
        await cmsApi.createCourse({
          title: formTitle.trim(),
          slug: formSlug.trim(),
          description: formDescription.trim(),
          category: formCategory.trim(),
          image: formImage.trim(),
          linked_course_id: formLinkedCourseId.trim(),
          status: formStatus
        });
      }
      setModalOpen(false);
      await fetchCourses();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (courseId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete course "${title}"? All associated page metadata will be removed.`)) {
      return;
    }
    try {
      await cmsApi.deleteCourse(courseId);
      await fetchCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to delete course');
    }
  };

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1400px', margin: '0 auto', color: 'var(--text-main, #f1f5f9)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={24} color="#6366f1" />
            <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>Course Content Management (CMS)</h1>
          </div>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted, #94a3b8)', fontSize: '0.9rem' }}>
            Build, publish, and manage WordPress-style educational courses with file-based TSX generation.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/skiltrix/ecosystem')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.6rem 1.1rem',
              backgroundColor: 'var(--bg-secondary, #1e293b)',
              color: 'var(--text-main, #f1f5f9)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            <span>Projects &amp; Ecosystem</span>
          </button>
          <button
            onClick={() => navigate('/skiltrix/cms/pages/create')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.6rem 1.1rem',
              backgroundColor: '#4f46e5',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <FilePlus size={16} />
            Create New Page
          </button>
          <button
            onClick={openCreateModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.6rem 1.1rem',
              backgroundColor: '#10b981',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            Add Course
          </button>
        </div>
      </div>

      {/* Top Search & Stats Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--card-bg, #1e293b)',
        padding: '0.85rem 1.2rem',
        borderRadius: '10px',
        marginBottom: '1.5rem',
        border: '1px solid var(--border-color, #334155)',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '240px' }}>
          <Search size={18} color="var(--text-muted, #94a3b8)" />
          <input
            type="text"
            placeholder="Search courses by name or slug..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              outline: 'none',
              width: '100%',
              fontSize: '0.92rem'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #94a3b8)' }}>
          <span>Total Courses: <strong style={{ color: '#fff' }}>{courses.length}</strong></span>
          <button
            onClick={fetchCourses}
            title="Refresh"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Course Cards Grid */}
      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted, #94a3b8)' }}>
          <RefreshCw size={24} className="spin" style={{ marginBottom: '8px' }} />
          <div>Loading courses...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          padding: '3rem',
          textAlign: 'center',
          background: 'var(--card-bg, #1e293b)',
          borderRadius: '12px',
          border: '1px dashed var(--border-color, #334155)'
        }}>
          <BookOpen size={40} color="#64748b" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem' }}>No Courses Found</h3>
          <p style={{ margin: '0 0 16px', color: 'var(--text-muted, #94a3b8)', fontSize: '0.88rem' }}>
            Get started by creating your first course hierarchy (e.g. C Programming).
          </p>
          <button
            onClick={openCreateModal}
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
            <Plus size={16} />
            Create Course
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1.25rem'
        }}>
          {filtered.map(c => (
            <div
              key={c.course_id}
              style={{
                backgroundColor: 'var(--card-bg, #1e293b)',
                borderRadius: '12px',
                border: '1px solid var(--border-color, #334155)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.15s, border-color 0.15s'
              }}
            >
              <div>
                <div style={{
                  width: '100%',
                  height: '140px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  marginBottom: '12px',
                  backgroundColor: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(51, 65, 85, 0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {(c.image_url || c.image) ? (
                    <img
                      src={c.image_url || getStImageUrl(c.image)}
                      alt={c.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.78rem' }}>
                      <ImageIcon size={24} />
                      <span>No cover image</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8'
                  }}>
                    {c.category || 'General'}
                  </span>

                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: c.status === 'published' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                    color: c.status === 'published' ? '#34d399' : '#facc15'
                  }}>
                    {c.status.toUpperCase()}
                  </span>
                </div>

                <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 600 }}>{c.title}</h3>

                <p style={{
                  margin: '0 0 12px',
                  fontSize: '0.84rem',
                  color: 'var(--text-muted, #94a3b8)',
                  lineHeight: '1.4',
                  minHeight: '38px',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {c.description || 'No description provided.'}
                </p>

                <div style={{
                  fontSize: '0.78rem',
                  fontFamily: 'monospace',
                  color: '#94a3b8',
                  background: 'rgba(15, 23, 42, 0.6)',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  marginBottom: '14px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  /courses/{c.slug}/
                </div>
              </div>

              <div>
                {/* Meta stats */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px solid var(--border-color, #334155)',
                  paddingTop: '10px',
                  marginBottom: '12px',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted, #94a3b8)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Layers size={14} color="#6366f1" />
                      <span>{c.pages_count ?? 0} Pages</span>
                    </div>
                    {c.linked_course_id && (
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '999px',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          background: 'rgba(16, 185, 129, 0.14)',
                          color: '#34d399',
                          border: '1px solid rgba(16, 185, 129, 0.25)',
                        }}
                      >
                        + {c.videos_count ?? 0} Videos Linked
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => navigate(`/skiltrix/cms/navigation?course_id=${c.course_id}`)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#818cf8',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <FolderTree size={14} />
                    Hierarchy Tree
                  </button>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => navigate(`/skiltrix/cms/pages?course_id=${c.course_id}`)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '0.5rem',
                      backgroundColor: 'rgba(99, 102, 241, 0.15)',
                      color: '#a5b4fc',
                      border: '1px solid rgba(99, 102, 241, 0.3)',
                      borderRadius: '6px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    View Pages
                    <ArrowRight size={14} />
                  </button>

                  <button
                    onClick={() => navigate(`/skiltrix/cms/pages/create?course_id=${c.course_id}`)}
                    title="Add Page"
                    style={{
                      padding: '0.5rem 0.65rem',
                      backgroundColor: 'rgba(16, 185, 129, 0.15)',
                      color: '#34d399',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <FilePlus size={15} />
                  </button>

                  <button
                    onClick={() => openEditModal(c)}
                    title="Edit Course"
                    style={{
                      padding: '0.5rem 0.65rem',
                      backgroundColor: 'rgba(148, 163, 184, 0.1)',
                      color: '#cbd5e1',
                      border: '1px solid var(--border-color, #334155)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <Edit size={15} />
                  </button>

                  <button
                    onClick={() => handleDelete(c.course_id, c.title)}
                    title="Delete Course"
                    style={{
                      padding: '0.5rem 0.65rem',
                      backgroundColor: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Course */}
      {modalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: 'var(--card-bg, #1e293b)',
            borderRadius: '12px',
            border: '1px solid var(--border-color, #334155)',
            width: '100%',
            maxWidth: '540px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '1.5rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
          }}>
            <h2 style={{ margin: '0 0 1rem', fontSize: '1.25rem', fontWeight: 600 }}>
              {editingCourse ? 'Edit Course' : 'Create New Course'}
            </h2>

            {errorMsg && (
              <div style={{
                padding: '0.6rem 0.9rem',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#fca5a5',
                borderRadius: '6px',
                fontSize: '0.84rem',
                marginBottom: '1rem'
              }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. C Programming Masterclass"
                  value={formTitle}
                  onChange={e => handleTitleChange(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.8rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    color: 'inherit',
                    outline: 'none',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  URL Slug *
                </label>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    padding: '0.6rem 0.8rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRight: 'none',
                    borderRadius: '6px 0 0 6px',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted, #94a3b8)',
                    fontFamily: 'monospace'
                  }}>
                    /courses/
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="c-programming"
                    value={formSlug}
                    onChange={e => setFormSlug(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '0.6rem 0.8rem',
                      backgroundColor: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--border-color, #334155)',
                      borderRadius: '0 6px 6px 0',
                      color: 'inherit',
                      outline: 'none',
                      fontSize: '0.88rem',
                      fontFamily: 'monospace'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  Category
                </label>
                <input
                  type="text"
                  placeholder="e.g. Programming, Web Development, SAP ABAP"
                  value={formCategory}
                  onChange={e => setFormCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.8rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    color: 'inherit',
                    outline: 'none',
                    fontSize: '0.88rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Short description of what students will learn..."
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.8rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    color: 'inherit',
                    outline: 'none',
                    fontSize: '0.88rem',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  Course Cover Image
                </label>
                {formImage.trim() && (
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: '140px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    marginBottom: '8px',
                    border: '1px solid var(--border-color, #334155)',
                    backgroundColor: 'rgba(15, 23, 42, 0.7)'
                  }}>
                    <img
                      src={getStImageUrl(formImage.trim())}
                      alt="Course cover preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={() => setFormImage('')}
                      title="Remove image"
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        width: '28px',
                        height: '28px',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        color: '#f87171',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <label style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '0.55rem 0.9rem',
                    backgroundColor: 'rgba(99, 102, 241, 0.18)',
                    border: '1px solid rgba(99, 102, 241, 0.35)',
                    color: '#c7d2fe',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: imageUploading ? 'not-allowed' : 'pointer'
                  }}>
                    <Upload size={14} />
                    <span>{imageUploading ? `Uploading (${uploadProgress}%)...` : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={imageUploading}
                      onChange={handleImageFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste CDN image URL / filename..."
                    value={formImage}
                    onChange={e => setFormImage(e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: '200px',
                      padding: '0.55rem 0.8rem',
                      backgroundColor: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--border-color, #334155)',
                      borderRadius: '6px',
                      color: 'inherit',
                      outline: 'none',
                      fontSize: '0.84rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  Combine with Video Course (Videos + Theory)
                </label>
                <select
                  value={formLinkedCourseId}
                  onChange={e => setFormLinkedCourseId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.8rem',
                    backgroundColor: '#0f172a',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    color: 'inherit',
                    outline: 'none',
                    fontSize: '0.88rem'
                  }}
                >
                  <option value="">— Theory Pages Only (No Linked Video Course) —</option>
                  {videoCourses.map((vc: any) => (
                    <option key={vc.course_id} value={vc.course_id}>
                      {vc.name} — {vc.paid ? `Paid ₹${vc.price}` : 'Free'} ({vc.course_id})
                    </option>
                  ))}
                </select>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)', marginTop: '4px' }}>
                  Combines the selected Video Course with this Theory Course into a single unified course on SkilTrix.
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
                  Status
                </label>
                <select
                  value={formStatus}
                  onChange={e => setFormStatus(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.8rem',
                    backgroundColor: '#0f172a',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    color: 'inherit',
                    outline: 'none',
                    fontSize: '0.88rem'
                  }}
                >
                  <option value="published">Published (Visible in Portal)</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{
                    padding: '0.6rem 1.1rem',
                    backgroundColor: 'transparent',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '6px',
                    color: 'inherit',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || imageUploading}
                  style={{
                    padding: '0.6rem 1.3rem',
                    backgroundColor: '#4f46e5',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: (submitting || imageUploading) ? 'not-allowed' : 'pointer',
                    opacity: (submitting || imageUploading) ? 0.65 : 1
                  }}
                >
                  {imageUploading ? 'Uploading Image...' : submitting ? 'Saving...' : editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default CmsCoursesListPage;

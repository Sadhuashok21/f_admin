import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Cpu,
  Route as RouteIcon,
  FolderGit2,
  GitBranch,
  Plus,
  Edit,
  FileText,
  Trash2,
  RefreshCw,
  CheckCircle2,
  X,
} from 'lucide-react';
import { api } from '../../services/api';

type EcoTab = 'technologies' | 'paths' | 'projects' | 'courses';

export const SkiltrixEcosystemPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<EcoTab>('technologies');
  const [technologies, setTechnologies] = useState<any[]>([]);
  const [paths, setPaths] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Technology modal
  const [showTechModal, setShowTechModal] = useState(false);
  const [techForm, setTechForm] = useState({
    name: '',
    category: 'Language',
    difficulty: 'beginner',
    description: '',
    prerequisite_ids: [] as string[],
  });

  // Learning Path modal
  const [showPathModal, setShowPathModal] = useState(false);
  const [pathForm, setPathForm] = useState({
    title: '',
    category: 'Software Engineering',
    career_outcome: '',
    difficulty: 'beginner',
    estimated_weeks: 8,
    description: '',
    tech_ids: [] as string[],
    stagesText: 'Stage 1: Fundamentals\nStage 2: Core Framework\nStage 3: Capstone Project',
  });

  // Project modal
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projForm, setProjForm] = useState({
    title: '',
    category: 'Web Development',
    cover_image: '',
    short_description: '',
    difficulty: 'beginner',
    estimated_hours: 6,
    is_free: true,
    price: 0,
    tech_ids: [] as string[],
    course_ids: [] as string[],
    path_ids: [] as string[],
    skills_required: '',
    learning_objectives: '',
    implementation_steps: 'Set up starter workspace\nImplement core logic\nTest & push to GitHub',
    starter_code: '',
    starter_language: 'python',
    expected_output: '',
  });

  // Course relationship editor
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [courseMeta, setCourseMeta] = useState({
    is_project_course: false,
    estimated_hours: 10,
    tech_ids: [] as string[],
    prerequisite_ids: [] as string[],
    next_course_ids: [] as string[],
  });

  const notify = (type: 'ok' | 'err', text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, pRes, prRes, cList] = await Promise.all([
        api.getEcoTechnologies(),
        api.getEcoLearningPaths(),
        api.getEcoProjects(),
        api.getCourses().catch(() => []),
      ]);
      if (tRes?.status) setTechnologies(tRes.technologies || []);
      if (pRes?.status) setPaths(pRes.learning_paths || []);
      if (prRes?.status) setProjects(prRes.projects || []);
      setCourses(Array.isArray(cList) ? cList : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!selectedCourseId) return;
    void api.getEcoCourseMeta(selectedCourseId).then(res => {
      if (res?.status && res.meta) {
        setCourseMeta({
          is_project_course: Boolean(res.meta.is_project_course),
          estimated_hours: Number(res.meta.estimated_hours || 10),
          tech_ids: (res.meta.technologies || []).map((t: any) => t.tech_id),
          prerequisite_ids: (res.meta.prerequisites || []).map((c: any) => c.course_id),
          next_course_ids: (res.meta.recommended_next_courses || []).map((c: any) => c.course_id),
        });
      }
    });
  }, [selectedCourseId]);

  const toggleArr = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];

  const handleCreateTech = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.createEcoTechnology(techForm);
    if (res?.status) {
      setShowTechModal(false);
      setTechForm({ name: '', category: 'Language', difficulty: 'beginner', description: '', prerequisite_ids: [] });
      notify('ok', 'Technology created.');
      await loadAll();
    } else {
      notify('err', res?.error || 'Failed to create technology.');
    }
  };

  const handleCreatePath = async (e: React.FormEvent) => {
    e.preventDefault();
    const stages = pathForm.stagesText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map((title, idx) => ({ stage_order: idx + 1, title, is_capstone: title.toLowerCase().includes('capstone') || title.toLowerCase().includes('project') }));
    const res = await api.createEcoLearningPath({ ...pathForm, stages });
    if (res?.status) {
      setShowPathModal(false);
      notify('ok', 'Learning path created.');
      await loadAll();
    } else {
      notify('err', res?.error || 'Failed to create learning path.');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...projForm,
      skills_required: projForm.skills_required.split(',').map(s => s.trim()).filter(Boolean),
      learning_objectives: projForm.learning_objectives.split('\n').map(s => s.trim()).filter(Boolean),
      implementation_steps: projForm.implementation_steps.split('\n').map(s => s.trim()).filter(Boolean),
    };
    const res = editingProjectId
      ? await api.updateEcoProject(editingProjectId, payload)
      : await api.createEcoProject(payload);
    if (res?.status) {
      setShowProjectModal(false);
      setEditingProjectId(null);
      notify('ok', editingProjectId ? 'Project updated.' : 'Project published to Marketplace.');
      await loadAll();
    } else {
      notify('err', res?.error || 'Failed to save project.');
    }
  };

  const handleSaveCourseMeta = async () => {
    if (!selectedCourseId) return;
    const res = await api.updateEcoCourseMeta(selectedCourseId, courseMeta);
    notify(res?.status ? 'ok' : 'err', res?.status ? 'Course relationships saved.' : 'Failed to update course metadata.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Learning Ecosystem Manager</h1>
          <p className="page-subtitle">
            Configure Technologies, Career Learning Paths, Independent Marketplace Projects, and Course Relationships
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={loadAll} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowTechModal(true)}>
            <Plus size={14} /> <span>New Technology</span>
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setEditingProjectId(null);
              setProjForm({
                title: '',
                category: 'Web Development',
                cover_image: '',
                short_description: '',
                difficulty: 'beginner',
                estimated_hours: 6,
                is_free: true,
                price: 0,
                tech_ids: [],
                course_ids: [],
                path_ids: [],
                skills_required: '',
                learning_objectives: '',
                implementation_steps: '',
                starter_code: '',
                starter_language: 'python',
                expected_output: '',
              });
              setShowProjectModal(true);
            }}
          >
            <Plus size={14} /> <span>New Project</span>
          </button>
        </div>
      </div>

      {banner && (
        <div className="card" style={{ marginBottom: '1rem', padding: '0.75rem 1rem', borderColor: banner.type === 'ok' ? '#22c55e' : '#ef4444' }}>
          {banner.text}
        </div>
      )}

      <div className="card" style={{ marginBottom: '1rem', padding: '0.75rem 1rem', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button className={`btn btn-sm ${tab === 'technologies' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('technologies')}>
          <Cpu size={14} /> <span>Technologies ({technologies.length})</span>
        </button>
        <button className={`btn btn-sm ${tab === 'projects' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('projects')}>
          <FolderGit2 size={14} /> <span>Project Marketplace ({projects.length})</span>
        </button>
        <button className={`btn btn-sm ${tab === 'courses' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('courses')}>
          <GitBranch size={14} /> <span>Course Relationships ({courses.length})</span>
        </button>
      </div>

      {tab === 'technologies' && (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Technology</th><th>Category</th><th>Difficulty</th><th>Prerequisites</th><th>Links</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {technologies.map(t => (
                  <tr key={t.tech_id}>
                    <td><strong>{t.name}</strong><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.slug}</div></td>
                    <td>{t.category}</td>
                    <td>{t.difficulty}</td>
                    <td>{(t.prerequisites || []).map((p: any) => p.name).join(', ') || 'None'}</td>
                    <td>{t.courses_count} courses • {t.paths_count} paths • {t.projects_count} projects</td>
                    <td>
                      <button
                        className={`btn btn-sm ${t.is_published ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={async () => { await api.updateEcoTechnology(t.tech_id, { is_published: !t.is_published }); await loadAll(); }}
                      >
                        {t.is_published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      <button className="action-btn delete" onClick={async () => { await api.deleteEcoTechnology(t.tech_id); await loadAll(); }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'paths' && (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Learning Path</th><th>Category</th><th>Stages</th><th>Technologies</th><th>Duration</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paths.map(lp => (
                  <tr key={lp.path_id}>
                    <td><strong>{lp.title}</strong><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lp.career_outcome}</div></td>
                    <td>{lp.category}</td>
                    <td>{(lp.stages || []).length} stages</td>
                    <td>{(lp.technologies || []).map((t: any) => t.name).join(', ') || '—'}</td>
                    <td>{lp.estimated_weeks} weeks</td>
                    <td>
                      <button
                        className={`btn btn-sm ${lp.is_published ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={async () => { await api.updateEcoLearningPath(lp.path_id, { is_published: !lp.is_published }); await loadAll(); }}
                      >
                        {lp.is_published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      <button className="action-btn delete" onClick={async () => { await api.deleteEcoLearningPath(lp.path_id); await loadAll(); }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Project Title</th><th>Category</th><th>Difficulty</th><th>Tech Stack</th><th>Pricing</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {projects.map(pr => (
                  <tr key={pr.project_id}>
                    <td><strong>{pr.title}</strong><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pr.slug}</div></td>
                    <td>{pr.category}</td>
                    <td>{pr.difficulty}</td>
                    <td>{(pr.technologies || []).map((t: any) => t.name).join(', ') || '—'}</td>
                    <td>{pr.is_free ? 'Free' : `₹${pr.price}`}</td>
                    <td>
                      <button
                        className={`btn btn-sm ${pr.is_published ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={async () => { await api.updateEcoProject(pr.project_id, { is_published: !pr.is_published }); await loadAll(); }}
                      >
                        {pr.is_published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          className="action-btn"
                          title="Edit Project"
                          onClick={() => {
                            setEditingProjectId(pr.project_id);
                            setProjForm({
                              title: pr.title || '',
                              category: pr.category || 'Web Development',
                              cover_image: pr.cover_image || '',
                              short_description: pr.short_description || '',
                              difficulty: pr.difficulty || 'beginner',
                              estimated_hours: pr.estimated_hours || 6,
                              is_free: pr.is_free !== false,
                              price: pr.price || 0,
                              tech_ids: (pr.technologies || []).map((t: any) => t.tech_id),
                              course_ids: (pr.connected_courses || []).map((c: any) => c.course_id),
                              path_ids: (pr.connected_paths || []).map((lp: any) => lp.path_id),
                              skills_required: Array.isArray(pr.skills_required) ? pr.skills_required.join(', ') : '',
                              learning_objectives: Array.isArray(pr.learning_objectives) ? pr.learning_objectives.join('\n') : '',
                              implementation_steps: Array.isArray(pr.implementation_steps) ? pr.implementation_steps.join('\n') : '',
                              starter_code: pr.starter_code || '',
                              starter_language: pr.starter_language || 'python',
                              expected_output: pr.expected_output || '',
                            });
                            setShowProjectModal(true);
                          }}
                        >
                          <Edit size={14} />
                        </button>
                        {pr.linked_cms_page_id && (
                          <button
                            className="action-btn"
                            title="Edit Linked CMS Page"
                            onClick={() => navigate(`/skiltrix/cms/pages/${pr.linked_cms_page_id}`)}
                          >
                            <FileText size={14} />
                          </button>
                        )}
                        <button
                          className="action-btn delete"
                          title="Delete Project"
                          onClick={async () => {
                            if (!window.confirm(`Delete project "${pr.title}"?`)) return;
                            const res = await api.deleteEcoProject(pr.project_id);
                            if (res?.status) {
                              notify('ok', 'Project deleted.');
                              await loadAll();
                            } else {
                              notify('err', res?.error || 'Failed to delete project.');
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Select Course to Configure Relationships</label>
            <select value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} style={{ width: '100%', marginTop: '6px' }}>
              <option value="">— Choose a Course —</option>
              {courses.map(c => (
                <option key={c.course_id} value={c.course_id}>{c.name} ({c.paid ? `Paid ₹${c.price}` : 'Free'})</option>
              ))}
            </select>
          </div>
          {selectedCourseId && (
            <>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem' }}>
                <input
                  type="checkbox"
                  checked={courseMeta.is_project_course}
                  onChange={e => setCourseMeta({ ...courseMeta, is_project_course: e.target.checked })}
                />
                Exclude from main Explore Courses catalog (Project-only module)
              </label>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>Connected Technologies</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {technologies.map(t => (
                    <label key={t.tech_id} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                      <input type="checkbox" checked={courseMeta.tech_ids.includes(t.tech_id)} onChange={() => setCourseMeta({ ...courseMeta, tech_ids: toggleArr(courseMeta.tech_ids, t.tech_id) })} />
                      {t.name}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>Recommended Next Courses (after completing this course)</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {courses.filter(c => c.course_id !== selectedCourseId).map(c => (
                    <label key={c.course_id} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                      <input type="checkbox" checked={courseMeta.next_course_ids.includes(c.course_id)} onChange={() => setCourseMeta({ ...courseMeta, next_course_ids: toggleArr(courseMeta.next_course_ids, c.course_id) })} />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <button className="btn btn-primary btn-sm" onClick={handleSaveCourseMeta}>
                  <CheckCircle2 size={14} /> <span>Save Course Relationships</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Create Technology Modal */}
      {showTechModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <form onSubmit={handleCreateTech} className="card" style={{ width: '100%', maxWidth: '520px' }}>
            <div className="card-header">
              <h2 className="card-title">Create Technology</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowTechModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="text" required placeholder="Technology Name (e.g., C#, Unity, Django)" value={techForm.name} onChange={e => setTechForm({ ...techForm, name: e.target.value })} />
              <select value={techForm.category} onChange={e => setTechForm({ ...techForm, category: e.target.value })}>
                <option value="Language">Language</option><option value="Framework">Framework</option><option value="Database">Database</option><option value="Tool">Tool</option><option value="Platform">Platform</option>
              </select>
              <textarea rows={3} placeholder="Description" value={techForm.description} onChange={e => setTechForm({ ...techForm, description: e.target.value })} />
              <button type="submit" className="btn btn-primary btn-sm">Save Technology</button>
            </div>
          </form>
        </div>
      )}

      {/* Create Learning Path Modal */}
      {showPathModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <form onSubmit={handleCreatePath} className="card" style={{ width: '100%', maxWidth: '620px' }}>
            <div className="card-header">
              <h2 className="card-title">Create Career Learning Path</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowPathModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="text" required placeholder="Title (e.g., C# to Game Development)" value={pathForm.title} onChange={e => setPathForm({ ...pathForm, title: e.target.value })} />
              <input type="text" placeholder="Category (e.g., Game Development)" value={pathForm.category} onChange={e => setPathForm({ ...pathForm, category: e.target.value })} />
              <input type="text" placeholder="Career Outcome (e.g., Unity Game Developer)" value={pathForm.career_outcome} onChange={e => setPathForm({ ...pathForm, career_outcome: e.target.value })} />
              <textarea rows={4} placeholder="Stages (one per line)" value={pathForm.stagesText} onChange={e => setPathForm({ ...pathForm, stagesText: e.target.value })} />
              <button type="submit" className="btn btn-primary btn-sm">Publish Learning Path</button>
            </div>
          </form>
        </div>
      )}

      {/* Create Marketplace Project Modal */}
      {showProjectModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <form onSubmit={handleCreateProject} className="card" style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header">
              <h2 className="card-title">{editingProjectId ? 'Edit Marketplace Project' : 'Create Marketplace Project'}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowProjectModal(false)}><X size={14} /></button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="text" required placeholder="Project Title (e.g., Android Expense Tracker)" value={projForm.title} onChange={e => setProjForm({ ...projForm, title: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <select
                  value={
                    [
                      'Web Development',
                      'Android Development',
                      'Game Development',
                      'Artificial Intelligence',
                      'Machine Learning',
                      'Python',
                      'Java',
                      'C#',
                      'IoT',
                      'Full Stack Development',
                      ...Array.from(new Set(projects.map((p: any) => p.category).filter(Boolean))),
                    ].includes(projForm.category)
                      ? projForm.category
                      : '__custom__'
                  }
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '__custom__') {
                      setProjForm({ ...projForm, category: '' });
                    } else {
                      setProjForm({ ...projForm, category: val });
                    }
                  }}
                >
                  {Array.from(
                    new Set([
                      'Web Development',
                      'Android Development',
                      'Game Development',
                      'Artificial Intelligence',
                      'Machine Learning',
                      'Python',
                      'Java',
                      'C#',
                      'IoT',
                      'Full Stack Development',
                      ...projects.map((p: any) => p.category).filter(Boolean),
                    ])
                  ).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="__custom__">+ Custom Category...</option>
                </select>
                <select value={projForm.difficulty} onChange={e => setProjForm({ ...projForm, difficulty: e.target.value })}>
                  <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                </select>
              </div>
              {![
                'Web Development',
                'Android Development',
                'Game Development',
                'Artificial Intelligence',
                'Machine Learning',
                'Python',
                'Java',
                'C#',
                'IoT',
                'Full Stack Development',
                ...projects.map((p: any) => p.category).filter(Boolean),
              ].includes(projForm.category) && (
                <input
                  type="text"
                  placeholder="Enter custom category..."
                  value={projForm.category}
                  onChange={e => setProjForm({ ...projForm, category: e.target.value })}
                />
              )}
              <input type="text" placeholder="Cover Image URL" value={projForm.cover_image} onChange={e => setProjForm({ ...projForm, cover_image: e.target.value })} />
              <textarea rows={2} placeholder="Short Description" value={projForm.short_description} onChange={e => setProjForm({ ...projForm, short_description: e.target.value })} />
              <textarea rows={3} placeholder="Implementation Steps (one per line)" value={projForm.implementation_steps} onChange={e => setProjForm({ ...projForm, implementation_steps: e.target.value })} />
              <textarea rows={3} placeholder="Starter Code (optional)" value={projForm.starter_code} onChange={e => setProjForm({ ...projForm, starter_code: e.target.value })} />
              <button type="submit" className="btn btn-primary btn-sm">{editingProjectId ? 'Save Changes' : 'Publish Project'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

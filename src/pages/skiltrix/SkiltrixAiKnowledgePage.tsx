import React, { useCallback, useEffect, useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Database,
  FileText,
  HelpCircle,
  Code2,
  Trash2,
  Eye,
  Play,
  AlertCircle,
  X,
  Plus,
  Upload,
  CheckCircle2,
  Clock,
  BookOpen,
  MessageSquarePlus,
  History,
  Edit3,
  BarChart3,
  FlaskConical,
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { api } from '../../services/api';

type TabKey = 'articles' | 'qa' | 'unanswered' | 'playground' | 'analytics' | 'pages' | 'history';

export const SkiltrixAiKnowledgePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('articles');
  const [stats, setStats] = useState<any>({});
  const [pages, setPages] = useState<any[]>([]);
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const [unanswered, setUnanswered] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [qas, setQas] = useState<any[]>([]);
  const [trainingJobs, setTrainingJobs] = useState<any[]>([]);
  const [versionHistory, setVersionHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState('');
  const [search, setSearch] = useState('');
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [inspectPage, setInspectPage] = useState<any | null>(null);

  // Article / Upload Modal state
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'Programming',
    topic: '',
    programming_language: '',
    difficulty: 'beginner',
    source_type: 'manual',
    tags: '',
    content: '',
    is_published: true,
  });
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // Q&A Modal state
  const [showQaModal, setShowQaModal] = useState(false);
  const [editingQaId, setEditingQaId] = useState<string | null>(null);
  const [qaForm, setQaForm] = useState({
    question: '',
    answer: '',
    alternative_questions: '',
    keywords: '',
    tags: '',
    category: 'Programming',
    topic: '',
    programming_language: '',
    difficulty: 'beginner',
    is_verified: true,
    is_published: true,
  });

  // Unanswered Questions state
  const [unansweredList, setUnansweredList] = useState<any[]>([]);
  const [unansweredCounts, setUnansweredCounts] = useState<{ pending: number; resolved: number; ignored: number }>({
    pending: 0,
    resolved: 0,
    ignored: 0,
  });
  const [unansweredFilter, setUnansweredFilter] = useState<'pending' | 'resolved' | 'ignored' | 'all'>('pending');
  const [resolveModal, setResolveModal] = useState<any | null>(null);
  const [resolveForm, setResolveForm] = useState({
    answer: '',
    linked_article_id: '',
    alternative_questions: '',
    keywords: '',
    save_as_qa: true,
  });

  // Playground & Analytics state
  const [pgQuestion, setPgQuestion] = useState('');
  const [pgLanguage, setPgLanguage] = useState('');
  const [pgResult, setPgResult] = useState<any | null>(null);
  const [analytics, setAnalytics] = useState<any | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, pagesRes, articlesRes, qasRes, jobsRes, histRes, unansRes, analyticsRes] = await Promise.all([
        api.getAiCrawlStatus(),
        api.getAiIndexedPages({ q: search || undefined }),
        api.getAiArticles({ q: search || undefined }),
        api.getAiQAs({ q: search || undefined }),
        api.getAiTrainingJobs(),
        api.getAiVersionHistory(),
        api.getAiUnansweredQuestions({ status: unansweredFilter, q: search || undefined }),
        api.getAiAnalytics({ days: 30 }),
      ]);
      if (statusRes?.status) {
        setStats(statusRes.stats || {});
        setRecentJobs(statusRes.recent_jobs || []);
        setUnanswered(statusRes.unanswered_questions || []);
      }
      if (pagesRes?.status) setPages(pagesRes.pages || []);
      if (articlesRes?.status) setArticles(articlesRes.articles || []);
      if (qasRes?.status) setQas(qasRes.qas || []);
      if (jobsRes?.status) setTrainingJobs(jobsRes.jobs || []);
      if (histRes?.status) setVersionHistory(histRes.history || []);
      if (unansRes?.status) {
        setUnansweredList(unansRes.questions || []);
        setUnansweredCounts(unansRes.counts || { pending: 0, resolved: 0, ignored: 0 });
      }
      if (analyticsRes?.status) setAnalytics(analyticsRes.analytics || null);
    } finally {
      setLoading(false);
    }
  }, [search, unansweredFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => setStatusBanner(null), 5000);
  };

  const handleSyncLocal = async () => {
    setBusyAction('sync');
    try {
      const res = await api.startAiCrawl({ mode: 'incremental', sync_local: true, crawl_web: false });
      notify(res?.status ? 'ok' : 'err', res?.status ? 'CMS & Tutorials synced.' : 'Failed to sync CMS & Tutorials.');
      await loadData();
    } finally {
      setBusyAction('');
    }
  };

  const handleFullCrawl = async () => {
    setBusyAction('crawl');
    try {
      const res = await api.startAiCrawl({ mode: 'full', sync_local: true, crawl_web: true });
      notify(res?.status ? 'ok' : 'err', res?.status ? 'Web crawl completed.' : 'Web crawl failed.');
      await loadData();
    } finally {
      setBusyAction('');
    }
  };

  const handleReindex = async (force = false) => {
    setBusyAction('reindex');
    try {
      const res = await api.reindexAiKnowledge({ force_reindex: force });
      notify(res?.status ? 'ok' : 'err', res?.status ? `Indexed ${res.embedded_count || 0} chunks.` : 'Indexing failed.');
      await loadData();
    } finally {
      setBusyAction('');
    }
  };

  const openNewArticle = () => {
    setEditingArticleId(null);
    setUploadFile(null);
    setArticleForm({
      title: '',
      category: 'Programming',
      topic: '',
      programming_language: '',
      difficulty: 'beginner',
      source_type: 'manual',
      tags: '',
      content: '',
      is_published: true,
    });
    setShowArticleModal(true);
  };

  const openEditArticle = (art: any) => {
    setEditingArticleId(art.article_id);
    setUploadFile(null);
    setArticleForm({
      title: art.title || '',
      category: art.category || 'Programming',
      topic: art.topic || '',
      programming_language: art.programming_language || '',
      difficulty: art.difficulty || 'beginner',
      source_type: art.source_type || 'manual',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : '',
      content: art.content || '',
      is_published: Boolean(art.is_published),
    });
    setShowArticleModal(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('save-article');
    try {
      let res: any;
      if (editingArticleId) {
        res = await api.updateAiArticle(editingArticleId, {
          ...articleForm,
          tags: articleForm.tags.split(',').map(s => s.trim()).filter(Boolean),
        });
      } else if (uploadFile) {
        const fd = new FormData();
        fd.append('file', uploadFile);
        fd.append('title', articleForm.title);
        fd.append('category', articleForm.category);
        fd.append('topic', articleForm.topic);
        fd.append('programming_language', articleForm.programming_language);
        fd.append('difficulty', articleForm.difficulty);
        fd.append('source_type', 'file_upload');
        fd.append('tags', JSON.stringify(articleForm.tags.split(',').map(s => s.trim()).filter(Boolean)));
        fd.append('content', articleForm.content);
        fd.append('is_published', String(articleForm.is_published));
        res = await api.createAiArticle(fd);
      } else {
        res = await api.createAiArticle({
          ...articleForm,
          tags: articleForm.tags.split(',').map(s => s.trim()).filter(Boolean),
        });
      }
      if (res?.status) {
        setShowArticleModal(false);
        notify('ok', editingArticleId ? 'Knowledge article updated.' : 'Knowledge article saved.');
        await loadData();
      } else {
        notify('err', res?.error || 'Validation failed saving knowledge article.');
      }
    } finally {
      setBusyAction('');
    }
  };

  const handleToggleArticlePublish = async (art: any) => {
    const res = await api.updateAiArticle(art.article_id, { is_published: !art.is_published });
    if (res?.status) {
      notify('ok', !art.is_published ? 'Article published.' : 'Article unpublished.');
      await loadData();
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!window.confirm('Delete this knowledge article and its audit chunks?')) return;
    const res = await api.deleteAiArticle(articleId);
    if (res?.status) {
      notify('ok', 'Article deleted.');
      await loadData();
    }
  };

  const handleTrainArticle = async (articleId: string) => {
    setBusyAction(`train-${articleId}`);
    try {
      const res = await api.trainAiArticle(articleId);
      notify(res?.status ? 'ok' : 'err', res?.status ? (res.job?.log_summary || 'Article trained.') : (res?.error || 'Training failed.'));
      await loadData();
    } finally {
      setBusyAction('');
    }
  };

  const handleTrainPending = async () => {
    setBusyAction('train-pending');
    try {
      const res = await api.trainPendingAiArticles();
      notify(res?.status ? 'ok' : 'err', res?.status ? `Trained ${res.completed || 0} article(s), ${res.failed || 0} failed.` : 'Batch training failed.');
      await loadData();
    } finally {
      setBusyAction('');
    }
  };

  const openNewQa = () => {
    setEditingQaId(null);
    setQaForm({
      question: '',
      answer: '',
      alternative_questions: '',
      keywords: '',
      tags: '',
      category: 'Programming',
      topic: '',
      programming_language: '',
      difficulty: 'beginner',
      is_verified: true,
      is_published: true,
    });
    setShowQaModal(true);
  };

  const openEditQa = (qa: any) => {
    setEditingQaId(qa.qa_id);
    setQaForm({
      question: qa.question || '',
      answer: qa.answer || '',
      alternative_questions: Array.isArray(qa.alternative_questions) ? qa.alternative_questions.join('\n') : '',
      keywords: Array.isArray(qa.keywords) ? qa.keywords.join(', ') : '',
      tags: Array.isArray(qa.tags) ? qa.tags.join(', ') : '',
      category: qa.category || 'Programming',
      topic: qa.topic || '',
      programming_language: qa.programming_language || '',
      difficulty: qa.difficulty || 'beginner',
      is_verified: Boolean(qa.is_verified),
      is_published: Boolean(qa.is_published),
    });
    setShowQaModal(true);
  };

  const handleSaveQa = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('save-qa');
    try {
      const payload = {
        ...qaForm,
        alternative_questions: qaForm.alternative_questions.split('\n').map(s => s.trim()).filter(Boolean),
        keywords: qaForm.keywords.split(',').map(s => s.trim()).filter(Boolean),
        tags: qaForm.tags.split(',').map(s => s.trim()).filter(Boolean),
      };
      const res = editingQaId ? await api.updateAiQA(editingQaId, payload) : await api.createAiQA(payload);
      if (res?.status) {
        setShowQaModal(false);
        notify('ok', editingQaId ? 'Verified Q&A updated.' : 'Verified Q&A added to training set.');
        await loadData();
      } else {
        notify('err', res?.error || 'Could not save Q&A.');
      }
    } finally {
      setBusyAction('');
    }
  };

  const handleDeleteQa = async (qaId: string) => {
    if (!window.confirm('Delete this verified Q&A pair?')) return;
    const res = await api.deleteAiQA(qaId);
    if (res?.status) {
      notify('ok', 'Verified Q&A deleted.');
      await loadData();
    }
  };

  const handleInspect = async (pageId: string) => {
    const res = await api.getAiPageDetail(pageId);
    if (res?.status && res.page) setInspectPage(res.page);
  };

  const handleDeletePage = async (pageId: string) => {
    if (!window.confirm('Remove this page and its chunks from SkilTrix AI knowledge base?')) return;
    await api.deleteAiPage(pageId);
    await loadData();
  };

  const openResolveModal = (rec: any) => {
    setResolveModal(rec);
    setResolveForm({
      answer: rec.resolved_answer || '',
      linked_article_id: rec.linked_article_id || '',
      alternative_questions: '',
      keywords: '',
      save_as_qa: true,
    });
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveModal) return;
    setBusyAction('resolve-unans');
    try {
      const res = await api.resolveAiUnansweredQuestion(resolveModal.record_id, {
        ...resolveForm,
        alternative_questions: resolveForm.alternative_questions.split('\n').map(s => s.trim()).filter(Boolean),
        keywords: resolveForm.keywords.split(',').map(s => s.trim()).filter(Boolean),
      });
      if (res?.status) {
        setResolveModal(null);
        notify('ok', 'Unanswered question resolved and saved as Verified Q&A.');
        await loadData();
      } else {
        notify('err', res?.error || 'Failed to resolve question.');
      }
    } finally {
      setBusyAction('');
    }
  };

  const handleIgnoreUnanswered = async (recordId: string) => {
    const res = await api.resolveAiUnansweredQuestion(recordId, { action: 'ignore' });
    if (res?.status) {
      notify('ok', 'Question marked as ignored.');
      await loadData();
    }
  };

  const handleRetestUnanswered = async (rec: any) => {
    setBusyAction(`retest-${rec.record_id}`);
    try {
      const res = await api.retestAiUnansweredQuestion(rec.record_id);
      if (res?.status && res.test_result) {
        setPgQuestion(rec.question);
        setPgResult({
          question: rec.question,
          answer: res.test_result.answer,
          detected_intent: res.test_result.intent,
          is_grounded: res.test_result.is_grounded,
          confidence_score: res.test_result.confidence_score,
          sources: res.test_result.sources || [],
          retrieved_documents: [],
          latency_ms: res.test_result.latency_ms,
        });
        setActiveTab('playground');
      }
    } finally {
      setBusyAction('');
    }
  };

  const handleRunPlayground = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pgQuestion.trim()) return;
    setBusyAction('playground');
    try {
      const res = await api.testAiPlayground({
        question: pgQuestion.trim(),
        programming_language: pgLanguage.trim() || undefined,
      });
      if (res?.status && res.playground) {
        setPgResult(res.playground);
      } else {
        notify('err', res?.error || 'Playground test failed.');
      }
    } finally {
      setBusyAction('');
    }
  };

  const handleConvertPlaygroundToQa = () => {
    if (!pgResult?.question) return;
    setEditingQaId(null);
    setQaForm({
      question: pgResult.question,
      answer: '',
      alternative_questions: '',
      keywords: '',
      tags: '',
      category: 'Programming',
      topic: '',
      programming_language: pgLanguage || '',
      difficulty: 'beginner',
      is_verified: true,
      is_published: true,
    });
    setShowQaModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">SkilTrix AI Training Center</h1>
          <p className="page-subtitle">
            Manage knowledge articles, upload documents (PDF/DOCX/TXT/HTML/MD), train verified Q&amp;As, and monitor indexing
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={loadData} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={openNewArticle}>
            <Plus size={14} />
            <span>Add Knowledge / Upload</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={openNewQa}>
            <MessageSquarePlus size={14} />
            <span>Add Verified Q&amp;A</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleSyncLocal} disabled={Boolean(busyAction)}>
            <Play size={14} />
            <span>{busyAction === 'sync' ? 'Syncing...' : 'Sync CMS'}</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleTrainPending} disabled={Boolean(busyAction)}>
            <Play size={14} />
            <span>{busyAction === 'train-pending' ? 'Training...' : 'Train Knowledge'}</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleReindex(false)} disabled={Boolean(busyAction)}>
            <Sparkles size={14} />
            <span>{busyAction === 'reindex' ? 'Indexing...' : 'Rebuild Index'}</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className="card"
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderColor: statusBanner.type === 'ok' ? '#22c55e' : '#ef4444',
            color: statusBanner.type === 'ok' ? '#16a34a' : '#dc2626',
            fontWeight: 500,
          }}
        >
          {statusBanner.text}
        </div>
      )}

      {/* KPIs */}
      <div className="stats-grid">
        <StatCard
          title="Admin Knowledge & Pages"
          value={`${articles.length} / ${(stats.indexed_pages || 0).toLocaleString()}`}
          comparisonText={`${stats.total_discovered_pages || 0} discovered • ${stats.failed_pages || 0} failed`}
          icon={<FileText size={20} color="var(--primary)" />}
        />
        <StatCard
          title="Knowledge Chunks"
          value={(stats.total_chunks || 0).toLocaleString()}
          comparisonText={`${stats.total_embeddings || 0} embedded (${stats.embedding_model || 'N/A'})`}
          icon={<Database size={20} color="#22c55e" />}
        />
        <StatCard
          title="Verified Q&As & FAQs"
          value={`${qas.length} / ${stats.total_faqs || 0}`}
          comparisonText="Verified Admin Q&As / Active FAQs"
          icon={<Code2 size={20} color="#a855f7" />}
        />
        <StatCard
          title="Questions & Unanswered"
          value={(stats.total_questions || 0).toLocaleString()}
          comparisonText={`${stats.unanswered_count || 0} unanswered • $${stats.estimated_cost_usd || '0.000000'}`}
          icon={<HelpCircle size={20} color="var(--warning)" />}
        />
      </div>

      {/* Navigation Tabs + Search */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.75rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${activeTab === 'articles' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('articles')}
            >
              <BookOpen size={14} />
              <span>Knowledge &amp; Uploads ({articles.length})</span>
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'qa' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('qa')}
            >
              <CheckCircle2 size={14} />
              <span>Verified Q&amp;A Training ({qas.length})</span>
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'unanswered' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('unanswered')}
            >
              <AlertCircle size={14} />
              <span>Unanswered ({unansweredCounts.pending})</span>
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'playground' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('playground')}
            >
              <FlaskConical size={14} />
              <span>Test Playground</span>
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('analytics')}
            >
              <BarChart3 size={14} />
              <span>Analytics</span>
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'pages' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('pages')}
            >
              <Database size={14} />
              <span>Crawled Pages ({pages.length})</span>
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={14} />
              <span>Training Jobs &amp; Audit ({trainingJobs.length})</span>
            </button>
          </div>
          <input
            type="text"
            placeholder="Search knowledge, Q&As, or URLs..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ minWidth: '240px' }}
          />
        </div>
      </div>

      {/* TAB 1: Knowledge Articles & Uploaded Docs */}
      {activeTab === 'articles' && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Admin Knowledge Articles &amp; Documents ({articles.length})</h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Manual guides, tutorials, code examples, error explanations, and uploaded PDF/DOCX/TXT/HTML/MD files
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={openNewArticle}>
              <Upload size={14} />
              <span>New Article / File</span>
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title &amp; Topic</th>
                  <th>Category / Lang</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No admin knowledge articles yet. Click &quot;Add Knowledge / Upload&quot; to teach SkilTrix AI.
                    </td>
                  </tr>
                ) : (
                  articles.map(art => (
                    <tr key={art.article_id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{art.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {art.topic || art.original_filename || art.source_label} • v{art.version}
                        </div>
                      </td>
                      <td>
                        <div>{art.category}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {art.programming_language || 'General'} • {art.difficulty}
                        </div>
                      </td>
                      <td>{art.source_type}</td>
                      <td>{art.processing_status}</td>
                      <td>
                        <button
                          className={`btn btn-sm ${art.is_published ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => handleToggleArticlePublish(art)}
                        >
                          {art.is_published ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{art.updated_at ? String(art.updated_at).slice(0, 16).replace('T', ' ') : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            className="action-btn"
                            onClick={() => handleTrainArticle(art.article_id)}
                            disabled={busyAction === `train-${art.article_id}`}
                            title="Train / ingest article into chunks"
                          >
                            <Play size={14} />
                          </button>
                          <button className="action-btn" onClick={() => openEditArticle(art)} title="Edit article">
                            <Edit3 size={14} />
                          </button>
                          <button className="action-btn delete" onClick={() => handleDeleteArticle(art.article_id)} title="Delete article">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Verified Q&A Training */}
      {activeTab === 'qa' && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Verified Q&amp;A Training Set ({qas.length})</h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Verified administrator answers with alternative phrasings are prioritized over general web chunks
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={openNewQa}>
              <Plus size={14} />
              <span>Add Q&amp;A</span>
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Primary Question &amp; Alternatives</th>
                  <th>Category / Lang</th>
                  <th>Verified</th>
                  <th>Published</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {qas.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No verified Q&amp;As created yet. Add direct question-answer pairs to eliminate insufficient-information responses.
                    </td>
                  </tr>
                ) : (
                  qas.map(qa => (
                    <tr key={qa.qa_id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{qa.question}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {qa.answer?.slice(0, 140)}{qa.answer?.length > 140 ? '...' : ''}
                        </div>
                        {Array.isArray(qa.alternative_questions) && qa.alternative_questions.length > 0 && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--primary)', marginTop: '3px' }}>
                            +{qa.alternative_questions.length} alternative phrasing(s)
                          </div>
                        )}
                      </td>
                      <td>
                        <div>{qa.category}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{qa.programming_language || 'General'}</div>
                      </td>
                      <td>{qa.is_verified ? 'Verified' : 'Unverified'}</td>
                      <td>{qa.is_published ? 'Published' : 'Draft'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="action-btn" onClick={() => openEditQa(qa)} title="Edit Q&A">
                            <Edit3 size={14} />
                          </button>
                          <button className="action-btn delete" onClick={() => handleDeleteQa(qa.qa_id)} title="Delete Q&A">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Unanswered Questions */}
      {activeTab === 'unanswered' && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">Unanswered Questions ({unansweredList.length})</h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Review low-confidence queries, write verified answers, link knowledge articles, and re-test
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['pending', 'resolved', 'ignored', 'all'] as const).map(st => (
                <button
                  key={st}
                  className={`btn btn-sm ${unansweredFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setUnansweredFilter(st)}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>User Question</th>
                  <th>Failure Reason</th>
                  <th>Status</th>
                  <th>Asked At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {unansweredList.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No {unansweredFilter} unanswered questions found.
                    </td>
                  </tr>
                ) : (
                  unansweredList.map(rec => (
                    <tr key={rec.record_id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{rec.question}</div>
                        {rec.resolved_answer && (
                          <div style={{ fontSize: '0.75rem', color: '#16a34a', marginTop: '2px' }}>
                            Resolved: {rec.resolved_answer.slice(0, 120)}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{rec.failure_reason}</td>
                      <td>{rec.status}</td>
                      <td style={{ fontSize: '0.8rem' }}>{rec.created_at ? String(rec.created_at).slice(0, 16).replace('T', ' ') : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-primary btn-sm" onClick={() => openResolveModal(rec)}>
                            Teach Answer
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleRetestUnanswered(rec)}
                            disabled={busyAction === `retest-${rec.record_id}`}
                          >
                            Re-test
                          </button>
                          {rec.status === 'pending' && (
                            <button className="btn btn-secondary btn-sm" onClick={() => handleIgnoreUnanswered(rec.record_id)}>
                              Ignore
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: AI Testing Playground */}
      {activeTab === 'playground' && (
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
          <h2 className="card-title" style={{ marginBottom: '0.5rem' }}>AI Testing Playground</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Test questions against live MySQL + FAISS + Verified Q&amp;As and inspect intent, similarity scores, and matched sources
          </p>
          <form onSubmit={handleRunPlayground} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <input
              type="text"
              value={pgQuestion}
              onChange={e => setPgQuestion(e.target.value)}
              placeholder="Ask any question (e.g. How does Python exception handling work?)..."
              style={{ flex: '1 1 320px' }}
            />
            <input
              type="text"
              value={pgLanguage}
              onChange={e => setPgLanguage(e.target.value)}
              placeholder="Language filter (optional)"
              style={{ width: '180px' }}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={busyAction === 'playground'}>
              <FlaskConical size={14} />
              <span>{busyAction === 'playground' ? 'Testing...' : 'Test AI'}</span>
            </button>
          </form>

          {pgResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="badge">Intent: {pgResult.detected_intent}</span>
                <span className="badge">Confidence: {Math.round((pgResult.confidence_score || 0) * 100)}%</span>
                <span className="badge">{pgResult.is_grounded ? 'Grounded' : 'Insufficient Knowledge'}</span>
                <span className="badge">{pgResult.latency_ms} ms</span>
                {pgResult.matched_verified_qa && (
                  <span className="badge" style={{ background: '#dcfce7', color: '#166534' }}>
                    Matched Verified Q&amp;A: {pgResult.matched_verified_qa.qa_id}
                  </span>
                )}
                {!pgResult.is_grounded && (
                  <button className="btn btn-primary btn-sm" onClick={handleConvertPlaygroundToQa}>
                    Convert to Training Question
                  </button>
                )}
              </div>

              <div style={{ padding: '0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>Final AI Answer</div>
                <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.86rem', margin: 0 }}>{pgResult.answer}</pre>
              </div>

              {Array.isArray(pgResult.retrieved_documents) && pgResult.retrieved_documents.length > 0 && (
                <div style={{ padding: '0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '8px' }}>
                    Retrieved Documents ({pgResult.retrieved_documents.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {pgResult.retrieved_documents.map((doc: any, i: number) => (
                      <div key={i} style={{ fontSize: '0.8rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                        <div>
                          <strong>{doc.page_title}</strong> {doc.is_verified_qa ? '• [Verified Q&A]' : ''} —
                          Hybrid: {doc.hybrid_score} | Semantic: {doc.semantic_score} | Keyword: {doc.keyword_score}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{doc.snippet}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB: Analytics */}
      {activeTab === 'analytics' && analytics && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
          <div className="stats-grid">
            <StatCard title="Knowledge Articles" value={analytics.total_knowledge_articles || 0} comparisonText={`${analytics.total_training_records || 0} total training records`} icon={<BookOpen size={20} color="var(--primary)" />} />
            <StatCard title="Verified Q&As" value={analytics.total_verified_qas || 0} comparisonText={`${analytics.total_unanswered_questions || 0} pending unanswered`} icon={<CheckCircle2 size={20} color="#22c55e" />} />
            <StatCard title="Helpful Answer Rate" value={`${analytics.helpful_percentage || 0}%`} comparisonText={`${analytics.helpful_count || 0} helpful • ${analytics.incorrect_reports || 0} incorrect`} icon={<Sparkles size={20} color="#a855f7" />} />
            <StatCard title="Retrieval Failure Rate" value={`${analytics.retrieval_failure_rate || 0}%`} comparisonText={`Index: ${analytics.indexing_status} • ${analytics.last_successful_indexing_at || 'N/A'}`} icon={<AlertCircle size={20} color="var(--warning)" />} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-header"><h2 className="card-title">Most Frequently Asked Questions</h2></div>
              <ul style={{ listStyle: 'none', padding: '0 1rem 1rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {(analytics.top_topics || []).map((t: any, idx: number) => (
                  <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                    <span>{t.topic}</span>
                    <strong>{t.count}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card">
              <div className="card-header"><h2 className="card-title">Topics with Insufficient Information</h2></div>
              <ul style={{ listStyle: 'none', padding: '0 1rem 1rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {(analytics.insufficient_topics || []).map((t: any, idx: number) => (
                  <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                    <span>{t.topic}</span>
                    <strong>{t.count}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Crawled Pages & Unanswered Preview */}
      {activeTab === 'pages' && (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Indexed SkilTrix Pages ({pages.length})</h2>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Last crawl: {stats.last_crawl_at || 'Not crawled yet'}
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleFullCrawl} disabled={Boolean(busyAction)}>
                <span>{busyAction === 'crawl' ? 'Crawling...' : 'Full Web Crawl'}</span>
              </button>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Title &amp; URL</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Chunks</th>
                    <th>Words</th>
                    <th>Last Crawled</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pages.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No indexed pages yet. Click &quot;Sync CMS&quot; or &quot;Full Web Crawl&quot;.
                      </td>
                    </tr>
                  ) : (
                    pages.map(p => (
                      <tr key={p.page_id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{p.title || p.url}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{p.url}</div>
                        </td>
                        <td>{p.source_type}</td>
                        <td>{p.crawl_status}</td>
                        <td>{p.chunk_count}</td>
                        <td>{p.word_count}</td>
                        <td style={{ fontSize: '0.8rem' }}>{p.last_crawled_at || '—'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="action-btn" onClick={() => handleInspect(p.page_id)} title="Inspect chunks">
                              <Eye size={14} />
                            </button>
                            <button className="action-btn delete" onClick={() => handleDeletePage(p.page_id)} title="Remove page">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Unanswered Questions ({unanswered.length})</h2>
              </div>
              {unanswered.length === 0 ? (
                <p style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>No unanswered questions logged yet.</p>
              ) : (
                <ul style={{ listStyle: 'none', padding: '0 1rem 1rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {unanswered.map((u, idx) => (
                    <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                      <span><AlertCircle size={13} style={{ display: 'inline', marginRight: '6px', color: 'var(--warning)' }} />{u.question}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.created_at}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Crawl Jobs ({recentJobs.length})</h2>
              </div>
              {recentJobs.length === 0 ? (
                <p style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>No web crawl jobs executed yet.</p>
              ) : (
                <ul style={{ listStyle: 'none', padding: '0 1rem 1rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recentJobs.map(j => (
                    <li key={j.job_id} style={{ fontSize: '0.82rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                      <div><strong>{j.job_type}</strong> • {j.status} • {j.started_at}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{j.log_summary}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}

      {/* TAB 4: Training Jobs & Version Audit History */}
      {activeTab === 'history' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Training Jobs ({trainingJobs.length})</h2>
            </div>
            {trainingJobs.length === 0 ? (
              <p style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>No training jobs recorded yet.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: '0 1rem 1rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {trainingJobs.map(job => (
                  <li key={job.job_id} style={{ fontSize: '0.82rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{job.job_type}</strong>
                      <span>{job.status} ({job.progress_percent}%)</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {job.target_article_title || job.log_summary || job.error_message || '—'}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Knowledge Version Audit ({versionHistory.length})</h2>
            </div>
            {versionHistory.length === 0 ? (
              <p style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>No knowledge changes recorded yet.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: '0 1rem 1rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {versionHistory.map(h => (
                  <li key={h.id} style={{ fontSize: '0.82rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                    <div>
                      <Clock size={12} style={{ display: 'inline', marginRight: '5px' }} />
                      <strong>{h.action}</strong> ({h.entity_type} v{h.version}) — {h.title_snapshot}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      by {h.changed_by_name} • {h.audit_note}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Article / Document Modal */}
      {showArticleModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <form onSubmit={handleSaveArticle} className="card" style={{ width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header">
              <h2 className="card-title">{editingArticleId ? 'Edit Knowledge Article' : 'Add Knowledge Article or Upload Document'}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowArticleModal(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {!editingArticleId && (
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Upload Document (PDF, DOCX, TXT, HTML, MD — max 10MB)</label>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,.html,.htm,.md"
                    onChange={e => setUploadFile(e.target.files?.[0] || null)}
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
              )}
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Title *</label>
                <input
                  type="text"
                  required={!uploadFile}
                  value={articleForm.title}
                  onChange={e => setArticleForm({ ...articleForm, title: e.target.value })}
                  placeholder="e.g., Java Arrays Complete Guide"
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Category</label>
                  <input
                    type="text"
                    value={articleForm.category}
                    onChange={e => setArticleForm({ ...articleForm, category: e.target.value })}
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Topic</label>
                  <input
                    type="text"
                    value={articleForm.topic}
                    onChange={e => setArticleForm({ ...articleForm, topic: e.target.value })}
                    placeholder="e.g., Arrays"
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Language</label>
                  <input
                    type="text"
                    value={articleForm.programming_language}
                    onChange={e => setArticleForm({ ...articleForm, programming_language: e.target.value })}
                    placeholder="Java / Python / C / C++"
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Type</label>
                  <select
                    value={articleForm.source_type}
                    onChange={e => setArticleForm({ ...articleForm, source_type: e.target.value })}
                    style={{ width: '100%', marginTop: '4px' }}
                  >
                    <option value="manual">Manual Article</option>
                    <option value="tutorial">Programming Tutorial</option>
                    <option value="code_example">Code Example</option>
                    <option value="error_guide">Compiler / Error Guide</option>
                    <option value="file_upload">Uploaded Document</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Difficulty</label>
                  <select
                    value={articleForm.difficulty}
                    onChange={e => setArticleForm({ ...articleForm, difficulty: e.target.value })}
                    style={{ width: '100%', marginTop: '4px' }}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={articleForm.tags}
                    onChange={e => setArticleForm({ ...articleForm, tags: e.target.value })}
                    placeholder="java, arrays, dsa"
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Knowledge Content (Markdown / Text / Code)</label>
                <textarea
                  rows={8}
                  required={!uploadFile}
                  value={articleForm.content}
                  onChange={e => setArticleForm({ ...articleForm, content: e.target.value })}
                  placeholder="Write detailed educational explanation, syntax, and code examples..."
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                <input
                  type="checkbox"
                  checked={articleForm.is_published}
                  onChange={e => setArticleForm({ ...articleForm, is_published: e.target.checked })}
                />
                Publish immediately for AI retrieval
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowArticleModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busyAction === 'save-article'}>
                  {busyAction === 'save-article' ? 'Saving...' : 'Save Knowledge'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Verified Q&A Modal */}
      {showQaModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <form onSubmit={handleSaveQa} className="card" style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header">
              <h2 className="card-title">{editingQaId ? 'Edit Verified Q&A' : 'Teach SkilTrix AI (Verified Q&A)'}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowQaModal(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Primary Question *</label>
                <input
                  type="text"
                  required
                  value={qaForm.question}
                  onChange={e => setQaForm({ ...qaForm, question: e.target.value })}
                  placeholder="e.g., What is an array in Java?"
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Verified Answer *</label>
                <textarea
                  rows={5}
                  required
                  value={qaForm.answer}
                  onChange={e => setQaForm({ ...qaForm, answer: e.target.value })}
                  placeholder="Write the authoritative, clear educational answer..."
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Alternative Question Phrasings (one per line)</label>
                <textarea
                  rows={3}
                  value={qaForm.alternative_questions}
                  onChange={e => setQaForm({ ...qaForm, alternative_questions: e.target.value })}
                  placeholder={"Explain Java arrays\nHow do arrays work in Java?"}
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Category</label>
                  <input
                    type="text"
                    value={qaForm.category}
                    onChange={e => setQaForm({ ...qaForm, category: e.target.value })}
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Language</label>
                  <input
                    type="text"
                    value={qaForm.programming_language}
                    onChange={e => setQaForm({ ...qaForm, programming_language: e.target.value })}
                    placeholder="Java / Python"
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={qaForm.keywords}
                    onChange={e => setQaForm({ ...qaForm, keywords: e.target.value })}
                    placeholder="array, index, fixed-size"
                    style={{ width: '100%', marginTop: '4px' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={qaForm.is_verified}
                    onChange={e => setQaForm({ ...qaForm, is_verified: e.target.checked })}
                  />
                  Mark as Verified (prioritized)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={qaForm.is_published}
                    onChange={e => setQaForm({ ...qaForm, is_published: e.target.checked })}
                  />
                  Published
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowQaModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busyAction === 'save-qa'}>
                  {busyAction === 'save-qa' ? 'Saving...' : 'Save Q&A'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Resolve Unanswered Question Modal */}
      {resolveModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <form onSubmit={handleResolveSubmit} className="card" style={{ width: '100%', maxWidth: '660px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header">
              <h2 className="card-title">Teach Answer for Unanswered Question</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setResolveModal(null)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '0.75rem', borderRadius: '6px', background: 'var(--bg-secondary)', fontSize: '0.86rem' }}>
                <strong>Question:</strong> {resolveModal.question}
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Correct Educational Answer *</label>
                <textarea
                  rows={5}
                  required
                  value={resolveForm.answer}
                  onChange={e => setResolveForm({ ...resolveForm, answer: e.target.value })}
                  placeholder="Write the verified answer..."
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Link Existing Knowledge Article (optional)</label>
                <select
                  value={resolveForm.linked_article_id}
                  onChange={e => setResolveForm({ ...resolveForm, linked_article_id: e.target.value })}
                  style={{ width: '100%', marginTop: '4px' }}
                >
                  <option value="">— None —</option>
                  {articles.map(a => (
                    <option key={a.article_id} value={a.article_id}>{a.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Alternative Phrasings (one per line)</label>
                <textarea
                  rows={2}
                  value={resolveForm.alternative_questions}
                  onChange={e => setResolveForm({ ...resolveForm, alternative_questions: e.target.value })}
                  style={{ width: '100%', marginTop: '4px' }}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                <input
                  type="checkbox"
                  checked={resolveForm.save_as_qa}
                  onChange={e => setResolveForm({ ...resolveForm, save_as_qa: e.target.checked })}
                />
                Save as Verified FAQ / Q&amp;A immediately
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setResolveModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busyAction === 'resolve-unans'}>
                  {busyAction === 'resolve-unans' ? 'Saving...' : 'Save & Verify'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Chunk Inspector Modal */}
      {inspectPage && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 100, display: 'grid', placeItems: 'center', padding: '1rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: '800px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">{inspectPage.title}</h2>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{inspectPage.url}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setInspectPage(null)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(inspectPage.chunks || []).map((c: any) => (
                <div key={c.chunk_id} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '4px' }}>
                    #{c.chunk_index} • {c.content_type} {c.programming_language ? `(${c.programming_language})` : ''} — {c.heading}
                  </div>
                  <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', margin: 0 }}>{c.content}</pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

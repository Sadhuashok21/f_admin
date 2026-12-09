import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Building2, Upload, RefreshCw, Loader2, Search, Copy, Check } from 'lucide-react';
import { api } from '../../services/api';
import { Company } from '../../types';
import { Modal } from '../../components/common/Modal';

export const SkiltrixCompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const data = await api.getCompanies();
      setCompanies(data || []);
    } catch {
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const handleUploadCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setUploadProgress(25);

    try {
      setUploadProgress(65);
      const created = await api.createCompany({
        name,
        description,
        image: imagePreview
      });

      setUploadProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        setCompanies(prevList => [created, ...prevList]);
        setIsModalOpen(false);
        setName('');
        setDescription('');
        setImagePreview('');
        setUploadProgress(0);
      }, 300);
    } catch (err) {
      console.error('Failed to create company:', err);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this company partner?')) {
      try {
        await api.deleteCompany(id);
        setCompanies(prev => prev.filter(c => c.company_id !== id));
      } catch (err) {
        console.error('Failed to delete company:', err);
      }
    }
  };

  const filteredCompanies = companies.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.company_id || '').toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q)
    );
  });

  const handleCopyId = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Companies Directory</h1>
          <p className="page-subtitle">Manage corporate hiring partners, recruitment profiles, and branding</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchCompanies} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            <span>Add Company</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ marginBottom: '1rem' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search companies by name, ID, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
            <Search
              size={15}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            />
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Showing {filteredCompanies.length} of {companies.length} companies
          </div>
        </div>

        <div className="table-responsive">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <Loader2 className="animate-spin" size={24} style={{ marginRight: '8px' }} />
              <span>Loading partner companies...</span>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ minWidth: '210px' }}>Company</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Company ID</th>
                  <th style={{ minWidth: '280px' }}>Description</th>
                  <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Active Positions</th>
                  <th style={{ whiteSpace: 'nowrap' }}>Created At</th>
                  <th style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Status</th>
                  <th style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                      No companies found.
                    </td>
                  </tr>
                ) : (
                  filteredCompanies.map(comp => {
                    const isExpanded = !!expandedIds[comp.company_id];
                    const desc = comp.description || '—';
                    const isLong = desc.length > 110;
                    const positions = comp.internships_count || 1;
                    return (
                      <tr key={comp.company_id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {comp.image ? (
                              <img
                                src={comp.image}
                                alt={comp.name}
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '10px',
                                  objectFit: 'cover',
                                  flexShrink: 0,
                                  border: '1px solid var(--border-color)',
                                  background: 'var(--bg-main)'
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '10px',
                                  flexShrink: 0,
                                  border: '1px solid var(--border-color)',
                                  background: 'var(--bg-main)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'var(--text-muted)'
                                }}
                              >
                                <Building2 size={18} />
                              </div>
                            )}
                            <div style={{ fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.35 }}>
                              {comp.name}
                            </div>
                          </div>
                        </td>

                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => handleCopyId(comp.company_id)}
                            title="Copy Company ID"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontFamily: 'monospace',
                              fontSize: '0.78rem',
                              color: 'var(--text-muted)',
                              background: 'rgba(148, 163, 184, 0.08)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '6px',
                              padding: '4px 8px',
                              cursor: 'pointer'
                            }}
                          >
                            <span>{comp.company_id}</span>
                            {copiedId === comp.company_id ? (
                              <Check size={12} color="var(--success)" />
                            ) : (
                              <Copy size={12} />
                            )}
                          </button>
                        </td>

                        <td style={{ maxWidth: '380px', fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                          <div
                            style={
                              isExpanded
                                ? undefined
                                : {
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                  }
                            }
                          >
                            {desc}
                          </div>
                          {isLong && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedIds(prev => ({ ...prev, [comp.company_id]: !prev[comp.company_id] }))
                              }
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                marginTop: '4px',
                                fontSize: '0.76rem',
                                fontWeight: 600,
                                color: 'var(--accent-soft, #60a5fa)',
                                cursor: 'pointer'
                              }}
                            >
                              {isExpanded ? 'Show less' : 'Read more'}
                            </button>
                          )}
                        </td>

                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: '3px 10px',
                              borderRadius: '999px',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              background: 'rgba(26, 86, 219, 0.14)',
                              color: 'var(--accent-soft, #60a5fa)',
                              border: '1px solid rgba(26, 86, 219, 0.28)'
                            }}
                          >
                            {positions} {positions === 1 ? 'position' : 'positions'}
                          </span>
                        </td>

                        <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {comp.created_at}
                        </td>

                        <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <span className={`badge badge-${comp.status}`}>{comp.status}</span>
                        </td>

                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              className="action-btn delete"
                              onClick={() => handleDelete(comp.company_id)}
                              title="Delete Company"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Company Modal matching backend upload_company */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Hiring Partner">
        <form onSubmit={handleUploadCompany}>
          <div className="form-group">
            <label className="form-label" htmlFor="company_name">
              Company Name <span className="star">*</span>
            </label>
            <input
              type="text"
              id="company_name"
              className="form-input"
              placeholder="e.g. Ascentracore Technologies"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="company_desc">
              Company Overview & Focus <span className="star">*</span>
            </label>
            <textarea
              id="company_desc"
              className="form-textarea"
              placeholder="Brief summary of company domain and technologies..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company Brand Logo <span className="star">*</span></label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }}
                />
              )}
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>Upload Logo</span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageChange}
                  required={!imagePreview}
                />
              </label>
            </div>
          </div>

          {isUploading && (
            <div style={{ margin: '1rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                <span>Saving company...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${uploadProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.2s' }} />
              </div>
            </div>
          )}

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isUploading}>
              Create Partner
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

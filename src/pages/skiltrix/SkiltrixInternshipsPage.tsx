import React, { useState, useEffect } from 'react';
import { Plus, Trash2, MapPin, Calendar, ExternalLink, RefreshCw, Loader2, Edit } from 'lucide-react';
import { api } from '../../services/api';
import { Internship, Company } from '../../types';
import { Modal } from '../../components/common/Modal';

export const SkiltrixInternshipsPage: React.FC = () => {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyImage, setCompanyImage] = useState('');
  const [roleType, setRoleType] = useState<'internship' | 'fresher' | 'full_time'>('internship');
  const [eligibility, setEligibility] = useState('Degree Students');
  const [type, setType] = useState<'remote' | 'offline' | 'hybrid'>('remote');
  const [paid, setPaid] = useState<0 | 1>(1);
  const [price, setPrice] = useState<number | undefined>(undefined);
  const [salaryPackage, setSalaryPackage] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [location, setLocation] = useState('');
  const [applyLink, setApplyLink] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [basicQualities, setBasicQualities] = useState('');
  const [preferredQualities, setPreferredQualities] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [internData, compData] = await Promise.all([
        api.getInternships(),
        api.getCompanies()
      ]);
      setInternships(internData || []);
      const comps = compData || [];
      setCompanies(comps);
      if (comps.length > 0 && !companyId) {
        setCompanyId(comps[0].company_id);
      }
    } catch {
      setInternships([]);
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this internship posting?')) {
      setActionLoading(true);
      try {
        await api.deleteInternship(id);
        setInternships(prev => prev.filter(item => item.internship_id !== id));
      } catch (err) {
        console.error('Failed to delete internship:', err);
      } finally {
        setActionLoading(false);
      }
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setCompanyId(companies[0]?.company_id || '');
    setCompanyName(companies[0]?.name || '');
    setCompanyImage(companies[0]?.image || '');
    setRoleType('internship');
    setEligibility('Degree Students');
    setType('remote');
    setPaid(1);
    setPrice(undefined);
    setSalaryPackage('');
    setSkillsText('');
    setLocation('');
    setApplyLink('');
    setDeadline('');
    setDescription('');
    setBasicQualities('');
    setPreferredQualities('');
    setStatus('active');
    setIsModalOpen(true);
  };

  const openEditModal = (intern: any) => {
    setEditingId(intern.internship_id);
    setName(intern.name || '');
    setCompanyId(intern.company_id || (intern.company as any)?.company_id || companies[0]?.company_id || '');
    setCompanyName(intern.company_name || (intern.company as any)?.name || '');
    setCompanyImage(intern.company_image || (intern.company as any)?.image || '');
    setRoleType(intern.role_type || 'internship');
    setEligibility(intern.eligibility || '');
    setType((intern.type as 'remote' | 'offline' | 'hybrid') || 'remote');
    setPaid(intern.paid === 1 ? 1 : 0);
    setPrice(intern.price);
    setSalaryPackage(intern.salary_package || '');
    setSkillsText(Array.isArray(intern.skills) ? intern.skills.join(', ') : '');
    setLocation(intern.location || '');
    setApplyLink(intern.apply_link || '');
    setDeadline(intern.deadline || '');
    setDescription(intern.description || '');
    setBasicQualities(intern.basic_qualities || '');
    setPreferredQualities(intern.preferred_qualities || '');
    setStatus(intern.status === 'inactive' ? 'inactive' : 'active');
    setIsModalOpen(true);
  };

  const handleSaveInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    const selectedComp = companies.find(c => c.company_id === companyId) || {
      name: 'Ascentracore Solutions',
      image: '/as_logo.webp'
    };

    const skillsArr = skillsText.split(',').map(s => s.trim()).filter(Boolean);
    try {
      if (editingId) {
        await api.updateInternship(editingId, {
          name,
          company_id: companyId || null,
          company_name: companyName || selectedComp.name,
          company_image: companyImage,
          is_paid: paid,
          type,
          role_type: roleType,
          eligibility,
          price: Number(price || 0),
          salary_package: salaryPackage,
          skills: skillsArr,
          location,
          apply_link: applyLink,
          description,
          basic_qualities: basicQualities,
          preferred_qualities: preferredQualities,
          deadline,
          status
        } as any);
        await fetchData();
      } else {
        const created = await api.createInternship({
          name,
          company_id: companyId || null,
          company_name: companyName || selectedComp.name,
          company_image: companyImage,
          company: selectedComp,
          type,
          role_type: roleType,
          eligibility,
          paid,
          price: Number(price || 0),
          salary_package: salaryPackage,
          skills: skillsArr,
          location,
          apply_link: applyLink,
          description,
          basic_qualities: basicQualities,
          preferred_qualities: preferredQualities,
          deadline,
          status: 'active'
        });
        setInternships(prev => [created, ...prev]);
      }

      setIsModalOpen(false);
      setEditingId(null);
      setName('');
      setLocation('');
      setApplyLink('');
      setDescription('');
      setPrice(undefined);
    } catch (err) {
      console.error('Failed to save internship:', err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Jobs &amp; Internships</h1>
          <p className="page-subtitle">Manage job &amp; internship openings, salary/package tiers, skills, basic/preferred qualities, and apply links</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchData} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Job / Internship</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <Loader2 className="animate-spin" size={24} style={{ marginRight: '8px' }} />
              <span>Loading internships catalog...</span>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Internship Role & Company</th>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Compensation</th>
                  <th>Location & Deadline</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {internships.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                      No internships found in database.
                    </td>
                  </tr>
                ) : (
                  internships.map(intern => (
                  <tr key={intern.internship_id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={intern.company.image}
                          alt={intern.company.name}
                          style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{intern.name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {intern.company.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {intern.internship_id}
                    </td>

                    <td>
                      <span
                        style={{
                          textTransform: 'capitalize',
                          background: 'rgba(0,0,0,0.05)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          fontWeight: 600
                        }}
                      >
                        {intern.type}
                      </span>
                    </td>

                    <td>
                      {intern.salary_package ? (
                        <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                          {intern.salary_package}
                        </span>
                      ) : intern.paid === 1 ? (
                        <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                          {intern.price && intern.price > 0 ? `Paid • ₹${intern.price.toLocaleString()}` : 'Paid Stipend'}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Unpaid / Training</span>
                      )}
                    </td>

                    <td>
                      <div style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} color="var(--text-muted)" />
                        <span>{intern.location}</span>
                      </div>
                      {intern.deadline && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                          <Calendar size={12} />
                          <span>Deadline: {intern.deadline}</span>
                        </div>
                      )}
                    </td>

                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge badge-${intern.status}`}>{intern.status}</span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => openEditModal(intern)}
                          title="Edit Internship"
                        >
                          <Edit size={16} />
                        </button>
                        {intern.apply_link && (
                          <a
                            href={intern.apply_link}
                            target="_blank"
                            rel="noreferrer"
                            className="action-btn"
                            title="Apply Link"
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}
                        <button
                          className="action-btn delete"
                          onClick={() => handleDelete(intern.internship_id)}
                          title="Delete Internship"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add / Edit Internship Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingId(null);
        }}
        title={editingId ? 'Edit Job / Internship' : 'Add Job / Internship'}
      >
        <form onSubmit={handleSaveInternship}>
          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_name">
                Job / Role Title <span className="star">*</span>
              </label>
              <input
                type="text"
                id="intern_name"
                className="form-input"
                placeholder="e.g. Full Stack React & Django Developer"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_role_type">
                Role Category <span className="star">*</span>
              </label>
              <select
                id="intern_role_type"
                className="form-select"
                value={roleType}
                onChange={e => setRoleType(e.target.value as 'internship' | 'fresher' | 'full_time')}
                required
              >
                <option value="internship">Interns</option>
                <option value="fresher">Fresher</option>
                <option value="full_time">Full-Time Job</option>
              </select>
            </div>
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_company_name">
                Company Name <span className="star">*</span>
              </label>
              <input
                type="text"
                id="intern_company_name"
                className="form-input"
                placeholder="e.g. Ascentracore Solutions"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_company">
                Partner Company (optional)
              </label>
              <select
                id="intern_company"
                className="form-select"
                value={companyId}
                onChange={e => {
                  setCompanyId(e.target.value);
                  const found = companies.find(c => c.company_id === e.target.value);
                  if (found && !companyName) setCompanyName(found.name);
                  if (found && !companyImage) setCompanyImage(found.image || '');
                }}
              >
                <option value="">-- Select Partner Company --</option>
                {companies.map(c => (
                  <option key={c.company_id} value={c.company_id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_company_image">
                Company Logo Image URL (optional)
              </label>
              <input
                type="url"
                id="intern_company_image"
                className="form-input"
                placeholder="https://.../company-logo.png"
                value={companyImage}
                onChange={e => setCompanyImage(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_eligibility">
                Eligibility / Experience Level
              </label>
              <input
                type="text"
                id="intern_eligibility"
                list="eligibility_presets"
                className="form-input"
                placeholder="e.g. Degree Students, Freshers, 0-2 Years Exp"
                value={eligibility}
                onChange={e => setEligibility(e.target.value)}
              />
              <datalist id="eligibility_presets">
                <option value="Degree Students" />
                <option value="Freshers" />
                <option value="0-1 Years Experience" />
                <option value="1-3 Years Experience" />
                <option value="3+ Years Experience" />
                <option value="Any Graduate" />
              </datalist>
            </div>
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_type">
                Work Type <span className="star">*</span>
              </label>
              <select
                id="intern_type"
                className="form-select"
                value={type}
                onChange={e => setType(e.target.value as 'remote' | 'offline' | 'hybrid')}
                required
              >
                <option value="remote">Remote</option>
                <option value="offline">Offline</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_paid">
                Compensation Tier <span className="star">*</span>
              </label>
              <select
                id="intern_paid"
                className="form-select"
                value={paid}
                onChange={e => setPaid(Number(e.target.value) as 0 | 1)}
                required
              >
                <option value={1}>Paid Salary / Stipend</option>
                <option value={0}>Unpaid / Training</option>
              </select>
            </div>
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_salary_pkg">
                Package / Salary Display
              </label>
              <input
                type="text"
                id="intern_salary_pkg"
                className="form-input"
                placeholder="e.g. ₹25,000/mo or 6 LPA"
                value={salaryPackage}
                onChange={e => setSalaryPackage(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_price">
                Monthly Salary Numeric (₹ for filters)
              </label>
              <input
                type="number"
                id="intern_price"
                className="form-input"
                placeholder="e.g. 25000, 35000, 100000"
                value={price ?? ''}
                onChange={e => setPrice(e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="intern_skills">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              id="intern_skills"
              className="form-input"
              placeholder="e.g. Python, Django, React, SQL"
              value={skillsText}
              onChange={e => setSkillsText(e.target.value)}
            />
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_location">
                Location <span className="star">*</span>
              </label>
              <input
                type="text"
                id="intern_location"
                className="form-input"
                placeholder="e.g. Bangalore, India (or Remote)"
                value={location}
                onChange={e => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_deadline">
                Application Deadline
              </label>
              <input
                type="date"
                id="intern_deadline"
                className="form-input"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="intern_apply">
              Direct Application Link / URL <span className="star">*</span>
            </label>
            <input
              type="url"
              id="intern_apply"
              className="form-input"
              placeholder="https://..."
              value={applyLink}
              onChange={e => setApplyLink(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="intern_desc">
              Job Description &amp; Responsibilities <span className="star">*</span>
            </label>
            <textarea
              id="intern_desc"
              className="form-textarea"
              placeholder="Role overview, responsibilities, and team details..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-row-2col">
            <div className="form-group">
              <label className="form-label" htmlFor="intern_basic_q">
                Basic Qualities (one per line)
              </label>
              <textarea
                id="intern_basic_q"
                className="form-textarea"
                placeholder="e.g. Bachelor's in CS or equivalent&#10;Strong problem solving & DSA"
                value={basicQualities}
                onChange={e => setBasicQualities(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intern_pref_q">
                Preferred Qualities (one per line)
              </label>
              <textarea
                id="intern_pref_q"
                className="form-textarea"
                placeholder="e.g. Experience with Django/React&#10;Open source contributions"
                value={preferredQualities}
                onChange={e => setPreferredQualities(e.target.value)}
              />
            </div>
          </div>

          {editingId && (
            <div className="form-group">
              <label className="form-label" htmlFor="intern_status">
                Status
              </label>
              <select
                id="intern_status"
                className="form-select"
                value={status}
                onChange={e => setStatus(e.target.value as 'active' | 'inactive')}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setIsModalOpen(false);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={actionLoading}>
              {actionLoading ? <Loader2 size={16} className="animate-spin" /> : null}
              <span>
                {actionLoading
                  ? editingId
                    ? 'Saving...'
                    : 'Publishing...'
                  : editingId
                  ? 'Save Changes'
                  : 'Publish Internship'}
              </span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

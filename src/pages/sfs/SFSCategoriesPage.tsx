import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  FolderTree,
  RefreshCw,
  Trash2,
  Rocket,
  Edit2,
  Search,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { BlueprintCategory } from '../../types';
import { api } from '../../services/api';
import { getSfsImageUrl } from '../../utils/cdn';

export const SFSCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<BlueprintCategory[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending'>('all');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await api.getCategories();
      setCategories(data || []);
      if (data && data.length > 0) setIsLive(true);
    } catch {
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id: string | number, name: string) => {
    if (window.confirm(`Delete category "${name}"?`)) {
      try {
        await api.deleteCategory(id);
      } catch (err) {
        console.warn('Backend category delete failed, updating local state:', err);
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const approvedCount = useMemo(
    () => categories.filter((c) => (c.status || '').toLowerCase() === 'approved').length,
    [categories]
  );
  const totalBlueprints = useMemo(
    () => categories.reduce((sum, c) => sum + Number((c as any).blueprint_count || 0), 0),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return categories.filter((cat) => {
      const matchesStatus =
        statusFilter === 'all' || (cat.status || '').toLowerCase() === statusFilter;
      const matchesSearch =
        !q ||
        (cat.bp_name || '').toLowerCase().includes(q) ||
        (cat.bp_para || '').toLowerCase().includes(q) ||
        String(cat.id).toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [categories, searchTerm, statusFilter]);

  return (
    <div style={{ minWidth: 0, maxWidth: '100%' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1 className="page-title">SFS Categories</h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.72rem',
                fontWeight: 600,
                padding: '3px 10px',
                borderRadius: '999px',
                background: isLive ? 'rgba(34, 197, 94, 0.14)' : 'rgba(234, 179, 8, 0.14)',
                color: isLive ? '#22c55e' : '#eab308',
                border: isLive ? '1px solid rgba(34, 197, 94, 0.28)' : '1px solid rgba(234, 179, 8, 0.28)',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: isLive ? '#22c55e' : '#eab308',
                }}
              />
              {isLive ? 'Live Database' : 'Offline Fallback'}
            </span>
          </div>
          <p className="page-subtitle">
            Manage Spaceflight Simulator collections, thumbnails, and blueprint groupings
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={fetchCategories}
            disabled={loading}
            title="Refresh categories"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
          <Link to="/sfs/upload_category" className="btn btn-primary btn-sm">
            <Plus size={16} />
            <span>Add Category</span>
          </Link>
        </div>
      </div>

      {/* Compact Summary Strip */}
      <div className="stats-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Categories</span>
            <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.14)', color: '#3b82f6' }}>
              <FolderTree size={18} />
            </div>
          </div>
          <div className="stat-value">{categories.length}</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>
            Active collection buckets
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Approved</span>
            <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.14)', color: '#22c55e' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#22c55e' }}>{approvedCount}</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>
            Visible on public storefront
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Linked Blueprints</span>
            <div className="stat-icon" style={{ background: 'rgba(14, 165, 233, 0.14)', color: '#38bdf8' }}>
              <Rocket size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#38bdf8' }}>{totalBlueprints}</div>
          <div className="stat-change" style={{ color: 'var(--text-muted)' }}>
            Across all categories
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div
        className="card"
        style={{
          marginBottom: '1.25rem',
          padding: '0.85rem 1rem',
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 260px', minWidth: '220px' }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: '11px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="text"
            placeholder="Search categories by name, description, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', paddingLeft: '34px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(['all', 'approved', 'pending'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(status)}
              style={{ textTransform: 'capitalize' }}
            >
              {status === 'all' ? (
                <Layers size={13} />
              ) : status === 'approved' ? (
                <CheckCircle2 size={13} />
              ) : (
                <Clock size={13} />
              )}
              <span>{status}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Retrieving categories from database..." />
      ) : filteredCategories.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          {categories.length === 0
            ? 'No categories found in database.'
            : 'No categories match your current search or filter.'}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
            gap: '1.15rem',
          }}
        >
          {filteredCategories.map((cat) => {
            const isApproved = (cat.status || '').toLowerCase() === 'approved';
            const bpCount = (cat as any).blueprint_count ?? 0;

            return (
              <div
                key={cat.id || cat.bp_name}
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid var(--border-color)',
                  transition: 'transform 0.18s ease, border-color 0.18s ease',
                }}
              >
                {/* Framed Thumbnail Stage */}
                <div
                  style={{
                    height: '150px',
                    width: '100%',
                    position: 'relative',
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.14), rgba(15, 23, 42, 0.92) 72%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '14px',
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <img
                    src={getSfsImageUrl(cat.bp_img)}
                    alt={cat.bp_name}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.45))',
                    }}
                  />

                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: isApproved ? 'rgba(34, 197, 94, 0.18)' : 'rgba(234, 179, 8, 0.18)',
                      color: isApproved ? '#4ade80' : '#facc15',
                      border: isApproved
                        ? '1px solid rgba(34, 197, 94, 0.35)'
                        : '1px solid rgba(234, 179, 8, 0.35)',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '2px 9px',
                      borderRadius: '999px',
                      textTransform: 'capitalize',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    {cat.status || 'pending'}
                  </span>

                  <span
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      left: '10px',
                      background: 'rgba(15, 23, 42, 0.82)',
                      color: '#38bdf8',
                      border: '1px solid rgba(56, 189, 248, 0.28)',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    <Rocket size={12} />
                    {bpCount} {bpCount === 1 ? 'Blueprint' : 'Blueprints'}
                  </span>
                </div>

                {/* Card Content */}
                <div style={{ padding: '1rem 1.15rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
                      {cat.bp_name}
                    </h2>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      #{String(cat.id).slice(0, 8)}
                    </span>
                  </div>

                  <p
                    title={cat.bp_para || 'No description provided.'}
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: '0.82rem',
                      lineHeight: 1.5,
                      margin: 0,
                      flex: 1,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {cat.bp_para || 'No description provided.'}
                  </p>

                  {/* Footer Actions */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      borderTop: '1px solid var(--border-color)',
                      paddingTop: '0.75rem',
                      marginTop: '0.35rem',
                    }}
                  >
                    <Link
                      to={`/sfs/blueprints?category=${encodeURIComponent(cat.bp_name)}`}
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        color: 'var(--primary)',
                        textDecoration: 'none',
                      }}
                    >
                      View Blueprints →
                    </Link>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link
                        to={`/sfs/upload_category?edit=${cat.id}`}
                        className="btn btn-secondary btn-sm"
                        title="Edit Category & Banner Image"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        className="action-btn delete"
                        title="Delete Category"
                        onClick={() => handleDelete(cat.id, cat.bp_name)}
                        style={{ padding: '0.3rem 0.5rem' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import {
  Eye,
  Rocket,
  Users,
  ArrowRight,
  Server,
  RefreshCw,
  Bug,
  MessageSquare
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { User } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { getStImageUrl } from '../../utils/cdn';

export const DashboardPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [stats, setStats] = useState({
    total_blueprints: 0, approved_blueprints: 0, total_categories: 0, total_users: 0, total_views: 0, total_downloads: 0, total_likes: 0, total_activities: 0, total_errors: 0,
    total_inquiries: 0,
    pending_inquiries: 0
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, connected] = await Promise.all([
        api.getDashboardStats(),
        api.getUsers({ limit: 6 }),
        api.checkConnection()
      ]);

      if (connected && statsRes?.status && statsRes.stats) {
        setStats(prev => ({ ...prev, ...statsRes.stats }));
      }
      setIsLive(Boolean(connected && statsRes?.status));

      setUsers(connected && usersRes ? usersRes : []);
    } catch (e) {
      console.warn('Dashboard failed to load live data:', e);
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadData]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 className="page-title">Admin Dashboard</h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: '12px',
                background: isLive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                color: isLive ? '#22c55e' : '#eab308'
              }}
            >
              <Server size={12} />
              {isLive ? 'Live API' : 'Sample Data'}
            </span>
          </div>
          <p className="page-subtitle">Ascentracore Solutions Central Unified Control Plane</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={loadData} title="Refresh data">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
          <Link to="/sfs/upload_bp" className="btn btn-primary btn-sm">
            <Rocket size={16} />
            <span>Upload Blueprint</span>
          </Link>
          <Link to="/skiltrix/internships" className="btn btn-secondary btn-sm">
            <span>View Internships</span>
          </Link>
          <Link to="/contacts" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MessageSquare size={15} color="#3b82f6" />
            <span>Inquiries {stats.total_inquiries ? `(${stats.total_inquiries})` : ''}</span>
          </Link>
        </div>
      </div>

      {/* Stat Boxes */}
      <div className="stats-grid">
        <StatCard
          title="Total Views"
          value={stats.total_views}
          comparisonText="All-time platform views"
          icon={<Eye size={20} color="var(--primary)" />}
        />
        <StatCard
          title="Total Blueprints"
          value={stats.total_blueprints}
          comparisonText={`${stats.approved_blueprints.toLocaleString()} approved`}
          icon={<Rocket size={20} color="var(--warning)" />}
        />
        <StatCard
          title="Total Users"
          value={stats.total_users}
          comparisonText="Active registered accounts"
          icon={<Users size={20} color="var(--success)" />}
        />
        <StatCard
          title="Recorded Errors"
          value={stats.total_errors}
          comparisonText="All-time recorded errors"
          icon={<Bug size={20} color="var(--danger)" />}
        />
        <StatCard
          title="Contact Inquiries"
          value={stats.total_inquiries || 0}
          comparisonText={`${(stats.pending_inquiries || 0).toLocaleString()} pending review`}
          icon={<MessageSquare size={20} color="#3b82f6" />}
        />
      </div>

      {/* Recent Users Table matching backend home.html */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 className="card-title" style={{ margin: 0 }}>Registered Users</h2>
            <p style={{ margin: '3px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Connected platform creators & administrators ({users.length} shown)
            </p>
          </div>
          <Link to="/users" className="btn btn-secondary btn-sm">
            <span>View All Directory</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Avatar</th>
                <th>Name</th>
                <th>Email</th>
                <th>Platform</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem' }}>
                    <LoadingSpinner message="Retrieving registered users from database..." />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No registered users found in database.
                  </td>
                </tr>
              ) : (
                users.slice(0, 5).map(u => (
                <tr key={u.id}>
                  <td>
                    <img
                      src={getStImageUrl(u.profile)}
                      alt={u.name}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email || '—'}</td>
                  <td>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {u.platform_name || u.platform || 'SFS Web'}
                    </span>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        color: '#fff',
                        backgroundColor: u.status === 'approved' ? '#16a34a' : u.status === 'pending' ? '#ea580c' : '#dc2626'
                      }}
                    >
                      {u.status || 'approved'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to="/users" className="btn btn-secondary btn-sm" style={{ padding: '3px 8px' }}>
                      Inspect
                    </Link>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

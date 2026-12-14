import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Send,
  CheckCircle2,
  Clock,
  ArrowRight,
  Trash2,
  Play,
  RefreshCw,
  UserCheck,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { AdminNotificationItem } from '../../components/layout/NotificationDropdown';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const QUICK_WORK_PAGES = [
  { label: 'SkilTrix CMS Pages (Drafts)', route: '/skiltrix/cms/pages?status=draft' },
  { label: 'SkilTrix CMS All Pages', route: '/skiltrix/cms/pages' },
  { label: 'SkilTrix Courses', route: '/skiltrix/courses' },
  { label: 'SkilTrix Videos', route: '/skiltrix/videos' },
  { label: 'SkilTrix Coding Assessments', route: '/skiltrix/coding-assessments' },
  { label: 'SFS Blueprints Moderation', route: '/sfs/blueprints' },
  { label: 'SFS Categories', route: '/sfs/categories' },
  { label: 'Transport Hub', route: '/transport-hub' },
  { label: 'System Logs & Errors', route: '/logs' },
  { label: 'User Directory', route: '/users' },
  { label: 'Contact Inquiries', route: '/contacts' },
];

export const AdminNotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, hasPrivilege } = useAuth();
  const isSuperAdmin =
    hasPrivilege('can_manage_admins') ||
    user?.adminRole === 'Super Admin' ||
    user?.role === 'Administrator';

  const [inbox, setInbox] = useState<AdminNotificationItem[]>([]);
  const [assignedTasks, setAssignedTasks] = useState<AdminNotificationItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<Array<{ user_id: string; name: string; email: string; admin_role?: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'inbox' | 'assigned'>('inbox');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'pending' | 'in_progress' | 'completed'>('all');

  // Super Admin assignment form
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignToId, setAssignToId] = useState('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetRoute, setTargetRoute] = useState('/skiltrix/cms/pages?status=draft');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [notifResp, adminsResp] = await Promise.all([
        api.getAdminNotifications(user?.userId),
        isSuperAdmin ? api.getAdminAccounts().catch(() => ({ admins: [] })) : Promise.resolve({ admins: [] }),
      ]);
      setInbox(notifResp?.notifications || []);
      setAssignedTasks(notifResp?.assigned_tasks || []);
      if (Array.isArray((adminsResp as any)?.admins)) {
        setAdminUsers((adminsResp as any).admins);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [user?.userId]);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const resp = await api.assignAdminWork({
        title: title.trim(),
        description: description.trim(),
        target_route: targetRoute.trim() || '/',
        priority,
        assigned_to_id: assignToId,
        assigned_by_id: user?.userId,
      });
      if (resp?.status) {
        setFeedback({ type: 'success', text: 'Work assigned and notification sent!' });
        setTitle('');
        setDescription('');
        setShowAssignForm(false);
        window.dispatchEvent(new Event('admin-notifications-updated'));
        await fetchAll();
      } else {
        setFeedback({ type: 'error', text: resp?.error || 'Failed to assign work.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId: string, status: 'pending' | 'in_progress' | 'completed') => {
    await api.updateAdminNotification(taskId, { status, is_read: true });
    window.dispatchEvent(new Event('admin-notifications-updated'));
    await fetchAll();
  };

  const handleGoToWork = async (item: AdminNotificationItem) => {
    if (!item.is_read) {
      await api.updateAdminNotification(item.task_id, { is_read: true });
      window.dispatchEvent(new Event('admin-notifications-updated'));
    }
    navigate(item.target_route || '/');
  };

  const handleDelete = async (taskId: string) => {
    if (!window.confirm('Delete this assigned work notification?')) return;
    await api.deleteAdminNotification(taskId);
    window.dispatchEvent(new Event('admin-notifications-updated'));
    await fetchAll();
  };

  const activeList = activeTab === 'inbox' ? inbox : assignedTasks;
  const filteredList = useMemo(() => {
    return activeList.filter((item) => {
      if (statusFilter === 'unread') return !item.is_read;
      if (statusFilter === 'all') return true;
      return item.status === statusFilter;
    });
  }, [activeList, statusFilter]);

  const unreadCount = inbox.filter((i) => !i.is_read).length;

  return (
    <div style={{ minWidth: 0, maxWidth: '100%' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 className="page-title">Notifications &amp; Work Assignments</h1>
            {unreadCount > 0 && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: 'rgba(59, 130, 246, 0.16)',
                  color: '#60a5fa',
                }}
              >
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="page-subtitle">
            View tasks assigned to you, jump directly to target admin pages, and track completion
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchAll} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
          {unreadCount > 0 && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                await api.markAllAdminNotificationsRead(user?.userId);
                window.dispatchEvent(new Event('admin-notifications-updated'));
                await fetchAll();
              }}
            >
              <CheckCircle2 size={14} />
              <span>Mark All Read</span>
            </button>
          )}
          {isSuperAdmin && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowAssignForm((prev) => !prev)}
            >
              <Plus size={15} />
              <span>{showAssignForm ? 'Close Form' : 'Assign Work to Admin'}</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className="card"
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderLeft: `4px solid ${feedback.type === 'success' ? '#22c55e' : '#ef4444'}`,
            color: feedback.type === 'success' ? '#4ade80' : '#f87171',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* Super Admin Work Assignment Panel */}
      {isSuperAdmin && showAssignForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserCheck size={18} color="#3b82f6" />
              <h2 className="card-title" style={{ margin: 0 }}>Assign Work to Admin</h2>
            </div>
          </div>
          <form onSubmit={handleAssignSubmit} style={{ display: 'grid', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div>
                <label className="form-label">Assign To Admin</label>
                <select className="form-select" value={assignToId} onChange={(e) => setAssignToId(e.target.value)}>
                  <option value="all">All Admins (Broadcast)</option>
                  {adminUsers.map((adm) => (
                    <option key={adm.user_id} value={adm.user_id}>
                      {adm.name} ({adm.admin_role || 'Admin'}) — {adm.email}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Priority</label>
                <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value as any)}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div>
                <label className="form-label">Work Title *</label>
                <input
                  type="text"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Publish Cyber Security draft pages"
                  required
                />
              </div>
              <div>
                <label className="form-label">Target Page Route</label>
                <select
                  className="form-select"
                  value={QUICK_WORK_PAGES.some((p) => p.route === targetRoute) ? targetRoute : '__custom__'}
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') setTargetRoute(e.target.value);
                  }}
                >
                  {QUICK_WORK_PAGES.map((p) => (
                    <option key={p.route} value={p.route}>
                      {p.label} ({p.route})
                    </option>
                  ))}
                  <option value="__custom__">Custom Route...</option>
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Target Path (Editable)</label>
              <input
                type="text"
                className="form-input"
                value={targetRoute}
                onChange={(e) => setTargetRoute(e.target.value)}
                placeholder="/skiltrix/cms/pages"
                style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}
              />
            </div>

            <div>
              <label className="form-label">Instructions / Notes</label>
              <textarea
                className="form-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what needs to be done on that page..."
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAssignForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                <Send size={14} />
                <span>{submitting ? 'Assigning...' : 'Send Work Notification'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs & Status Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn btn-sm ${activeTab === 'inbox' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('inbox')}
          >
            <Bell size={14} />
            <span>My Inbox ({inbox.length})</span>
          </button>
          {isSuperAdmin && (
            <button
              className={`btn btn-sm ${activeTab === 'assigned' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('assigned')}
            >
              <UserCheck size={14} />
              <span>Assigned by You ({assignedTasks.length})</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {(['all', 'unread', 'pending', 'in_progress', 'completed'] as const).map((s) => (
            <button
              key={s}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(s)}
              style={{ textTransform: 'capitalize' }}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications / Work List */}
      {loading ? (
        <LoadingSpinner message="Loading notifications and work assignments..." />
      ) : filteredList.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No notifications or assigned tasks match this view.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {filteredList.map((item) => {
            const isCompleted = item.status === 'completed';
            const isInProgress = item.status === 'in_progress';
            const isUrgent = item.priority === 'urgent' || item.priority === 'high';

            return (
              <div
                key={item.task_id}
                className="card"
                style={{
                  marginBottom: 0,
                  padding: '1rem 1.2rem',
                  borderLeft: `4px solid ${
                    isCompleted ? '#22c55e' : isUrgent ? '#ef4444' : !item.is_read ? '#3b82f6' : 'var(--border-color)'
                  }`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {!item.is_read && (
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }} />
                      )}
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {item.title}
                      </h3>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: isUrgent ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.14)',
                          color: isUrgent ? '#f87171' : '#60a5fa',
                        }}
                      >
                        {item.priority}
                      </span>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          textTransform: 'capitalize',
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: isCompleted
                            ? 'rgba(34, 197, 94, 0.15)'
                            : isInProgress
                            ? 'rgba(234, 179, 8, 0.15)'
                            : 'rgba(148, 163, 184, 0.15)',
                          color: isCompleted ? '#4ade80' : isInProgress ? '#facc15' : '#cbd5e1',
                        }}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>

                    {item.description && (
                      <p style={{ margin: '6px 0 8px', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {item.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Assigned by: <strong style={{ color: 'var(--text-main)' }}>{item.assigned_by_name}</strong></span>
                      <span>To: <strong style={{ color: 'var(--text-main)' }}>{item.assigned_to_name}</strong></span>
                      <span style={{ fontFamily: 'monospace', color: '#38bdf8' }}>Page: {item.target_route}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> {item.created_at}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleGoToWork(item)}
                    >
                      <span>Go to Page</span>
                      <ArrowRight size={14} />
                    </button>

                    {item.status === 'pending' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStatusChange(item.task_id, 'in_progress')}
                      >
                        <Play size={13} />
                        <span>Start</span>
                      </button>
                    )}

                    {item.status !== 'completed' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStatusChange(item.task_id, 'completed')}
                        style={{ color: '#4ade80', borderColor: 'rgba(34, 197, 94, 0.35)' }}
                      >
                        <CheckCircle2 size={13} />
                        <span>Complete</span>
                      </button>
                    )}

                    {isSuperAdmin && (
                      <button
                        type="button"
                        className="action-btn delete"
                        title="Delete Assignment"
                        onClick={() => handleDelete(item.task_id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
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

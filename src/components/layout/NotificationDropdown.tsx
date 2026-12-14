import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, AlertTriangle, Info, X, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';

export interface AdminNotificationItem {
  task_id: string;
  title: string;
  description: string;
  target_route: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed';
  is_read: boolean;
  assigned_by_id: string | null;
  assigned_by_name: string;
  assigned_to_id: string | null;
  assigned_to_name: string;
  created_at: string;
  updated_at: string;
}

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AdminNotificationItem[];
  unreadCount: number;
  userId?: string;
  onRefresh: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  userId,
  onRefresh,
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleOpenTask = async (item: AdminNotificationItem) => {
    if (!item.is_read) {
      await api.updateAdminNotification(item.task_id, { is_read: true });
      window.dispatchEvent(new Event('admin-notifications-updated'));
      onRefresh();
    }
    onClose();
    navigate(item.target_route || '/notifications');
  };

  const handleMarkAllRead = async () => {
    await api.markAllAdminNotificationsRead(userId);
    window.dispatchEvent(new Event('admin-notifications-updated'));
    onRefresh();
  };

  return (
    <div className="dropdown-menu" onClick={(e) => e.stopPropagation()} style={{ width: '360px', maxWidth: '92vw' }}>
      <div className="dropdown-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={18} />
          <span>Notifications ({unreadCount} unread)</span>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '1.5rem 1rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            No notifications or assigned tasks yet.
          </div>
        ) : (
          notifications.slice(0, 12).map((n) => {
            const isCompleted = n.status === 'completed';
            const isUrgent = n.priority === 'urgent' || n.priority === 'high';
            return (
              <div
                key={n.task_id}
                className="dropdown-item"
                onClick={() => handleOpenTask(n)}
                style={{
                  cursor: 'pointer',
                  background: !n.is_read ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
                  borderLeft: !n.is_read ? '3px solid #3b82f6' : '3px solid transparent',
                }}
              >
                <div style={{ flexShrink: 0, marginTop: '2px' }}>
                  {isCompleted ? (
                    <CheckCircle2 size={18} color="var(--success)" />
                  ) : isUrgent ? (
                    <AlertTriangle size={18} color="var(--warning)" />
                  ) : (
                    <Info size={18} color="var(--primary)" />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.84rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {n.title}
                    </div>
                    <span
                      style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '1px 6px',
                        borderRadius: '999px',
                        background: isUrgent ? 'rgba(239, 68, 68, 0.16)' : 'rgba(59, 130, 246, 0.15)',
                        color: isUrgent ? '#f87171' : '#60a5fa',
                        flexShrink: 0,
                      }}
                    >
                      {n.priority}
                    </span>
                  </div>
                  {n.description && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {n.description}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '5px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    <span>By {n.assigned_by_name} • {n.created_at}</span>
                    <span style={{ color: '#60a5fa', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                      Go <ArrowRight size={11} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div style={{ padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(0,0,0,0.02)', borderTop: '1px solid var(--border-color)' }}>
        {unreadCount > 0 && (
          <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleMarkAllRead}>
            Mark All As Read
          </button>
        )}
        <button
          className="btn btn-primary btn-sm"
          style={{ width: '100%' }}
          onClick={() => {
            onClose();
            navigate('/notifications');
          }}
        >
          View All Notifications &amp; Work
        </button>
      </div>
    </div>
  );
};

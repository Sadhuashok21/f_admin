import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DollarSign,
  Eye,
  CheckCircle2,
  Award,
  RefreshCw,
  Search,
  Filter,
  Loader2,
  Radio
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { PaginationBar } from '../../components/common/PaginationBar';
import { api, SfsAdReport, SfsAdReportSummary } from '../../services/api';

const PAGE_SIZE = 20;

const EVENT_TYPES = [
  'IMPRESSION',
  'PAID_EVENT',
  'REWARD_EARNED',
  'AD_LOADED',
  'AD_REQUEST',
  'MEDIATION_ATTEMPT'
];

export const SFSEarningsPage: React.FC = () => {
  const [reports, setReports] = useState<SfsAdReport[]>([]);
  const [placements, setPlacements] = useState<string[]>([]);
  const [summary, setSummary] = useState<SfsAdReportSummary>({
    total_records: 0,
    total_impressions: 0,
    total_paid_events: 0,
    total_rewards: 0,
    total_revenue: '0.000000',
    currency: 'USD'
  });
  const [loading, setLoading] = useState(true);
  const [eventFilter, setEventFilter] = useState('');
  const [placementFilter, setPlacementFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getSfsAdReports({
        event_type: eventFilter || undefined,
        placement: placementFilter || undefined,
        search: searchQuery.trim() || undefined,
        page: currentPage,
        page_size: PAGE_SIZE
      });
      if (res?.status) {
        setReports(res.reports || []);
        if (res.summary) setSummary(res.summary);
        if (Array.isArray(res.placements)) setPlacements(res.placements);
      } else {
        setReports([]);
      }
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [eventFilter, placementFilter, searchQuery, currentPage]);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, eventFilter, placementFilter]);

  const formatRevenue = (val: string, currency = 'USD') => {
    const num = Number(val || 0);
    if (Number.isNaN(num)) return `0.000000 ${currency}`;
    return `$${num.toFixed(6)} ${currency}`;
  };

  const getEventBadgeStyle = (eventType: string): React.CSSProperties => {
    switch (eventType) {
      case 'PAID_EVENT':
        return { background: 'rgba(34, 197, 94, 0.14)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.3)' };
      case 'REWARD_EARNED':
        return { background: 'rgba(168, 85, 247, 0.14)', color: '#a855f7', border: '1px solid rgba(168, 85, 247, 0.3)' };
      case 'IMPRESSION':
        return { background: 'rgba(59, 130, 246, 0.14)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)' };
      case 'AD_LOADED':
        return { background: 'rgba(14, 165, 233, 0.14)', color: '#0ea5e9', border: '1px solid rgba(14, 165, 233, 0.3)' };
      default:
        return { background: 'rgba(148, 163, 184, 0.14)', color: 'var(--text-muted)', border: '1px solid var(--border-color)' };
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">SFS Earnings & Ad Reports</h1>
          <p className="page-subtitle">
            Live Google Mobile Ads & AdMob mediation reports, impressions, paid events, and reward telemetry
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchReports} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="stats-grid">
        <StatCard
          title="Total Revenue"
          value={`$${Number(summary.total_revenue || 0).toFixed(6)}`}
          comparisonText={`${summary.currency || 'USD'} across ${summary.total_records.toLocaleString()} reports`}
          icon={<DollarSign size={20} color="#22c55e" />}
        />
        <StatCard
          title="Impressions"
          value={summary.total_impressions.toLocaleString()}
          comparisonText="Verified ad impressions served"
          icon={<Eye size={20} color="var(--primary)" />}
        />
        <StatCard
          title="Paid Events"
          value={summary.total_paid_events.toLocaleString()}
          comparisonText="Confirmed AdMob paid callbacks"
          icon={<CheckCircle2 size={20} color="var(--success)" />}
        />
        <StatCard
          title="Rewards Earned"
          value={summary.total_rewards.toLocaleString()}
          comparisonText="Completed rewarded placements"
          icon={<Award size={20} color="#a855f7" />}
        />
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              placeholder="Search by record ID, placement, network, adapter, IP, or blueprint ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', paddingLeft: '36px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={15} color="var(--text-muted)" />
            <select
              value={eventFilter}
              onChange={e => setEventFilter(e.target.value)}
              style={{ minWidth: '165px' }}
            >
              <option value="">All Events</option>
              {EVENT_TYPES.map(ev => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>

          <select
            value={placementFilter}
            onChange={e => setPlacementFilter(e.target.value)}
            style={{ minWidth: '165px' }}
          >
            <option value="">All Placements</option>
            {placements.map(pl => (
              <option key={pl} value={pl}>{pl}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports Table / Responsive Cards */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="card-header" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 className="card-title">
              Ad Serving Reports ({summary.total_records.toLocaleString()})
            </h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Showing all mediation, impression, paid event, and reward callbacks
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Responsive Card List */}
        <div className="sfs-reports-mobile">
          <style>{`
            .sfs-reports-mobile { display: none; }
            .sfs-reports-desktop { display: block; width: 100%; overflow-x: auto; }
            @media (max-width: 1024px) {
              .sfs-reports-mobile { display: flex; flex-direction: column; gap: 10px; padding: 12px; }
              .sfs-reports-desktop { display: none; }
            }
          `}</style>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <Loader2 size={18} className="animate-spin" style={{ display: 'inline-block', marginRight: '8px', verticalAlign: 'middle' }} />
              Loading ad serving reports...
            </div>
          ) : reports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No ad serving reports found matching your filters.
            </div>
          ) : (
            reports.map(r => {
              const revNum = Number(r.revenue || 0);
              return (
                <div
                  key={`m-${r.report_id}`}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    padding: '12px',
                    background: 'var(--bg-secondary, rgba(15,23,42,0.35))',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                        Record #{r.record_id || '—'}
                      </span>
                      <span style={{ marginLeft: '8px', fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {r.report_id}
                      </span>
                    </div>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        ...getEventBadgeStyle(r.event_type)
                      }}
                    >
                      {r.event_type}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', fontSize: '0.78rem' }}>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Placement & Format</div>
                      <div style={{ fontWeight: 600 }}>{r.placement || '—'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{r.ad_format || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Network</div>
                      <div style={{ fontWeight: 600 }}>{r.serving_network || r.ad_source_name || '—'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{r.mediation || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Revenue</div>
                      <div style={{ fontWeight: 700, color: revNum > 0 ? '#22c55e' : 'var(--text-muted)' }}>
                        {formatRevenue(r.revenue, r.currency || 'USD')}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Recorded At</div>
                      <div>{r.created_at || '—'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', wordBreak: 'break-all' }}>
                        {r.ip || '—'} {r.app_version ? `• ${r.app_version}` : ''}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Responsive Table */}
        <div className="table-container sfs-reports-desktop">
          <table style={{ width: '100%', tableLayout: 'auto' }}>
            <thead>
              <tr>
                <th>Record / Report</th>
                <th>Event</th>
                <th>Placement & Format</th>
                <th>Network & Mediation</th>
                <th>Signals</th>
                <th>Revenue</th>
                <th>Latency / Status</th>
                <th>Recorded At</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    <Loader2 size={20} className="animate-spin" style={{ display: 'inline-block', marginRight: '8px', verticalAlign: 'middle' }} />
                    Loading ad serving reports...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    <Radio size={20} style={{ display: 'inline-block', marginRight: '8px', verticalAlign: 'middle', opacity: 0.6 }} />
                    No ad serving reports found matching your filters.
                  </td>
                </tr>
              ) : (
                reports.map(r => {
                  const revNum = Number(r.revenue || 0);
                  return (
                    <tr key={r.report_id}>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-main)' }}>
                          Record #{r.record_id || '—'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                          {r.report_id}
                        </div>
                        {r.bp_id && (
                          <div style={{ fontSize: '0.73rem', color: 'var(--primary)' }}>
                            BP: {r.bp_id}
                          </div>
                        )}
                      </td>

                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            ...getEventBadgeStyle(r.event_type)
                          }}
                        >
                          {r.event_type}
                        </span>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{r.placement || '—'}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {r.ad_format || '—'} {r.request_sdk ? `• ${r.request_sdk}` : ''}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.83rem' }}>
                          {r.serving_network || r.ad_source_name || '—'}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {r.mediation || '—'}
                        </div>
                        {r.adapter_class && (
                          <div
                            style={{
                              fontSize: '0.7rem',
                              color: 'var(--text-muted)',
                              maxWidth: '220px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                            title={r.adapter_class}
                          >
                            {r.adapter_class}
                          </div>
                        )}
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', maxWidth: '170px' }}>
                          {r.ad_loaded && (
                            <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(14,165,233,0.12)', color: '#0ea5e9', fontWeight: 600 }}>
                              Loaded
                            </span>
                          )}
                          {r.impression && (
                            <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(59,130,246,0.12)', color: '#3b82f6', fontWeight: 600 }}>
                              Impression
                            </span>
                          )}
                          {r.paid_event && (
                            <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(34,197,94,0.12)', color: '#22c55e', fontWeight: 600 }}>
                              Paid
                            </span>
                          )}
                          {r.reward_earned && (
                            <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(168,85,247,0.12)', color: '#a855f7', fontWeight: 600 }}>
                              Reward
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            color: revNum > 0 ? '#22c55e' : 'var(--text-muted)'
                          }}
                        >
                          {formatRevenue(r.revenue, r.currency || 'USD')}
                        </span>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                          {r.status || '—'}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                          {r.latency_ms !== null ? `${r.latency_ms}ms` : '—'} • {r.attempts || 1} attempt{(r.attempts || 1) > 1 ? 's' : ''}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{r.created_at || '—'}</div>
                        <div
                          style={{
                            fontSize: '0.71rem',
                            color: 'var(--text-muted)',
                            maxWidth: '165px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          title={`${r.ip || '—'}${r.app_version ? ` • ${r.app_version}` : ''}`}
                        >
                          {r.ip || '—'} {r.app_version ? `• ${r.app_version}` : ''}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          currentPage={currentPage}
          totalItems={summary.total_records}
          itemsPerPage={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="reports"
        />
      </div>
    </div>
  );
};

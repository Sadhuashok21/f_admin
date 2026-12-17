import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Download, Heart, Share2, Plus, Edit2, Trash2, ExternalLink, RefreshCw, Loader2, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { api, SfsAdReportSummary } from '../../services/api';
import { Blueprint, BlueprintCategory } from '../../types';
import { getSfsImageUrl } from '../../utils/cdn';

const toDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatAnalyticsDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, options);

export const SFSOverviewPage: React.FC = () => {
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);
  const [categories, setCategories] = useState<BlueprintCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    views: 0,
    downloads: 0,
    likes: 0,
    shares: 0,
    totalBlueprints: 0,
    totalCategories: 0
  });
  const [adSummary, setAdSummary] = useState<SfsAdReportSummary>({
    total_records: 0,
    total_impressions: 0,
    total_paid_events: 0,
    total_rewards: 0,
    total_revenue: '0.000000',
    currency: 'USD'
  });

  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return toDateInputValue(date);
  });
  const [endDate, setEndDate] = useState(() => toDateInputValue(new Date()));
  const [chartPoints, setChartPoints] = useState<
    { date: string; activities: number; errors: number }[]
  >([]);
  const [analyticsMessage, setAnalyticsMessage] = useState('Loading daily analytics…');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setAnalyticsMessage('Loading daily analytics…');
    try {
      const [dashStats, bpList, catList, analyticsRes, adReportsRes] = await Promise.all([
        api.getDashboardStats(),
        api.getBlueprints({ limit: 10 }),
        api.getCategories(),
        api.getDashboardAnalytics({ startDate, endDate }),
        api.getSfsAdReports({ limit: 1 })
      ]);

      if (dashStats && dashStats.stats) {
        setStats({
          views: dashStats.stats.total_views || 0,
          downloads: dashStats.stats.total_downloads || 0,
          likes: dashStats.stats.total_likes || 0,
          shares: dashStats.stats.total_shares || 0,
          totalBlueprints: dashStats.stats.total_blueprints || bpList.length,
          totalCategories: dashStats.stats.total_categories || catList.length
        });
      }

      if (adReportsRes?.status && adReportsRes.summary) {
        setAdSummary(adReportsRes.summary);
      }

      setBlueprints(bpList || []);
      setCategories(catList || []);
      setChartPoints(analyticsRes.status ? analyticsRes.daily : []);
      setAnalyticsMessage(
        analyticsRes.status ? '' : 'Daily analytics are unavailable. Check the API and sync again.'
      );
    } catch {
      setBlueprints([]);
      setCategories([]);
      setChartPoints([]);
      setAnalyticsMessage('Daily analytics could not be loaded. Check the API and sync again.');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const maxVal = Math.max(...chartPoints.map(point => Math.max(point.activities, point.errors)), 10);

  const handleDelete = async (bpId: string) => {
    if (window.confirm('Are you sure you want to delete this blueprint?')) {
      try {
        await api.deleteBlueprint(bpId);
        setBlueprints(prev => prev.filter(b => b.bp_id !== bpId));
      } catch (err) {
        alert('Failed to delete blueprint.');
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Spaceflight Simulator (SFS)</h1>
          <p className="page-subtitle">SFS Community rocket blueprints, custom planets, and creator metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchData} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <Link to="/sfs/earnings" className="btn btn-secondary btn-sm">
            <DollarSign size={14} color="#22c55e" />
            <span>Earnings (${Number(adSummary.total_revenue || 0).toFixed(4)})</span>
          </Link>
          <Link to="/sfs/upload_bp" className="btn btn-primary btn-sm">
            <Plus size={16} />
            <span>Upload Blueprint</span>
          </Link>
          <Link to="/sfs/upload_category" className="btn btn-secondary btn-sm">
            <span>New Category</span>
          </Link>
        </div>
      </div>

      {/* Top Stat Boxes matching sfs.html .top_boxes */}
      <div className="stats-grid">
        <StatCard
          title="Total Views"
          value={stats.views.toLocaleString()}
          trend="35.65"
          trendDirection="up"
          comparisonText="Across all community builds"
          icon={<Eye size={20} color="var(--primary)" />}
        />
        <StatCard
          title="Total Downloads"
          value={stats.downloads.toLocaleString()}
          trend="28.40"
          trendDirection="up"
          comparisonText="Live player rocket imports"
          icon={<Download size={20} color="var(--success)" />}
        />
        <StatCard
          title="Total Likes"
          value={stats.likes.toLocaleString()}
          trend="14.15"
          trendDirection="up"
          comparisonText="Community player endorsements"
          icon={<Heart size={20} color="#ec4899" />}
        />
        <StatCard
          title="Total Shares"
          value={stats.shares.toLocaleString()}
          trend="4.20"
          trendDirection="down"
          comparisonText="Social & sharing link clicks"
          icon={<Share2 size={20} color="var(--warning)" />}
        />
        <Link to="/sfs/earnings" style={{ textDecoration: 'none', color: 'inherit' }}>
          <StatCard
            title="Ad Earnings (USD)"
            value={`$${Number(adSummary.total_revenue || 0).toFixed(6)}`}
            comparisonText={`${adSummary.total_impressions.toLocaleString()} impressions • ${adSummary.total_paid_events.toLocaleString()} paid`}
            icon={<DollarSign size={20} color="#22c55e" />}
          />
        </Link>
      </div>

      {/* Date Filter & Analytics Chart Section */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendingUp size={20} color="var(--primary)" />
            <h2 className="card-title">Daily Activity & Errors</h2>
          </div>
          <div className="date-filter-group">
            <Calendar size={16} color="var(--text-muted)" />
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={e => setStartDate(e.target.value)}
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.85rem' }}
            />
            <span style={{ color: 'var(--text-muted)' }}>to</span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={e => setEndDate(e.target.value)}
              style={{ padding: '0.3rem 0.5rem', fontSize: '0.85rem' }}
            />
          </div>
        </div>

        {/* Legend & Hover Instruction */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', padding: '0.25rem 0', marginBottom: '0.75rem', fontSize: '0.82rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)', fontWeight: 600 }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#22c55e' }} />
              Activities
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)', fontWeight: 600 }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#ef4444' }} />
              Errors
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Hover or tap any day to inspect recorded counts
          </span>
        </div>

        {/* SVG Visualizer Chart with Interactive Hover */}
        <div
          style={{ height: '240px', width: '100%', position: 'relative', marginTop: '0.5rem' }}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <svg style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="activitiesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#15803d" stopOpacity="0.75" />
              </linearGradient>
              <linearGradient id="activitiesGradHover" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ade80" stopOpacity="1" />
                <stop offset="100%" stopColor="#16a34a" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="errorsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.75" />
              </linearGradient>
              <linearGradient id="errorsGradHover" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f87171" stopOpacity="1" />
                <stop offset="100%" stopColor="#dc2626" stopOpacity="0.95" />
              </linearGradient>
              <filter id="barGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#22c55e" floodOpacity="0.3" />
              </filter>
            </defs>

            <line x1="0" y1="20" x2="100%" y2="20" stroke="var(--border-color)" strokeDasharray="4" opacity="0.6" />
            <line x1="0" y1="80" x2="100%" y2="80" stroke="var(--border-color)" strokeDasharray="4" opacity="0.6" />
            <line x1="0" y1="140" x2="100%" y2="140" stroke="var(--border-color)" strokeDasharray="4" opacity="0.6" />
            <line x1="0" y1="200" x2="100%" y2="200" stroke="var(--border-color)" />

            <text x="0" y="24" fontSize="10" fill="var(--text-muted)" opacity="0.75">{maxVal}</text>
            <text x="0" y="84" fontSize="10" fill="var(--text-muted)" opacity="0.75">{Math.round(maxVal * 0.66)}</text>
            <text x="0" y="144" fontSize="10" fill="var(--text-muted)" opacity="0.75">{Math.round(maxVal * 0.33)}</text>

            {chartPoints.map((p, idx) => {
              const xPercent = chartPoints.length === 1 ? 50 : (idx / (chartPoints.length - 1)) * 82 + 9;
              const barHeightActivities = p.activities > 0
                ? Math.min(170, (p.activities / maxVal) * 160 + 10)
                : 0;
              const yPosActivities = 200 - barHeightActivities;

              const barHeightErrors = p.errors > 0
                ? Math.min(170, (p.errors / maxVal) * 160 + 10)
                : 0;
              const yPosErrors = 200 - barHeightErrors;

              const isHovered = hoveredIdx === idx;
              const slotWidth = chartPoints.length === 1 ? 20 : 84 / Math.max(chartPoints.length, 1);
              const barWidth = Math.min(2.8, Math.max(0.45, slotWidth * 0.38));
              const gap = Math.min(0.35, slotWidth * 0.06);
              const hitWidth = Math.max(barWidth * 2 + gap * 2, Math.min(11, slotWidth));
              const labelStep = chartPoints.length <= 10 ? 1 : Math.ceil(chartPoints.length / 8);
              const showXLabel = idx % labelStep === 0 || idx === chartPoints.length - 1;
              const showPeakNumber = chartPoints.length <= 14 || isHovered;
              const xLabelText = chartPoints.length <= 10
                ? formatAnalyticsDate(p.date, { weekday: 'short', day: 'numeric' })
                : formatAnalyticsDate(p.date, { month: 'short', day: 'numeric' });

              return (
                <g key={p.date}>
                  <rect
                    x={`${xPercent - hitWidth / 2}%`}
                    y="10"
                    width={`${hitWidth}%`}
                    height="190"
                    rx="6"
                    fill={isHovered ? 'rgba(59, 130, 246, 0.08)' : 'transparent'}
                    style={{ transition: 'fill 0.2s ease' }}
                  />

                  {isHovered && (
                    <line
                      x1={`${xPercent}%`}
                      y1="15"
                      x2={`${xPercent}%`}
                      y2="200"
                      stroke="var(--primary)"
                      strokeDasharray="3 3"
                      strokeWidth="1.5"
                      opacity="0.5"
                    />
                  )}

                  <rect
                    x={`${xPercent - barWidth - gap / 2}%`}
                    y={yPosActivities}
                    width={`${barWidth}%`}
                    height={barHeightActivities}
                    rx="3"
                    fill={isHovered ? 'url(#activitiesGradHover)' : 'url(#activitiesGrad)'}
                    filter={isHovered ? 'url(#barGlow)' : undefined}
                    style={{
                      transition: 'y 0.2s ease, height 0.2s ease, fill 0.2s ease',
                      cursor: 'pointer'
                    }}
                  />

                  <rect
                    x={`${xPercent + gap / 2}%`}
                    y={yPosErrors}
                    width={`${barWidth}%`}
                    height={barHeightErrors}
                    rx="3"
                    fill={isHovered ? 'url(#errorsGradHover)' : 'url(#errorsGrad)'}
                    style={{
                      transition: 'y 0.2s ease, height 0.2s ease, fill 0.2s ease',
                      cursor: 'pointer'
                    }}
                  />

                  {isHovered && (
                    <>
                      <circle
                        cx={`${xPercent - barWidth / 2 - gap / 2}%`}
                        cy={yPosActivities}
                        r="4"
                        fill="#4ade80"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <circle
                        cx={`${xPercent + barWidth / 2 + gap / 2}%`}
                        cy={yPosErrors}
                        r="4"
                        fill="#f87171"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </>
                  )}

                  {showXLabel && (
                    <text
                      x={`${xPercent}%`}
                      y="218"
                      fontSize="11"
                      fill={isHovered ? '#22c55e' : 'var(--text-muted)'}
                      fontWeight={isHovered ? '700' : '500'}
                      textAnchor="middle"
                      style={{ transition: 'fill 0.2s ease, font-weight 0.2s ease' }}
                    >
                      {xLabelText}
                    </text>
                  )}

                  {showPeakNumber && (
                    <text
                      x={`${xPercent}%`}
                      y={Math.min(yPosActivities, yPosErrors) - 8}
                      fontSize={isHovered ? '11' : '10'}
                      fill={isHovered ? '#22c55e' : 'var(--text-main)'}
                      fontWeight={isHovered ? '800' : '600'}
                      textAnchor="middle"
                      style={{ transition: 'fill 0.2s ease' }}
                    >
                      {p.activities}
                    </text>
                  )}

                  <rect
                    x={`${xPercent - hitWidth / 2}%`}
                    y="0"
                    width={`${hitWidth}%`}
                    height="235"
                    fill="transparent"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onTouchStart={() => setHoveredIdx(idx)}
                  />
                </g>
              );
            })}
          </svg>

          {analyticsMessage && (
            <div
              role="status"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
                textAlign: 'center',
                background: 'var(--bg-card)',
                borderRadius: '8px'
              }}
            >
              {loading ? 'Loading daily analytics…' : analyticsMessage}
            </div>
          )}

          {hoveredIdx !== null && chartPoints[hoveredIdx] && (() => {
            const p = chartPoints[hoveredIdx];
            const xPercent = chartPoints.length === 1 ? 50 : (hoveredIdx / (chartPoints.length - 1)) * 82 + 9;
            const barHeightActivities = Math.min(170, (p.activities / maxVal) * 160 + 10);
            const yPosActivities = 200 - barHeightActivities;

            let transformAlign = 'translate(-50%, -105%)';
            if (hoveredIdx === 0) transformAlign = 'translate(-10%, -105%)';
            else if (hoveredIdx === chartPoints.length - 1) transformAlign = 'translate(-90%, -105%)';

            return (
              <div
                style={{
                  position: 'absolute',
                  left: `${xPercent}%`,
                  top: `${Math.max(16, yPosActivities - 10)}px`,
                  transform: transformAlign,
                  pointerEvents: 'none',
                  zIndex: 50,
                  minWidth: '185px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '0.75rem 0.95rem',
                  boxShadow: '0 10px 25px -4px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.15)',
                  backdropFilter: 'blur(10px)',
                  transition: 'top 0.15s ease-out, left 0.15s ease-out'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem', marginBottom: '0.45rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                    {formatAnalyticsDate(p.date, { weekday: 'long', month: 'short', day: 'numeric' })}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Daily totals</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e' }} />
                      Activities:
                    </span>
                    <span style={{ fontWeight: 700, color: '#22c55e' }}>{p.activities.toLocaleString()}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }} />
                      Errors:
                    </span>
                    <span style={{ fontWeight: 700, color: '#dc2626' }}>{p.errors.toLocaleString()}</span>
                  </div>

                  <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.35rem', marginTop: '2px', display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    <span>Selected date:</span>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {formatAnalyticsDate(p.date, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* SFS Categories Overview */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Categories Overview ({categories.length} Total)</h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Live categories configured in database
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link to="/sfs/categories" className="btn btn-secondary btn-sm">
              <span>Manage All</span>
            </Link>
            <Link to="/sfs/upload_category" className="btn btn-primary btn-sm">
              <Plus size={14} />
              <span>Create Category</span>
            </Link>
          </div>
        </div>

        <div className="table-responsive">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <Loader2 className="animate-spin" size={20} style={{ marginRight: '8px' }} />
              <span>Loading categories...</span>
            </div>
          ) : (
            <table className="custom-table category_con">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'center' }}>Blueprints</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '56px',
                            height: '42px',
                            borderRadius: '8px',
                            background: 'radial-gradient(circle, rgba(59,130,246,0.14), rgba(15,23,42,0.85))',
                            border: '1px solid var(--border-color)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={getSfsImageUrl(cat.bp_img)}
                            alt={cat.bp_name}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                          />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{cat.bp_name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            ID: {String(cat.id).slice(0, 8)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ maxWidth: '420px' }}>
                      <div
                        title={cat.bp_para || ''}
                        style={{
                          color: 'var(--text-muted)',
                          fontSize: '0.82rem',
                          lineHeight: 1.45,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {cat.bp_para || 'No description provided.'}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 9px',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          background: 'rgba(56, 189, 248, 0.12)',
                          color: '#38bdf8',
                        }}
                      >
                        {(cat as any).blueprint_count ?? 0}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge badge-${cat.status}`}>
                        {cat.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to={`/sfs/upload_category?edit=${cat.id}`}
                        className="btn btn-secondary btn-sm"
                        title="Edit Category"
                        style={{ padding: '0.28rem 0.6rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Recent Blueprints Table matching sfs.html .blueprints */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Blueprints ({stats.totalBlueprints || blueprints.length} In Database)</h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Latest submissions from the community</div>
          </div>
          <Link to="/sfs/blueprints" className="btn btn-secondary btn-sm">
            View All Blueprints
          </Link>
        </div>

        <div className="table-responsive">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <Loader2 className="animate-spin" size={20} style={{ marginRight: '8px' }} />
              <span>Loading blueprints...</span>
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Blueprint</th>
                  <th style={{ textAlign: 'center' }}>Views</th>
                  <th style={{ textAlign: 'center' }}>Downloads</th>
                  <th style={{ textAlign: 'center' }}>Likes</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {blueprints.map(bp => (
                  <tr key={bp.bp_id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={getSfsImageUrl(bp.image)}
                          alt={bp.name}
                          className="blueprint_img"
                          style={{ width: '64px', height: '44px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{bp.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            by {bp.user?.name || 'Community'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{bp.views.toLocaleString()}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{bp.downloads.toLocaleString()}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{bp.likes.toLocaleString()}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge badge-${bp.status}`}>{bp.status}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <Link to={`/sfs/edit_bp?bp_id=${bp.bp_id}`} className="action-btn edit" title="Edit Blueprint">
                          <Edit2 size={16} />
                        </Link>
                        <button
                          className="action-btn delete"
                          onClick={() => handleDelete(bp.bp_id)}
                          title="Delete Blueprint"
                        >
                          <Trash2 size={16} />
                        </button>
                        {bp.sfs_link && bp.sfs_link !== 'none' && (
                          <a
                            href={bp.sfs_link}
                            target="_blank"
                            rel="noreferrer"
                            className="action-btn"
                            title="Open Sharing Link"
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

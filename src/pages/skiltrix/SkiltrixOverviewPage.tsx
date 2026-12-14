import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  BookOpen,
  Building2,
  Film,
  Languages,
  Users,
  FileCheck,
  RefreshCw,
  TrendingUp,
  Globe,
  Clock,
  Eye,
  Calendar,
  Activity,
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { api } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const toIsoDate = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const SkiltrixOverviewPage: React.FC = () => {
  const [stats, setStats] = useState({
    internships: 0,
    courses: 0,
    companies: 0,
    languages: 0,
    videos: 0,
    submissions: 0,
  });
  const [loading, setLoading] = useState(true);

  const [endDate, setEndDate] = useState<string>(() => toIsoDate(new Date()));
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return toIsoDate(d);
  });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<{
    summary: { total_visits: number; unique_users: number; unique_pages: number; visits_today: number };
    daily_timeline: Array<{ date: string; visits: number; unique_users: number }>;
    top_pages: Array<{ page: string; visits: number; unique_users: number; last_visited: string }>;
    recent_timeline: Array<{
      id: number;
      page: string;
      activity_id: string;
      user: string;
      user_id: string | null;
      ip: string;
      utm_source: string;
      time: string;
    }>;
  }>({
    summary: { total_visits: 0, unique_users: 0, unique_pages: 0, visits_today: 0 },
    daily_timeline: [],
    top_pages: [],
    recent_timeline: [],
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsData, analyticsData] = await Promise.all([
        api.getSkiltrixStats(),
        api.getSkiltrixActivityAnalytics({ start_date: startDate, end_date: endDate }),
      ]);
      setStats(statsData);
      if (analyticsData) {
        setAnalytics({
          summary: analyticsData.summary || { total_visits: 0, unique_users: 0, unique_pages: 0, visits_today: 0 },
          daily_timeline: analyticsData.daily_timeline || [],
          top_pages: analyticsData.top_pages || [],
          recent_timeline: analyticsData.recent_timeline || [],
        });
      }
    } catch {
      // keep fallbacks
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  const timelinePoints = analytics.daily_timeline;
  const maxDailyVal = Math.max(
    ...timelinePoints.map((p) => Math.max(p.visits, p.unique_users)),
    5
  );
  const maxPageVisits = Math.max(...analytics.top_pages.map((p) => p.visits), 1);

  return (
    <div style={{ minWidth: 0, maxWidth: '100%' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">SkilTrix Education &amp; Career Hub</h1>
          <p className="page-subtitle">
            Manage tech courses, student internships, page visit telemetry, and user timelines
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchData} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <Link to="/skiltrix/internships" className="btn btn-primary btn-sm">
            <Briefcase size={16} />
            <span>Manage Internships</span>
          </Link>
          <Link to="/skiltrix/courses" className="btn btn-secondary btn-sm">
            <BookOpen size={16} />
            <span>Manage Courses</span>
          </Link>
        </div>
      </div>

      {/* SkilTrix Page Activity & Visitor Graph (Top) */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="#22c55e" />
              <h2 className="card-title" style={{ margin: 0 }}>
                SkilTrix Page Visits &amp; Unique Users Timeline
              </h2>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Daily visits vs unique users on SkilTrix (`total_activity`)
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Calendar size={15} color="var(--text-muted)" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ fontSize: '0.8rem', padding: '0.3rem 0.5rem' }}
            />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ fontSize: '0.8rem', padding: '0.3rem 0.5rem' }}
            />
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '10px',
            marginBottom: '1rem',
          }}
        >
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Page Visits</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#22c55e' }}>{analytics.summary.total_visits.toLocaleString()}</div>
          </div>
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Unique Visitors</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#3b82f6' }}>{analytics.summary.unique_users.toLocaleString()}</div>
          </div>
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(168, 85, 247, 0.08)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Pages Visited</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#a855f7' }}>{analytics.summary.unique_pages.toLocaleString()}</div>
          </div>
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(14, 165, 233, 0.08)', border: '1px solid rgba(14, 165, 233, 0.2)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Visits Today</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#38bdf8' }}>{analytics.summary.visits_today.toLocaleString()}</div>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '0.75rem', fontSize: '0.82rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#22c55e' }} />
              Total Visits
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#3b82f6' }} />
              Unique Users
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Hover any day to inspect visits &amp; unique visitors
          </span>
        </div>

        {/* Interactive SVG Chart */}
        {timelinePoints.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No SkilTrix page visits recorded in this date range yet.
          </div>
        ) : (
          <div
            style={{ height: '230px', width: '100%', position: 'relative' }}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <svg style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <defs>
                <linearGradient id="skVisitsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#15803d" stopOpacity="0.75" />
                </linearGradient>
                <linearGradient id="skUsersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.75" />
                </linearGradient>
              </defs>

              <line x1="0" y1="20" x2="100%" y2="20" stroke="var(--border-color)" strokeDasharray="4" opacity="0.5" />
              <line x1="0" y1="110" x2="100%" y2="110" stroke="var(--border-color)" strokeDasharray="4" opacity="0.5" />
              <line x1="0" y1="195" x2="100%" y2="195" stroke="var(--border-color)" />

              {timelinePoints.map((p, i) => {
                const count = timelinePoints.length;
                const slot = 100 / Math.max(count, 1);
                const xCenter = slot * i + slot / 2;
                const barHVisits = p.visits > 0 ? Math.min(165, (p.visits / maxDailyVal) * 155 + 8) : 3;
                const barHUsers = p.unique_users > 0 ? Math.min(165, (p.unique_users / maxDailyVal) * 155 + 8) : 3;
                const yVisits = 195 - barHVisits;
                const yUsers = 195 - barHUsers;
                const isHovered = hoveredIdx === i;
                const dateObj = new Date(`${p.date}T00:00:00`);
                const label = count <= 10
                  ? dateObj.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
                  : dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                return (
                  <g
                    key={p.date}
                    onMouseEnter={() => setHoveredIdx(i)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isHovered && (
                      <rect
                        x={`${Math.max(0, xCenter - slot * 0.4)}%`}
                        y="10"
                        width={`${slot * 0.8}%`}
                        height="185"
                        rx="6"
                        fill="rgba(255,255,255,0.03)"
                      />
                    )}
                    <rect
                      x={`${xCenter - Math.min(3.5, slot * 0.32)}%`}
                      y={yVisits}
                      width={`${Math.min(3.2, slot * 0.28)}%`}
                      height={barHVisits}
                      rx="4"
                      fill="url(#skVisitsGrad)"
                    />
                    <rect
                      x={`${xCenter + 0.4}%`}
                      y={yUsers}
                      width={`${Math.min(3.2, slot * 0.28)}%`}
                      height={barHUsers}
                      rx="4"
                      fill="url(#skUsersGrad)"
                    />
                    {p.visits > 0 && (
                      <text
                        x={`${xCenter}%`}
                        y={Math.min(yVisits, yUsers) - 6}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="var(--text-main)"
                      >
                        {p.visits}
                      </text>
                    )}
                    <text
                      x={`${xCenter}%`}
                      y="214"
                      textAnchor="middle"
                      fontSize="10"
                      fill={isHovered ? '#38bdf8' : 'var(--text-muted)'}
                      fontWeight={isHovered ? '700' : '500'}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredIdx !== null && timelinePoints[hoveredIdx] && (
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: `${Math.min(72, Math.max(8, (100 / Math.max(timelinePoints.length, 1)) * hoveredIdx + 4))}%`,
                  background: 'var(--card-bg)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '0.6rem 0.85rem',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  pointerEvents: 'none',
                  zIndex: 10,
                  minWidth: '170px',
                  fontSize: '0.78rem',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                  {timelinePoints[hoveredIdx].date}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#22c55e', fontWeight: 600 }}>
                  <span>Total Visits:</span>
                  <span>{timelinePoints[hoveredIdx].visits}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#3b82f6', fontWeight: 600 }}>
                  <span>Unique Users:</span>
                  <span>{timelinePoints[hoveredIdx].unique_users}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Two-Column Analytics: Top Visited Pages (Same Page Users) & Live Visit Timeline */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Page-by-Page Breakdown */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Globe size={17} color="#3b82f6" />
                <h2 className="card-title" style={{ margin: 0 }}>
                  Page-by-Page Visitor Breakdown
                </h2>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Which page is visited and how many users visit the same page
              </div>
            </div>
          </div>

          {analytics.top_pages.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No page visit breakdown available yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
              {analytics.top_pages.map((item) => {
                const pct = Math.max(4, Math.round((item.visits / maxPageVisits) * 100));
                return (
                  <div
                    key={item.page}
                    style={{
                      padding: '0.65rem 0.8rem',
                      borderRadius: '8px',
                      background: 'rgba(15, 23, 42, 0.45)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span
                        title={item.page}
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: '#e2e8f0',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.page}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: 'rgba(59, 130, 246, 0.15)',
                            color: '#60a5fa',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Users size={11} />
                          {item.unique_users} {item.unique_users === 1 ? 'user' : 'users'}
                        </span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: 'rgba(34, 197, 94, 0.15)',
                            color: '#4ade80',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Eye size={11} />
                          {item.visits} {item.visits === 1 ? 'visit' : 'visits'}
                        </span>
                      </div>
                    </div>
                    <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(148, 163, 184, 0.15)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: '999px',
                          background: 'linear-gradient(90deg, #22c55e, #3b82f6)',
                        }}
                      />
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Last visited: {item.last_visited || 'N/A'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Page Visit Timeline */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={17} color="#22c55e" />
                <h2 className="card-title" style={{ margin: 0 }}>
                  Live Page Visit Timeline
                </h2>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Recent user navigation events on SkilTrix
              </div>
            </div>
            <Link to="/logs/total-activity" className="btn btn-secondary btn-sm">
              Full Logs
            </Link>
          </div>

          {analytics.recent_timeline.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No recent SkilTrix page visits logged yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
              {analytics.recent_timeline.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '8px',
                    background: 'rgba(15, 23, 42, 0.45)',
                    borderLeft: '3px solid #22c55e',
                    borderTop: '1px solid var(--border-color)',
                    borderRight: '1px solid var(--border-color)',
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-main)' }}>
                        {ev.user}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        ({ev.ip})
                      </span>
                      {ev.utm_source && (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            padding: '1px 6px',
                            borderRadius: '999px',
                            background: 'rgba(168, 85, 247, 0.16)',
                            color: '#c084fc',
                          }}
                        >
                          utm:{ev.utm_source}
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '0.78rem',
                        color: '#38bdf8',
                        marginTop: '2px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {ev.page}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    <Clock size={12} />
                    <span>{ev.time}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Stat Cards - 6 Live Metrics */}
      {loading ? (
        <LoadingSpinner message="Retrieving SkilTrix metrics and page visit telemetry..." />
      ) : (
        <div className="stats-grid">
          <StatCard
            title="Active Internships"
            value={stats.internships}
            trend="15.2"
            trendDirection="up"
            comparisonText="Across top industry tech leaders"
            icon={<Briefcase size={20} color="var(--primary)" />}
          />
          <StatCard
            title="Available Courses"
            value={stats.courses}
            trend="22.5"
            trendDirection="up"
            comparisonText="From beginner to advanced tracks"
            icon={<BookOpen size={20} color="var(--success)" />}
          />
          <StatCard
            title="Partner Companies"
            value={stats.companies}
            trend="8.1"
            trendDirection="up"
            comparisonText="Global technology enterprise partners"
            icon={<Building2 size={20} color="#8b5cf6" />}
          />
          <StatCard
            title="Programming Languages"
            value={stats.languages}
            trend="11.4"
            trendDirection="up"
            comparisonText="Live compiler runtimes in MySQL"
            icon={<Languages size={20} color="var(--warning)" />}
          />
          <StatCard
            title="Lecture Videos"
            value={stats.videos}
            trend="18.9"
            trendDirection="up"
            comparisonText="Streamed curriculum modules"
            icon={<Film size={20} color="var(--info)" />}
          />
          <StatCard
            title="Student Submissions"
            value={stats.submissions}
            trend="14.3"
            trendDirection="up"
            comparisonText="Evaluated solutions & code tests"
            icon={<FileCheck size={20} color="#ec4899" />}
          />
        </div>
      )}

      {/* Quick Navigation Cards */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">SkilTrix Quick Modules</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          <Link to="/skiltrix/internships" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(37,99,235,0.1)', color: 'var(--primary)', borderRadius: '10px' }}>
              <Briefcase size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Internships ({stats.internships})</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Remote &amp; hybrid opportunities</div>
            </div>
          </Link>

          <Link to="/skiltrix/courses" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(22,163,74,0.1)', color: 'var(--success)', borderRadius: '10px' }}>
              <BookOpen size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Course Catalog ({stats.courses})</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Free and certified paid training</div>
            </div>
          </Link>

          <Link to="/skiltrix/companies" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(139,92,246,0.1)', color: '#8b5cf6', borderRadius: '10px' }}>
              <Building2 size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Companies Directory ({stats.companies})</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Corporate recruiters &amp; sponsors</div>
            </div>
          </Link>

          <Link to="/skiltrix/videos" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(2,132,199,0.1)', color: 'var(--info)', borderRadius: '10px' }}>
              <Film size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Lecture Videos ({stats.videos})</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tutorials &amp; chapter lessons</div>
            </div>
          </Link>

          <Link to="/skiltrix/languages" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(245,158,11,0.1)', color: 'var(--warning)', borderRadius: '10px' }}>
              <Languages size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Languages ({stats.languages})</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Compiler runtime matrix</div>
            </div>
          </Link>

          <Link to="/skiltrix/submissions" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(236,72,153,0.1)', color: '#ec4899', borderRadius: '10px' }}>
              <FileCheck size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Submissions ({stats.submissions})</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student project evaluations</div>
            </div>
          </Link>

          <Link to="/skiltrix/users" className="card" style={{ marginBottom: 0, textDecoration: 'none', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '12px', background: 'rgba(99,102,241,0.1)', color: '#6366f1', borderRadius: '10px' }}>
              <Users size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>Students &amp; Mentors</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Enrollment &amp; certifications</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrainTrack,
  MapPin,
  Layers,
  Navigation,
  Upload,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ArrowRight,
  X,
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { api } from '../../services/api';

export const TransportHubPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [stats, setStats] = useState({
    trains_count: 0,
    stations_count: 0,
    accommodations_count: 0,
    stops_count: 0,
    operating_days_count: 0,
    train_accommodations_count: 0,
  });
  const [trains, setTrains] = useState<any[]>([]);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const loadHubData = async () => {
    setLoading(true);
    try {
      const res = await api.getTransportHubRoutes();
      setTrains(res.trains || []);
      if (res.stats) {
        setStats({
          trains_count: res.stats.trains_count || 0,
          stations_count: res.stats.stations_count || 0,
          accommodations_count: res.stats.accommodations_count || 0,
          stops_count: res.stats.stops_count || 0,
          operating_days_count: res.stats.operating_days_count || 0,
          train_accommodations_count: res.stats.train_accommodations_count || 0,
        });
      }
    } catch (err: any) {
      setNotice({ type: 'err', text: err.message || 'Failed to retrieve Transport Hub data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHubData();
  }, []);

  const handleJsonUpload = async (file: File | null) => {
    if (!file) return;
    setImporting(true);
    setNotice(null);
    try {
      const res = await api.importTransportHubJson(file);
      const s = res.summary;
      setNotice({
        type: 'ok',
        text: `Imported ${file.name}: ${s.trains_created} trains created, ${s.trains_updated} updated, ${s.stations_created} stations, ${s.accommodations_created} classes, ${s.operating_days_created} operating days, ${s.stops_created} stops${s.skipped ? `, ${s.skipped} skipped` : ''}.`,
      });
      await loadHubData();
    } catch (err: any) {
      setNotice({ type: 'err', text: err.message || 'Failed to import JSON file.' });
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async (
    table: 'all' | 'trains' | 'stations' | 'operating_days' | 'accommodations' | 'train_accommodations' | 'stops',
    format: 'json' | 'csv'
  ) => {
    try {
      await api.downloadTransportHubExport(table, format);
    } catch (err: any) {
      setNotice({ type: 'err', text: err.message || 'Export failed.' });
    }
  };

  const modelSections = [
    { title: 'Stations Form', table: 'th_stations', count: stats.stations_count, path: '/transport-hub/stations', desc: 'Add & retrieve railway stations and codes' },
    { title: 'Trains Form', table: 'th_trains', count: stats.trains_count, path: '/transport-hub/trains', desc: 'Add, edit & retrieve train routes and distances' },
    { title: 'Operating Days Form', table: 'th_train_operating_days', count: stats.operating_days_count, path: '/transport-hub/operating-days', desc: 'Assign & retrieve weekday schedules (MON–SUN)' },
    { title: 'Accommodations Form', table: 'th_accomdation', count: stats.accommodations_count, path: '/transport-hub/accommodations', desc: 'Manage & retrieve travel classes (1A, 2A, 3A, SL, II)' },
    { title: 'Train Accommodations Form', table: 'th_train_accomdation', count: stats.train_accommodations_count, path: '/transport-hub/train-accommodations', desc: 'Link trains to accommodation classes' },
    { title: 'Train Stops Form', table: 'th_train_stops', count: stats.stops_count, path: '/transport-hub/stops', desc: 'Add & retrieve stop segments, arrival & departure times' },
  ];

  return (
    <div>
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={e => {
          const picked = e.target.files?.[0] || null;
          e.target.value = '';
          void handleJsonUpload(picked);
        }}
      />

      <div className="page-header">
        <div>
          <h1 className="page-title">Transport Hub — Overview, JSON Import &amp; Export</h1>
          <p className="page-subtitle">
            Upload trains JSON files, navigate to each model&apos;s dedicated Form &amp; Retrieve page, or export JSON / CSV
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={loadHubData} disabled={loading}>
            <RefreshCw size={14} />
            <span>Retrieve All</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => jsonInputRef.current?.click()} disabled={importing}>
            <Upload size={14} />
            <span>{importing ? 'Importing JSON...' : 'Upload JSON (Trains / Stations)'}</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('all', 'json')}>
            <Download size={14} />
            <span>Export All JSON</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('trains', 'csv')}>
            <Download size={14} />
            <span>Export Trains CSV</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          style={{
            padding: '0.75rem 1rem',
            background: notice.type === 'ok' ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
            border: `1px solid ${notice.type === 'ok' ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'}`,
            borderRadius: '8px',
            color: notice.type === 'ok' ? '#16a34a' : '#dc2626',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.88rem' }}>
            {notice.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {notice.text}
          </span>
          <button onClick={() => setNotice(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="stats-grid">
        <StatCard title="Trains" value={stats.trains_count} trend="" trendDirection="up" comparisonText="th_trains" icon={<TrainTrack size={20} color="var(--primary)" />} />
        <StatCard title="Stations" value={stats.stations_count} trend="" trendDirection="up" comparisonText="th_stations" icon={<MapPin size={20} color="var(--success)" />} />
        <StatCard title="Accommodations" value={stats.accommodations_count} trend="" trendDirection="up" comparisonText="th_accomdation" icon={<Layers size={20} color="var(--warning)" />} />
        <StatCard title="Operating Days" value={stats.operating_days_count} trend="" trendDirection="up" comparisonText="th_train_operating_days" icon={<Calendar size={20} color="var(--primary)" />} />
        <StatCard title="Train Stops" value={stats.stops_count} trend="" trendDirection="up" comparisonText="th_train_stops" icon={<Navigation size={20} color="var(--success)" />} />
      </div>

      {/* Dedicated Model Form Pages Directory */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {modelSections.map(sec => (
          <Link
            key={sec.path}
            to={sec.path}
            className="card"
            style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>{sec.table}</span>
              <span className="badge badge-approved">{sec.count} rows</span>
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>{sec.title}</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>{sec.desc}</p>
            <div style={{ marginTop: 'auto', paddingTop: '0.5rem', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              Open Form &amp; Retrieve Data <ArrowRight size={14} />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Retrieved Trains Preview */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="card-title">Recent Retrieved Trains ({trains.length})</h2>
          <Link to="/transport-hub/trains" className="btn btn-secondary btn-sm">
            Manage All Trains
          </Link>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Train No &amp; Name</th>
                <th>From → To</th>
                <th>Operating Days</th>
                <th>Classes</th>
              </tr>
            </thead>
            <tbody>
              {trains.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No trains loaded yet. Click <strong>Upload Trains JSON</strong> or open <strong>Trains Form</strong>.
                  </td>
                </tr>
              ) : (
                trains.slice(0, 15).map(t => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 700 }}>#{t.train_no} — {t.train_name}</td>
                    <td>{t.from_station_name} ({t.from_station_code}) → {t.to_station_name} ({t.to_station_code})</td>
                    <td>{t.operating_days.length === 7 ? 'Daily' : t.operating_days.join(', ') || '—'}</td>
                    <td>{(t.classes || []).join(', ') || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

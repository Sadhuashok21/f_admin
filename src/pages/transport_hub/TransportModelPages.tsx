import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  RefreshCw,
  Trash2,
  Edit2,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Search,
  X,
} from 'lucide-react';
import { api } from '../../services/api';

const WEEK_DAYS = [
  { code: 'MON', label: 'Monday' },
  { code: 'TUE', label: 'Tuesday' },
  { code: 'WED', label: 'Wednesday' },
  { code: 'THU', label: 'Thursday' },
  { code: 'FRI', label: 'Friday' },
  { code: 'SAT', label: 'Saturday' },
  { code: 'SUN', label: 'Sunday' },
];

type ExportTable =
  | 'trains'
  | 'stations'
  | 'operating_days'
  | 'accommodations'
  | 'train_accommodations'
  | 'stops';

function usePagination<T>(items: T[], defaultPageSize = 25) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const startIdx = (safePage - 1) * pageSize;
  const pagedItems = items.slice(startIdx, startIdx + pageSize);

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize: (size: number) => {
      setPageSize(size);
      setPage(1);
    },
    totalPages,
    totalItems: items.length,
    startIdx,
    pagedItems,
  };
}

const PaginationBar: React.FC<{
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  startIdx: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (size: number) => void;
}> = ({ page, totalPages, totalItems, pageSize, startIdx, onPageChange, onPageSizeChange }) => {
  const endIdx = Math.min(startIdx + pageSize, totalItems);
  const pageButtons: (number | '...')[] = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageButtons.push(i);
  } else {
    pageButtons.push(1);
    if (page > 3) pageButtons.push('...');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pageButtons.push(i);
    if (page < totalPages - 2) pageButtons.push('...');
    pageButtons.push(totalPages);
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        padding: '0.85rem 1rem',
        borderTop: '1px solid var(--border-color, #334155)',
        fontSize: '0.82rem',
        color: 'var(--text-muted, #94a3b8)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span>
          {totalItems === 0
            ? 'Showing 0 of 0'
            : `Showing ${startIdx + 1}–${endIdx} of ${totalItems}`}
        </span>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span>Per page:</span>
          <select
            className="form-select"
            style={{ width: 'auto', padding: '2px 26px 2px 8px', fontSize: '0.8rem', minHeight: '28px' }}
            value={pageSize}
            onChange={e => onPageSizeChange(Number(e.target.value))}
          >
            <option value={20}>20</option>
            <option value={25}>25</option>
            <option value={30}>30</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
        >
          Prev
        </button>
        {pageButtons.map((item, idx) =>
          item === '...' ? (
            <span key={`dots-${idx}`} style={{ padding: '0 6px' }}>
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`btn btn-sm ${item === page ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onPageChange(item)}
              style={{ minWidth: '30px', padding: '4px 8px', fontSize: '0.78rem' }}
            >
              {item}
            </button>
          )
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

interface SearchableOption {
  value: string;
  label: string;
  searchText?: string;
}

const SearchableSelect: React.FC<{
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}> = ({ options, value, onChange, placeholder = 'Search...', required = false }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedOption = useMemo(
    () => options.find(opt => opt.value === String(value || '')),
    [options, value]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(opt => {
      const hay = (opt.searchText || opt.label).toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  const visibleOptions = filtered.slice(0, 100);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {required && (
        <input
          type="text"
          required
          value={value || ''}
          onChange={() => {}}
          tabIndex={-1}
          aria-hidden="true"
          style={{
            position: 'absolute',
            opacity: 0,
            width: '100%',
            height: 0,
            bottom: 0,
            left: 0,
            pointerEvents: 'none',
          }}
        />
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search
          size={14}
          style={{
            position: 'absolute',
            left: '10px',
            color: 'var(--text-muted, #94a3b8)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          className="form-input"
          style={{ paddingLeft: '30px', paddingRight: value ? '30px' : '12px', width: '100%' }}
          placeholder={placeholder}
          value={open ? query : (selectedOption ? selectedOption.label : '')}
          onFocus={() => {
            setOpen(true);
            setQuery('');
          }}
          onChange={e => {
            if (!open) setOpen(true);
            setQuery(e.target.value);
          }}
          onKeyDown={e => {
            if (e.key === 'Escape') {
              setOpen(false);
              setQuery('');
            } else if (e.key === 'Enter' && open && visibleOptions.length > 0) {
              e.preventDefault();
              onChange(visibleOptions[0].value);
              setOpen(false);
              setQuery('');
            }
          }}
        />
        {(value || (open && query)) && (
          <button
            type="button"
            title="Clear selection"
            onClick={() => {
              onChange('');
              setQuery('');
              setOpen(true);
            }}
            style={{
              position: 'absolute',
              right: '8px',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted, #94a3b8)',
              cursor: 'pointer',
              padding: '2px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 60,
            background: 'var(--bg-card, #0f172a)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.35)',
            maxHeight: '260px',
            overflowY: 'auto',
          }}
        >
          {visibleOptions.length === 0 ? (
            <div style={{ padding: '0.6rem 0.75rem', fontSize: '0.84rem', color: 'var(--text-muted, #94a3b8)' }}>
              No matches found.
            </div>
          ) : (
            <>
              {visibleOptions.map(opt => {
                const isSelected = opt.value === String(value || '');
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onMouseDown={e => {
                      e.preventDefault();
                      onChange(opt.value);
                      setOpen(false);
                      setQuery('');
                    }}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.5rem 0.75rem',
                      fontSize: '0.85rem',
                      border: 'none',
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                      color: isSelected ? '#60a5fa' : 'var(--text-primary, #f8fafc)',
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
              {filtered.length > visibleOptions.length && (
                <div
                  style={{
                    padding: '0.45rem 0.75rem',
                    fontSize: '0.76rem',
                    color: 'var(--text-muted, #94a3b8)',
                    borderTop: '1px solid var(--border-color, #334155)',
                  }}
                >
                  Showing top {visibleOptions.length} of {filtered.length} matches — type to narrow
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

function useTransportHubDataset() {
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [trains, setTrains] = useState<any[]>([]);
  const [stations, setStations] = useState<any[]>([]);
  const [accommodations, setAccommodations] = useState<any[]>([]);
  const [stops, setStops] = useState<any[]>([]);
  const [operatingDays, setOperatingDays] = useState<any[]>([]);
  const [trainAccommodations, setTrainAccommodations] = useState<any[]>([]);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await api.getTransportHubRoutes();
      setTrains(res.trains || []);
      setStations(res.stations || []);
      setAccommodations(res.accommodations || []);
      setStops(res.stops || []);
      setOperatingDays(res.operating_days || []);
      setTrainAccommodations(res.train_accommodations || []);
    } catch (err: any) {
      setNotice({ type: 'err', text: err.message || 'Failed to retrieve Transport Hub data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const exportTable = async (table: ExportTable, format: 'json' | 'csv') => {
    try {
      await api.downloadTransportHubExport(table, format);
    } catch (err: any) {
      setNotice({ type: 'err', text: err.message || 'Export failed.' });
    }
  };

  return {
    loading,
    notice,
    setNotice,
    trains,
    stations,
    accommodations,
    stops,
    operatingDays,
    trainAccommodations,
    refresh,
    exportTable,
  };
}

const PageTopBar: React.FC<{
  title: string;
  subtitle: string;
  table: ExportTable;
  loading: boolean;
  onRefresh: () => void;
  onExport: (table: ExportTable, format: 'json' | 'csv') => void;
  notice: { type: 'ok' | 'err'; text: string } | null;
  onClearNotice: () => void;
}> = ({ title, subtitle, table, loading, onRefresh, onExport, notice, onClearNotice }) => (
  <>
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={14} />
          <span>Retrieve / Refresh</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onExport(table, 'json')}>
          <Download size={14} />
          <span>Export JSON</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onExport(table, 'csv')}>
          <Download size={14} />
          <span>Export CSV</span>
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
        <button type="button" onClick={onClearNotice} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
          <X size={16} />
        </button>
      </div>
    )}
  </>
);

/* 1. Stations Form & Retrieve Page */
export const TransportStationsPage: React.FC = () => {
  const { loading, notice, setNotice, stations, refresh, exportTable } = useTransportHubDataset();
  const [stationCode, setStationCode] = useState('');
  const [stationName, setStationName] = useState('');
  const [search, setSearch] = useState('');
  const [importing, setImporting] = useState(false);
  const stationsJsonRef = useRef<HTMLInputElement | null>(null);

  const handleStationsJsonUpload = async (file: File | null) => {
    if (!file) return;
    setImporting(true);
    setNotice(null);
    try {
      const res = await api.importTransportHubJson(file);
      const s = res.summary;
      setNotice({
        type: 'ok',
        text: `Imported ${file.name}: ${s.stations_created} stations added${s.skipped ? `, ${s.skipped} existing/skipped` : ''}.`,
      });
      await refresh();
    } catch (err: any) {
      setNotice({ type: 'err', text: err.message || 'Failed to import stations JSON.' });
    } finally {
      setImporting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.createTransportStation({ station_code: stationCode, station_name: stationName });
    if (!res.status) {
      setNotice({ type: 'err', text: res.error || 'Failed to add station.' });
      return;
    }
    setStationCode('');
    setStationName('');
    setNotice({ type: 'ok', text: 'Station saved to th_stations.' });
    await refresh();
  };

  const filtered = stations.filter(
    s =>
      s.station_code.toLowerCase().includes(search.toLowerCase()) ||
      s.station_name.toLowerCase().includes(search.toLowerCase())
  );
  const pg = usePagination(filtered, 25);

  return (
    <div>
      <input
        ref={stationsJsonRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={e => {
          const picked = e.target.files?.[0] || null;
          e.target.value = '';
          void handleStationsJsonUpload(picked);
        }}
      />
      <PageTopBar
        title="Stations (th_stations)"
        subtitle="Add new railway stations, bulk-upload stations.json, and retrieve all stored station records"
        table="stations"
        loading={loading}
        onRefresh={refresh}
        onExport={exportTable}
        notice={notice}
        onClearNotice={() => setNotice(null)}
      />

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 className="card-title">Add Station Form</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={importing}
            onClick={() => stationsJsonRef.current?.click()}
          >
            <Upload size={14} /> {importing ? 'Importing...' : 'Upload Stations JSON'}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '0.75rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Station Code *</label>
            <input required maxLength={10} className="form-input" placeholder="e.g. HWH" value={stationCode} onChange={e => setStationCode(e.target.value.toUpperCase())} />
          </div>
          <div>
            <label className="form-label">Station Name *</label>
            <input required maxLength={100} className="form-input" placeholder="e.g. Howrah Junction" value={stationName} onChange={e => setStationName(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={14} /> Save Station
          </button>
        </div>
      </form>

      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <h2 className="card-title">Retrieved Stations ({filtered.length})</h2>
          <div style={{ position: 'relative', width: '260px' }}>
            <input className="form-input" placeholder="Search code or name..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '32px' }} />
            <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Station Code</th>
                <th>Station Name</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pg.pagedItems.map(s => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{s.station_code}</td>
                  <td>{s.station_name}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="action-btn delete"
                      onClick={async () => {
                        const res = await api.deleteTransportStation(s.id);
                        if (!res.status) setNotice({ type: 'err', text: res.error || 'Cannot delete station.' });
                        else await refresh();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={pg.page}
          totalPages={pg.totalPages}
          totalItems={pg.totalItems}
          pageSize={pg.pageSize}
          startIdx={pg.startIdx}
          onPageChange={pg.setPage}
          onPageSizeChange={pg.setPageSize}
        />
      </div>
    </div>
  );
};

/* 2. Trains Form & Retrieve Page */
export const TransportTrainsPage: React.FC = () => {
  const { loading, notice, setNotice, trains, stations, accommodations, refresh, exportTable } = useTransportHubDataset();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    train_no: '',
    train_name: '',
    from_station_code: '',
    to_station_code: '',
    train_type: 'Express',
    total_distance_km: '',
    is_active: true,
    operating_days: WEEK_DAYS.map(d => d.code),
    classes: [] as string[],
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      train_no: '',
      train_name: '',
      from_station_code: '',
      to_station_code: '',
      train_type: 'Express',
      total_distance_km: '',
      is_active: true,
      operating_days: WEEK_DAYS.map(d => d.code),
      classes: [],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      train_no: Number(form.train_no),
      train_name: form.train_name,
      from_station_code: form.from_station_code,
      to_station_code: form.to_station_code,
      train_type: form.train_type,
      total_distance_km: form.total_distance_km || null,
      is_active: form.is_active,
      operating_days: form.operating_days,
      classes: form.classes,
    };
    const res = editingId
      ? await api.updateTransportTrain(editingId, payload)
      : await api.createTransportTrain(payload);
    if (!res.status) {
      setNotice({ type: 'err', text: res.error || 'Failed to save train.' });
      return;
    }
    setNotice({ type: 'ok', text: editingId ? 'Train updated in th_trains.' : 'Train added to th_trains.' });
    resetForm();
    await refresh();
  };

  const filtered = trains.filter(
    t =>
      String(t.train_no).includes(search.trim()) ||
      t.train_name.toLowerCase().includes(search.toLowerCase()) ||
      t.from_station_name.toLowerCase().includes(search.toLowerCase()) ||
      t.to_station_name.toLowerCase().includes(search.toLowerCase())
  );
  const pg = usePagination(filtered, 25);

  return (
    <div>
      <PageTopBar
        title="Trains (th_trains)"
        subtitle="Dedicated form to add/edit train details, operating days, and classes, plus retrieve all trains"
        table="trains"
        loading={loading}
        onRefresh={refresh}
        onExport={exportTable}
        notice={notice}
        onClearNotice={() => setNotice(null)}
      />

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="card-title">{editingId ? `Edit Train #${form.train_no}` : 'Add Train Form'}</h2>
          {editingId && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label className="form-label">Train No *</label>
            <input required type="number" className="form-input" placeholder="e.g. 15484" value={form.train_no} onChange={e => setForm(prev => ({ ...prev, train_no: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Train Name *</label>
            <input required maxLength={100} className="form-input" placeholder="e.g. Sikkim Mahananda Express" value={form.train_name} onChange={e => setForm(prev => ({ ...prev, train_name: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Train Type</label>
            <input maxLength={50} className="form-input" placeholder="Express / SF" value={form.train_type} onChange={e => setForm(prev => ({ ...prev, train_type: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Total Distance (km)</label>
            <input type="number" step="0.01" className="form-input" placeholder="e.g. 1420.50" value={form.total_distance_km} onChange={e => setForm(prev => ({ ...prev, total_distance_km: e.target.value }))} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.75rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">From Station *</label>
            <SearchableSelect
              required
              placeholder="Search From Station (name or code)..."
              value={form.from_station_code}
              onChange={val => setForm(prev => ({ ...prev, from_station_code: val }))}
              options={stations.map(s => ({
                value: String(s.station_code),
                label: `${s.station_name} (${s.station_code})`,
                searchText: `${s.station_name} ${s.station_code}`,
              }))}
            />
          </div>
          <div>
            <label className="form-label">To Station *</label>
            <SearchableSelect
              required
              placeholder="Search To Station (name or code)..."
              value={form.to_station_code}
              onChange={val => setForm(prev => ({ ...prev, to_station_code: val }))}
              options={stations.map(s => ({
                value: String(s.station_code),
                label: `${s.station_name} (${s.station_code})`,
                searchText: `${s.station_name} ${s.station_code}`,
              }))}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingBottom: '8px', fontSize: '0.88rem', fontWeight: 600 }}>
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(prev => ({ ...prev, is_active: e.target.checked }))} />
            Is Active
          </label>
        </div>

        <div>
          <label className="form-label">Operating Days</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.84rem' }}>
            {WEEK_DAYS.map(d => (
              <label key={d.code} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input
                  type="checkbox"
                  checked={form.operating_days.includes(d.code)}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      operating_days: e.target.checked
                        ? [...prev.operating_days, d.code]
                        : prev.operating_days.filter(x => x !== d.code),
                    }))
                  }
                />
                {d.code}
              </label>
            ))}
          </div>
        </div>

        {accommodations.length > 0 && (
          <div>
            <label className="form-label">Accommodation Classes</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.84rem' }}>
              {accommodations.map(acc => (
                <label key={acc.id} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <input
                    type="checkbox"
                    checked={form.classes.includes(acc.class_code)}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        classes: e.target.checked
                          ? [...prev.classes, acc.class_code]
                          : prev.classes.filter(c => c !== acc.class_code),
                      }))
                    }
                  />
                  {acc.class_code} ({acc.class_name})
                </label>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={14} /> {editingId ? 'Update Train' : 'Save Train'}
          </button>
        </div>
      </form>

      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <h2 className="card-title">Retrieved Trains ({filtered.length})</h2>
          <div style={{ position: 'relative', width: '280px' }}>
            <input className="form-input" placeholder="Search train no, name, station..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '32px' }} />
            <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Train No &amp; Name</th>
                <th>From → To</th>
                <th>Operating Days</th>
                <th>Classes</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pg.pagedItems.map(t => (
                <tr key={t.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>#{t.train_no} — {t.train_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {t.train_type || 'Express'} {t.total_distance_km ? `• ${t.total_distance_km} km` : ''}
                    </div>
                  </td>
                  <td>{t.from_station_name} ({t.from_station_code}) → {t.to_station_name} ({t.to_station_code})</td>
                  <td>{t.operating_days.length === 7 ? 'Daily' : t.operating_days.join(', ') || '—'}</td>
                  <td>{(t.classes || []).join(', ') || '—'}</td>
                  <td>
                    <span className={`badge ${t.is_active ? 'badge-approved' : 'badge-disapproved'}`}>
                      {t.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        className="action-btn edit"
                        onClick={() => {
                          setEditingId(t.id);
                          setForm({
                            train_no: String(t.train_no),
                            train_name: t.train_name,
                            from_station_code: t.from_station_code,
                            to_station_code: t.to_station_code,
                            train_type: t.train_type || '',
                            total_distance_km: t.total_distance_km || '',
                            is_active: t.is_active,
                            operating_days: t.operating_days || [],
                            classes: t.classes || [],
                          });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={async () => {
                          if (!window.confirm(`Delete train #${t.train_no}?`)) return;
                          await api.deleteTransportTrain(t.id);
                          await refresh();
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={pg.page}
          totalPages={pg.totalPages}
          totalItems={pg.totalItems}
          pageSize={pg.pageSize}
          startIdx={pg.startIdx}
          onPageChange={pg.setPage}
          onPageSizeChange={pg.setPageSize}
        />
      </div>
    </div>
  );
};

/* 3. TrainOperatingDays Form & Retrieve Page */
export const TransportOperatingDaysPage: React.FC = () => {
  const { loading, notice, setNotice, trains, operatingDays, refresh, exportTable } = useTransportHubDataset();
  const [trainId, setTrainId] = useState('');
  const [day, setDay] = useState('MON');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.createTransportOperatingDay({ train_id: Number(trainId), day });
    if (!res.status) {
      setNotice({ type: 'err', text: res.error || 'Failed to add operating day.' });
      return;
    }
    setNotice({ type: 'ok', text: 'Operating day added to th_train_operating_days.' });
    await refresh();
  };
  const pg = usePagination(operatingDays, 25);

  return (
    <div>
      <PageTopBar
        title="Train Operating Days (th_train_operating_days)"
        subtitle="Assign operating weekdays (MON–SUN) per train and retrieve all rows"
        table="operating_days"
        loading={loading}
        onRefresh={refresh}
        onExport={exportTable}
        notice={notice}
        onClearNotice={() => setNotice(null)}
      />

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '0.75rem', alignItems: 'end' }}>
        <div>
          <label className="form-label">Train *</label>
          <SearchableSelect
            required
            placeholder="Search Train (#number or name)..."
            value={trainId}
            onChange={setTrainId}
            options={trains.map(t => ({
              value: String(t.id),
              label: `#${t.train_no} — ${t.train_name}`,
              searchText: `${t.train_no} ${t.train_name}`,
            }))}
          />
        </div>
        <div>
          <label className="form-label">Day *</label>
          <select required className="form-select" value={day} onChange={e => setDay(e.target.value)}>
            {WEEK_DAYS.map(d => (
              <option key={d.code} value={d.code}>{d.label} ({d.code})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          <Plus size={14} /> Save Operating Day
        </button>
      </form>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Retrieved Operating Days ({operatingDays.length})</h2>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Train No</th>
                <th>Train Name</th>
                <th>Day</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pg.pagedItems.map(od => (
                <tr key={od.id}>
                  <td>{od.id}</td>
                  <td style={{ fontWeight: 700 }}>#{od.train_no}</td>
                  <td>{od.train_name}</td>
                  <td><span className="badge badge-approved">{od.day}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="action-btn delete"
                      onClick={async () => {
                        await api.deleteTransportOperatingDay(od.id);
                        await refresh();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={pg.page}
          totalPages={pg.totalPages}
          totalItems={pg.totalItems}
          pageSize={pg.pageSize}
          startIdx={pg.startIdx}
          onPageChange={pg.setPage}
          onPageSizeChange={pg.setPageSize}
        />
      </div>
    </div>
  );
};

/* 4. Accomdation Form & Retrieve Page */
export const TransportAccommodationsPage: React.FC = () => {
  const { loading, notice, setNotice, accommodations, refresh, exportTable } = useTransportHubDataset();
  const [classCode, setClassCode] = useState('');
  const [className, setClassName] = useState('');
  const [isAc, setIsAc] = useState(false);
  const [isSeating, setIsSeating] = useState(false);
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.createTransportAccommodation({
      class_code: classCode,
      class_name: className,
      is_ac: isAc,
      is_seating: isSeating,
      description,
    });
    if (!res.status) {
      setNotice({ type: 'err', text: res.error || 'Failed to add class.' });
      return;
    }
    setClassCode('');
    setClassName('');
    setIsAc(false);
    setIsSeating(false);
    setDescription('');
    setNotice({ type: 'ok', text: 'Accommodation class saved to th_accomdation.' });
    await refresh();
  };
  const pg = usePagination(accommodations, 25);

  return (
    <div>
      <PageTopBar
        title="Accommodations (th_accomdation)"
        subtitle="Create accommodation classes (1A, 2A, 3A, SL, II, etc.) and retrieve all classes"
        table="accommodations"
        loading={loading}
        onRefresh={refresh}
        onExport={exportTable}
        notice={notice}
        onClearNotice={() => setNotice(null)}
      />

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 className="card-title">Add Accommodation Form</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto auto', gap: '0.75rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Class Code *</label>
            <input required maxLength={10} className="form-input" placeholder="e.g. 2A" value={classCode} onChange={e => setClassCode(e.target.value.toUpperCase())} />
          </div>
          <div>
            <label className="form-label">Class Name *</label>
            <input required maxLength={100} className="form-input" placeholder="e.g. AC 2 Tier" value={className} onChange={e => setClassName(e.target.value)} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingBottom: '8px', fontSize: '0.85rem' }}>
            <input type="checkbox" checked={isAc} onChange={e => setIsAc(e.target.checked)} />
            Is AC
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingBottom: '8px', fontSize: '0.85rem' }}>
            <input type="checkbox" checked={isSeating} onChange={e => setIsSeating(e.target.checked)} />
            Is Seating
          </label>
        </div>
        <textarea rows={2} className="form-textarea" placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={14} /> Save Accommodation
          </button>
        </div>
      </form>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Retrieved Accommodations ({accommodations.length})</h2>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Class Name</th>
                <th>AC</th>
                <th>Seating</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pg.pagedItems.map(a => (
                <tr key={a.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{a.class_code}</td>
                  <td>{a.class_name}</td>
                  <td>{a.is_ac ? 'Yes' : 'No'}</td>
                  <td>{a.is_seating ? 'Yes' : 'No'}</td>
                  <td>{a.description || '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="action-btn delete"
                      onClick={async () => {
                        const res = await api.deleteTransportAccommodation(a.id);
                        if (!res.status) setNotice({ type: 'err', text: res.error || 'Cannot delete accommodation.' });
                        else await refresh();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={pg.page}
          totalPages={pg.totalPages}
          totalItems={pg.totalItems}
          pageSize={pg.pageSize}
          startIdx={pg.startIdx}
          onPageChange={pg.setPage}
          onPageSizeChange={pg.setPageSize}
        />
      </div>
    </div>
  );
};

/* 5. TrainAccomdation Form & Retrieve Page */
export const TransportTrainAccommodationsPage: React.FC = () => {
  const { loading, notice, setNotice, trains, accommodations, trainAccommodations, refresh, exportTable } = useTransportHubDataset();
  const [trainId, setTrainId] = useState('');
  const [accomId, setAccomId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.createTransportTrainAccommodation({
      train_id: Number(trainId),
      accommodation_id: Number(accomId),
    });
    if (!res.status) {
      setNotice({ type: 'err', text: res.error || 'Failed to link class to train.' });
      return;
    }
    setNotice({ type: 'ok', text: 'Train accommodation link saved to th_train_accomdation.' });
    await refresh();
  };
  const pg = usePagination(trainAccommodations, 25);

  return (
    <div>
      <PageTopBar
        title="Train Accommodations (th_train_accomdation)"
        subtitle="Link trains with accommodation classes and retrieve all assignments"
        table="train_accommodations"
        loading={loading}
        onRefresh={refresh}
        onExport={exportTable}
        notice={notice}
        onClearNotice={() => setNotice(null)}
      />

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: '2fr 1.5fr auto', gap: '0.75rem', alignItems: 'end' }}>
        <div>
          <label className="form-label">Train *</label>
          <SearchableSelect
            required
            placeholder="Search Train (#number or name)..."
            value={trainId}
            onChange={setTrainId}
            options={trains.map(t => ({
              value: String(t.id),
              label: `#${t.train_no} — ${t.train_name}`,
              searchText: `${t.train_no} ${t.train_name}`,
            }))}
          />
        </div>
        <div>
          <label className="form-label">Accommodation Class *</label>
          <select required className="form-select" value={accomId} onChange={e => setAccomId(e.target.value)}>
            <option value="">Select Class...</option>
            {accommodations.map(a => (
              <option key={a.id} value={a.id}>{a.class_code} — {a.class_name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          <Plus size={14} /> Link Class
        </button>
      </form>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Retrieved Train Accommodations ({trainAccommodations.length})</h2>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Train</th>
                <th>Class Code</th>
                <th>Class Name</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pg.pagedItems.map(ta => (
                <tr key={ta.id}>
                  <td>{ta.id}</td>
                  <td>#{ta.train_no} — {ta.train_name}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{ta.class_code}</td>
                  <td>{ta.class_name}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="action-btn delete"
                      onClick={async () => {
                        await api.deleteTransportTrainAccommodation(ta.id);
                        await refresh();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={pg.page}
          totalPages={pg.totalPages}
          totalItems={pg.totalItems}
          pageSize={pg.pageSize}
          startIdx={pg.startIdx}
          onPageChange={pg.setPage}
          onPageSizeChange={pg.setPageSize}
        />
      </div>
    </div>
  );
};

/* 6. TrainStops Form & Retrieve Page (TAG-26 Timetable Reference) */
export const TransportStopsPage: React.FC = () => {
  const { loading, notice, setNotice, trains, stations, stops, refresh, exportTable } = useTransportHubDataset();
  const [form, setForm] = useState({
    train_id: '',
    station_id: '',
    stop_sequence: '1',
    is_stop: true,
    is_destination: false,
    arrival_time: '',
    departure_time: '',
    distance_from_source_km: '',
    day_count: '1',
    via_station_note: '',
    to_table_no: '',
    table_page_no: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.createTransportStop({
      train_id: Number(form.train_id),
      station_id: Number(form.station_id),
      stop_sequence: Math.max(1, Number(form.stop_sequence) || 1),
      is_stop: form.is_stop,
      is_destination: form.is_destination,
      arrival_time: form.arrival_time,
      departure_time: form.departure_time,
      distance_from_source_km: form.distance_from_source_km,
      day_count: Math.max(1, Number(form.day_count) || 1),
      via_station_note: form.via_station_note,
      to_table_no: form.to_table_no,
      table_page_no: form.table_page_no,
    });
    if (!res.status) {
      setNotice({ type: 'err', text: res.error || 'Failed to add train stop.' });
      return;
    }
    setForm({
      train_id: form.train_id,
      station_id: '',
      stop_sequence: String((Number(form.stop_sequence) || 1) + 1),
      is_stop: true,
      is_destination: false,
      arrival_time: '',
      departure_time: '',
      distance_from_source_km: '',
      day_count: form.day_count,
      via_station_note: '',
      to_table_no: form.to_table_no,
      table_page_no: form.table_page_no,
    });
    setNotice({ type: 'ok', text: 'TAG-26 train stop saved to th_train_stops.' });
    await refresh();
  };
  const pg = usePagination(stops, 25);

  return (
    <div>
      <PageTopBar
        title="Train Stops (th_train_stops — TAG-26)"
        subtitle="Add Trains at a Glance 2026 timetable rows (Km, Station, a/d times, via note, To Table No.) and retrieve all stops"
        table="stops"
        loading={loading}
        onRefresh={refresh}
        onExport={exportTable}
        notice={notice}
        onClearNotice={() => setNotice(null)}
      />

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 className="card-title">Add Train Stop Form (TAG-26)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 0.7fr 0.8fr 0.7fr', gap: '0.75rem' }}>
          <div>
            <label className="form-label">Train *</label>
            <SearchableSelect
              required
              placeholder="Search Train (#number or name)..."
              value={form.train_id}
              onChange={val => setForm(prev => ({ ...prev, train_id: val }))}
              options={trains.map(t => ({
                value: String(t.id),
                label: `#${t.train_no} — ${t.train_name}`,
                searchText: `${t.train_no} ${t.train_name}`,
              }))}
            />
          </div>
          <div>
            <label className="form-label">Station *</label>
            <SearchableSelect
              required
              placeholder="Search Station (name or code)..."
              value={form.station_id}
              onChange={val => setForm(prev => ({ ...prev, station_id: val }))}
              options={stations.map(s => ({
                value: String(s.id),
                label: `${s.station_name} (${s.station_code})`,
                searchText: `${s.station_name} ${s.station_code}`,
              }))}
            />
          </div>
          <div>
            <label className="form-label">Seq # *</label>
            <input required type="number" min={1} className="form-input" value={form.stop_sequence} onChange={e => setForm(prev => ({ ...prev, stop_sequence: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Km (Dist)</label>
            <input type="number" step="0.01" className="form-input" placeholder="e.g. 983" value={form.distance_from_source_km} onChange={e => setForm(prev => ({ ...prev, distance_from_source_km: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Day #</label>
            <input type="number" min={1} className="form-input" value={form.day_count} onChange={e => setForm(prev => ({ ...prev, day_count: e.target.value }))} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.1fr 0.7fr 0.7fr 1.1fr', gap: '0.75rem' }}>
          <div>
            <label className="form-label">Arrival (a)</label>
            <input type="time" className="form-input" value={form.arrival_time} onChange={e => setForm(prev => ({ ...prev, arrival_time: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Departure (d)</label>
            <input type="time" className="form-input" value={form.departure_time} onChange={e => setForm(prev => ({ ...prev, departure_time: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Via / Sub-Station Note</label>
            <input maxLength={100} className="form-input" placeholder="e.g. GOY, SFG, Prayagraj Rambag" value={form.via_station_note} onChange={e => setForm(prev => ({ ...prev, via_station_note: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">To Table No.</label>
            <input maxLength={20} className="form-input" placeholder="e.g. 18, 87A" value={form.to_table_no} onChange={e => setForm(prev => ({ ...prev, to_table_no: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">TAG Page</label>
            <input maxLength={20} className="form-input" placeholder="e.g. 71" value={form.table_page_no} onChange={e => setForm(prev => ({ ...prev, table_page_no: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Stop Station? *</label>
            <select
              className="form-select"
              value={form.is_stop ? 'yes' : 'no'}
              onChange={e => setForm(prev => ({ ...prev, is_stop: e.target.value === 'yes' }))}
            >
              <option value="yes">Yes — Train Stops Here</option>
              <option value="no">No — Pass-through (No Stop)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input type="checkbox" checked={form.is_destination} onChange={e => setForm(prev => ({ ...prev, is_destination: e.target.checked }))} />
              Destination Terminal (boxed arrival)
            </label>
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={14} /> Save Stop
          </button>
        </div>
      </form>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Retrieved Train Stops ({stops.length})</h2>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Train</th>
                <th>Seq</th>
                <th>Km</th>
                <th>Station</th>
                <th>Stop Station?</th>
                <th>a (Arr)</th>
                <th>d (Dep)</th>
                <th>Day</th>
                <th>Via / Table</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pg.pagedItems.map(st => (
                <tr key={st.id}>
                  <td style={{ fontWeight: 700 }}>#{st.train_no} — {st.train_name}</td>
                  <td>#{st.stop_sequence}</td>
                  <td>{st.distance_from_source_km || '—'}</td>
                  <td>
                    <div>{st.station_name} ({st.station_code})</div>
                    {st.is_destination && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Destination Terminal
                      </div>
                    )}
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: st.is_stop ? 'rgba(34, 197, 94, 0.14)' : 'rgba(245, 158, 11, 0.15)',
                        color: st.is_stop ? '#22c55e' : '#f59e0b',
                      }}
                    >
                      {st.is_stop ? 'Yes (Stops)' : 'No (Pass-through)'}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace' }}>{st.arrival_time || '—'}</td>
                  <td style={{ fontFamily: 'monospace' }}>{st.departure_time || '—'}</td>
                  <td>Day {st.day_count || 1}</td>
                  <td style={{ fontSize: '0.8rem' }}>
                    {[st.via_station_note, st.to_table_no ? `To Tbl ${st.to_table_no}` : '', st.table_page_no ? `Pg ${st.table_page_no}` : '']
                      .filter(Boolean)
                      .join(' • ') || '—'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="action-btn delete"
                      onClick={async () => {
                        await api.deleteTransportStop(st.id);
                        await refresh();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={pg.page}
          totalPages={pg.totalPages}
          totalItems={pg.totalItems}
          pageSize={pg.pageSize}
          startIdx={pg.startIdx}
          onPageChange={pg.setPage}
          onPageSizeChange={pg.setPageSize}
        />
      </div>
    </div>
  );
};

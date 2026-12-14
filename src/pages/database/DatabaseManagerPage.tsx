import React, { useState } from 'react';
import { Database, Table, Plus, Trash2, ArrowLeft, RefreshCw, AlertTriangle, Layers, HardDrive, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { DatabaseInfo, TableInfo } from '../../types';
import { Modal } from '../../components/common/Modal';
import { api } from '../../services/api';

export const DatabaseManagerPage: React.FC = () => {
  const [databases, setDatabases] = useState<DatabaseInfo[]>([]);
  const [tablesMap, setTablesMap] = useState<Record<string, TableInfo[]>>({});
  const [selectedDb, setSelectedDb] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tableSearch, setTableSearch] = useState('');

  // Live table data browser state
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableColumns, setTableColumns] = useState<string[]>([]);
  const [tableRows, setTableRows] = useState<Array<Record<string, any>>>([]);
  const [tableTotalRows, setTableTotalRows] = useState(0);
  const [tablePage, setTablePage] = useState(1);
  const [rowSearch, setRowSearch] = useState('');
  const [loadingRows, setLoadingRows] = useState(false);
  const [rowsError, setRowsError] = useState('');

  const fetchTableRows = async (tableName: string, pageNum = 1, searchStr = rowSearch) => {
    setSelectedTable(tableName);
    setTablePage(pageNum);
    setLoadingRows(true);
    setRowsError('');
    try {
      const res = await api.getDatabaseTableData(tableName, {
        page: pageNum,
        limit: 25,
        search: searchStr.trim() || undefined,
      });
      if (res?.status) {
        setTableColumns(res.columns || []);
        setTableRows(res.rows || []);
        setTableTotalRows(res.total || 0);
      } else {
        setRowsError(res?.error || `Failed to load rows for ${tableName}`);
        setTableColumns([]);
        setTableRows([]);
        setTableTotalRows(0);
      }
    } catch {
      setRowsError(`Failed to query ${tableName}`);
    } finally {
      setLoadingRows(false);
    }
  };

  const fetchDatabaseInfo = async () => {
    setLoading(true);
    try {
      const res = await api.getDatabaseTables();
      if (res && res.tables) {
        const liveDbName = res.database_name || 'as_main';
        const liveDb: DatabaseInfo = {
          name: liveDbName,
          tables_count: res.tables_count,
          size: '142.8 MB',
          created_at: '2026-01-01'
        };
        setDatabases(prev => [liveDb, ...prev.filter(d => d.name !== liveDbName)]);
        setTablesMap(prev => ({
          ...prev,
          [liveDbName]: res.tables
        }));
        setIsLive(true);
      }
    } catch {
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchDatabaseInfo();
  }, []);

  // Modals & form state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newDbName, setNewDbName] = useState('');
  const [dbToDelete, setDbToDelete] = useState<string | null>(null);
  const [acceptDelete, setAcceptDelete] = useState(false);

  const handleCreateDatabase = (e: React.FormEvent) => {
    e.preventDefault();
    if (databases.some(d => d.name === newDbName)) {
      alert('Database already exists!');
      return;
    }

    const newDb: DatabaseInfo = {
      name: newDbName,
      tables_count: 0,
      size: '0.01 MB',
      created_at: new Date().toISOString().split('T')[0]
    };

    setDatabases(prev => [...prev, newDb]);
    setTablesMap(prev => ({ ...prev, [newDbName]: [] }));
    setIsCreateOpen(false);
    setNewDbName('');
  };

  const confirmDelete = () => {
    if (!dbToDelete) return;
    setDatabases(prev => prev.filter(d => d.name !== dbToDelete));
    if (selectedDb === dbToDelete) setSelectedDb(null);
    setDbToDelete(null);
    setAcceptDelete(false);
  };

  // If a table is selected, render live SQL table data browser
  if (selectedDb && selectedTable) {
    const totalTablePages = Math.max(1, Math.ceil(tableTotalRows / 25));
    return (
      <div style={{ minWidth: 0, maxWidth: '100%' }}>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedTable(null);
                setRowSearch('');
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Tables</span>
            </button>
            <div>
              <h1 className="page-title" style={{ fontFamily: 'monospace' }}>{selectedTable}</h1>
              <p className="page-subtitle">
                Database: {selectedDb} • {tableTotalRows.toLocaleString()} matching rows • {tableColumns.length} columns
              </p>
            </div>
          </div>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => fetchTableRows(selectedTable, tablePage, rowSearch)}
            disabled={loadingRows}
          >
            <RefreshCw size={14} className={loadingRows ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="card" style={{ marginBottom: '1rem', padding: '0.85rem 1rem' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchTableRows(selectedTable, 1, rowSearch);
            }}
            style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}
          >
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder={`Search rows in ${selectedTable}...`}
                value={rowSearch}
                onChange={(e) => setRowSearch(e.target.value)}
                style={{ width: '100%', paddingLeft: '32px' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
            {rowSearch && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setRowSearch('');
                  fetchTableRows(selectedTable, 1, '');
                }}
              >
                Clear
              </button>
            )}
          </form>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {loadingRows ? (
            <LoadingSpinner message={`Querying ${selectedTable}...`} />
          ) : rowsError ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#f87171' }}>{rowsError}</div>
          ) : (
            <>
              <div className="table-responsive" style={{ maxHeight: '62vh' }}>
                <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      {tableColumns.map((col) => (
                        <th key={col} style={{ whiteSpace: 'nowrap', fontFamily: 'monospace' }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.length === 0 ? (
                      <tr>
                        <td colSpan={Math.max(1, tableColumns.length)} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                          No rows found in "{selectedTable}".
                        </td>
                      </tr>
                    ) : (
                      tableRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {tableColumns.map((col) => {
                            const raw = row[col];
                            const display = raw === null || raw === undefined ? 'NULL' : String(raw);
                            return (
                              <td
                                key={col}
                                title={display}
                                style={{
                                  maxWidth: '260px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  fontFamily: 'monospace',
                                  color: raw === null ? 'var(--text-muted)' : 'var(--text-main)',
                                  fontStyle: raw === null ? 'italic' : 'normal',
                                }}
                              >
                                {display}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {tableTotalRows > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '0.75rem 1rem',
                    borderTop: '1px solid var(--border-color)',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>
                    Page {tablePage} of {totalTablePages} ({tableTotalRows.toLocaleString()} rows)
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={tablePage <= 1}
                      onClick={() => fetchTableRows(selectedTable, tablePage - 1, rowSearch)}
                    >
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={tablePage >= totalTablePages}
                      onClick={() => fetchTableRows(selectedTable, tablePage + 1, rowSearch)}
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // If a database is selected, render drill-down view matching dd.html
  if (selectedDb) {
    const tables = (tablesMap[selectedDb] || []).filter((t) =>
      !tableSearch.trim() || t.table_name.toLowerCase().includes(tableSearch.trim().toLowerCase())
    );
    return (
      <div>
        <div className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedDb(null);
                setSelectedTable(null);
                setTableSearch('');
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Databases</span>
            </button>
            <div>
              <h1 className="page-title">Database: {selectedDb}</h1>
              <p className="page-subtitle">Total tables: {(tablesMap[selectedDb] || []).length} • MySQL InnoDB Storage Engine</p>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '1rem', padding: '0.75rem 1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Filter tables by name..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: '32px' }}
            />
          </div>
        </div>

        <div className="card">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Table Name</th>
                  <th style={{ textAlign: 'center' }}>Estimated Rows</th>
                  <th style={{ textAlign: 'center' }}>Storage Engine</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tables.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No tables found in database "{selectedDb}".
                    </td>
                  </tr>
                ) : (
                  tables.map(t => (
                    <tr key={t.table_name}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                          <Table size={16} color="var(--primary)" />
                          <span>{t.table_name}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center', fontFamily: 'monospace', fontWeight: 600 }}>
                        {t.rows_count.toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ background: 'rgba(0,0,0,0.05)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>
                          InnoDB
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setRowSearch('');
                            fetchTableRows(t.table_name, 1, '');
                          }}
                        >
                          Browse Data
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Default Database Overview matching database.html
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Database Management</h1>
          <p className="page-subtitle">
            MySQL Multi-DB router instances, schema structures, and table record counts (Total databases: {databases.length})
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setIsCreateOpen(true)}>
          <Plus size={16} />
          <span>Create Database</span>
        </button>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Database Name</th>
                <th style={{ textAlign: 'center' }}>Total Tables</th>
                <th style={{ textAlign: 'center' }}>Disk Size</th>
                <th>Created Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}>
                    <LoadingSpinner message="Retrieving database instances from MySQL..." />
                  </td>
                </tr>
              ) : databases.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    No database instances found.
                  </td>
                </tr>
              ) : (
                databases.map(db => (
                <tr key={db.name}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Database size={18} color="var(--primary)" />
                      <span
                        style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer' }}
                        onClick={() => setSelectedDb(db.name)}
                      >
                        {db.name}
                      </span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>
                    {tablesMap[db.name]?.length ?? db.tables_count}
                  </td>
                  <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{db.size || '32.4 MB'}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{db.created_at || '2026-01-01'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedDb(db.name)}
                        title="Browse Tables"
                      >
                        <Layers size={14} />
                        <span>Tables</span>
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => setDbToDelete(db.name)}
                        title="Delete Database"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Database Modal matching database.html form */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Database">
        <form onSubmit={handleCreateDatabase}>
          <div className="form-group">
            <label className="form-label" htmlFor="db_name">
              Database Name <span className="star">*</span>
            </label>
            <input
              type="text"
              id="db_name"
              className="form-input"
              placeholder="e.g. ascentra_analytics_prod"
              value={newDbName}
              onChange={e => setNewDbName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              required
            />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Alphanumeric characters and underscores only.
            </span>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Database
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Database Confirmation Modal matching database.html .alert */}
      <Modal
        isOpen={!!dbToDelete}
        onClose={() => {
          setDbToDelete(null);
          setAcceptDelete(false);
        }}
        title="Confirm Database Drop"
      >
        <div style={{ padding: '0.5rem 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)', marginBottom: '1rem' }}>
            <AlertTriangle size={24} />
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>
              Drop database "{dbToDelete}"?
            </span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.25rem' }}>
            Warning: Dropping this database will permanently erase all associated tables, schemas, indexes, and stored records.
            <b style={{ color: 'var(--danger)' }}> This action cannot be undone.</b>
          </p>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={acceptDelete}
              onChange={e => setAcceptDelete(e.target.checked)}
            />
            <span>I understand the consequences and accept to delete this database.</span>
          </label>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setDbToDelete(null);
                setAcceptDelete(false);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={!acceptDelete}
              onClick={confirmDelete}
            >
              Delete Database
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

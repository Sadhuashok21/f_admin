import React, { useState } from 'react';
import { Sprout, TrendingUp, Users, Leaf } from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';

interface CropRecord {
  id: string;
  name: string;
  variety: string;
  region: string;
  marketPrice: string;
  yieldPerAcre: string;
  season: 'Kharif' | 'Rabi' | 'Zaid';
}

export const KrishiPage: React.FC = () => {
  const [crops] = useState<CropRecord[]>([]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Krishi Agro-Tech Advisory Panel</h1>
          <p className="page-subtitle">Agricultural crop metrics, mandi market prices, and soil telemetry intelligence</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Registered Farmers"
          value="0"
          comparisonText="Across connected districts"
          icon={<Users size={20} color="var(--primary)" />}
        />
        <StatCard
          title="Monitored Acreage"
          value="0"
          comparisonText="Active IoT telemetry farmland"
          icon={<Sprout size={20} color="var(--success)" />}
        />
        <StatCard
          title="Mandi Price Index"
          value="0%"
          comparisonText="Average commodity growth"
          icon={<TrendingUp size={20} color="var(--warning)" />}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Leaf size={20} color="var(--success)" />
            <span>Commodity Mandi MSP &amp; Crop Varieties</span>
          </h2>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Crop Name</th>
                <th>Certified Variety</th>
                <th>Farming Region</th>
                <th>Market Price (Mandi)</th>
                <th>Avg Yield / Acre</th>
                <th style={{ textAlign: 'center' }}>Crop Season</th>
              </tr>
            </thead>
            <tbody>
              {crops.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    No crop records found in database.
                  </td>
                </tr>
              ) : (
                crops.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{c.name}</td>
                    <td>{c.variety}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.region}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success)' }}>{c.marketPrice}</td>
                    <td>{c.yieldPerAcre}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-approved">{c.season}</span>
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
};

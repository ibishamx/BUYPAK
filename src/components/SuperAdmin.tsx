import React, { useState } from 'react';
import { MerchantStore, AuditLog } from '../types';
import { 
  Building, ShieldAlert, CheckCircle, Database, Server, Key, LifeBuoy, Users, 
  BarChart, Layers, RefreshCcw, Lock, HardDrive, Check, Play 
} from 'lucide-react';

interface SuperAdminProps {
  stores: MerchantStore[];
  auditLogs: AuditLog[];
  onUpdateStores: (newStores: MerchantStore[]) => void;
  onAddAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
}

export default function SuperAdmin({ stores, auditLogs, onUpdateStores, onAddAuditLog }: SuperAdminProps) {
  const [activeSubTab, setActiveSubTab] = useState<'merchants' | 'settings' | 'logs'>('merchants');
  const [rateLimit, setRateLimit] = useState(100);
  const [isBackupRunning, setIsBackupRunning] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState(false);

  // Subscription plan helper
  const [subPlans, setSubPlans] = useState<Record<string, string>>({
    'store-khaadi': 'Scale Pro',
    'store-telemart': 'Enterprise Core'
  });

  const handleUpdatePlan = (storeId: string, plan: string) => {
    setSubPlans({ ...subPlans, [storeId]: plan });
    const storeName = stores.find(s => s.id === storeId)?.name || 'Merchant';
    onAddAuditLog({
      operator: 'SuperAdmin',
      action: 'Plan Upgrade',
      details: `Upgraded ${storeName} to plan: ${plan}`
    });
  };

  const handleTriggerBackup = () => {
    setIsBackupRunning(true);
    setBackupSuccess(false);
    setTimeout(() => {
      setIsBackupRunning(false);
      setBackupSuccess(true);
      onAddAuditLog({
        operator: 'SuperAdmin',
        action: 'Database Backup',
        details: 'Encrypted Snapshot backup completed successfully. Destination: S3-Pak-East-1'
      });
      setTimeout(() => setBackupSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="superadmin-root">
      
      {/* LEFT COLUMN: System Status & Statistics */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Core Admin Stats Card */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-3xs space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-gray-900 font-sans">System Platform Node</h3>
              <p className="text-[10px] text-gray-400 font-mono">Region: Cloud Run - Asia-East1</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-gray-100">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-sans">Active Tenants (Stores)</span>
              <span className="font-bold font-mono text-gray-900">{stores.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-sans">Platform Monthly MRR</span>
              <span className="font-bold font-mono text-emerald-600">Rs. 185,000</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-sans">S3 Encrypted Storage</span>
              <span className="font-bold font-mono text-gray-900">4.12 GB (PostEx Labels)</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-sans">API Gateway Latency</span>
              <span className="font-bold font-mono text-emerald-600">14 ms</span>
            </div>
          </div>
        </div>

        {/* Database backup trigger block */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-3xs space-y-4">
          <h4 className="text-xs font-bold text-gray-500 font-mono uppercase tracking-wider flex items-center gap-1.5">
            <HardDrive className="w-4 h-4 text-indigo-600" />
            Security & Backup Recovery
          </h4>
          <p className="text-xs text-gray-500 leading-relaxed font-sans">
            Instantly execute an automatic compressed SQL schema and file-metadata snapshot. Backup files are securely stored on our local S3-compatible node.
          </p>

          <button
            onClick={handleTriggerBackup}
            disabled={isBackupRunning}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
          >
            {isBackupRunning ? (
              <>
                <RefreshCcw className="w-4 h-4 animate-spin" /> Compressing Database...
              </>
            ) : backupSuccess ? (
              <>
                <Check className="w-4 h-4 text-white" /> Backup Completed!
              </>
            ) : (
              <>
                <Database className="w-4 h-4" /> Trigger Platform Snapshot
              </>
            )}
          </button>
        </div>

      </div>

      {/* RIGHT COLUMN: Directory, Configurations, and Audit Logs */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Sub-Tabs Nav */}
        <div className="flex border-b border-gray-200 gap-1.5 p-1.5 bg-gray-50 rounded-lg">
          <button
            onClick={() => setActiveSubTab('merchants')}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'merchants' ? 'bg-white text-gray-900 shadow-3xs' : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            <Building className="w-4 h-4" />
            Tenants Directory
          </button>
          <button
            onClick={() => setActiveSubTab('settings')}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'settings' ? 'bg-white text-gray-900 shadow-3xs' : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            Core Settings
          </button>
          <button
            onClick={() => setActiveSubTab('logs')}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'logs' ? 'bg-white text-gray-900 shadow-3xs' : 'text-gray-400 hover:text-gray-700'
            }`}
          >
            <Lock className="w-4 h-4" />
            Platform Audit Logs
          </button>
        </div>

        {/* 1. Merchants Segment */}
        {activeSubTab === 'merchants' && (
          <div className="bg-white border border-gray-200/80 rounded-xl overflow-hidden shadow-3xs space-y-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 font-mono uppercase tracking-wider">
                  <th className="p-4">Store Domain</th>
                  <th className="p-4">Merchant contact</th>
                  <th className="p-4">Subscription tier</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Plan Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                {stores.map(store => (
                  <tr key={store.id} className="hover:bg-gray-50/50 transition-all">
                    <td className="p-4">
                      <div className="font-bold text-gray-900">{store.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{store.subdomain}.buypak.pk</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-gray-800">{store.ownerEmail}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{store.ownerPhone}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded text-[10px] font-bold font-mono uppercase">
                        {subPlans[store.id] || 'Starter'}
                      </span>
                    </td>
                    <td className="p-4 text-emerald-600 font-bold font-mono">
                      ● Active
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={subPlans[store.id] || 'Starter'}
                        onChange={(e) => handleUpdatePlan(store.id, e.target.value)}
                        className="px-2 py-1 border border-gray-200 rounded text-[11px] font-semibold bg-white"
                      >
                        <option value="Starter Core">Starter Core (COD Only)</option>
                        <option value="Scale Pro">Scale Pro (Ads Pixel Integration)</option>
                        <option value="Enterprise Core">Enterprise Core (Automation API)</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. Platform Core Settings */}
        {activeSubTab === 'settings' && (
          <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-3xs space-y-4">
            <h4 className="text-xs font-bold text-gray-500 font-mono uppercase tracking-wider">Platform Security Limits</h4>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-gray-700">Global Rate Limiting (req / min)</span>
                  <span className="font-mono font-bold text-gray-900">{rateLimit}</span>
                </div>
                <input 
                  type="range" min="50" max="500" step="50"
                  value={rateLimit} 
                  onChange={(e) => setRateLimit(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Sandbox Gateway</label>
                  <select className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white">
                    <option value="active">Active (PostEx Mock sandbox)</option>
                    <option value="live">Live Production Routes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Auto-Backup Frequency</label>
                  <select className="w-full px-3 py-1.5 border border-gray-200 rounded-lg bg-white">
                    <option value="daily">Every 24 Hours</option>
                    <option value="weekly">Every 7 Days</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Platform Audit Logs */}
        {activeSubTab === 'logs' && (
          <div className="bg-white border border-gray-200/85 rounded-xl overflow-hidden shadow-3xs">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 font-mono text-[10px] font-bold text-gray-500 uppercase">
              Operations Audit Ledger
            </div>
            <div className="divide-y divide-gray-100 text-xs leading-relaxed max-h-72 overflow-y-auto">
              {auditLogs.map(log => (
                <div key={log.id} className="p-3.5 space-y-1 hover:bg-gray-50/50 transition-all">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-gray-900 font-mono uppercase bg-gray-100 px-1.5 rounded">{log.operator}</span>
                    <span className="text-gray-400 font-mono">{log.timestamp.substring(11, 19)}</span>
                  </div>
                  <div className="font-semibold text-gray-800">{log.action}</div>
                  <p className="text-gray-500 italic">"{log.details}"</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

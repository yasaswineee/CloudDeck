import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Server,
  Activity,
  IndianRupee,
  PlusCircle,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import InstanceCard from '../components/InstanceCard';

export default function DashboardPage() {
  const location = useLocation();
  const [instances, setInstances] = useState([]);
  const [summary, setSummary] = useState({
    totalCost: 0,
    activeCount: 0,
    runningCount: 0,
    budget: null,
    percentUsed: null,
    warning: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(() => location.state?.message || '');
  const [busyMap, setBusyMap] = useState({});

  const fetchDashboard = useCallback(async () => {
    setError('');
    try {
      const [instRes, billRes] = await Promise.all([
        api.get('/instances'),
        api.get('/billing/summary'),
      ]);
      setInstances(instRes.data.instances || []);
      const billData = billRes.data.data || {};
      setSummary({
        totalCost: billData.totalCost ?? 0,
        activeCount: billData.activeCount ?? 0,
        runningCount: billData.runningCount ?? 0,
        budget: billData.budget ?? null,
        percentUsed: billData.percentUsed ?? null,
        warning: Boolean(billData.warning),
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your servers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleAction = async (instanceId, action) => {
    setToast('');
    setError('');
    setBusyMap((prev) => ({ ...prev, [instanceId]: action }));

    try {
      const res = await api.post(`/instances/${instanceId}/${action}`);
      const updated = res.data.instance;
      setToast(`Instance "${updated.name}" is now ${updated.status}.`);
      await fetchDashboard();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} instance.`);
    } finally {
      setBusyMap((prev) => {
        const copy = { ...prev };
        delete copy[instanceId];
        return copy;
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Instances Dashboard</h1>
          <p className="text-sm text-slate-500">
            Launch, control, and monitor your CloudDeck servers.
          </p>
        </div>

        <Link
          to="/launch"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Launch Server</span>
        </Link>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Active Servers</p>
            <p className="text-xl font-bold text-slate-900">{summary.activeCount} / 5</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Running Now</p>
            <p className="text-xl font-bold text-slate-900">{summary.runningCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Cost</p>
            <p className="text-xl font-bold text-slate-900">
              ₹{Number(summary.totalCost).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Budget Warning Banner (80%+ of budget) */}
      {summary.budget !== null && summary.warning && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Budget Warning:</strong> You have used {summary.percentUsed}% (₹
              {Number(summary.totalCost).toFixed(2)} of ₹{Number(summary.budget).toFixed(2)}).
            </span>
          </div>
          <Link to="/billing" className="text-xs font-semibold text-amber-800 hover:underline shrink-0">
            Manage Budget
          </Link>
        </div>
      )}

      {/* Feedback banners */}
      {toast && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboard}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Instances List */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 flex items-center justify-center gap-2 text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Loading your instances...</span>
        </div>
      ) : instances.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <Server className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            No servers yet, launch one
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Pick a server size and start metering usage in seconds.
          </p>
          <Link
            to="/launch"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Launch Your First Server</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {instances.map((inst) => (
            <InstanceCard
              key={inst._id}
              instance={inst}
              onAction={handleAction}
              busyAction={busyMap[inst._id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

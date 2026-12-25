import { useState, useEffect, useCallback } from 'react';
import { Receipt, Loader2, AlertCircle, RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react';
import api from '../services/api';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  running: 'bg-emerald-100 text-emerald-800',
  stopped: 'bg-slate-200 text-slate-700',
  terminated: 'bg-red-100 text-red-700',
};

export default function BillingPage() {
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetMsg, setBudgetMsg] = useState('');

  const fetchBilling = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/billing/summary');
      const data = res.data.data;
      setBilling(data);
      setBudgetInput(data.budget !== null && data.budget !== undefined ? String(data.budget) : '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load billing summary.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBilling();
  }, [fetchBilling]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setError('');
    setBudgetMsg('');

    const parsed = budgetInput.trim() === '' ? null : Number(budgetInput);
    if (parsed !== null && (!Number.isFinite(parsed) || parsed < 0)) {
      setError('Budget must be a number >= 0, or leave blank for no limit.');
      return;
    }

    setSavingBudget(true);
    try {
      await api.put('/budget', { budget: parsed });
      setBudgetMsg(parsed === null ? 'Budget limit cleared.' : `Budget updated to ₹${parsed}.`);
      await fetchBilling();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update budget.');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleClearBudget = async () => {
    setError('');
    setBudgetMsg('');
    setSavingBudget(true);
    try {
      await api.put('/budget', { budget: null });
      setBudgetMsg('Budget limit cleared.');
      await fetchBilling();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear budget.');
    } finally {
      setSavingBudget(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing Summary</h1>
          <p className="text-sm text-slate-500">
            Pay-as-you-go usage across all servers (running servers metered up to now).
          </p>
        </div>
        <button
          type="button"
          onClick={fetchBilling}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchBilling}
            className="text-xs font-semibold hover:underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 flex items-center justify-center gap-2 text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Calculating usage...</span>
        </div>
      ) : billing ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Total Cost (INR)</p>
              <p className="text-2xl font-bold text-indigo-600 mt-1">
                ₹{Number(billing.totalCost).toFixed(2)}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Active Servers</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {billing.activeCount} / 5
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Running Now</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {billing.runningCount}
              </p>
            </div>
          </div>

          {/* Budget Guard Settings Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-indigo-600" />
                  <span>Budget Guard</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Warns at 80% usage and blocks Launch/Start if a 24h projection exceeds your limit.
                </p>
              </div>

              <form onSubmit={handleSaveBudget} className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder="No limit (INR)"
                  className="w-40 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={savingBudget}
                  className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                >
                  {savingBudget ? 'Saving...' : 'Save Budget'}
                </button>
                {billing.budget !== null && (
                  <button
                    type="button"
                    disabled={savingBudget}
                    onClick={handleClearBudget}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </form>
            </div>

            {budgetMsg && (
              <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>{budgetMsg}</span>
              </div>
            )}

            {billing.budget !== null && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-600">
                    Used: ₹{Number(billing.totalCost).toFixed(2)} / ₹{Number(billing.budget).toFixed(2)}
                  </span>
                  <span
                    className={`font-semibold ${
                      billing.warning ? 'text-amber-700' : 'text-slate-700'
                    }`}
                  >
                    {billing.percentUsed}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      billing.warning ? 'bg-amber-500' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${Math.min(100, billing.percentUsed || 0)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {billing.perInstance.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
              <Receipt className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h2 className="text-base font-semibold text-slate-900 mb-1">
                No servers yet, launch one
              </h2>
              <p className="text-sm text-slate-500">
                Launch and start a server to see per-instance billing here.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                    <th className="py-3 px-4">Server</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Hours Run</th>
                    <th className="py-3 px-4 text-right">Cost (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {billing.perInstance.map((row) => (
                    <tr key={row.instanceId} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{row.name}</td>
                      <td className="py-3 px-4 capitalize text-slate-600">{row.size}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                            STATUS_BADGE[row.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-700">
                        {Number(row.hoursRun).toFixed(2)} hrs
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold text-slate-900">
                        ₹{Number(row.cost).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

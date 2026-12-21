import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PlusCircle, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../services/api';

const SIZE_OPTIONS = [
  { value: 'small', label: 'Small', price: 2, desc: '1 vCPU • 1 GB RAM' },
  { value: 'medium', label: 'Medium', price: 4, desc: '2 vCPU • 4 GB RAM' },
  { value: 'large', label: 'Large', price: 8, desc: '4 vCPU • 8 GB RAM' },
];

export default function LaunchPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [size, setSize] = useState('small');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 40) {
      setError('Server name must be between 3 and 40 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/instances', { name: trimmed, size });
      const created = res.data.instance;
      navigate('/', {
        replace: true,
        state: { message: `Launched "${created.name}" (${created.size}). Click Start to begin metering.` },
      });
    } catch (err) {
      const apiMsg =
        err.response?.data?.details?.[0]?.message ||
        err.response?.data?.message ||
        'Failed to launch server.';
      setError(apiMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h1 className="text-xl font-bold text-slate-900 mb-1">Launch a New Server</h1>
        <p className="text-sm text-slate-500 mb-6">
          Servers start in <strong>pending</strong> status (₹0 until you click Start). Max 5 active servers per account.
        </p>

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="instance-name" className="block text-sm font-medium text-slate-700 mb-1">
              Server Name
            </label>
            <input
              id="instance-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. web-prod-1"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
            <p className="mt-1 text-xs text-slate-500">3 to 40 characters.</p>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">Instance Size</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SIZE_OPTIONS.map((opt) => {
                const selected = size === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`rounded-xl border p-4 cursor-pointer transition-all ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="size"
                      value={opt.value}
                      checked={selected}
                      onChange={(e) => setSize(e.target.value)}
                      className="sr-only"
                    />
                    <div className="font-semibold text-slate-900">{opt.label}</div>
                    <div className="text-sm font-bold text-indigo-600 mt-0.5">
                      ₹{opt.price}/hr
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{opt.desc}</div>
                  </label>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PlusCircle className="w-4 h-4" />
            )}
            <span>{submitting ? 'Launching...' : 'Launch Server'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Play, Square, Trash2, Loader2, Server } from 'lucide-react';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  running: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  stopped: 'bg-slate-200 text-slate-700 border-slate-300',
  terminated: 'bg-red-100 text-red-700 border-red-200',
};

export default function InstanceCard({ instance, onAction, busyAction }) {
  const [confirmTerminate, setConfirmTerminate] = useState(false);

  const isTerminated = instance.status === 'terminated';
  const isBusy = Boolean(busyAction);

  const canStart = instance.status === 'pending' || instance.status === 'stopped';
  const canStop = instance.status === 'running';
  const canTerminate = instance.status !== 'terminated';

  const handleTerminateClick = () => {
    setConfirmTerminate(true);
  };

  const handleConfirmTerminate = async () => {
    setConfirmTerminate(false);
    await onAction(instance._id, 'terminate');
  };

  return (
    <div
      className={`rounded-xl border p-5 transition-all ${
        isTerminated
          ? 'bg-slate-100 border-slate-200 opacity-60'
          : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`p-2 rounded-lg ${
              isTerminated ? 'bg-slate-200 text-slate-500' : 'bg-indigo-50 text-indigo-600'
            }`}
          >
            <Server className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-900 truncate">{instance.name}</h3>
            <p className="text-xs text-slate-500 capitalize">
              {instance.size} • ₹{instance.pricePerHour}/hr
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize shrink-0 ${
            STATUS_BADGE[instance.status] || 'bg-slate-100 text-slate-700'
          }`}
        >
          {instance.status}
        </span>
      </div>

      {!isTerminated && (
        <div className="pt-3 border-t border-slate-100">
          {confirmTerminate ? (
            <div className="flex items-center justify-between gap-2 bg-red-50 border border-red-200 rounded-lg p-2.5">
              <span className="text-xs font-medium text-red-800">
                Terminate permanently?
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleConfirmTerminate}
                  className="px-2.5 py-1 rounded text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmTerminate(false)}
                  className="px-2.5 py-1 rounded text-xs font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {canStart && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAction(instance._id, 'start')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {busyAction === 'start' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>Start</span>
                </button>
              )}

              {canStop && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAction(instance._id, 'stop')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {busyAction === 'stop' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Square className="w-3.5 h-3.5" />
                  )}
                  <span>Stop</span>
                </button>
              )}

              {canTerminate && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleTerminateClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors ml-auto cursor-pointer"
                >
                  {busyAction === 'terminate' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>Terminate</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

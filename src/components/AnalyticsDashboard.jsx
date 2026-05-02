import { useAppContext } from '../context/AppContext';

function MetricCard({ metric, accentClass }) {
  return (
    <article className="flex min-h-[120px] flex-1 flex-col rounded-2xl border border-white/10 bg-panel/90 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-white/60">Algorithm</p>
          <h3 className="mt-1 text-lg font-semibold text-white">{metric.name}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${accentClass}`}>{metric.status}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-white/80">
        <div>
          <p className="text-white/50">Execution Time</p>
          <p>{metric.executionTime} ms</p>
        </div>
        <div>
          <p className="text-white/50">Nodes Explored</p>
          <p>{metric.nodesExplored}</p>
        </div>
        <div>
          <p className="text-white/50">Final Path Cost</p>
          <p>{metric.pathCost ?? '-'}</p>
        </div>
        <div>
          <p className="text-white/50">Details</p>
          <p>{metric.extra || '-'}</p>
        </div>
      </div>
    </article>
  );
}

export default function AnalyticsDashboard() {
  const { metrics } = useAppContext();

  return (
    <section className="sticky bottom-0 z-10 flex h-[150px] gap-4 border-t border-white/10 bg-[#121b36]/95 p-4 backdrop-blur">
      <MetricCard metric={metrics.primary} accentClass="bg-emerald-500/15 text-emerald-300" />
      <MetricCard metric={metrics.secondary} accentClass="bg-sky-500/15 text-sky-300" />
    </section>
  );
}

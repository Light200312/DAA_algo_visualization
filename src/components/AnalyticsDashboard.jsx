import { useAppContext } from '../context/AppContext';

function MetricCard({ metric, accentClass }) {
  return (
    <article className="metric-card">
      <div className="metric-card-header">
        <div>
          <p className="metric-card-label">Algorithm</p>
          <h3 className="metric-card-name">{metric.name}</h3>
        </div>
        <span className={`metric-card-badge ${accentClass}`}>{metric.status}</span>
      </div>

      <div className="metric-card-body">
        <div>
          <p className="metric-card-stat-label">Time</p>
          <p className="metric-card-stat-value">{metric.executionTime} ms</p>
        </div>
        <div>
          <p className="metric-card-stat-label">Explored</p>
          <p className="metric-card-stat-value">{metric.nodesExplored}</p>
        </div>
        <div>
          <p className="metric-card-stat-label">Path Cost</p>
          <p className="metric-card-stat-value">{metric.pathCost ?? '-'}</p>
        </div>
        <div>
          <p className="metric-card-stat-label">Details</p>
          <p className="metric-card-stat-value">{metric.extra || '-'}</p>
        </div>
      </div>
    </article>
  );
}

export default function AnalyticsDashboard() {
  const { metrics } = useAppContext();

  return (
    <section className="analytics-dashboard">
      <MetricCard metric={metrics.primary} accentClass="badge-purple" />
      <MetricCard metric={metrics.secondary} accentClass="badge-cyan" />
      {metrics.tertiary && metrics.tertiary.name && (
        <MetricCard metric={metrics.tertiary} accentClass="badge-blue" />
      )}
    </section>
  );
}

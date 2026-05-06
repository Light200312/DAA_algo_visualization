import { useEffect, useRef } from 'react';
import { SORT_META } from '../lib/algorithms/sorting';

const BAR_GAP = 1;

function drawBars(canvas, frame, algoKey) {
  if (!canvas || !frame) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width / (window.devicePixelRatio || 1);
  const H = canvas.height / (window.devicePixelRatio || 1);
  const { array, comparing, swapping, sorted } = frame;
  const n = array.length;
  if (n === 0) return;
  const max = Math.max(...array);
  const barW = (W - BAR_GAP * (n - 1)) / n;
  const meta = SORT_META[algoKey];

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.fillStyle = '#0a0e1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const comparingSet = new Set(comparing);
  const swappingSet = new Set(swapping);
  const sortedSet = new Set(sorted);

  for (let i = 0; i < n; i += 1) {
    const x = i * (barW + BAR_GAP);
    const barH = max > 0 ? (array[i] / max) * (H - 4) : 0;
    const y = H - barH;

    let color;
    if (sortedSet.has(i)) {
      color = '#ffffff'; // sorted — white
    } else if (swappingSet.has(i)) {
      color = '#f97316'; // swapping — orange
    } else if (comparingSet.has(i)) {
      color = '#facc15'; // comparing — yellow
    } else {
      color = meta.color; // default algo color
    }

    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.max(barW, 1), barH);
  }
}

export default function SortingPanel({ algoKey, frame, metrics, isActive }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const meta = SORT_META[algoKey];

  // Resize canvas to fill container
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (frame) drawBars(canvas, frame, algoKey);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Redraw on every frame change
  useEffect(() => {
    if (frame) drawBars(canvasRef.current, frame, algoKey);
  }, [frame, algoKey]);

  const isDone = metrics?.status === 'Done';
  const isRunning = metrics?.status === 'Sorting';

  return (
    <div className={`sort-panel ${isActive ? 'sort-panel--active' : ''}`}>
      {/* Header */}
      <div className="sort-panel-header">
        <span className="sort-panel-label" style={{ color: meta.color }}>{meta.label}</span>
        <div className="sort-panel-badges">
          <span className="maze-complexity-badge">T: {meta.time}</span>
          <span className="maze-complexity-badge">S: {meta.space}</span>
          {metrics?.status && (
            <span
              className="metric-card-badge"
              style={{
                background: isDone ? 'rgba(255,255,255,0.12)' : isRunning ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
                color: isDone ? '#fff' : isRunning ? '#6ee7b7' : 'rgba(232,237,245,0.5)',
              }}
            >
              {metrics.status}
            </span>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="sort-canvas-container">
        <canvas ref={canvasRef} className="sort-canvas" />
      </div>

      {/* Metric row */}
      <div className="sort-metric-row">
        <div className="sort-metric-item">
          <span className="maze-metric-label">Swaps</span>
          <span className="maze-metric-value">{metrics?.swaps ?? 0}</span>
        </div>
        <div className="sort-metric-item">
          <span className="maze-metric-label">Comparisons</span>
          <span className="maze-metric-value">{metrics?.comparisons ?? 0}</span>
        </div>
        <div className="sort-metric-item">
          <span className="maze-metric-label">Time</span>
          <span className="maze-metric-value">{metrics?.executionTime ?? 0} ms</span>
        </div>
        <div className="sort-metric-item">
          <span className="maze-metric-label">Frames</span>
          <span className="maze-metric-value">{metrics?.totalFrames ?? 0}</span>
        </div>
      </div>
    </div>
  );
}

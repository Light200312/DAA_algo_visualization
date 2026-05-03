import { useEffect, useRef } from 'react';
import { CELL, GRID_SIZE } from '../lib/grid';

const COLORS = {
  background: '#0a0e1a',
  wall: '#2a3a5c',
  corridor: '#111827',
  start: '#00d084',
  end: '#ff4d6d',
};

export default function MazeCanvas({
  grid,
  start,
  end,
  visitedCells = [],
  pathCells = [],
  heatmapData = [],
  visitColor = '#8b3fd1',
  pathColor = 'rgba(74, 222, 128, 0.85)',
  label = '',
  accentColor = '#8b3fd1',
  onCellClick,
  interactive = false,
  // metric data
  metric = null,
  accentClass = '',
  timeComplexity = '',
  spaceComplexity = '',
}) {  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = parseFloat(canvas.style.width || '0');
    if (!size) return;

    const cellSize = size / GRID_SIZE;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, size, size);

    // Build lookups
    const visitedLookup = new Set(visitedCells.map((p) => `${p.row},${p.col}`));
    const pathLookup = new Set(pathCells.map((p) => `${p.row},${p.col}`));

    // Build heatmap lookup
    let heatmapLookup = null;
    if (heatmapData.length > 0) {
      heatmapLookup = new Map();
      const finiteScores = heatmapData.map((item) => item.score).filter(Number.isFinite);
      const min = Math.min(...finiteScores);
      const max = Math.max(...finiteScores);
      const range = max - min || 1;
      heatmapData.forEach((item) => {
        const intensity = Number.isFinite(item.score) ? 1 - (item.score - min) / range : 0;
        heatmapLookup.set(`${item.row},${item.col}`, intensity);
      });
    }

    // Draw cells
    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        const x = col * cellSize;
        const y = row * cellSize;
        const key = `${row},${col}`;
        const isWall = grid[row][col] === CELL.WALL;

        if (isWall) {
          ctx.fillStyle = COLORS.wall;
          ctx.fillRect(x, y, cellSize, cellSize);
        } else {
          ctx.fillStyle = COLORS.corridor;
          ctx.fillRect(x, y, cellSize, cellSize);

          if (heatmapLookup && heatmapLookup.has(key)) {
            const intensity = heatmapLookup.get(key);
            ctx.fillStyle = `rgba(59, 130, 246, ${0.05 + intensity * 0.35})`;
            ctx.fillRect(x, y, cellSize, cellSize);
          }

          if (visitedLookup.has(key)) {
            ctx.fillStyle = visitColor;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(x + 0.5, y + 0.5, cellSize - 1, cellSize - 1);
            ctx.globalAlpha = 1;
          }

          if (pathLookup.has(key)) {
            ctx.fillStyle = pathColor;
            ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
          }
        }

        ctx.strokeStyle = 'rgba(30, 45, 75, 0.5)';
        ctx.lineWidth = 0.5;
        if (col < GRID_SIZE - 1) {
          ctx.beginPath();
          ctx.moveTo(x + cellSize, y);
          ctx.lineTo(x + cellSize, y + cellSize);
          ctx.stroke();
        }
        if (row < GRID_SIZE - 1) {
          ctx.beginPath();
          ctx.moveTo(x, y + cellSize);
          ctx.lineTo(x + cellSize, y + cellSize);
          ctx.stroke();
        }
      }
    }

    if (start) {
      const sx = start.col * cellSize + cellSize / 2;
      const sy = start.row * cellSize + cellSize / 2;
      ctx.beginPath();
      ctx.arc(sx, sy, cellSize * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.start;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 208, 132, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (end) {
      const ex = end.col * cellSize + cellSize / 2;
      const ey = end.row * cellSize + cellSize / 2;
      ctx.fillStyle = COLORS.end;
      ctx.beginPath();
      ctx.moveTo(ex, ey - cellSize * 0.35);
      ctx.lineTo(ex + cellSize * 0.3, ey + cellSize * 0.25);
      ctx.lineTo(ex - cellSize * 0.3, ey + cellSize * 0.25);
      ctx.closePath();
      ctx.fill();
    }
  }, [grid, start, end, visitedCells, pathCells, heatmapData, visitColor, pathColor]);

  const handlePointer = (event) => {
    if (!interactive || !onCellClick) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cellSz = rect.width / GRID_SIZE;
    const col = Math.floor((event.clientX - rect.left) / cellSz);
    const row = Math.floor((event.clientY - rect.top) / cellSz);
    if (row >= 0 && col >= 0 && row < GRID_SIZE && col < GRID_SIZE) {
      onCellClick({ row, col });
    }
  };

  return (
    <div className="maze-panel">
      {/* Canvas header — just the label */}
      <div className="maze-header">
        <span className="maze-label" style={{ color: accentColor }}>{label}</span>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="maze-canvas-container">
        <canvas
          ref={canvasRef}
          onMouseDown={handlePointer}
          onMouseMove={(event) => {
            if (event.buttons === 1) handlePointer(event);
          }}
          className="maze-canvas"
        />
      </div>

      {/* Metric card below the canvas */}
      {metric && (
        <div className="maze-metric-card">
          <div className="maze-metric-header">
            <span className={`metric-card-badge ${accentClass}`}>{metric.status || 'Idle'}</span>
            {timeComplexity && (
              <span className="maze-complexity-badge" title="Time Complexity">
                T: {timeComplexity}
              </span>
            )}
            {spaceComplexity && (
              <span className="maze-complexity-badge" title="Space Complexity">
                S: {spaceComplexity}
              </span>
            )}
          </div>
          <div className="maze-metric-grid">
            <div className="maze-metric-item">
              <span className="maze-metric-label">Time</span>
              <span className="maze-metric-value">{metric.executionTime ?? 0} ms</span>
            </div>
            <div className="maze-metric-item">
              <span className="maze-metric-label">Explored</span>
              <span className="maze-metric-value">{metric.nodesExplored ?? 0}</span>
            </div>
            <div className="maze-metric-item">
              <span className="maze-metric-label">Path Cost</span>
              <span className="maze-metric-value">{metric.pathCost ?? '-'}</span>
            </div>
            <div className="maze-metric-item">
              <span className="maze-metric-label">Details</span>
              <span className="maze-metric-value maze-metric-value--detail">{metric.extra || '-'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { CELL, GRID_SIZE, MODULES, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';

const COLORS = {
  background: '#162447',
  border: '#2a2a4a',
  wall: '#0f3460',
  start: '#00d084',
  end: '#ff4d6d',
  artifact: '#f6c90e',
  visit: '#ff9f1c',
  visitGlow: '#ffd166',
  dijkstraPath: '#4ade80',
  greedyPath: '#4ade80',
  backtrackingPath: '#60a5fa',
};

function drawCircle(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export default function CanvasBoard() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const {
    grid,
    start,
    end,
    artifacts,
    mutateCell,
    overlay,
    moduleMode,
    runContext,
  } = useAppContext();

  const heatmapLookup = useMemo(() => {
    if (!overlay.floydHeatmap.length) return new Map();

    const finiteScores = overlay.floydHeatmap.map((item) => item.score).filter(Number.isFinite);
    const min = Math.min(...finiteScores);
    const max = Math.max(...finiteScores);
    const range = max - min || 1;
    const map = new Map();

    overlay.floydHeatmap.forEach((item) => {
      const intensity = Number.isFinite(item.score) ? 1 - (item.score - min) / range : 0;
      map.set(`${item.row},${item.col}`, intensity);
    });
    return map;
  }, [overlay.floydHeatmap]);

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

    const visitedLookup = new Set(overlay.dijkstraVisited.map((point) => `${point.row},${point.col}`));
    const dijkstraPathLookup = new Set(overlay.dijkstraPath.map((point) => `${point.row},${point.col}`));
    const greedyPathLookup = new Set(overlay.greedyPath.map((point) => `${point.row},${point.col}`));
    const backtrackingPathLookup = new Set(
      overlay.backtrackingPath.map((point) => `${point.row},${point.col}`),
    );

    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        const x = col * cellSize;
        const y = row * cellSize;
        const key = `${row},${col}`;

        if (heatmapLookup.has(key)) {
          const intensity = heatmapLookup.get(key);
          ctx.fillStyle = `rgba(233, 69, 96, ${0.12 + intensity * 0.45})`;
          ctx.fillRect(x, y, cellSize, cellSize);
        }

        if (grid[row][col] === CELL.WALL) {
          ctx.fillStyle = COLORS.wall;
          ctx.fillRect(x, y, cellSize, cellSize);
        }

        if (visitedLookup.has(key)) {
          ctx.fillStyle = 'rgba(255, 159, 28, 0.4)';
          ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
          ctx.strokeStyle = COLORS.visitGlow;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
        }

        if (dijkstraPathLookup.has(key) || greedyPathLookup.has(key) || backtrackingPathLookup.has(key)) {
          ctx.fillStyle = dijkstraPathLookup.has(key)
            ? 'rgba(74, 222, 128, 0.7)'
            : greedyPathLookup.has(key)
              ? 'rgba(74, 222, 128, 0.55)'
              : 'rgba(96, 165, 250, 0.72)';
          ctx.fillRect(x + cellSize * 0.15, y + cellSize * 0.15, cellSize * 0.7, cellSize * 0.7);
        }

        ctx.strokeStyle = COLORS.border;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);
      }
    }

    if (moduleMode === MODULES.TSP && overlay.backtrackingGhostRoute.length > 1 && runContext?.points) {
      ctx.save();
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();

      overlay.backtrackingGhostRoute.forEach((pointIndex, index) => {
        const point = runContext.points[pointIndex];
        const x = point.col * cellSize + cellSize / 2;
        const y = point.row * cellSize + cellSize / 2;
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.restore();
    }

    if (start) {
      const x = start.col * cellSize + cellSize / 2;
      const y = start.row * cellSize + cellSize / 2;
      drawCircle(ctx, x, y, cellSize * 0.28, COLORS.start);
    }

    if (moduleMode === MODULES.PATHFINDING && end) {
      const x = end.col * cellSize + cellSize / 2;
      const y = end.row * cellSize + cellSize / 2;
      ctx.fillStyle = COLORS.end;
      ctx.beginPath();
      ctx.moveTo(x, y - cellSize * 0.3);
      ctx.lineTo(x + cellSize * 0.28, y + cellSize * 0.25);
      ctx.lineTo(x - cellSize * 0.28, y + cellSize * 0.25);
      ctx.closePath();
      ctx.fill();
    }

    if (moduleMode === MODULES.TSP) {
      artifacts.forEach((artifact) => {
        const x = artifact.col * cellSize + cellSize / 2;
        const y = artifact.row * cellSize + cellSize / 2;
        drawCircle(ctx, x, y, cellSize * 0.22, COLORS.artifact);
        ctx.strokeStyle = '#fff0a8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }
  }, [artifacts, end, grid, heatmapLookup, moduleMode, overlay, runContext, start]);

  const handlePointer = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cellSize = rect.width / GRID_SIZE;
    const col = Math.floor((event.clientX - rect.left) / cellSize);
    const row = Math.floor((event.clientY - rect.top) / cellSize);
    if (row >= 0 && col >= 0 && row < GRID_SIZE && col < GRID_SIZE) {
      mutateCell({ row, col });
    }
  };

  return (
    <div ref={containerRef} className="relative flex h-full w-full items-center justify-center p-4">
      <canvas
        ref={canvasRef}
        onMouseDown={handlePointer}
        onMouseMove={(event) => {
          if (event.buttons === 1) {
            handlePointer(event);
          }
        }}
        className="rounded-2xl border border-white/10 bg-panel shadow-[0_0_40px_rgba(15,52,96,0.35)]"
      />
      <div className="pointer-events-none absolute bottom-8 left-8 rounded-2xl border border-white/10 bg-[#10162f]/85 p-3 text-xs text-white/70">
        <p>Legend</p>
        <p>Orange: frontier search</p>
        <p>Green: Greedy / Dijkstra route</p>
        <p>Blue: Backtracking optimal route</p>
        <p>Pink overlay: Floyd-Warshall heatmap</p>
      </div>
    </div>
  );
}

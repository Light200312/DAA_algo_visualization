import { useMemo } from 'react';
import { MODULES, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';
import MazeCanvas from './MazeCanvas';

// Time / space complexity constants
const ALGO_META = {
  dijkstra: {
    timeComplexity: 'O((V+E) log V)',
    spaceComplexity: 'O(V)',
  },
  astar: {
    timeComplexity: 'O((V+E) log V)',
    spaceComplexity: 'O(V)',
  },
  floyd: {
    timeComplexity: 'O(V³)',
    spaceComplexity: 'O(V²)',
  },
};

/** Rank algorithms by path cost first, then by execution time */
function buildRanking(metrics) {
  const algos = [
    { key: 'primary', label: metrics.primary.name, metric: metrics.primary },
    { key: 'secondary', label: metrics.secondary.name, metric: metrics.secondary },
    ...(metrics.tertiary?.name ? [{ key: 'tertiary', label: metrics.tertiary.name, metric: metrics.tertiary }] : []),
  ].filter(({ metric }) => metric.status !== 'Idle' && metric.status !== 'Disabled');

  if (algos.length === 0) return [];

  const ranked = [...algos].sort((a, b) => {
    const aCost = typeof a.metric.pathCost === 'number' ? a.metric.pathCost : Infinity;
    const bCost = typeof b.metric.pathCost === 'number' ? b.metric.pathCost : Infinity;
    if (aCost !== bCost) return aCost - bCost;
    return (a.metric.executionTime ?? Infinity) - (b.metric.executionTime ?? Infinity);
  });

  return ranked;
}

const MEDAL = ['🥇', '🥈', '🥉'];
const RANK_ACCENT = ['#fbbf24', '#94a3b8', '#cd7f32'];

export default function CanvasBoard() {
  const {
    grid,
    start,
    end,
    artifacts,
    mutateCell,
    overlay,
    moduleMode,
    runContext,
    metrics,
  } = useAppContext();

  const tspPath = useMemo(() => {
    return [...overlay.greedyPath, ...overlay.backtrackingPath];
  }, [overlay.greedyPath, overlay.backtrackingPath]);

  const ranking = useMemo(() => buildRanking(metrics), [metrics]);

  // Determine if all algorithms have finished (not Idle, not Running, not Disabled)
  const allDone = useMemo(() => {
    if (!runContext) return false;
    const slots = [metrics.primary, metrics.secondary, metrics.tertiary].filter(Boolean);
    return slots.every(
      (m) => m.status !== 'Running' && m.status !== 'Idle' && m.status !== 'Disabled' && m.status !== '',
    );
  }, [metrics, runContext]);

  if (moduleMode === MODULES.PATHFINDING) {
    return (
      <div className="canvas-board">
        <div className="maze-grid">
          {/* Dijkstra */}
          <MazeCanvas
            grid={grid}
            start={start}
            end={end}
            visitedCells={overlay.dijkstraVisited}
            pathCells={overlay.dijkstraPath}
            visitColor="rgba(139, 63, 209, 0.6)"
            pathColor="rgba(74, 222, 128, 0.85)"
            label="Dijkstra's Algorithm"
            accentColor="#a855f7"
            interactive={true}
            onCellClick={mutateCell}
            metric={metrics.primary}
            accentClass="badge-purple"
            timeComplexity={ALGO_META.dijkstra.timeComplexity}
            spaceComplexity={ALGO_META.dijkstra.spaceComplexity}
          />

          {/* A* Search */}
          <MazeCanvas
            grid={grid}
            start={start}
            end={end}
            visitedCells={overlay.astarVisited}
            pathCells={overlay.astarPath}
            visitColor="rgba(56, 189, 248, 0.6)"
            pathColor="rgba(250, 204, 21, 0.9)"
            label="A* Search"
            accentColor="#38bdf8"
            interactive={false}
            metric={metrics.secondary}
            accentClass="badge-cyan"
            timeComplexity={ALGO_META.astar.timeComplexity}
            spaceComplexity={ALGO_META.astar.spaceComplexity}
          />

          {/* Floyd-Warshall */}
          <MazeCanvas
            grid={grid}
            start={start}
            end={end}
            visitedCells={overlay.floydVisited ?? []}
            pathCells={overlay.floydPath}
            heatmapData={overlay.floydHeatmap}
            visitColor="rgba(59, 130, 246, 0.55)"
            pathColor="rgba(74, 222, 128, 0.85)"
            label="Floyd-Warshall"
            accentColor="#3b82f6"
            interactive={false}
            metric={metrics.tertiary}
            accentClass="badge-blue"
            timeComplexity={ALGO_META.floyd.timeComplexity}
            spaceComplexity={ALGO_META.floyd.spaceComplexity}
          />
        </div>

        {/* Performance ranking — shown after all algos complete */}
        {allDone && ranking.length > 0 && (
          <div className="ranking-bar">
            <span className="ranking-title">Performance Ranking</span>
            <div className="ranking-list">
              {ranking.map(({ key, label, metric }, i) => (
                <div key={key} className="ranking-item">
                  <span className="ranking-medal">{MEDAL[i] ?? `#${i + 1}`}</span>
                  <span className="ranking-name" style={{ color: RANK_ACCENT[i] ?? '#e8edf5' }}>
                    {label}
                  </span>
                  <span className="ranking-detail">
                    {typeof metric.pathCost === 'number' ? `cost ${metric.pathCost}` : metric.pathCost ?? '—'}
                    {' · '}
                    {metric.executionTime ?? 0} ms
                    {' · '}
                    {metric.nodesExplored ?? 0} nodes
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // TSP mode
  return (
    <div className="canvas-board">
      <div className="maze-grid maze-grid--single">
        <MazeCanvas
          grid={grid}
          start={start}
          end={null}
          visitedCells={[]}
          pathCells={tspPath}
          visitColor="rgba(139, 63, 209, 0.6)"
          pathColor="rgba(74, 222, 128, 0.7)"
          label="TSP Visualization"
          accentColor="#f6c90e"
          interactive={true}
          onCellClick={mutateCell}
          metric={metrics.primary}
          accentClass="badge-purple"
        />
      </div>
    </div>
  );
}

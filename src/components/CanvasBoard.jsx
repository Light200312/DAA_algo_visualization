import { useMemo } from 'react';
import { MODULES, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';
import MazeCanvas from './MazeCanvas';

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

  // For TSP mode — combined overlays for the single canvas
  const tspVisited = useMemo(() => [], []);
  const tspPath = useMemo(() => {
    return [...overlay.greedyPath, ...overlay.backtrackingPath];
  }, [overlay.greedyPath, overlay.backtrackingPath]);

  if (moduleMode === MODULES.PATHFINDING) {
    return (
      <div className="maze-grid">
        {/* Dijkstra's Algorithm */}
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
          nodesExplored={metrics.primary.nodesExplored}
          pathLength={typeof metrics.primary.pathCost === 'number' ? metrics.primary.pathCost : 0}
          status={metrics.primary.status}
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
          nodesExplored={metrics.secondary.nodesExplored}
          pathLength={typeof metrics.secondary.pathCost === 'number' ? metrics.secondary.pathCost : 0}
          status={metrics.secondary.status}
        />

        {/* Floyd-Warshall */}
        <MazeCanvas
          grid={grid}
          start={start}
          end={end}
          visitedCells={[]}
          pathCells={[]}
          heatmapData={overlay.floydHeatmap}
          visitColor="rgba(59, 130, 246, 0.5)"
          pathColor="rgba(74, 222, 128, 0.7)"
          label="Floyd-Warshall"
          accentColor="#3b82f6"
          interactive={false}
          nodesExplored={metrics.tertiary.nodesExplored}
          pathLength={typeof metrics.tertiary.pathCost === 'number' ? metrics.tertiary.pathCost : 0}
          status={metrics.tertiary.status}
        />
      </div>
    );
  }

  // TSP mode — show a single larger maze
  return (
    <div className="maze-grid maze-grid--single">
      <MazeCanvas
        grid={grid}
        start={start}
        end={null}
        visitedCells={tspVisited}
        pathCells={tspPath}
        visitColor="rgba(139, 63, 209, 0.6)"
        pathColor="rgba(74, 222, 128, 0.7)"
        label="TSP Visualization"
        accentColor="#f6c90e"
        interactive={true}
        onCellClick={mutateCell}
        nodesExplored={metrics.primary.nodesExplored}
        pathLength={typeof metrics.primary.pathCost === 'number' ? metrics.primary.pathCost : 0}
        status={metrics.primary.status}
      />
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CELL,
  createEmptyGrid,
  cloneGrid,
  GRID_SIZE,
  keyFromPoint,
  MODULES,
  PATH_ALGOS,
  randomMaze,
  samePoint,
  TOOLS,
  TSP_ALGOS,
} from '../lib/grid';
import { dijkstra, aStar, prepareFloydWarshallPayload } from '../lib/algorithms/pathfinding';
import { buildDistanceMatrix, buildRouteCells, greedyNearestNeighbor } from '../lib/algorithms/tsp';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

const AppContext = createContext(null);
const THEME_STORAGE_KEY = 'daa-theme';
const DEFAULT_START = { row: 3, col: 3 };
const DEFAULT_END = { row: GRID_SIZE - 4, col: GRID_SIZE - 4 };
const DEFAULT_ARTIFACTS = [
  { row: 7, col: 21 },
  { row: 12, col: 12 },
  { row: 20, col: 9 },
  { row: 22, col: 20 },
];

const metricTemplate = {
  name: '',
  executionTime: 0,
  nodesExplored: 0,
  pathCost: null,
  status: 'Idle',
  extra: '',
};

function createDefaultMetrics(module) {
  return module === MODULES.PATHFINDING
    ? {
        primary: { ...metricTemplate, name: 'Dijkstra' },
        secondary: { ...metricTemplate, name: 'A* Search' },
        tertiary: { ...metricTemplate, name: 'Floyd-Warshall' },
      }
    : {
        primary: { ...metricTemplate, name: 'Greedy Nearest Neighbor' },
        secondary: { ...metricTemplate, name: 'Backtracking Exact' },
        tertiary: { ...metricTemplate },
      };
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
  });
  const [grid, setGrid] = useState(() =>
    randomMaze(createEmptyGrid(), [DEFAULT_START, DEFAULT_END, ...DEFAULT_ARTIFACTS]),
  );
  const [moduleMode, setModuleMode] = useState(MODULES.PATHFINDING);
  const [pathAlgorithms, setPathAlgorithms] = useState({
    [PATH_ALGOS.DIJKSTRA]: true,
    [PATH_ALGOS.ASTAR]: true,
    [PATH_ALGOS.FLOYD]: true,
  });
  const [tspAlgorithms, setTspAlgorithms] = useState({
    [TSP_ALGOS.GREEDY]: true,
    [TSP_ALGOS.BACKTRACKING]: true,
  });
  const [activeTool, setActiveTool] = useState(TOOLS.WALL);
  const [start, setStart] = useState(DEFAULT_START);
  const [end, setEnd] = useState(DEFAULT_END);
  const [artifacts, setArtifacts] = useState(DEFAULT_ARTIFACTS);
  const [nextPlacement, setNextPlacement] = useState('start');
  const [speed, setSpeed] = useState(5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [metrics, setMetrics] = useState(() => createDefaultMetrics(MODULES.PATHFINDING));
  const [overlay, setOverlay] = useState({
    dijkstraVisited: [],
    dijkstraPath: [],
    astarVisited: [],
    astarPath: [],
    floydHeatmap: [],
    floydVisited: [],
    floydPath: [],
    greedyPath: [],
    backtrackingPath: [],
    backtrackingGhostRoute: [],
  });
  const [frames, setFrames] = useState([]);
  const [runContext, setRunContext] = useState(null);

  const floydWorkerRef = useRef(null);
  const backtrackingWorkerRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      floydWorkerRef.current?.terminate();
      backtrackingWorkerRef.current?.terminate();
    };
  }, []);

  useEffect(() => {
    setMetrics(createDefaultMetrics(moduleMode));
    setOverlay({
      dijkstraVisited: [],
      dijkstraPath: [],
      astarVisited: [],
      astarPath: [],
      floydHeatmap: [],
      floydVisited: [],
      floydPath: [],
      greedyPath: [],
      backtrackingPath: [],
      backtrackingGhostRoute: [],
    });
    setFrames([]);
    setIsPlaying(false);
  }, [moduleMode]);

  const clearRun = useCallback(() => {
    setIsPlaying(false);
    setFrames([]);
    setRunContext(null);
    floydWorkerRef.current?.terminate();
    floydWorkerRef.current = null;
    setOverlay((prev) => ({
      ...prev,
      dijkstraVisited: [],
      dijkstraPath: [],
      astarVisited: [],
      astarPath: [],
      floydHeatmap: [],
      floydVisited: [],
      floydPath: [],
      greedyPath: [],
      backtrackingPath: [],
      backtrackingGhostRoute: [],
    }));
    setMetrics(createDefaultMetrics(moduleMode));
  }, [moduleMode]);

  const clearGrid = useCallback(() => {
    setGrid(createEmptyGrid());
    setArtifacts([]);
    clearRun();
  }, [clearRun]);

  const generateMaze = useCallback(() => {
    const blocked = [start, end, ...artifacts].filter(Boolean);
    setGrid((current) => randomMaze(current, blocked));
    clearRun();
  }, [artifacts, clearRun, end, start]);

  const mutateCell = useCallback(
    (point) => {
      setGrid((current) => {
        const next = cloneGrid(current);
        if (activeTool === TOOLS.WALL) {
          if (!samePoint(point, start) && !samePoint(point, end) && !artifacts.some((item) => samePoint(item, point))) {
            next[point.row][point.col] = CELL.WALL;
          }
        } else if (activeTool === TOOLS.ERASE) {
          next[point.row][point.col] = CELL.EMPTY;
          if (samePoint(start, point)) setStart(null);
          if (samePoint(end, point)) setEnd(null);
          setArtifacts((currentArtifacts) => currentArtifacts.filter((item) => !samePoint(item, point)));
        } else if (activeTool === TOOLS.START_END) {
          next[point.row][point.col] = CELL.EMPTY;
          setArtifacts((currentArtifacts) => currentArtifacts.filter((item) => !samePoint(item, point)));
          if (nextPlacement === 'start') {
            setStart(point);
            setNextPlacement('end');
          } else {
            setEnd(point);
            setNextPlacement('start');
          }
        } else if (activeTool === TOOLS.ARTIFACT) {
          if (artifacts.length >= 8 && !artifacts.some((item) => samePoint(item, point))) {
            return current;
          }
          if (!samePoint(point, start) && !samePoint(point, end)) {
            next[point.row][point.col] = CELL.EMPTY;
            setArtifacts((currentArtifacts) => {
              const exists = currentArtifacts.some((item) => samePoint(item, point));
              if (exists) {
                return currentArtifacts.filter((item) => !samePoint(item, point));
              }
              return [...currentArtifacts, point];
            });
          }
        }
        return next;
      });
      clearRun();
    },
    [activeTool, artifacts, clearRun, end, nextPlacement, start],
  );

  const setMetric = useCallback((slot, updates) => {
    setMetrics((current) => ({
      ...current,
      [slot]: {
        ...current[slot],
        ...updates,
      },
    }));
  }, []);

  // Interleave frames from all algorithms so they animate simultaneously
  const interleaveFrames = useCallback((allFrames) => {
    const dijkstraVisit = allFrames.filter((f) => f.type === 'dijkstra-visit');
    const dijkstraPath = allFrames.filter((f) => f.type === 'dijkstra-path');
    const astarVisit = allFrames.filter((f) => f.type === 'astar-visit');
    const astarPath = allFrames.filter((f) => f.type === 'astar-path');
    const floydVisit = allFrames.filter((f) => f.type === 'floyd-visit');
    const greedyPath = allFrames.filter((f) => f.type === 'greedy-path');

    // Interleave visit frames so all algorithms animate simultaneously
    const maxVisitLen = Math.max(dijkstraVisit.length, astarVisit.length, floydVisit.length);
    const interleaved = [];

    for (let i = 0; i < maxVisitLen; i += 1) {
      if (i < dijkstraVisit.length) interleaved.push(dijkstraVisit[i]);
      if (i < astarVisit.length) interleaved.push(astarVisit[i]);
      if (i < floydVisit.length) interleaved.push(floydVisit[i]);
    }

    // Then path frames — interleave dijkstra/astar paths, floyd path appended after
    const maxPathLen = Math.max(dijkstraPath.length, astarPath.length);
    for (let i = 0; i < maxPathLen; i += 1) {
      if (i < dijkstraPath.length) interleaved.push(dijkstraPath[i]);
      if (i < astarPath.length) interleaved.push(astarPath[i]);
    }

    // Then greedy
    interleaved.push(...greedyPath);

    return interleaved;
  }, []);

  const runPathfinding = useCallback(() => {
    if (!start || !end) {
      setMetric('primary', { status: 'Missing Start/End' });
      setMetric('secondary', { status: 'Missing Start/End' });
      setMetric('tertiary', { status: 'Missing Start/End' });
      return;
    }

    const nextFrames = [];
    setOverlay((prev) => ({
      ...prev,
      dijkstraVisited: [],
      dijkstraPath: [],
      astarVisited: [],
      astarPath: [],
      floydHeatmap: [],
      floydVisited: [],
      floydPath: [],
    }));

    // Run Dijkstra
    if (pathAlgorithms[PATH_ALGOS.DIJKSTRA]) {
      const startedAt = performance.now();
      const result = dijkstra(grid, start, end);
      const duration = performance.now() - startedAt;

      result.visitedOrder.forEach((point) => {
        nextFrames.push({ type: 'dijkstra-visit', point });
      });
      result.path.forEach((point) => {
        nextFrames.push({ type: 'dijkstra-path', point });
      });

      setMetric('primary', {
        name: 'Dijkstra',
        executionTime: Number(duration.toFixed(2)),
        nodesExplored: result.visitedOrder.length,
        pathCost: Number.isFinite(result.pathCost) ? result.pathCost : '∞',
        status: result.reached ? 'Optimal' : 'Unreachable',
      });
    } else {
      setMetric('primary', {
        name: 'Dijkstra',
        executionTime: 0,
        nodesExplored: 0,
        pathCost: null,
        status: 'Disabled',
      });
    }

    // Run A*
    if (pathAlgorithms[PATH_ALGOS.ASTAR]) {
      const startedAt = performance.now();
      const result = aStar(grid, start, end);
      const duration = performance.now() - startedAt;

      result.visitedOrder.forEach((point) => {
        nextFrames.push({ type: 'astar-visit', point });
      });
      result.path.forEach((point) => {
        nextFrames.push({ type: 'astar-path', point });
      });

      setMetric('secondary', {
        name: 'A* Search',
        executionTime: Number(duration.toFixed(2)),
        nodesExplored: result.visitedOrder.length,
        pathCost: Number.isFinite(result.pathCost) ? result.pathCost : '∞',
        status: result.reached ? 'Optimal' : 'Unreachable',
        extra: 'Manhattan heuristic',
      });
    } else {
      setMetric('secondary', {
        name: 'A* Search',
        executionTime: 0,
        nodesExplored: 0,
        pathCost: null,
        status: 'Disabled',
      });
    }

    // Run Floyd-Warshall in a worker. When it finishes, append its path frames
    // directly to the animation queue so it animates after Dijkstra/A*.
    if (pathAlgorithms[PATH_ALGOS.FLOYD]) {
      const worker = new Worker(new URL('../lib/workers/floydWarshallWorker.js', import.meta.url), {
        type: 'module',
      });
      floydWorkerRef.current?.terminate();
      floydWorkerRef.current = worker;

      setMetric('tertiary', {
        name: 'Floyd-Warshall',
        status: 'Running',
        extra: 'Computing all-pairs shortest paths',
      });

      const payload = prepareFloydWarshallPayload(grid, start, end);
      const { openNodes } = payload;

      worker.onmessage = (event) => {
        const { centrality, pathCost, duration, explored, pathIndices, visitOrder } = event.data;
        const floydPathCells = (pathIndices ?? []).map((idx) => openNodes[idx]).filter(Boolean);
        const floydVisitCells = (visitOrder ?? []).map((idx) => openNodes[idx]).filter(Boolean);

        // Commit full heatmap immediately (background layer)
        setOverlay((prev) => ({ ...prev, floydHeatmap: centrality }));
        setMetric('tertiary', {
          name: 'Floyd-Warshall',
          executionTime: Number(duration.toFixed(2)),
          nodesExplored: explored,
          pathCost: Number.isFinite(pathCost) ? pathCost : '∞',
          status: Number.isFinite(pathCost) ? 'Optimal' : 'Unreachable',
          extra: `Path: ${floydPathCells.length} cells`,
        });

        // Build visit + path frames and prepend them to the current queue
        // so Floyd animates alongside whatever Dijkstra/A* frames remain
        const floydVisitFrames = floydVisitCells.map((point) => ({ type: 'floyd-visit', point }));
        const floydPathFrames = floydPathCells.map((point) => ({ type: 'floyd-path', point }));

        setFrames((current) => {
          // Interleave floyd-visit frames with remaining dijkstra/astar frames
          const dijkstraRemaining = current.filter((f) => f.type === 'dijkstra-visit' || f.type === 'dijkstra-path');
          const astarRemaining = current.filter((f) => f.type === 'astar-visit' || f.type === 'astar-path');
          const otherRemaining = current.filter(
            (f) => f.type !== 'dijkstra-visit' && f.type !== 'dijkstra-path' &&
                   f.type !== 'astar-visit' && f.type !== 'astar-path',
          );

          // Re-interleave: zip dijkstra, astar, floyd visit frames together
          const dVisit = dijkstraRemaining.filter((f) => f.type === 'dijkstra-visit');
          const dPath = dijkstraRemaining.filter((f) => f.type === 'dijkstra-path');
          const aVisit = astarRemaining.filter((f) => f.type === 'astar-visit');
          const aPath = astarRemaining.filter((f) => f.type === 'astar-path');

          const maxVisit = Math.max(dVisit.length, aVisit.length, floydVisitFrames.length);
          const merged = [];
          for (let i = 0; i < maxVisit; i += 1) {
            if (i < dVisit.length) merged.push(dVisit[i]);
            if (i < aVisit.length) merged.push(aVisit[i]);
            if (i < floydVisitFrames.length) merged.push(floydVisitFrames[i]);
          }
          const maxPath = Math.max(dPath.length, aPath.length);
          for (let i = 0; i < maxPath; i += 1) {
            if (i < dPath.length) merged.push(dPath[i]);
            if (i < aPath.length) merged.push(aPath[i]);
          }
          merged.push(...otherRemaining);
          merged.push(...floydPathFrames);
          return merged;
        });
        setIsPlaying(true);
      };

      worker.postMessage(payload);
    } else {
      setMetric('tertiary', {
        name: 'Floyd-Warshall',
        executionTime: 0,
        nodesExplored: 0,
        pathCost: null,
        status: 'Disabled',
        extra: '',
      });
    }

    setRunContext({ mode: MODULES.PATHFINDING });
    // Interleave frames so all algorithms animate simultaneously
    const interleavedFrames = interleaveFrames(nextFrames);
    setFrames(interleavedFrames);
    // Start playing if Dijkstra/A* have frames, or if Floyd is enabled (worker will inject frames)
    setIsPlaying(interleavedFrames.length > 0 || pathAlgorithms[PATH_ALGOS.FLOYD]);
  }, [end, grid, pathAlgorithms, setMetric, start, interleaveFrames]);

  const runTsp = useCallback(() => {
    if (!start || artifacts.length < 4 || artifacts.length > 8) {
      setMetric('primary', { status: 'Need Start + 4-8 Artifacts' });
      setMetric('secondary', { status: 'Need Start + 4-8 Artifacts' });
      return;
    }

    const points = [start, ...artifacts];
    setMetric('primary', { name: 'Greedy Nearest Neighbor', status: 'Pre-computing' });
    setMetric('secondary', { name: 'Backtracking Exact', status: 'Pre-computing' });

    const prepStartedAt = performance.now();
    const { matrix, paths } = buildDistanceMatrix(grid, points);
    const prepDuration = performance.now() - prepStartedAt;
    const reachable = matrix.every((row, rowIndex) =>
      row.every((distance, colIndex) => rowIndex === colIndex || Number.isFinite(distance)),
    );

    if (!reachable) {
      setMetric('primary', { status: 'Disconnected Grid', extra: 'Artifacts blocked by walls' });
      setMetric('secondary', { status: 'Disconnected Grid', extra: 'Artifacts blocked by walls' });
      return;
    }

    setOverlay((prev) => ({
      ...prev,
      greedyPath: [],
      backtrackingPath: [],
      backtrackingGhostRoute: [],
    }));

    const nextFrames = [];
    if (tspAlgorithms[TSP_ALGOS.GREEDY]) {
      const greedyStart = performance.now();
      const greedy = greedyNearestNeighbor(matrix);
      const greedyDuration = performance.now() - greedyStart + prepDuration;
      const routeCells = buildRouteCells(greedy.route, paths);
      routeCells.forEach((point) => nextFrames.push({ type: 'greedy-path', point }));
      setMetric('primary', {
        name: 'Greedy Nearest Neighbor',
        executionTime: Number(greedyDuration.toFixed(2)),
        nodesExplored: greedy.explored,
        pathCost: Number.isFinite(greedy.cost) ? greedy.cost : '∞',
        status: greedy.reachable ? 'Sub-optimal Complete' : 'Unreachable',
        extra: `Distance matrix ready in ${prepDuration.toFixed(1)}ms`,
      });
    } else {
      setMetric('primary', { name: 'Greedy Nearest Neighbor', status: 'Disabled' });
    }

    if (tspAlgorithms[TSP_ALGOS.BACKTRACKING]) {
      const worker = new Worker(new URL('../lib/workers/backtrackingWorker.js', import.meta.url), {
        type: 'module',
      });
      backtrackingWorkerRef.current?.terminate();
      backtrackingWorkerRef.current = worker;

      setMetric('secondary', {
        name: 'Backtracking Exact',
        status: 'Running',
        extra: 'Branch-and-bound search active',
      });

      worker.onmessage = (event) => {
        const payload = event.data;
        if (payload.type === 'progress') {
          setOverlay((prev) => ({
            ...prev,
            backtrackingGhostRoute: payload.activeRoute,
          }));
          setMetric('secondary', {
            nodesExplored: payload.permutationsChecked,
            pathCost: Number.isFinite(payload.bestCost) ? payload.bestCost : '∞',
            status: 'Running',
            extra: `Pruned ${payload.branchesPruned} branches`,
          });
          return;
        }

        const routeCells = buildRouteCells(payload.route, paths);
        setOverlay((prev) => ({
          ...prev,
          backtrackingPath: routeCells,
          backtrackingGhostRoute: [],
        }));
        setMetric('secondary', {
          name: 'Backtracking Exact',
          executionTime: Number((payload.duration + prepDuration).toFixed(2)),
          nodesExplored: payload.permutationsChecked,
          pathCost: Number.isFinite(payload.bestCost) ? payload.bestCost : '∞',
          status: 'Optimal',
          extra: `Pruned ${payload.branchesPruned} branches`,
        });
      };

      worker.postMessage({ matrix });
    } else {
      setMetric('secondary', { name: 'Backtracking Exact', status: 'Disabled' });
    }

    setRunContext({ mode: MODULES.TSP, points });
    setFrames(nextFrames);
    setIsPlaying(nextFrames.length > 0);
  }, [artifacts, grid, setMetric, start, tspAlgorithms]);

  const play = useCallback(() => {
    if (frames.length > 0) {
      setIsPlaying(true);
      return;
    }

    if (moduleMode === MODULES.PATHFINDING) {
      runPathfinding();
    } else {
      runTsp();
    }
  }, [frames.length, moduleMode, runPathfinding, runTsp]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const stepForward = useCallback(() => {
    setFrames((current) => {
      if (current.length === 0) return current;
      const [nextFrame, ...rest] = current;
      if (nextFrame.type === 'dijkstra-visit') {
        setOverlay((prev) => ({ ...prev, dijkstraVisited: [...prev.dijkstraVisited, nextFrame.point] }));
      } else if (nextFrame.type === 'dijkstra-path') {
        setOverlay((prev) => ({ ...prev, dijkstraPath: [...prev.dijkstraPath, nextFrame.point] }));
      } else if (nextFrame.type === 'astar-visit') {
        setOverlay((prev) => ({ ...prev, astarVisited: [...prev.astarVisited, nextFrame.point] }));
      } else if (nextFrame.type === 'astar-path') {
        setOverlay((prev) => ({ ...prev, astarPath: [...prev.astarPath, nextFrame.point] }));
      } else if (nextFrame.type === 'floyd-visit') {
        setOverlay((prev) => ({ ...prev, floydVisited: [...(prev.floydVisited ?? []), nextFrame.point] }));
      } else if (nextFrame.type === 'floyd-path') {
        setOverlay((prev) => ({ ...prev, floydPath: [...prev.floydPath, nextFrame.point] }));
      } else if (nextFrame.type === 'greedy-path') {
        setOverlay((prev) => ({ ...prev, greedyPath: [...prev.greedyPath, nextFrame.point] }));
      }
      return rest;
    });
  }, []);

  useAnimationLoop(isPlaying, () => {
    setFrames((current) => {
      if (current.length === 0) {
        setIsPlaying(false);
        return current;
      }

      const batchSize = Math.min(2, current.length);
      const batch = current.slice(0, batchSize);
      const rest = current.slice(batchSize);

      batch.forEach((nextFrame) => {
        if (nextFrame.type === 'dijkstra-visit') {
          setOverlay((prev) => ({ ...prev, dijkstraVisited: [...prev.dijkstraVisited, nextFrame.point] }));
        } else if (nextFrame.type === 'dijkstra-path') {
          setOverlay((prev) => ({ ...prev, dijkstraPath: [...prev.dijkstraPath, nextFrame.point] }));
        } else if (nextFrame.type === 'astar-visit') {
          setOverlay((prev) => ({ ...prev, astarVisited: [...prev.astarVisited, nextFrame.point] }));
        } else if (nextFrame.type === 'astar-path') {
          setOverlay((prev) => ({ ...prev, astarPath: [...prev.astarPath, nextFrame.point] }));
        } else if (nextFrame.type === 'floyd-visit') {
          setOverlay((prev) => ({ ...prev, floydVisited: [...(prev.floydVisited ?? []), nextFrame.point] }));
        } else if (nextFrame.type === 'floyd-path') {
          setOverlay((prev) => ({ ...prev, floydPath: [...prev.floydPath, nextFrame.point] }));
        } else if (nextFrame.type === 'greedy-path') {
          setOverlay((prev) => ({ ...prev, greedyPath: [...prev.greedyPath, nextFrame.point] }));
        }
      });

      return rest;
    });
  }, speed);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      grid,
      moduleMode,
      setModuleMode,
      pathAlgorithms,
      setPathAlgorithms,
      tspAlgorithms,
      setTspAlgorithms,
      activeTool,
      setActiveTool,
      start,
      end,
      artifacts,
      mutateCell,
      clearGrid,
      generateMaze,
      play,
      pause,
      stepForward,
      clearRun,
      speed,
      setSpeed,
      isPlaying,
      metrics,
      overlay,
      runContext,
      nextPlacement,
    }),
    [
      theme,
      activeTool,
      artifacts,
      clearGrid,
      clearRun,
      end,
      generateMaze,
      grid,
      isPlaying,
      metrics,
      moduleMode,
      mutateCell,
      nextPlacement,
      overlay,
      pathAlgorithms,
      pause,
      play,
      runContext,
      speed,
      start,
      stepForward,
      tspAlgorithms,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}

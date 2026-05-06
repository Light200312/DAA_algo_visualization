import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  SORT_ALGOS,
} from '../lib/grid';
import {
  bubbleSortFrames,
  selectionSortFrames,
  insertionSortFrames,
  mergeSortFrames,
  quickSortFrames,
  generateRandomArray,
  SORT_META,
} from '../lib/algorithms/sorting';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

const SortingContext = createContext(null);
const DEFAULT_SIZE = 60;

const ALGO_FN = {
  [SORT_ALGOS.BUBBLE]:    bubbleSortFrames,
  [SORT_ALGOS.SELECTION]: selectionSortFrames,
  [SORT_ALGOS.INSERTION]: insertionSortFrames,
  [SORT_ALGOS.MERGE]:     mergeSortFrames,
  [SORT_ALGOS.QUICK]:     quickSortFrames,
};

function countOps(frames) {
  let swaps = 0;
  let comparisons = 0;
  for (const f of frames) {
    if (f.comparing.length > 0) comparisons += 1;
    if (f.swapping.length > 0) swaps += 1;
  }
  return { swaps, comparisons };
}

function normalizeArray(values) {
  return values
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0)
    .map((value) => Math.round(value));
}

function parseCustomArray(input) {
  const values = input
    .split(/[,\s]+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return normalizeArray(values);
}

function makeInitialState(array) {
  return Object.fromEntries(
    Object.keys(SORT_META).map((key) => [
      key,
      {
        frames: [],
        frameIndex: 0,
        currentFrame: { array: [...array], comparing: [], swapping: [], sorted: [] },
        metrics: { status: 'Idle', swaps: 0, comparisons: 0, executionTime: 0, totalFrames: 0 },
      },
    ]),
  );
}

export function SortingProvider({ children }) {
  const initialArrayRef = useRef(generateRandomArray(DEFAULT_SIZE));
  const [arraySize, setArraySize] = useState(DEFAULT_SIZE);
  const [baseArray, setBaseArray] = useState(() => initialArrayRef.current);
  const [customArrayInput, setCustomArrayInput] = useState(() => initialArrayRef.current.join(', '));
  const [customArrayError, setCustomArrayError] = useState('');
  const [enabledAlgos, setEnabledAlgos] = useState(
    Object.fromEntries(Object.keys(SORT_META).map((k) => [k, true])),
  );
  const [sortStates, setSortStates] = useState(() => makeInitialState(initialArrayRef.current));
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [ranking, setRanking] = useState([]);
  // 'auto' = one column per algo, '1' = 1 col, '2' = 2 cols, '3' = 3 cols
  const [gridLayout, setGridLayout] = useState('auto');

  // Per-algo frame queues stored in refs to avoid stale closures in animation loop
  const frameQueuesRef = useRef({});
  const metricsRef = useRef({});

  const shuffle = useCallback((size = arraySize) => {
    const arr = generateRandomArray(size);
    setBaseArray(arr);
    setCustomArrayInput(arr.join(', '));
    setCustomArrayError('');
    setRanking([]);
    setIsPlaying(false);
    frameQueuesRef.current = {};
    setSortStates(makeInitialState(arr));
  }, [arraySize]);

  const reshuffle = useCallback(() => shuffle(arraySize), [shuffle, arraySize]);

  const changeSize = useCallback((n) => {
    setArraySize(n);
    shuffle(n);
  }, [shuffle]);

  const applyCustomArray = useCallback(() => {
    const parsed = parseCustomArray(customArrayInput);
    if (parsed.length < 2) {
      setCustomArrayError('Enter at least 2 positive numbers.');
      return false;
    }

    setBaseArray(parsed);
    setArraySize(parsed.length);
    setCustomArrayInput(parsed.join(', '));
    setCustomArrayError('');
    setRanking([]);
    setIsPlaying(false);
    frameQueuesRef.current = {};
    setSortStates(makeInitialState(parsed));
    return true;
  }, [customArrayInput]);

  const play = useCallback(() => {
    // Pre-compute all frames for enabled algos
    const queues = {};
    const newStates = {};
    const newMetrics = {};

    Object.keys(SORT_META).forEach((key) => {
      if (!enabledAlgos[key]) {
        newStates[key] = {
          frames: [],
          frameIndex: 0,
          currentFrame: { array: [...baseArray], comparing: [], swapping: [], sorted: [] },
          metrics: { status: 'Disabled', swaps: 0, comparisons: 0, executionTime: 0, totalFrames: 0 },
        };
        return;
      }

      const t0 = performance.now();
      const frames = ALGO_FN[key]([...baseArray]);
      const executionTime = Number((performance.now() - t0).toFixed(2));
      const { swaps, comparisons } = countOps(frames);

      queues[key] = [...frames];
      newMetrics[key] = { swaps, comparisons, executionTime, totalFrames: frames.length };
      newStates[key] = {
        frames,
        frameIndex: 0,
        currentFrame: frames[0],
        metrics: { status: 'Sorting', swaps: 0, comparisons: 0, executionTime, totalFrames: frames.length },
      };
    });

    frameQueuesRef.current = queues;
    metricsRef.current = newMetrics;
    setSortStates(newStates);
    setRanking([]);
    setIsPlaying(true);
  }, [baseArray, enabledAlgos]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    frameQueuesRef.current = {};
    setRanking([]);
    setSortStates(makeInitialState(baseArray));
  }, [baseArray]);

  // Animation loop — advance each algo by one frame per tick
  useAnimationLoop(isPlaying, () => {
    const queues = frameQueuesRef.current;
    const activeKeys = Object.keys(queues).filter((k) => queues[k] && queues[k].length > 0);

    if (activeKeys.length === 0) {
      setIsPlaying(false);
      // Build ranking by swaps count (fewer = better), then comparisons
      const done = Object.keys(metricsRef.current)
        .filter((k) => enabledAlgos[k])
        .map((key) => ({ key, ...metricsRef.current[key] }))
        .sort((a, b) => a.swaps - b.swaps || a.comparisons - b.comparisons);
      if (done.length > 0) setRanking(done);
      return;
    }

    setSortStates((prev) => {
      const next = { ...prev };

      activeKeys.forEach((key) => {
        const q = queues[key];
        if (!q || q.length === 0) return;

        const frame = q.shift(); // consume one frame
        const isDone = q.length === 0;

        next[key] = {
          ...prev[key],
          currentFrame: frame,
          metrics: {
            ...prev[key].metrics,
            status: isDone ? 'Done' : 'Sorting',
          },
        };

        if (isDone) {
          delete queues[key];
        }
      });

      return next;
    });
  }, speed);

  const value = useMemo(() => ({
    arraySize,
    baseArray,
    customArrayInput,
    setCustomArrayInput,
    customArrayError,
    enabledAlgos,
    setEnabledAlgos,
    sortStates,
    isPlaying,
    speed,
    setSpeed,
    ranking,
    gridLayout,
    setGridLayout,
    play,
    pause,
    reset,
    reshuffle,
    changeSize,
    applyCustomArray,
  }), [
    arraySize, baseArray, customArrayInput, customArrayError, enabledAlgos, sortStates,
    isPlaying, speed, ranking, gridLayout, play, pause, reset, reshuffle, changeSize,
    applyCustomArray,
  ]);

  return <SortingContext.Provider value={value}>{children}</SortingContext.Provider>;
}

export function useSortingContext() {
  const ctx = useContext(SortingContext);
  if (!ctx) throw new Error('useSortingContext must be used within SortingProvider');
  return ctx;
}

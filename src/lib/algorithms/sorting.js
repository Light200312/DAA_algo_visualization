/**
 * Sorting algorithm frame generators.
 * Each function takes an array of numbers and returns an array of frames.
 *
 * Frame shape:
 *   { array: number[], comparing: number[], swapping: number[], sorted: number[] }
 *
 * - array:     current state of the array
 * - comparing: indices currently being compared (highlighted yellow)
 * - swapping:  indices currently being swapped (highlighted red/orange)
 * - sorted:    indices that are in their final sorted position (white)
 */

function snapshot(array, comparing = [], swapping = [], sorted = []) {
  return { array: [...array], comparing, swapping, sorted };
}

// ── Bubble Sort ─────────────────────────────────────────────────────────────
export function bubbleSortFrames(input) {
  const arr = [...input];
  const frames = [];
  const sorted = [];
  const n = arr.length;

  frames.push(snapshot(arr, [], [], []));

  for (let i = 0; i < n - 1; i += 1) {
    for (let j = 0; j < n - i - 1; j += 1) {
      frames.push(snapshot(arr, [j, j + 1], [], [...sorted]));
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        frames.push(snapshot(arr, [], [j, j + 1], [...sorted]));
      }
    }
    sorted.unshift(n - 1 - i);
    frames.push(snapshot(arr, [], [], [...sorted]));
  }
  sorted.unshift(0);
  frames.push(snapshot(arr, [], [], [...sorted]));
  return frames;
}

// ── Selection Sort ──────────────────────────────────────────────────────────
export function selectionSortFrames(input) {
  const arr = [...input];
  const frames = [];
  const sorted = [];
  const n = arr.length;

  frames.push(snapshot(arr, [], [], []));

  for (let i = 0; i < n - 1; i += 1) {
    let minIdx = i;
    for (let j = i + 1; j < n; j += 1) {
      frames.push(snapshot(arr, [minIdx, j], [], [...sorted]));
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      frames.push(snapshot(arr, [], [i, minIdx], [...sorted]));
    }
    sorted.push(i);
    frames.push(snapshot(arr, [], [], [...sorted]));
  }
  sorted.push(n - 1);
  frames.push(snapshot(arr, [], [], [...sorted]));
  return frames;
}

// ── Insertion Sort ──────────────────────────────────────────────────────────
export function insertionSortFrames(input) {
  const arr = [...input];
  const frames = [];
  const n = arr.length;

  frames.push(snapshot(arr, [], [], []));

  for (let i = 1; i < n; i += 1) {
    let j = i;
    while (j > 0) {
      frames.push(snapshot(arr, [j - 1, j], [], []));
      if (arr[j] < arr[j - 1]) {
        [arr[j], arr[j - 1]] = [arr[j - 1], arr[j]];
        frames.push(snapshot(arr, [], [j, j - 1], []));
        j -= 1;
      } else {
        break;
      }
    }
  }

  const allSorted = Array.from({ length: n }, (_, k) => k);
  frames.push(snapshot(arr, [], [], allSorted));
  return frames;
}

// ── Merge Sort ──────────────────────────────────────────────────────────────
export function mergeSortFrames(input) {
  const arr = [...input];
  const frames = [];
  const n = arr.length;

  frames.push(snapshot(arr, [], [], []));

  function merge(left, mid, right) {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftArr.length && j < rightArr.length) {
      frames.push(snapshot(arr, [left + i, mid + 1 + j], [], []));
      if (leftArr[i] <= rightArr[j]) {
        arr[k] = leftArr[i];
        i += 1;
      } else {
        arr[k] = rightArr[j];
        j += 1;
      }
      frames.push(snapshot(arr, [], [k], []));
      k += 1;
    }
    while (i < leftArr.length) {
      arr[k] = leftArr[i];
      frames.push(snapshot(arr, [], [k], []));
      i += 1;
      k += 1;
    }
    while (j < rightArr.length) {
      arr[k] = rightArr[j];
      frames.push(snapshot(arr, [], [k], []));
      j += 1;
      k += 1;
    }
  }

  function mergeSort(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  mergeSort(0, n - 1);

  const allSorted = Array.from({ length: n }, (_, k) => k);
  frames.push(snapshot(arr, [], [], allSorted));
  return frames;
}

// ── Quick Sort ───────────────────────────────────────────────────────────────
export function quickSortFrames(input) {
  const arr = [...input];
  const frames = [];
  const n = arr.length;

  frames.push(snapshot(arr, [], [], []));

  function partition(low, high) {
    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j += 1) {
      frames.push(snapshot(arr, [j, high], [], []));
      if (arr[j] <= pivot) {
        i += 1;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        frames.push(snapshot(arr, [], [i, j], []));
      }
    }
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    frames.push(snapshot(arr, [], [i + 1, high], []));
    return i + 1;
  }

  function quickSort(low, high) {
    if (low >= high) return;
    const pi = partition(low, high);
    quickSort(low, pi - 1);
    quickSort(pi + 1, high);
  }

  quickSort(0, n - 1);

  const allSorted = Array.from({ length: n }, (_, k) => k);
  frames.push(snapshot(arr, [], [], allSorted));
  return frames;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Generate a shuffled array of n values from 1..n */
export function generateRandomArray(n = 60) {
  const arr = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const SORT_META = {
  bubble:    { label: 'Bubble Sort',    time: 'O(n²)',        space: 'O(1)',      color: '#a855f7' },
  selection: { label: 'Selection Sort', time: 'O(n²)',        space: 'O(1)',      color: '#38bdf8' },
  insertion: { label: 'Insertion Sort', time: 'O(n²)',        space: 'O(1)',      color: '#f59e0b' },
  merge:     { label: 'Merge Sort',     time: 'O(n log n)',   space: 'O(n)',      color: '#10b981' },
  quick:     { label: 'Quick Sort',     time: 'O(n log n)*',  space: 'O(log n)', color: '#ef4444' },
};

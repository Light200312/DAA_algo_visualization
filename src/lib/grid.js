export const GRID_SIZE = 30;

export const CELL = {
  EMPTY: 'empty',
  WALL: 'wall',
};

export const MODULES = {
  PATHFINDING: 'pathfinding',
  TSP: 'tsp',
  SORTING: 'sorting',
  KNAPSACK: 'knapsack',
};

export const SORT_ALGOS = {
  BUBBLE: 'bubble',
  SELECTION: 'selection',
  INSERTION: 'insertion',
  MERGE: 'merge',
  QUICK: 'quick',
};

export const TOOLS = {
  WALL: 'wall',
  ERASE: 'erase',
  START_END: 'start-end',
  ARTIFACT: 'artifact',
};

export const PATH_ALGOS = {
  DIJKSTRA: 'dijkstra',
  ASTAR: 'a-star',
  FLOYD: 'floyd-warshall',
};

export const TSP_ALGOS = {
  GREEDY: 'greedy-nearest-neighbor',
  BACKTRACKING: 'backtracking',
};

export function createEmptyGrid(size = GRID_SIZE) {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => CELL.EMPTY),
  );
}

export function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

export function keyFromPoint(point) {
  return `${point.row},${point.col}`;
}

export function samePoint(a, b) {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

export function inBounds(row, col, size = GRID_SIZE) {
  return row >= 0 && col >= 0 && row < size && col < size;
}

export function getNeighbors(point, grid) {
  const deltas = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  return deltas
    .map(([dr, dc]) => ({ row: point.row + dr, col: point.col + dc }))
    .filter(({ row, col }) => inBounds(row, col, grid.length) && grid[row][col] !== CELL.WALL);
}

export function randomMaze(grid, blockedPoints = []) {
  const size = grid.length;
  const maze = Array.from({ length: size }, () => Array.from({ length: size }, () => CELL.WALL));
  const oddRows = [];
  const oddCols = [];

  for (let row = 1; row < size; row += 2) {
    oddRows.push(row);
  }

  for (let col = 1; col < size; col += 2) {
    oddCols.push(col);
  }

  if (oddRows.length === 0 || oddCols.length === 0) {
    return createEmptyGrid(size);
  }

  const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];
  const visited = new Set();
  const stack = [{ row: pickRandom(oddRows), col: pickRandom(oddCols) }];
  const deltas = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const currentKey = keyFromPoint(current);

    if (!visited.has(currentKey)) {
      visited.add(currentKey);
      maze[current.row][current.col] = CELL.EMPTY;
    }

    const candidates = deltas
      .map(([dr, dc]) => ({
        row: current.row + dr,
        col: current.col + dc,
        betweenRow: current.row + dr / 2,
        betweenCol: current.col + dc / 2,
      }))
      .filter(({ row, col }) => inBounds(row, col, size) && !visited.has(`${row},${col}`));

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    const next = candidates[Math.floor(Math.random() * candidates.length)];
    maze[next.betweenRow][next.betweenCol] = CELL.EMPTY;
    maze[next.row][next.col] = CELL.EMPTY;
    visited.add(`${next.row},${next.col}`);
    stack.push({ row: next.row, col: next.col });
  }

  const connectPointToMaze = (point) => {
    if (!point || !inBounds(point.row, point.col, size)) {
      return;
    }

    maze[point.row][point.col] = CELL.EMPTY;

    const directNeighbors = [
      { row: point.row - 1, col: point.col },
      { row: point.row + 1, col: point.col },
      { row: point.row, col: point.col - 1 },
      { row: point.row, col: point.col + 1 },
    ].filter(({ row, col }) => inBounds(row, col, size));

    if (directNeighbors.some(({ row, col }) => maze[row][col] === CELL.EMPTY)) {
      return;
    }

    const bridgeCandidates = [
      { wall: { row: point.row - 1, col: point.col }, target: { row: point.row - 2, col: point.col } },
      { wall: { row: point.row + 1, col: point.col }, target: { row: point.row + 2, col: point.col } },
      { wall: { row: point.row, col: point.col - 1 }, target: { row: point.row, col: point.col - 2 } },
      { wall: { row: point.row, col: point.col + 1 }, target: { row: point.row, col: point.col + 2 } },
    ].filter(({ wall, target }) => inBounds(wall.row, wall.col, size) && inBounds(target.row, target.col, size));

    const reachableTarget = bridgeCandidates.find(
      ({ target }) => maze[target.row][target.col] === CELL.EMPTY,
    );

    if (reachableTarget) {
      maze[reachableTarget.wall.row][reachableTarget.wall.col] = CELL.EMPTY;
      return;
    }

    if (directNeighbors.length > 0) {
      const fallback = pickRandom(directNeighbors);
      maze[fallback.row][fallback.col] = CELL.EMPTY;
    }
  };

  blockedPoints.forEach(connectPointToMaze);

  return maze;
}

export function buildAdjacencyMatrix(grid) {
  const openNodes = [];
  const lookup = new Map();

  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] !== CELL.WALL) {
        const node = { row, col };
        lookup.set(keyFromPoint(node), openNodes.length);
        openNodes.push(node);
      }
    }
  }

  const matrix = Array.from({ length: openNodes.length }, (_, i) =>
    Array.from({ length: openNodes.length }, (_, j) => (i === j ? 0 : Number.POSITIVE_INFINITY)),
  );

  openNodes.forEach((node, index) => {
    for (const neighbor of getNeighbors(node, grid)) {
      const neighborIndex = lookup.get(keyFromPoint(neighbor));
      matrix[index][neighborIndex] = 1;
    }
  });

  return { matrix, openNodes, lookup };
}

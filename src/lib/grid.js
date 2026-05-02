export const GRID_SIZE = 30;

export const CELL = {
  EMPTY: 'empty',
  WALL: 'wall',
};

export const MODULES = {
  PATHFINDING: 'pathfinding',
  TSP: 'tsp',
};

export const TOOLS = {
  WALL: 'wall',
  ERASE: 'erase',
  START_END: 'start-end',
  ARTIFACT: 'artifact',
};

export const PATH_ALGOS = {
  DIJKSTRA: 'dijkstra',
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
  const blocked = new Set(blockedPoints.map(keyFromPoint));
  return grid.map((row, rowIndex) =>
    row.map((_, colIndex) => {
      const key = `${rowIndex},${colIndex}`;
      if (blocked.has(key)) {
        return CELL.EMPTY;
      }

      return Math.random() < 0.22 ? CELL.WALL : CELL.EMPTY;
    }),
  );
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

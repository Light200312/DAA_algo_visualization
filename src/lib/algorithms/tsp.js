import { dijkstra } from './pathfinding';

export function buildDistanceMatrix(grid, points) {
  const paths = {};
  const matrix = Array.from({ length: points.length }, () =>
    Array.from({ length: points.length }, () => Number.POSITIVE_INFINITY),
  );

  for (let i = 0; i < points.length; i += 1) {
    matrix[i][i] = 0;
    for (let j = i + 1; j < points.length; j += 1) {
      const result = dijkstra(grid, points[i], points[j]);
      matrix[i][j] = result.pathCost;
      matrix[j][i] = result.pathCost;
      paths[`${i}-${j}`] = result.path;
      paths[`${j}-${i}`] = [...result.path].reverse();
    }
  }

  return { matrix, paths };
}

export function greedyNearestNeighbor(distanceMatrix) {
  const visited = new Set([0]);
  const route = [0];
  let current = 0;
  let cost = 0;
  let explored = 0;

  while (visited.size < distanceMatrix.length) {
    let bestCandidate = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (let next = 1; next < distanceMatrix.length; next += 1) {
      explored += 1;
      if (visited.has(next)) continue;
      const distance = distanceMatrix[current][next];
      if (distance < bestDistance) {
        bestDistance = distance;
        bestCandidate = next;
      }
    }

    if (bestCandidate === null || !Number.isFinite(bestDistance)) {
      return { route: [], cost: Number.POSITIVE_INFINITY, explored, reachable: false };
    }

    visited.add(bestCandidate);
    route.push(bestCandidate);
    current = bestCandidate;
    cost += bestDistance;
  }

  const returnCost = distanceMatrix[current][0];
  if (!Number.isFinite(returnCost)) {
    return { route: [], cost: Number.POSITIVE_INFINITY, explored, reachable: false };
  }

  route.push(0);
  cost += returnCost;

  return { route, cost, explored, reachable: true };
}

export function buildRouteCells(route, pathLookup) {
  const cells = [];
  for (let index = 0; index < route.length - 1; index += 1) {
    const segment = pathLookup[`${route[index]}-${route[index + 1]}`] ?? [];
    segment.forEach((cell, cellIndex) => {
      if (index > 0 && cellIndex === 0) return;
      cells.push(cell);
    });
  }
  return cells;
}

import { buildAdjacencyMatrix, getNeighbors, keyFromPoint } from '../grid';

class MinPriorityQueue {
  constructor() {
    this.items = [];
  }

  push(value, priority) {
    this.items.push({ value, priority });
    this.bubbleUp(this.items.length - 1);
  }

  bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent].priority <= this.items[index].priority) {
        break;
      }

      [this.items[parent], this.items[index]] = [this.items[index], this.items[parent]];
      index = parent;
    }
  }

  pop() {
    if (this.items.length === 0) return null;
    const first = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this.sinkDown(0);
    }
    return first;
  }

  sinkDown(index) {
    const length = this.items.length;
    while (true) {
      let smallest = index;
      const left = index * 2 + 1;
      const right = left + 1;

      if (left < length && this.items[left].priority < this.items[smallest].priority) {
        smallest = left;
      }

      if (right < length && this.items[right].priority < this.items[smallest].priority) {
        smallest = right;
      }

      if (smallest === index) break;
      [this.items[index], this.items[smallest]] = [this.items[smallest], this.items[index]];
      index = smallest;
    }
  }

  get size() {
    return this.items.length;
  }
}

export function dijkstra(grid, start, end) {
  if (!start || !end) {
    return { visitedOrder: [], path: [], pathCost: Number.POSITIVE_INFINITY, reached: false };
  }

  const distances = new Map([[keyFromPoint(start), 0]]);
  const parents = new Map();
  const visited = new Set();
  const visitedOrder = [];
  const queue = new MinPriorityQueue();
  queue.push(start, 0);

  while (queue.size > 0) {
    const current = queue.pop();
    if (!current) break;
    const point = current.value;
    const pointKey = keyFromPoint(point);

    if (visited.has(pointKey)) continue;
    visited.add(pointKey);
    visitedOrder.push(point);

    if (pointKey === keyFromPoint(end)) {
      break;
    }

    for (const neighbor of getNeighbors(point, grid)) {
      const neighborKey = keyFromPoint(neighbor);
      const nextDistance = distances.get(pointKey) + 1;
      if (nextDistance < (distances.get(neighborKey) ?? Number.POSITIVE_INFINITY)) {
        distances.set(neighborKey, nextDistance);
        parents.set(neighborKey, point);
        queue.push(neighbor, nextDistance);
      }
    }
  }

  const endKey = keyFromPoint(end);
  const reached = distances.has(endKey);
  const path = [];

  if (reached) {
    let cursor = end;
    while (cursor) {
      path.push(cursor);
      const parent = parents.get(keyFromPoint(cursor));
      cursor = parent ?? null;
    }
    path.reverse();
  }

  return {
    visitedOrder,
    path,
    pathCost: reached ? path.length - 1 : Number.POSITIVE_INFINITY,
    reached,
  };
}

export function aStar(grid, start, end) {
  if (!start || !end) {
    return { visitedOrder: [], path: [], pathCost: Number.POSITIVE_INFINITY, reached: false };
  }

  const heuristic = (point) =>
    Math.abs(point.row - end.row) + Math.abs(point.col - end.col);

  const gScore = new Map([[keyFromPoint(start), 0]]);
  const parents = new Map();
  const visited = new Set();
  const visitedOrder = [];
  const queue = new MinPriorityQueue();
  queue.push(start, heuristic(start));

  while (queue.size > 0) {
    const current = queue.pop();
    if (!current) break;
    const point = current.value;
    const pointKey = keyFromPoint(point);

    if (visited.has(pointKey)) continue;
    visited.add(pointKey);
    visitedOrder.push(point);

    if (pointKey === keyFromPoint(end)) {
      break;
    }

    for (const neighbor of getNeighbors(point, grid)) {
      const neighborKey = keyFromPoint(neighbor);
      const tentativeG = gScore.get(pointKey) + 1;
      if (tentativeG < (gScore.get(neighborKey) ?? Number.POSITIVE_INFINITY)) {
        gScore.set(neighborKey, tentativeG);
        parents.set(neighborKey, point);
        const f = tentativeG + heuristic(neighbor);
        queue.push(neighbor, f);
      }
    }
  }

  const endKey = keyFromPoint(end);
  const reached = gScore.has(endKey) && visited.has(endKey);
  const path = [];

  if (reached) {
    let cursor = end;
    while (cursor) {
      path.push(cursor);
      const parent = parents.get(keyFromPoint(cursor));
      cursor = parent ?? null;
    }
    path.reverse();
  }

  return {
    visitedOrder,
    path,
    pathCost: reached ? path.length - 1 : Number.POSITIVE_INFINITY,
    reached,
  };
}

export function prepareFloydWarshallPayload(grid, start, end) {
  const { matrix, openNodes, lookup } = buildAdjacencyMatrix(grid);
  return {
    matrix,
    openNodes,
    startIndex: start ? lookup.get(keyFromPoint(start)) ?? null : null,
    endIndex: end ? lookup.get(keyFromPoint(end)) ?? null : null,
  };
}

import { CellType, Grid, Point } from '../types';

// Directions for movement: Up, Right, Down, Left
const DIRECTIONS = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

// --- MAZE GENERATOR (Recursive Backtracker) ---
export const generateMaze = (width: number, height: number): Grid => {
  // Ensure dimensions are odd for this algorithm
  const rows = height % 2 === 0 ? height + 1 : height;
  const cols = width % 2 === 0 ? width + 1 : width;

  // Initialize with walls
  const maze: Grid = Array.from({ length: rows }, () => Array(cols).fill(CellType.WALL));

  const stack: Point[] = [];
  const start: Point = { x: 1, y: 1 };
  
  maze[start.y][start.x] = CellType.PATH;
  stack.push(start);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors: { pt: Point; dir: Point }[] = [];

    // Check all 4 directions (move 2 steps)
    for (const dir of DIRECTIONS) {
      const nx = current.x + dir.x * 2;
      const ny = current.y + dir.y * 2;

      if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1) {
        if (maze[ny][nx] === CellType.WALL) {
          neighbors.push({ pt: { x: nx, y: ny }, dir });
        }
      }
    }

    if (neighbors.length > 0) {
      // Choose random neighbor
      const chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
      
      // Remove wall between
      maze[current.y + chosen.dir.y][current.x + chosen.dir.x] = CellType.PATH;
      // Mark neighbor as path
      maze[chosen.pt.y][chosen.pt.x] = CellType.PATH;
      
      stack.push(chosen.pt);
    } else {
      stack.pop();
    }
  }

  return maze;
};

// --- A* PATHFINDING ---
type Node = {
  x: number;
  y: number;
  g: number; // Cost from start
  h: number; // Heuristic (Manhattan)
  f: number; // Total cost
  parent: Node | null;
};

export const solveMazeAStar = (maze: Grid, start: Point, end: Point): Point[] => {
  const openSet: Node[] = [];
  const closedSet: Set<string> = new Set();

  const startNode: Node = {
    x: start.x,
    y: start.y,
    g: 0,
    h: Math.abs(end.x - start.x) + Math.abs(end.y - start.y),
    f: 0,
    parent: null,
  };
  startNode.f = startNode.g + startNode.h;
  openSet.push(startNode);

  while (openSet.length > 0) {
    // Find node with lowest f
    let lowestIndex = 0;
    for (let i = 1; i < openSet.length; i++) {
      if (openSet[i].f < openSet[lowestIndex].f) {
        lowestIndex = i;
      }
    }

    const current = openSet[lowestIndex];

    // Reached end?
    if (current.x === end.x && current.y === end.y) {
      const path: Point[] = [];
      let temp: Node | null = current;
      while (temp) {
        path.push({ x: temp.x, y: temp.y });
        temp = temp.parent;
      }
      return path.reverse();
    }

    // Move current from open to closed
    openSet.splice(lowestIndex, 1);
    closedSet.add(`${current.x},${current.y}`);

    // Neighbors
    for (const dir of DIRECTIONS) {
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;

      // Boundary checks
      if (nx < 0 || ny < 0 || ny >= maze.length || nx >= maze[0].length) continue;
      // Wall check
      if (maze[ny][nx] === CellType.WALL) continue;
      // Closed set check
      if (closedSet.has(`${nx},${ny}`)) continue;

      const gScore = current.g + 1;
      let neighbor = openSet.find((n) => n.x === nx && n.y === ny);

      if (!neighbor) {
        neighbor = {
          x: nx,
          y: ny,
          g: gScore,
          h: Math.abs(end.x - nx) + Math.abs(end.y - ny),
          f: 0,
          parent: current,
        };
        neighbor.f = neighbor.g + neighbor.h;
        openSet.push(neighbor);
      } else if (gScore < neighbor.g) {
        neighbor.g = gScore;
        neighbor.parent = current;
        neighbor.f = neighbor.g + neighbor.h;
      }
    }
  }

  return []; // No path found
};
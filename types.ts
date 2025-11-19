export type Point = {
  x: number;
  y: number;
};

export enum CellType {
  WALL = 1,
  PATH = 0,
}

export type Grid = number[][]; // 0 for path, 1 for wall

export type MazeConfig = {
  width: number;
  height: number;
};
import React, { useMemo } from 'react';
import { Grid, Point, CellType } from '../types';
import { Flag } from 'lucide-react';

interface MazeGridProps {
  maze: Grid;
  playerPos: Point;
  endPos: Point;
  solutionPath: Point[];
  dinoIcon: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  className?: string;
}

export const MazeGrid: React.FC<MazeGridProps> = ({ maze, playerPos, endPos, solutionPath, dinoIcon, direction = 'right', className }) => {
  const height = maze.length;
  const width = maze[0].length;

  // Optimize path lookup
  const pathSet = useMemo(() => {
    const set = new Set<string>();
    solutionPath.forEach(p => set.add(`${p.x},${p.y}`));
    return set;
  }, [solutionPath]);

  return (
    <div 
      className={`relative bg-slate-800 border-4 border-slate-700 rounded-lg shadow-2xl overflow-hidden ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
        aspectRatio: `${width}/${height}`
      }}
    >
      {maze.map((row, y) => (
        row.map((cell, x) => {
          const isWall = cell === CellType.WALL;
          const isPlayer = playerPos.x === x && playerPos.y === y;
          const isEnd = endPos.x === x && endPos.y === y;
          const isSolution = !isPlayer && !isEnd && pathSet.has(`${x},${y}`);

          let cellClass = "w-full h-full flex items-center justify-center ";
          
          if (isWall) {
            cellClass += "bg-slate-900";
          } else {
            cellClass += "bg-slate-700/30";
          }

          return (
            <div key={`${x}-${y}`} className={cellClass}>
              {/* Render Solution Path Overlay */}
              {isSolution && (
                <div className="w-2/3 h-2/3 rounded-sm bg-yellow-400/80 animate-pulse shadow-[0_0_5px_rgba(250,204,21,0.8)]" />
              )}

              {/* Render Player (Dino) */}
              {isPlayer && (
                <div className="relative w-full h-full flex items-center justify-center z-20 drop-shadow-lg animate-bounce-short">
                    {/* Increased size from 120% to 160% to make it pop out of the cell more */}
                    <div 
                      className="w-[160%] h-[160%] transition-all duration-300 ease-in-out"
                      style={{
                        transform: 
                          direction === 'left' ? 'scaleX(-1)' :
                          direction === 'right' ? 'scaleX(1)' :
                          direction === 'up' ? 'rotate(-90deg)' :
                          direction === 'down' ? 'rotate(90deg)' : 'none'
                      }}
                    >
                      {dinoIcon}
                    </div>
                </div>
              )}

              {/* Render End Goal */}
              {isEnd && (
                 <div className="relative w-full h-full bg-green-500/20 flex items-center justify-center z-10">
                    <Flag size="80%" className="text-green-400 fill-green-600" />
                 </div>
              )}
            </div>
          );
        })
      ))}
    </div>
  );
};
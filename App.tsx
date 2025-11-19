import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateMaze, solveMazeAStar } from './utils/mazeLogic';
import { MazeGrid } from './components/MazeGrid';
import { Point, CellType } from './types';
import { BrainCircuit, RotateCcw, Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

// Configuration for the maze size
const MAZE_WIDTH = 21;
const MAZE_HEIGHT = 21;

// Helper components for SVGs to allow easy color variations
const RexIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
    <path d="M20 9C20 9 21 5 18 3C15 1 12 2 12 2C12 2 12 6 10 6C8 6 3 8 3 11C3 14 5 15 5 15L4 19L7 19L8 16C8 16 12 16 14 15C16 14 18 15 18 15L19 18L21 17L20 13C20 13 22 11 20 9Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="16" cy="6" r="1" fill="white"/>
  </svg>
);

const TriceraIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
    <path d="M20 14C20 14 21 10 18 9C15 8 13 10 13 10V8L11 5L9 8V10C9 10 4 11 4 14C4 17 6 18 6 18L5 21L8 21L9 18H14L15 21L18 21L17 18C17 18 20 17 20 14Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M18 11L21 9" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const BrachioIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
    <path d="M17 4C17 4 20 3 21 5C22 7 20 8 20 8C20 8 18 12 18 14C18 16 15 18 12 18H8L7 21H4L5 18C5 18 2 16 2 14C2 11 6 10 6 10L12 8L15 4L17 4Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const StegoIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
     <path d="M21 14C21 14 19 9 15 9C11 9 8 11 8 11C8 11 5 12 5 15C5 18 7 19 7 19L6 22L9 22L10 19H15L16 22L19 22L18 19C18 19 21 17 21 14Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
     <path d="M11 8L11 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
     <path d="M15 8L16 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
     <path d="M7 12L6 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// 12 Dinosaurs Configuration
const DINOSAURS = [
  // T-Rex Family
  { id: 'rex-green', name: 'Rex Verde', icon: <RexIcon className="text-green-600" /> },
  { id: 'rex-orange', name: 'Rex Naranja', icon: <RexIcon className="text-orange-500" /> },
  { id: 'rex-slate', name: 'Rex Sombra', icon: <RexIcon className="text-slate-500" /> },
  
  // Triceratops Family
  { id: 'tri-red', name: 'Tricera Rojo', icon: <TriceraIcon className="text-red-500" /> },
  { id: 'tri-yellow', name: 'Tricera Oro', icon: <TriceraIcon className="text-yellow-400" /> },
  { id: 'tri-pink', name: 'Tricera Rosa', icon: <TriceraIcon className="text-pink-500" /> },
  
  // Brachiosaurus Family
  { id: 'brachio-blue', name: 'Cuello Azul', icon: <BrachioIcon className="text-blue-500" /> },
  { id: 'brachio-cyan', name: 'Cuello Mar', icon: <BrachioIcon className="text-cyan-400" /> },
  { id: 'brachio-indigo', name: 'Cuello Lila', icon: <BrachioIcon className="text-indigo-400" /> },
  
  // Stegosaurus Family
  { id: 'stego-purple', name: 'Estego Morado', icon: <StegoIcon className="text-purple-500" /> },
  { id: 'stego-emerald', name: 'Estego Jade', icon: <StegoIcon className="text-emerald-500" /> },
  { id: 'stego-rose', name: 'Estego Fuego', icon: <StegoIcon className="text-rose-500" /> },
];

const App: React.FC = () => {
  const [maze, setMaze] = useState<number[][]>([]);
  const [playerPos, setPlayerPos] = useState<Point>({ x: 1, y: 1 });
  const [endPos, setEndPos] = useState<Point>({ x: 1, y: 1 });
  const [solutionPath, setSolutionPath] = useState<Point[]>([]);
  const [gameWon, setGameWon] = useState(false);
  const [selectedDinoIndex, setSelectedDinoIndex] = useState(0);
  
  // AI Solving State
  const [isAutoSolving, setIsAutoSolving] = useState(false);
  
  // Refs for intervals/timeouts
  const movementIntervalRef = useRef<number | null>(null);
  const autoSolveTimeoutRef = useRef<number | null>(null);
  const autoSolveIntervalRef = useRef<number | null>(null);
  
  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize Audio Context lazily
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playMoveSound = (dx: number, dy: number) => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Different pitch based on direction
      let frequency = 440;
      if (dy === -1) frequency = 523.25; // C5 (Up)
      if (dy === 1) frequency = 392.00;  // G4 (Down)
      if (dx === -1) frequency = 440.00; // A4 (Left)
      if (dx === 1) frequency = 493.88;  // B4 (Right)

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      // Envelope for a "pop" or "click" sound
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.1);
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  // Clean up all auto-solve timers
  const stopAutoSolve = useCallback(() => {
    if (autoSolveTimeoutRef.current) {
      clearTimeout(autoSolveTimeoutRef.current);
      autoSolveTimeoutRef.current = null;
    }
    if (autoSolveIntervalRef.current) {
      clearInterval(autoSolveIntervalRef.current);
      autoSolveIntervalRef.current = null;
    }
    setIsAutoSolving(false);
  }, []);

  // Initialize a new game
  const startNewGame = useCallback(() => {
    stopAutoSolve(); // Stop any running AI
    
    const newMaze = generateMaze(MAZE_WIDTH, MAZE_HEIGHT);
    setMaze(newMaze);
    setPlayerPos({ x: 1, y: 1 });
    setSolutionPath([]);
    setGameWon(false);

    // Find a valid end position (bottom-right area)
    let ex = MAZE_WIDTH - 2;
    let ey = MAZE_HEIGHT - 2;
    while (newMaze[ey][ex] === CellType.WALL) {
        ex--;
        if (ex < 1) {
            ex = MAZE_WIDTH - 2;
            ey--;
        }
    }
    setEndPos({ x: ex, y: ey });
  }, [stopAutoSolve]);

  // Setup initial game
  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  // Handle movement logic
  const movePlayer = useCallback((dx: number, dy: number) => {
    // Block manual movement if AI is in control
    if (gameWon || isAutoSolving) return;

    setPlayerPos((prev) => {
      const newX = prev.x + dx;
      const newY = prev.y + dy;

      // Bounds check
      if (newY < 0 || newY >= maze.length || newX < 0 || newX >= maze[0].length) {
        return prev;
      }

      // Wall check
      if (maze[newY][newX] === CellType.WALL) {
        return prev;
      }

      // Check win condition
      if (newX === endPos.x && newY === endPos.y) {
        setGameWon(true);
      }

      // Play Sound on successful move
      playMoveSound(dx, dy);

      // Clear path if user moves manually to clean up UI
      if (solutionPath.length > 0) setSolutionPath([]);

      return { x: newX, y: newY };
    });
  }, [maze, endPos, gameWon, solutionPath, isAutoSolving]);

  // Movement Controls Logic (Hold to move)
  const stopMoving = useCallback(() => {
    if (movementIntervalRef.current) {
      window.clearInterval(movementIntervalRef.current);
      movementIntervalRef.current = null;
    }
  }, []);

  const startMoving = useCallback((dx: number, dy: number) => {
    if (isAutoSolving) return; // Prevent holding buttons during AI solve

    stopMoving(); // Ensure no duplicates
    movePlayer(dx, dy); // Move immediately once
    
    // Continue moving
    movementIntervalRef.current = window.setInterval(() => {
      movePlayer(dx, dy);
    }, 120); 
  }, [movePlayer, stopMoving, isAutoSolving]);

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAutoSolving) return; // Block keyboard during AI solve

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          movePlayer(0, -1);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          movePlayer(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          movePlayer(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          movePlayer(1, 0);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, isAutoSolving]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      stopMoving();
      stopAutoSolve();
    };
  }, [stopMoving, stopAutoSolve]);

  // AI Solver Handler
  const handleSolveAI = () => {
    if (gameWon || isAutoSolving) return;
    
    const path = solveMazeAStar(maze, playerPos, endPos);
    
    if (path.length > 0) {
        // 1. Show path immediately
        // Slice(1) to avoid drawing over the current player position immediately
        const routeToFollow = path.slice(1);
        setSolutionPath(routeToFollow);
        setIsAutoSolving(true);

        // 2. Wait 5 seconds
        autoSolveTimeoutRef.current = window.setTimeout(() => {
            
            // 3. Auto move character
            let stepIndex = 0;
            
            autoSolveIntervalRef.current = window.setInterval(() => {
                if (stepIndex >= routeToFollow.length) {
                    stopAutoSolve();
                    return;
                }

                const nextStep = routeToFollow[stepIndex];
                
                // Calculate direction for sound (simplified)
                // Use previous position to determine direction
                setPlayerPos((current) => {
                    const dx = nextStep.x - current.x;
                    const dy = nextStep.y - current.y;
                    playMoveSound(dx, dy);
                    return nextStep;
                });

                // Check win on last step
                if (stepIndex === routeToFollow.length - 1) {
                    setGameWon(true);
                    stopAutoSolve();
                }

                stepIndex++;
            }, 150); // Speed of AI movement

        }, 5000);
    }
  };

  // Helper for Directional Buttons
  const DirectionBtn = ({ dx, dy, icon: Icon, className }: { dx: number, dy: number, icon: React.ElementType, className?: string }) => (
    <button
      className={`bg-blue-600 text-white rounded-full shadow-[0_4px_0_rgb(30,58,138)] active:shadow-none active:translate-y-[4px] transition-all flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 touch-none select-none 
      ${isAutoSolving || gameWon ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:bg-blue-500'} 
      ${className}`}
      onMouseDown={() => startMoving(dx, dy)}
      onMouseUp={stopMoving}
      onMouseLeave={stopMoving}
      onTouchStart={(e) => { e.preventDefault(); startMoving(dx, dy); }}
      onTouchEnd={(e) => { e.preventDefault(); stopMoving(); }}
      onContextMenu={(e) => e.preventDefault()}
      disabled={isAutoSolving || gameWon}
    >
      <Icon size={32} strokeWidth={2.5} />
    </button>
  );

  if (maze.length === 0) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Cargando...</div>;

  return (
    <div className="h-[100dvh] bg-slate-950 flex flex-col items-center justify-between p-2 sm:p-4 font-sans selection:bg-blue-500/30 touch-manipulation overflow-hidden relative">
      
      {/* Header UI - Fixed height (shrink-0) */}
      <div className="w-full max-w-[600px] flex flex-col gap-2 shrink-0 mb-1 z-10">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                NoNo Laberinto
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1 hidden sm:block">
                    Usa <kbd className="bg-slate-800 px-1 rounded border border-slate-700">Flechas</kbd>
                </p>
            </div>
            {gameWon && (
                <div className="flex items-center gap-2 text-yellow-400 animate-bounce bg-yellow-400/10 px-2 py-1 rounded-full border border-yellow-400/20 shadow-[0_0_15px_rgba(250,204,21,0.3)]">
                    <Trophy size={18} />
                    <span className="font-bold text-sm sm:text-base">¡Ganaste!</span>
                </div>
            )}
        </div>

        {/* Controls */}
        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={startNewGame}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white py-1.5 px-3 sm:py-2 sm:px-4 rounded-lg font-semibold transition-all border border-slate-700 active:scale-95 text-sm sm:text-base"
          >
            <RotateCcw size={16} />
            Nuevo
          </button>
          
          <button
            onClick={handleSolveAI}
            disabled={gameWon || isAutoSolving}
            className={`flex-1 flex items-center justify-center gap-2 py-1.5 px-3 sm:py-2 sm:px-4 rounded-lg font-semibold transition-all border active:scale-95 text-sm sm:text-base ${
                gameWon || isAutoSolving
                ? 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-500 text-white border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)]'
            }`}
          >
            {isAutoSolving ? <Loader2 size={16} className="animate-spin" /> : <BrainCircuit size={16} />}
            {isAutoSolving ? 'Resolviendo...' : 'Resolver IA'}
          </button>
        </div>

        {/* Dino Selector Horizontal Scroll */}
        <div className={`bg-slate-900/80 p-1.5 rounded-lg border border-slate-800 w-full transition-opacity ${isAutoSolving ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="flex gap-1.5 overflow-x-auto pb-1 snap-x scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
            {DINOSAURS.map((dino, index) => (
              <button
                key={dino.id}
                onClick={() => setSelectedDinoIndex(index)}
                disabled={isAutoSolving}
                className={`flex-shrink-0 flex flex-col items-center justify-between min-w-[64px] sm:min-w-[80px] p-1.5 rounded-lg transition-all snap-start border ${
                  selectedDinoIndex === index 
                    ? 'bg-slate-800 border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.3)] scale-105' 
                    : 'bg-slate-800/50 border-transparent hover:bg-slate-800 opacity-70 hover:opacity-100'
                }`}
                title={dino.name}
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 mb-1 drop-shadow-md">
                  {dino.icon}
                </div>
                <span className={`text-[9px] sm:text-[10px] font-medium text-center leading-tight ${
                  selectedDinoIndex === index ? 'text-blue-300' : 'text-slate-400'
                }`}>
                  {dino.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Maze Container - Flexible height (flex-1), scales content to fit */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center py-1 relative z-0">
        <MazeGrid 
            maze={maze} 
            playerPos={playerPos} 
            endPos={endPos} 
            solutionPath={solutionPath}
            dinoIcon={DINOSAURS[selectedDinoIndex].icon}
            className="max-h-full max-w-full aspect-square shadow-xl"
        />
      </div>

      {/* Mobile Controls (D-Pad) - Fixed height (shrink-0) */}
      <div className="shrink-0 mt-1 sm:mt-2 grid grid-cols-3 gap-1 sm:gap-2 w-fit justify-items-center items-center z-10 pb-2">
          <div /> {/* Empty Top-Left */}
          <DirectionBtn dx={0} dy={-1} icon={ArrowUp} />
          <div /> {/* Empty Top-Right */}
          
          <DirectionBtn dx={-1} dy={0} icon={ArrowLeft} />
          <DirectionBtn dx={0} dy={1} icon={ArrowDown} />
          <DirectionBtn dx={1} dy={0} icon={ArrowRight} />
      </div>

      <div className="absolute bottom-1 right-2 text-[10px] text-white/20 font-light pointer-events-none">
        Dev by Arnoldo Suárez
      </div>

    </div>
  );
};

export default App;
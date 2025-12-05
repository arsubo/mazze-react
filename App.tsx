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
    <path d="M16 4C16 4 18 2 20 4C22 6 20 9 20 9L21 11C21 11 18 13 16 12C14 11 14 10 14 10L12 14C12 14 14 16 14 18L13 21L10 21L11 18C11 18 8 18 6 16C4 14 4 10 6 8C8 6 12 6 12 6L14 4L16 4Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 7C16 7.55 15.55 8 15 8C14.45 8 14 7.55 14 7C14 6.45 14.45 6 15 6C15.55 6 16 6.45 16 7Z" fill="white"/>
    <path d="M14 13L16 14" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const TriceraIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
    <path d="M21 14C21 17 19 19 16 19L15 22L12 22L13 19H10L11 22L8 22L7 19C4 19 2 17 2 14C2 11 4 9 7 9C8 9 9 9.5 10 10L12 7L14 10C15 9.5 16 9 17 9C20 9 21 11 21 14Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M17 9L19 6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M7 9L5 6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 7V4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const BrachioIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
    <path d="M18 15C18 18 16 20 13 20L12 23L9 23L10 20H7L8 23L5 23L4 20C2 20 2 18 2 16C2 13 4 11 7 11L10 11L12 5C12 3 14 2 16 2C18 2 19 3 19 5C19 6 18 7 17 7L15 12C17 12 18 13 18 15Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="16" cy="4.5" r="0.5" fill="white"/>
  </svg>
);

const StegoIcon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full h-full ${className}`}>
    <path d="M20 15C20 18 18 20 15 20L14 23L11 23L12 20H9L10 23L7 23L6 20C3 20 2 18 2 15C2 12 4 10 7 10H15C18 10 20 12 20 15Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 10L9 6L11 10" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M11 10L13 5L15 10" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M15 10L17 6L19 10" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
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
  const [direction, setDirection] = useState<'left' | 'right' | 'up' | 'down'>('right');
  
  // AI Solving State
  const [isAutoSolving, setIsAutoSolving] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  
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

      // Update direction
      if (dx > 0) setDirection('right');
      else if (dx < 0) setDirection('left');
      else if (dy > 0) setDirection('down');
      else if (dy < 0) setDirection('up');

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
        const routeToFollow = path.slice(1);
        setSolutionPath(routeToFollow);
        setIsAutoSolving(true);
        setCountdown(5); // Start countdown
    }
  };

  // Handle Countdown and Auto-Move Start
  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
        const timer = setTimeout(() => setCountdown(c => (c !== null ? c - 1 : null)), 1000);
        return () => clearTimeout(timer);
    } else {
        // Countdown finished (0), start movement
        setCountdown(null);
        
        const routeToFollow = solutionPath;
        let stepIndex = 0;
        
        autoSolveIntervalRef.current = window.setInterval(() => {
            if (stepIndex >= routeToFollow.length) {
                stopAutoSolve();
                return;
            }

            const nextStep = routeToFollow[stepIndex];
            
            setPlayerPos((current) => {
                const dx = nextStep.x - current.x;
                const dy = nextStep.y - current.y;
                playMoveSound(dx, dy);
                
                if (dx > 0) setDirection('right');
                else if (dx < 0) setDirection('left');
                else if (dy > 0) setDirection('down');
                else if (dy < 0) setDirection('up');

                return nextStep;
            });

            if (stepIndex === routeToFollow.length - 1) {
                setGameWon(true);
                stopAutoSolve();
            }

            stepIndex++;
        }, 150);
    }
  }, [countdown, solutionPath, stopAutoSolve]);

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
            direction={direction}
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

      {/* Countdown Overlay */}
      {countdown !== null && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative flex items-center justify-center">
                {/* Animated rings */}
                <div className="absolute inset-0 rounded-full border-4 border-blue-500/30 animate-[ping_1s_ease-in-out_infinite]" />
                <div className="absolute inset-0 rounded-full border-4 border-blue-500 animate-pulse" />
                
                {/* Main Circle */}
                <div className="relative bg-slate-900 rounded-full w-32 h-32 flex flex-col items-center justify-center border-4 border-blue-400 shadow-[0_0_50px_rgba(59,130,246,0.6)]">
                    <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-200 animate-bounce">
                        {countdown}
                    </span>
                    <span className="text-[10px] text-blue-300 font-bold uppercase tracking-widest mt-1">
                        Resolviendo
                    </span>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default App;
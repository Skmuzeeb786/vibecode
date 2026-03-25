import React, { useEffect, useRef, useState, useCallback } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const GAME_SPEED = 100;

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  onGameOver: (score: number) => void;
}

export default function SnakeGame({ onScoreChange, onGameOver }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);

  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const isGameOverRef = useRef(isGameOver);
  const isPausedRef = useRef(isPaused);

  useEffect(() => {
    directionRef.current = direction;
    snakeRef.current = snake;
    foodRef.current = food;
    isGameOverRef.current = isGameOver;
    isPausedRef.current = isPaused;
  }, [direction, snake, food, isGameOver, isPaused]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    onScoreChange(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (isGameOverRef.current) {
          resetGame();
        } else {
          setIsPaused(p => !p);
        }
        return;
      }

      if (isPausedRef.current || isGameOverRef.current) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const moveSnake = () => {
      if (isGameOverRef.current || isPausedRef.current) return;

      const currentSnake = [...snakeRef.current];
      const head = { ...currentSnake[0] };
      const currentDir = directionRef.current;

      head.x += currentDir.x;
      head.y += currentDir.y;

      // Wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        handleGameOver();
        return;
      }

      // Self collision
      if (currentSnake.some((segment) => segment.x === head.x && segment.y === head.y)) {
        handleGameOver();
        return;
      }

      currentSnake.unshift(head);

      // Food collision
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        const newScore = score + 1;
        setScore(newScore);
        onScoreChange(newScore);
        setFood(generateFood(currentSnake));
      } else {
        currentSnake.pop();
      }

      setSnake(currentSnake);
    };

    const handleGameOver = () => {
      setIsGameOver(true);
      onGameOver(score);
    };

    const gameLoop = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameLoop);
  }, [score, onScoreChange, onGameOver, generateFood]);

  // Render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines
    ctx.strokeStyle = '#003333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw food (Magenta)
    ctx.fillStyle = '#f0f';
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);

    // Draw snake (Cyan)
    ctx.fillStyle = '#0ff';
    snake.forEach((segment, index) => {
      // Head is slightly different color or full block
      if (index === 0) {
        ctx.fillStyle = '#fff';
      } else {
        ctx.fillStyle = '#0ff';
      }
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });

  }, [snake, food]);

  return (
    <div className="relative bg-black p-2">
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        className="block bg-black border-2 border-[#033]"
      />
      
      {(isGameOver || isPaused) && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center border-4 border-[#f0f] m-2 screen-tear">
          {isGameOver ? (
            <>
              <h2 className="text-2xl md:text-3xl font-mono text-[#f0f] mb-4 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
              <p className="text-[#0ff] mb-8 font-mono text-xl">DATA_LOST: {score}</p>
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-black border-2 border-[#0ff] text-[#0ff] font-mono hover:bg-[#0ff] hover:text-black transition-none uppercase cursor-pointer"
              >
                [ REBOOT_SYSTEM ]
              </button>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-mono text-[#0ff] mb-8 glitch-text" data-text="SYSTEM_HALTED">SYSTEM_HALTED</h2>
              <button
                onClick={() => setIsPaused(false)}
                className="px-6 py-3 bg-black border-2 border-[#f0f] text-[#f0f] font-mono hover:bg-[#f0f] hover:text-black transition-none uppercase cursor-pointer"
              >
                [ RESUME_EXECUTION ]
              </button>
            </>
          )}
        </div>
      )}
      
      {!isGameOver && !isPaused && score === 0 && snake.length === 3 && (
        <div className="absolute bottom-6 left-0 right-0 text-center text-[#f0f] font-mono text-sm pointer-events-none animate-pulse bg-black/50 py-1">
          AWAITING_INPUT: [W,A,S,D] OR [SPACE]
        </div>
      )}
    </div>
  );
}

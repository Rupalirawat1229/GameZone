
import { useEffect, useRef, useState } from 'react'

const SIZE = 20

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
]

function createFood(snake) {
  let food

  do {
    food = {
      x: Math.floor(Math.random() * SIZE),
      y: Math.floor(Math.random() * SIZE)
    }
  } while (snake.some(part => part.x === food.x && part.y === food.y))

  return food
}

function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE)
  const [food, setFood] = useState(() => createFood(INITIAL_SNAKE))
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(
    () => Number(localStorage.getItem('snakeBestScore')) || 0
  )
  const [status, setStatus] = useState('ready')
  const [speed, setSpeed] = useState(160)

  const directionRef = useRef('RIGHT')
  const snakeRef = useRef(INITIAL_SNAKE)
  const foodRef = useRef(food)
  const statusRef = useRef('ready')

  statusRef.current = status

  const directions = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
  }

  const opposite = {
    UP: 'DOWN',
    DOWN: 'UP',
    LEFT: 'RIGHT',
    RIGHT: 'LEFT'
  }

  function changeDirection(nextDirection) {
    if (statusRef.current === 'over') return

    if (nextDirection !== opposite[directionRef.current]) {
      directionRef.current = nextDirection

      if (statusRef.current === 'ready') {
        setStatus('running')
      }
    }
  }

  function startGame() {
    if (status === 'ready') {
      setStatus('running')
    } else if (status === 'paused') {
      setStatus('running')
    } else if (status === 'over') {
      restartGame()
    }
  }

  function restartGame() {
    const newSnake = [...INITIAL_SNAKE]

    snakeRef.current = newSnake
    directionRef.current = 'RIGHT'

    const newFood = createFood(newSnake)
    foodRef.current = newFood

    setSnake(newSnake)
    setFood(newFood)
    setScore(0)
    setSpeed(160)
    setStatus('running')
  }

  function pauseGame() {
    if (status === 'running') {
      setStatus('paused')
    } else if (status === 'paused') {
      setStatus('running')
    }
  }

  // Keyboard controls
  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key.toLowerCase()

      const keyMap = {
        arrowup: 'UP',
        w: 'UP',
        arrowdown: 'DOWN',
        s: 'DOWN',
        arrowleft: 'LEFT',
        a: 'LEFT',
        arrowright: 'RIGHT',
        d: 'RIGHT'
      }

      if (keyMap[key]) {
        event.preventDefault()
        changeDirection(keyMap[key])
      }

      if (key === ' ' || key === 'p') {
        event.preventDefault()

        if (statusRef.current === 'running') {
          setStatus('paused')
        } else if (
          statusRef.current === 'paused' ||
          statusRef.current === 'ready'
        ) {
          setStatus('running')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  // Main snake movement
  useEffect(() => {
    if (status !== 'running') return

    const timer = setInterval(() => {
      const currentSnake = snakeRef.current
      const direction = directions[directionRef.current]
      const currentFood = foodRef.current

      const head = {
        x: currentSnake[0].x + direction.x,
        y: currentSnake[0].y + direction.y
      }

      const eating =
        head.x === currentFood.x &&
        head.y === currentFood.y

      const bodyToCheck = eating
        ? currentSnake
        : currentSnake.slice(0, -1)

      const hitWall =
        head.x < 0 ||
        head.x >= SIZE ||
        head.y < 0 ||
        head.y >= SIZE

      const hitBody = bodyToCheck.some(
        part => part.x === head.x && part.y === head.y
      )

      if (hitWall || hitBody) {
        setStatus('over')
        return
      }

      const nextSnake = [head, ...currentSnake]

      if (!eating) {
        nextSnake.pop()
      }

      snakeRef.current = nextSnake
      setSnake(nextSnake)

      if (eating) {
        const nextScore = score + 10

        setScore(nextScore)

        if (nextScore > bestScore) {
          setBestScore(nextScore)
          localStorage.setItem('snakeBestScore', nextScore)
        }

        const newFood = createFood(nextSnake)
        foodRef.current = newFood
        setFood(newFood)

        setSpeed(current => Math.max(65, current - 4))
      }
    }, speed)

    return () => clearInterval(timer)
  }, [status, speed, score, bestScore])

  return (
    <div className="snake-game-panel">

      <h1>🐍 Snake Game</h1>
      <p className="snake-subtitle">
        Eat food. Grow bigger. Beat your record!
      </p>

      <div className="snake-stats">
        <div>
          <span>YOUR SCORE</span>
          <strong>{score}</strong>
        </div>

        <div>
          <span>BEST SCORE</span>
          <strong>{bestScore}</strong>
        </div>
      </div>

      <div className="snake-board">

        {Array.from({ length: SIZE * SIZE }, (_, index) => {
          const x = index % SIZE
          const y = Math.floor(index / SIZE)

          const isHead =
            snake[0].x === x && snake[0].y === y

          const isBody = snake
            .slice(1)
            .some(part => part.x === x && part.y === y)

          const isFood = food.x === x && food.y === y

          return (
            <div
              key={index}
              className={`snake-cell
                ${isBody ? 'snake-body' : ''}
                ${isHead ? 'snake-head' : ''}
                ${isFood ? 'food-cell' : ''}`}
            />
          )
        })}

        {status !== 'running' && (
          <div className="snake-overlay">
            {status === 'ready' && (
              <>
                <h2>Ready to Play?</h2>
                <p>Press Start to begin!</p>
              </>
            )}

            {status === 'paused' && (
              <>
                <h2>Game Paused</h2>
                <p>Take a break!</p>
              </>
            )}

            {status === 'over' && (
              <>
                <h2>Game Over! 💥</h2>
                <p>Your Score: {score}</p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="snake-controls">
        <button
          onClick={startGame}
          disabled={status === 'running'}
        >
          {status === 'paused' ? 'Resume' :
            status === 'over' ? 'Play Again' :
            status === 'ready' ? 'Start Game' : 'Playing...'}
        </button>

        <button
          className="pause-btn"
          onClick={pauseGame}
          disabled={status === 'ready' || status === 'over'}
        >
          {status === 'paused' ? 'Resume' : 'Pause'}
        </button>

        <button className="restart-btn" onClick={restartGame}>
          Restart
        </button>
      </div>

      <div className="mobile-controls">
        <button onClick={() => changeDirection('UP')}>▲</button>

        <div>
          <button onClick={() => changeDirection('LEFT')}>◀</button>
          <button onClick={() => changeDirection('DOWN')}>▼</button>
          <button onClick={() => changeDirection('RIGHT')}>▶</button>
        </div>
      </div>

      <p className="snake-instructions">
        ⌨️ Use Arrow Keys or W A S D to move
        <br />
        Press SPACE or P to pause
      </p>

    </div>
  )
}

export default SnakeGame

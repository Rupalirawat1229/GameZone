
import { useState, useEffect, useRef } from 'react'

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
]

// Check winner
function getWinner(board) {
  for (const line of winningLines) {
    const [a, b, c] = line

    if (
      board[a] &&
      board[a] === board[b] &&
      board[b] === board[c]
    ) {
      return board[a]
    }
  }

  return null
}

// Minimax AI algorithm
function minimax(board, isMaximizing, ai) {
  const winner = getWinner(board)

  if (winner === ai) return 10
  if (winner) return -10
  if (board.every(Boolean)) return 0

  const nextPlayer = isMaximizing ? ai : (ai === 'X' ? 'O' : 'X')
  const scores = []

  board.forEach((cell, index) => {
    if (!cell) {
      const updated = [...board]
      updated[index] = nextPlayer

      scores.push(
        minimax(updated, !isMaximizing, ai)
      )
    }
  })

  return isMaximizing
    ? Math.max(...scores)
    : Math.min(...scores)
}

// Find AI's best move
function getBestMove(board, ai) {
  let bestScore = -Infinity
  let bestIndex = -1

  board.forEach((cell, index) => {
    if (!cell) {
      const updated = [...board]
      updated[index] = ai

      const score = minimax(updated, false, ai)

      if (score > bestScore) {
        bestScore = score
        bestIndex = index
      }
    }
  })

  return bestIndex
}

function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(''))
  const [human, setHuman] = useState('X')
  const [scores, setScores] = useState({
    X: 0,
    O: 0,
    draw: 0
  })

  const lastResult = useRef(null)

  const ai = human === 'X' ? 'O' : 'X'
  const winner = getWinner(board)
  const isDraw = !winner && board.every(Boolean)

  const xCount = board.filter(cell => cell === 'X').length
  const oCount = board.filter(cell => cell === 'O').length

  const aiTurn = ai === 'X'
    ? xCount === oCount
    : xCount === oCount + 1

  // AI automatically plays
  useEffect(() => {
    if (winner || isDraw || !aiTurn) return

    const timer = setTimeout(() => {
      setBoard(current => {
        if (getWinner(current) || current.every(Boolean)) {
          return current
        }

        const index = getBestMove(current, ai)

        if (index === -1) return current

        const updated = [...current]
        updated[index] = ai

        return updated
      })
    }, 450)

    return () => clearTimeout(timer)
  }, [board, ai, aiTurn, winner, isDraw])

  // Update score only once per finished game
  useEffect(() => {
    if (!winner && !isDraw) return

    const resultKey = board.join('') + ':' + (winner || 'draw')

    if (lastResult.current === resultKey) return

    lastResult.current = resultKey

    setScores(prev => ({
      ...prev,
      [winner || 'draw']: prev[winner || 'draw'] + 1
    }))
  }, [winner, isDraw, board])

  function handleClick(index) {
    if (
      board[index] ||
      winner ||
      isDraw ||
      aiTurn
    ) return

    const updated = [...board]
    updated[index] = human

    setBoard(updated)
  }

  function resetGame() {
    setBoard(Array(9).fill(''))
    lastResult.current = null
  }

  function changeSide(symbol) {
    setHuman(symbol)
    setBoard(Array(9).fill(''))
    lastResult.current = null
  }

  function resetScores() {
    resetGame()
    setScores({ X: 0, O: 0, draw: 0 })
  }

  return (
    <div className="game-panel">
      <h1>⭕ Tic-Tac-Toe ❌</h1>
      <p className="subtitle">Challenge the AI!</p>

      <div className="side-selector">
        <h3>Choose Your Side</h3>

        <div className="side-buttons">
          <button
            className={human === 'X' ? 'selected-side' : ''}
            onClick={() => changeSide('X')}
          >
            Play as X
          </button>

          <button
            className={human === 'O' ? 'selected-side' : ''}
            onClick={() => changeSide('O')}
          >
            Play as O
          </button>
        </div>
      </div>

      <div className="scoreboard">
        <div>You ({human}): {scores[human]}</div>
        <div>Draw: {scores.draw}</div>
        <div>AI ({ai}): {scores[ai]}</div>
      </div>

      <h3 className="game-status">
        {winner
          ? winner === human
            ? '🎉 You Win!'
            : '🤖 AI Wins!'
          : isDraw
          ? "It's a Draw!"
          : aiTurn
          ? '🤖 AI is thinking...'
          : 'Your Turn!'}
      </h3>

      <div className="tic-board">
        {board.map((cell, index) => (
          <button
            key={index}
            className={`tic-cell ${
              cell === 'X' ? 'x-cell' : 'o-cell'
            }`}
            onClick={() => handleClick(index)}
            disabled={Boolean(cell) || Boolean(winner) || isDraw || aiTurn}
          >
            {cell}
          </button>
        ))}
      </div>

      <div className="game-actions">
        <button onClick={resetGame}>
          Play Again
        </button>

        <button
          className="secondary-btn"
          onClick={resetScores}
        >
          Reset Scores
        </button>
      </div>

      <p className="ai-note">
        🤖 AI powered by Minimax Algorithm
      </p>
    </div>
  )
}

export default TicTacToe

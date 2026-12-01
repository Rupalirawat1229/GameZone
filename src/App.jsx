
import { useState } from 'react'
import Navbar from './components/Navbar'
import GameCard from './components/GameCard'
import TicTacToe from './games/TicTacToe'
import SnakeGame from './games/SnakeGame'
import './App.css'

function App() {
  const [selectedGame, setSelectedGame] = useState('home')

  return (
    <>
      <Navbar onHome={() => setSelectedGame('home')} />

      {selectedGame === 'home' ? (
        <main className="home">
          <section className="hero">
            <span>WELCOME TO GAMEZONE</span>
            <h1>
              Play. Have Fun.
              <br />
              <span>Challenge Yourself!</span>
            </h1>
            <p>Your favorite classic games in one place.</p>
          </section>

          <section className="games-section">
            <h2>Choose Your Game</h2>

            <div className="games-grid">
              <GameCard
                title="Tic-Tac-Toe"
                description="Challenge your friend in this classic game."
                emoji="⭕"
                onPlay={() => setSelectedGame('tic')}
              />

              <GameCard
                title="Snake Game"
                description="Eat food and beat your high score."
                emoji="🐍"
                onPlay={() => setSelectedGame('snake')}
              />
            </div>
          </section>
        </main>
      ) : (
        <main className="play-area">
          <button
            className="back-btn"
            onClick={() => setSelectedGame('home')}
          >
            ← Back to Home
          </button>

          {selectedGame === 'tic' && <TicTacToe />}
          {selectedGame === 'snake' && <SnakeGame />}
        </main>
      )}

      <footer>
        © 2026 GameZone | Built with React ❤️
      </footer>
    </>
  )
}

export default App

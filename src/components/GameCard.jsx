
function GameCard({ title, description, emoji, onPlay }) {
  return (
    <div className="game-card">
      <div className="game-emoji">{emoji}</div>

      <h2>{title}</h2>

      <p>{description}</p>

      <button onClick={onPlay}>
        Play Now →
      </button>
    </div>
  )
}

export default GameCard

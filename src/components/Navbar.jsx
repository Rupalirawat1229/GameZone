
function Navbar({ onHome }) {
  return (
    <nav className="navbar">
      <h2 onClick={onHome}>🎮 GameZone</h2>
      <span>React Gaming Hub</span>
    </nav>
  )
}

export default Navbar

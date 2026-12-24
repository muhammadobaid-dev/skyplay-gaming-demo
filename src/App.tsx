import { useEffect, useState, type CSSProperties } from 'react'
import './App.css'

const recentFlights = ['1.42x', '2.18x', '1.07x', '4.63x', '1.31x', '8.92x', '1.76x']

const gameCards = [
  { title: 'Sky Rush', category: 'Crash', accent: '#e64dff', mark: '✈' },
  { title: 'Lucky Jet', category: 'Instant', accent: '#23d3c1', mark: '◆' },
  { title: 'Space Dice', category: 'Dice', accent: '#ffb52e', mark: '⚂' },
  { title: 'Lucky Slots', category: 'Slots', accent: '#ff4c86', mark: '7' },
  { title: 'Royal Table', category: 'Table', accent: '#4f86ff', mark: '♠' },
  { title: 'Rapid Bet', category: 'Crash', accent: '#50df87', mark: '⚡' },
]

function App() {
  const [balance, setBalance] = useState(1000)
  const [bet, setBet] = useState(10)
  const [activeBet, setActiveBet] = useState(0)
  const [multiplier, setMultiplier] = useState(1)
  const [flying, setFlying] = useState(false)
  const [activeNav, setActiveNav] = useState('Crash')
  const [activeSidebar, setActiveSidebar] = useState('Lobby')
  const [favoriteGames, setFavoriteGames] = useState(['Sky Rush', 'Lucky Jet', 'Lucky Slots'])
  const [selectedGame, setSelectedGame] = useState('Sky Rush')

  useEffect(() => {
    if (!flying) return

    const timer = window.setInterval(() => {
      setMultiplier((value) => {
        const next = Number((value + 0.01).toFixed(2))
        if (next >= 8) {
          window.clearInterval(timer)
          setFlying(false)
          setActiveBet(0)
          return 1
        }
        return next
      })
    }, 70)

    return () => window.clearInterval(timer)
  }, [flying])

  const placeDemoBet = () => {
    if (bet <= 0 || bet > balance || flying) return
    setBalance((current) => current - bet)
    setActiveBet(bet)
    setMultiplier(1)
    setFlying(true)
  }

  const cashOut = () => {
    if (!flying || activeBet <= 0) return
    const winnings = Number((activeBet * multiplier).toFixed(2))
    setBalance((current) => current + winnings)
    setActiveBet(0)
    setFlying(false)
  }

  const visibleGames = activeSidebar === 'Lobby' || activeSidebar === 'Top Games'
    ? gameCards
    : activeSidebar === 'Favorites'
      ? gameCards.filter((game) => favoriteGames.includes(game.title))
      : gameCards.filter((game) => game.category === activeSidebar)

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" aria-label="Go to home">
          <span className="brand-mark"><span /></span>
          <strong>Sky<span>Play</span></strong>
        </button>

        <nav className="main-nav" aria-label="Main navigation">
          {['Crash', 'Casino', 'Live', 'Promotions'].map((item) => (
            <button
              key={item}
              className={activeNav === item ? 'active' : ''}
              onClick={() => setActiveNav(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="account">
          <div className="balance"><small>DEMO</small><strong>{balance.toFixed(2)}</strong></div>
          <button className="icon-button" aria-label="Notifications">●</button>
          <button className="avatar" aria-label="Profile">JD</button>
        </div>
      </header>

      <main>
        <aside className="sidebar">
          {[
            { label: 'Lobby', icon: '⌂' },
            { label: 'Favorites', icon: '⌁' },
            { label: 'Top Games', icon: '♛' },
          ].map((item) => (
            <button
              className={`side-item ${activeSidebar === item.label ? 'active' : ''}`}
              key={item.label}
              onClick={() => setActiveSidebar(item.label)}
            >
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
          <p>Categories</p>
          {['Crash', 'Slots', 'Table', 'Instant'].map((item) => (
            <button
              className={`side-item ${activeSidebar === item ? 'active' : ''}`}
              key={item}
              onClick={() => setActiveSidebar(item)}
            >
              <span>◇</span> {item}
            </button>
          ))}
        </aside>

        <section className="content">
          <div className="flight-strip" aria-label="Recent game results">
            {recentFlights.map((item, index) => (
              <span className={index > 4 ? 'hot' : ''} key={`${item}-${index}`}>{item}</span>
            ))}
          </div>

          <section className="game-panel">
            <div className="game-stage">
              <div className="grid-lines" />
              <div className="multiplier">
                <small>{flying ? 'FLIGHT ACTIVE' : selectedGame.toUpperCase()}</small>
                <strong>{multiplier.toFixed(2)}<span>x</span></strong>
              </div>
              <div className="trail" />
              <div className={`plane ${flying ? 'flying' : ''}`}>✈</div>
            </div>

            <div className="bet-panel">
              <div className="bet-tabs"><button className="active">Demo Bet</button><button>Auto</button></div>
              <label htmlFor="bet-amount">Virtual bet</label>
              <div className="amount-control">
                <button disabled={flying} onClick={() => setBet((value) => Math.max(1, value - 10))}>−</button>
                <input
                  id="bet-amount"
                  type="number"
                  min="1"
                  disabled={flying}
                  value={bet}
                  onChange={(event) => setBet(Math.max(1, Number(event.target.value) || 1))}
                />
                <button disabled={flying} onClick={() => setBet((value) => value + 10)}>+</button>
              </div>
              <div className="quick-bets">
                {[10, 50, 100, 500].map((amount) => (
                  <button key={amount} disabled={flying} onClick={() => setBet(amount)}>{amount}</button>
                ))}
              </div>
              <button
                className="bet-button"
                disabled={(!flying && bet > balance)}
                onClick={flying ? cashOut : placeDemoBet}
              >
                {flying
                  ? `Cash out ${(activeBet * multiplier).toFixed(2)} credits`
                  : 'Place demo bet'}
              </button>
              <p className="demo-note">Virtual credits only — no real-money wagering</p>
            </div>
          </section>

          <section className="game-section">
            <div className="section-heading">
              <h2>{activeSidebar === 'Lobby' ? 'Popular games' : activeSidebar}</h2>
              <button onClick={() => setActiveSidebar('Lobby')}>View all</button>
            </div>
            {visibleGames.length > 0 ? (
              <div className="game-grid">
                {visibleGames.map((game) => (
                  <article className="game-card" key={game.title}>
                    <div className="card-art" style={{ '--card-accent': game.accent } as CSSProperties}>
                      <span className="card-mark">{game.mark}</span>
                      <button
                        className={`favorite-button ${favoriteGames.includes(game.title) ? 'favorite' : ''}`}
                        aria-label={`${favoriteGames.includes(game.title) ? 'Remove' : 'Add'} ${game.title} ${favoriteGames.includes(game.title) ? 'from' : 'to'} favorites`}
                        onClick={() => setFavoriteGames((current) =>
                          current.includes(game.title)
                            ? current.filter((title) => title !== game.title)
                            : [...current, game.title]
                        )}
                      >♥</button>
                      <span className="demo-ribbon">DEMO</span>
                    </div>
                    <div className="card-info">
                      <div><strong>{game.title}</strong><small>{game.category}</small></div>
                      <button
                        aria-label={`Play ${game.title}`}
                        onClick={() => {
                          setSelectedGame(game.title)
                          document.querySelector('.game-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }}
                      >▶</button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">No favorite games yet. Tap the heart on a game to add it.</div>
            )}
          </section>
        </section>
      </main>
    </div>
  )
}

export default App

import { useRef, useState, type FormEvent } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { GameBoard } from './components/game/GameBoard'
import { DifficultySelector } from './components/game/DifficultySelector'
import { useAuthStore } from './stores/useAuthStore'
import { useGameStore } from './stores/useGameStore'
import { Button } from './components/ui/Button'

function AccountForm({ register }: { register: boolean }) {
  const auth = useAuthStore()
  if (auth.isAuthenticated) return <Navigate to="/" replace />
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const credentials = { username: String(fields.get('username')), password: String(fields.get('password')) }
    try {
      if (register) await auth.register({ ...credentials, email: String(fields.get('email')) })
      else await auth.login(credentials)
    } catch { /* The auth store displays API errors. */ }
  }
  return <form className="account" onSubmit={submit}>
    <h2>{register ? 'Create an account' : 'Sign in to play'}</h2>
    <label>Username<input required name="username" autoComplete="username" /></label>
    {register && <label>Email<input required type="email" name="email" autoComplete="email" /></label>}
    <label>Password<input required type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} /></label>
    <Button isLoading={auth.isLoading}>{register ? 'Create account' : 'Sign in'}</Button>
    <Link to={register ? '/login' : '/register'}>{register ? 'Already registered? Sign in' : 'Create an account'}</Link>
  </form>
}

function Play() {
  const auth = useAuthStore()
  const game = useGameStore()
  if (!auth.isAuthenticated) return <Navigate to="/register" replace />
  return <>
    {game.currentGame ? <GameBoard onGameComplete={game.resetGame} /> :
      <DifficultySelector onSelect={level => { if (!game.isPlaying) game.startGame(level).catch(() => {}) }} />}
  </>
}

function SiteHeader() {
  const auth = useAuthStore()
  const game = useGameStore()
  const navigate = useNavigate()
  const dialog = useRef<HTMLDialogElement>(null)
  const [destination, setDestination] = useState<'/' | '/leaderboard' | '/login'>('/')

  function leave(to: typeof destination) {
    game.resetGame()
    if (to === '/login') auth.logout()
    navigate(to)
  }

  function requestLeave(to: typeof destination) {
    if (game.currentGame && game.isPlaying) {
      setDestination(to)
      dialog.current?.showModal()
    } else {
      leave(to)
    }
  }

  return <header className="site-header"><nav aria-label="Main navigation">
    <div className="brand-group"><a className="brand" href="/" onClick={event => { event.preventDefault(); requestLeave('/') }}>Book-Look</a><p className="intro">Restore the missing words in classic literature.</p></div>
    {auth.isAuthenticated && <>
      <span className="player-score">{auth.user?.username} · {auth.user?.total_points} points</span>
      <button className="header-action" onClick={() => requestLeave('/leaderboard')}>Leaderboard</button>
      <button className="header-action secondary" onClick={() => requestLeave('/login')}>Sign out</button>
    </>}
  </nav>
  <dialog ref={dialog} aria-labelledby="leave-title">
    <h2 id="leave-title">Leave this round?</h2>
    <p>Your progress in this round will be lost.</p>
    <form method="dialog">
      <button className="header-action" autoFocus>Keep playing</button>
      <button className="header-action secondary" onClick={() => { dialog.current?.close(); leave(destination) }}>Leave round</button>
    </form>
  </dialog></header>
}

export default function App() {
  return <BrowserRouter><SiteHeader /><main>
    <Routes><Route path="/leaderboard" element={<LeaderboardPage />} /><Route path="/login" element={<AccountForm register={false} />} />
      <Route path="/register" element={<AccountForm register />} /><Route path="*" element={<Play />} /></Routes>
  </main><Toaster /></BrowserRouter>
}

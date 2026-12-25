import { type FormEvent } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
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
    <header className="player"><span>{auth.user?.username} · {auth.user?.total_points} points</span>
      <Link to="/leaderboard">Leaderboard</Link><Button variant="ghost" onClick={() => { game.resetGame(); auth.logout() }}>Sign out</Button></header>
    {game.currentGame ? <GameBoard onGameComplete={game.resetGame} /> :
      <DifficultySelector onSelect={level => { if (!game.isPlaying) game.startGame(level).catch(() => {}) }} />}
  </>
}

export default function App() {
  return <BrowserRouter><main><h1>Book-Look</h1><p className="intro">Restore the missing words in classic literature.</p>
    <Routes><Route path="/leaderboard" element={<><Link to="/">Back to game</Link><LeaderboardPage /></>} /><Route path="/login" element={<AccountForm register={false} />} />
      <Route path="/register" element={<AccountForm register />} /><Route path="*" element={<Play />} /></Routes>
  </main><Toaster /></BrowserRouter>
}

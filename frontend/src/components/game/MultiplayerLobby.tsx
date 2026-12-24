// frontend/src/components/game/MultiplayerLobby.tsx
import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Crown, Clock, Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useWebSocketStore } from '@/stores/useWebSocketStore'
import { useAuthStore } from '@/stores/useAuthStore'

interface MultiplayerLobbyProps {
  roomId: string
  onStartGame: () => void
  onLeave: () => void
}

export const MultiplayerLobby: React.FC<MultiplayerLobbyProps> = ({
  roomId,
  onStartGame,
  onLeave,
}) => {
  const { connectedPlayers, connectToGame, disconnect, recentGameEvents } = useWebSocketStore()
  const { user } = useAuthStore()
  const [isHost] = useState(true) // In real app, determine based on room data
  const [countdown, setCountdown] = useState<number | null>(null)

  useEffect(() => {
    connectToGame(roomId)
    return () => disconnect()
  }, [roomId])

  const handleStartGame = () => {
    setCountdown(3)
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer)
          onStartGame()
          return null
        }
        return prev ? prev - 1 : null
      })
    }, 1000)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <div className="text-center mb-6">
            <h2 className="text-2xl font-heading font-bold text-ink-900 mb-2">
              Multiplayer Lobby
            </h2>
            <p className="text-ink-600">Room: {roomId}</p>
          </div>

          {/* Players List */}
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <Users className="w-5 h-5 text-burgundy-600" />
              <h3 className="font-semibold text-ink-800">
                Players ({connectedPlayers.length}/4)
              </h3>
            </div>
            
            <div className="space-y-2">
              <AnimatePresence>
                {connectedPlayers.map((player, index) => (
                  <motion.div
                    key={player}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center justify-between p-3 bg-parchment-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      {index === 0 && <Crown className="w-4 h-4 text-gold-600" />}
                      <span className="font-medium text-ink-800">{player}</span>
                      {player === user?.username && (
                        <Badge variant="primary" size="sm">You</Badge>
                      )}
                    </div>
                    {index === 0 && (
                      <Badge variant="secondary" size="sm">Host</Badge>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Recent Events */}
          {recentGameEvents.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-ink-800 mb-3">Recent Activity</h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {recentGameEvents.slice(-5).map((event, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-ink-600 p-2 bg-parchment-50 rounded"
                  >
                    {event.type === 'player_joined' && `${event.user} joined the room`}
                    {event.type === 'player_left' && `${event.user} left the room`}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Countdown */}
          <AnimatePresence>
            {countdown && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="text-center py-8"
              >
                <motion.div
                  key={countdown}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-6xl font-bold text-burgundy-600 mb-2"
                >
                  {countdown}
                </motion.div>
                <p className="text-ink-600">Game starting...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          {!countdown && (
            <div className="flex justify-center space-x-4">
              {isHost ? (
                <Button
                  onClick={handleStartGame}
                  variant="primary"
                  size="lg"
                  disabled={connectedPlayers.length < 2}
                  icon={<Play className="w-5 h-5" />}
                >
                  Start Game
                </Button>
              ) : (
                <div className="flex items-center space-x-2 text-ink-600">
                  <Clock className="w-5 h-5" />
                  <span>Waiting for host to start...</span>
                </div>
              )}
              
              <Button
                onClick={onLeave}
                variant="outline"
              >
                Leave Room
              </Button>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
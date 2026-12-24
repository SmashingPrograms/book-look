// frontend/src/pages/HomePage.tsx
import React from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Play, Trophy, Users, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuthStore } from '@/stores/useAuthStore'
import { useNavigate } from 'react-router-dom'

export const HomePage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  const features = [
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Classic Literature',
      description: 'Explore passages from timeless works by great authors',
      color: 'text-burgundy-600',
      bgColor: 'bg-burgundy-50',
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'AI-Powered Hints',
      description: 'Get smart, contextual clues powered by advanced AI',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Multiplayer Racing',
      description: 'Compete with friends in real-time word challenges',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: 'Leaderboards',
      description: 'Track your progress and compete for the top spot',
      color: 'text-gold-600',
      bgColor: 'bg-gold-50',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-parchment-50 via-white to-burgundy-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-burgundy-600/10 to-gold-600/10" />
        
        <div className="relative max-w-7xl mx-auto px-4 py-20 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-heading font-bold text-ink-900 mb-6"
            >
              Book-Look
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-ink-600 mb-8 max-w-3xl mx-auto font-serif"
            >
              Master the art of language through interactive word puzzles 
              featuring classic literature from the world's greatest authors.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6"
            >
              <Button
                onClick={() => navigate('/game')}
                variant="primary"
                size="lg"
                icon={<Play className="w-6 h-6" />}
                className="text-lg px-8 py-4"
              >
                Start Playing
              </Button>
              
              {!isAuthenticated && (
                <Button
                  onClick={() => navigate('/register')}
                  variant="outline"
                  size="lg"
                  className="text-lg px-8 py-4"
                >
                  Create Account
                </Button>
              )}
            </motion.div>

            {isAuthenticated && user && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 p-6 bg-white/80 backdrop-blur-sm rounded-xl border border-parchment-200 inline-block"
              >
                <p className="text-ink-600 mb-2">Welcome back, <span className="font-semibold">{user.username}</span>!</p>
                <div className="flex justify-center space-x-8 text-sm">
                  <div>
                    <p className="text-burgundy-600 font-semibold">{user.total_points.toLocaleString()}</p>
                    <p className="text-ink-500">Total Points</p>
                  </div>
                  <div>
                    <p className="text-burgundy-600 font-semibold">{user.games_played}</p>
                    <p className="text-ink-500">Games Played</p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-heading font-bold text-ink-900 mb-4">
            Why Book-Look?
          </h2>
          <p className="text-xl text-ink-600 max-w-2xl mx-auto">
            Combine the joy of reading with the thrill of word games
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
            >
              <Card hover className="text-center h-full">
                <div className={`inline-flex p-4 rounded-full ${feature.bgColor} ${feature.color} mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-heading font-semibold text-ink-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-ink-600">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <h2 className="text-4xl font-heading font-bold mb-6">
              Ready to Begin Your Literary Journey?
            </h2>
            <p className="text-xl text-burgundy-100 mb-8 max-w-2xl mx-auto">
              Join thousands of word enthusiasts who are sharpening their vocabulary 
              and discovering the beauty of classic literature.
            </p>
            <Button
              onClick={() => navigate('/game')}
              variant="secondary"
              size="lg"
              icon={<Play className="w-6 h-6" />}
              className="text-lg px-8 py-4"
            >
              Start Your First Game
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
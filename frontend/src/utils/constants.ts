
  // frontend/src/utils/constants.ts
  export const DIFFICULTY_LABELS = {
    1: 'Beginner',
    2: 'Easy',
    3: 'Novice',
    4: 'Intermediate',
    5: 'Moderate',
    6: 'Challenging',
    7: 'Advanced',
    8: 'Expert',
    9: 'Master',
  } as const
  
  export const HINT_TYPES = {
    grammar: {
      label: 'Grammar Hint',
      description: 'Shows the part of speech and grammatical role',
      cost: 5,
      icon: '📝',
    },
    pattern: {
      label: 'Pattern Hint',
      description: 'Reveals letter pattern and word length',
      cost: 8,
      icon: '🔤',
    },
    context: {
      label: 'Context Hint',
      description: 'Provides historical or literary context',
      cost: 10,
      icon: '📚',
    },
    ai_definition: {
      label: 'AI Definition',
      description: 'Smart AI-generated clue about the word meaning',
      cost: 15,
      icon: '🤖',
    },
  } as const
  
  export const SESSION_TYPES = {
    single: 'Single Player',
    multiplayer: 'Multiplayer',
    race: 'Speed Race',
  } as const
  
  export const PROCESSING_STATUS = {
    pending: { label: 'Pending', color: 'text-yellow-600' },
    processing: { label: 'Processing', color: 'text-blue-600' },
    completed: { label: 'Completed', color: 'text-green-600' },
    error: { label: 'Error', color: 'text-red-600' },
  } as const
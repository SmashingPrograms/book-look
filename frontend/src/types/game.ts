// frontend/src/types/game.ts
export interface GameStartRequest {
  difficulty: number
  session_type: 'single' | 'multiplayer' | 'race'
}

export interface GameRound {
  round_id: number
  session_id: number
  passage_id: number
  book_title: string
  book_author: string
  book_year: number
  difficulty: number
  blanked_text: string
  word_choices: string[]
  total_blanks: number
}

export interface WordSubmission {
  round_id: number
  blank_position: number
  submitted_word: string
}

export interface WordSubmissionResponse {
  correct: boolean
  expected_word?: string
  score_change: number
}

export interface HintRequest {
  round_id: number
  word_position: number
  hint_type: 'grammar' | 'pattern' | 'context' | 'ai_definition'
}

export interface HintResponse {
  hint_text: string
  point_cost: number
  hint_type: string
}

export interface GameCompletionResponse {
  final_score: number
  correct_answers: number
  total_blanks: number
  hints_used: number
  hint_penalty: number
}
export interface GameStore {
  currentGame: GameRound | null
  gameHistory: GameRound[]
  isPlaying: boolean
  score: number
  hintsUsed: number
  startGame(difficulty: number): Promise<void>
  submitWord(data: WordSubmission): Promise<WordSubmissionResponse>
  getHint(data: HintRequest): Promise<HintResponse>
  completeRound(id: number): Promise<GameCompletionResponse>
  resetGame(): void
}

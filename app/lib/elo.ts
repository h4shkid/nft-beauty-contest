export function calculateEloRating(
  winnerRating: number,
  loserRating: number,
  kFactor: number = 32
): { winnerNewRating: number; loserNewRating: number } {
  const expectedScoreWinner = 1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400))
  const expectedScoreLoser = 1 - expectedScoreWinner

  const winnerNewRating = winnerRating + kFactor * (1 - expectedScoreWinner)
  const loserNewRating = loserRating + kFactor * (0 - expectedScoreLoser)

  return {
    winnerNewRating: Math.round(winnerNewRating),
    loserNewRating: Math.round(loserNewRating),
  }
}

export function calculateDrawRating(
  rating1: number,
  rating2: number,
  kFactor: number = 32
): { rating1New: number; rating2New: number } {
  const expectedScore1 = 1 / (1 + Math.pow(10, (rating2 - rating1) / 400))
  const expectedScore2 = 1 - expectedScore1

  const rating1New = rating1 + kFactor * (0.5 - expectedScore1)
  const rating2New = rating2 + kFactor * (0.5 - expectedScore2)

  return {
    rating1New: Math.round(rating1New),
    rating2New: Math.round(rating2New),
  }
}

export function getAdaptiveKFactor(totalVotes: number, timeElapsed: number): number {
  const maxMinutes = 60
  const elapsedMinutes = timeElapsed / 60000

  if (elapsedMinutes < 20) return 40
  if (elapsedMinutes < 40) return 25
  if (elapsedMinutes < 55) return 15
  return 10
}

export function calculateUncertainty(
  currentUncertainty: number,
  totalVotes: number
): number {
  const minUncertainty = 50
  const decayRate = 0.95
  
  const newUncertainty = Math.max(
    minUncertainty,
    currentUncertainty * Math.pow(decayRate, totalVotes)
  )
  
  return Math.round(newUncertainty)
}
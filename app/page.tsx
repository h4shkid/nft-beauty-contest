'use client'

import { useState, useEffect } from 'react'
import VotingInterface from './components/VotingInterface'
import Leaderboard from './components/Leaderboard'
import ContestTimer from './components/ContestTimer'
import { VoteSubmission } from './types'

export default function Home() {
  const [contestId, setContestId] = useState<number | null>(null)
  const [contestStatus, setContestStatus] = useState<'PENDING' | 'ACTIVE' | 'COMPLETED'>('PENDING')
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  useEffect(() => {
    checkContestStatus()
    const interval = setInterval(checkContestStatus, 5000)
    return () => clearInterval(interval)
  }, [])

  const checkContestStatus = async () => {
    try {
      const response = await fetch('/api/contest/status')
      const data = await response.json()
      setContestId(data.contestId)
      setContestStatus(data.status)
    } catch (error) {
      console.error('Failed to check contest status:', error)
    }
  }

  const handleVoteSubmit = async (vote: VoteSubmission) => {
    try {
      await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vote)
      })
    } catch (error) {
      console.error('Failed to submit vote:', error)
    }
  }

  const startContest = async () => {
    try {
      const response = await fetch('/api/contest/start', { method: 'POST' })
      const data = await response.json()
      setContestId(data.contestId)
      setContestStatus('ACTIVE')
    } catch (error) {
      console.error('Failed to start contest:', error)
    }
  }

  if (contestStatus === 'PENDING') {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-8">NFT Beauty Contest</h1>
          <p className="text-xl mb-8 text-gray-400">
            Rank 6,969 NFTs in 60 minutes through rapid head-to-head voting
          </p>
          <button
            onClick={startContest}
            className="bg-blue-600 hover:bg-blue-700 px-12 py-4 rounded-lg text-xl font-semibold transition-colors"
          >
            Start Contest
          </button>
        </div>
      </div>
    )
  }

  if (contestStatus === 'COMPLETED') {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto p-4">
          <h1 className="text-4xl font-bold text-center mb-8">Contest Complete!</h1>
          <Leaderboard contestId={contestId!} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="fixed top-0 left-0 right-0 bg-gray-800 p-4 z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">NFT Beauty Contest</h1>
          <ContestTimer contestId={contestId!} />
          <button
            onClick={() => setShowLeaderboard(!showLeaderboard)}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-white transition-colors"
          >
            {showLeaderboard ? 'Hide' : 'Show'} Leaderboard
          </button>
        </div>
      </div>
      
      <div className="pt-20">
        {showLeaderboard ? (
          <Leaderboard contestId={contestId!} />
        ) : (
          <VotingInterface contestId={contestId!} onVoteSubmit={handleVoteSubmit} />
        )}
      </div>
    </div>
  )
}
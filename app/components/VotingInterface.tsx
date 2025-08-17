'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { ComparisonPair, VoteSubmission } from '@/app/types'

interface VotingInterfaceProps {
  contestId: number
  onVoteSubmit: (vote: VoteSubmission) => Promise<void>
}

export default function VotingInterface({ contestId, onVoteSubmit }: VotingInterfaceProps) {
  const [currentPair, setCurrentPair] = useState<ComparisonPair | null>(null)
  const [nextPair, setNextPair] = useState<ComparisonPair | null>(null)
  const [loading, setLoading] = useState(true)
  const [voteStartTime, setVoteStartTime] = useState<number>(Date.now())
  const [streak, setStreak] = useState(0)
  const [totalVotes, setTotalVotes] = useState(0)

  const fetchNextPair = async () => {
    try {
      const response = await fetch(`/api/pairs/next?contestId=${contestId}`)
      const data = await response.json()
      return data.pair
    } catch (error) {
      console.error('Failed to fetch pair:', error)
      return null
    }
  }

  const loadInitialPairs = async () => {
    setLoading(true)
    const [first, second] = await Promise.all([fetchNextPair(), fetchNextPair()])
    setCurrentPair(first)
    setNextPair(second)
    setVoteStartTime(Date.now())
    setLoading(false)
  }

  useEffect(() => {
    loadInitialPairs()
  }, [contestId])

  const handleVote = useCallback(async (choice: 'FIRST' | 'SECOND' | 'SKIP') => {
    if (!currentPair) return

    const timeTaken = Date.now() - voteStartTime
    
    const vote: VoteSubmission = {
      comparisonId: currentPair.id,
      choice,
      timeTaken
    }

    setCurrentPair(nextPair)
    setVoteStartTime(Date.now())
    
    if (choice !== 'SKIP') {
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }
    setTotalVotes(v => v + 1)

    const newPair = await fetchNextPair()
    setNextPair(newPair)

    await onVoteSubmit(vote)
  }, [currentPair, nextPair, voteStartTime, onVoteSubmit])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (loading || !currentPair) return
      
      switch(e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
          handleVote('FIRST')
          break
        case 'd':
        case 'arrowright':
          handleVote('SECOND')
          break
        case 's':
        case 'arrowdown':
          handleVote('SKIP')
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleVote, loading, currentPair])

  if (loading || !currentPair) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-pulse text-2xl">Loading NFTs...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-4 flex justify-between items-center">
          <div className="flex gap-4">
            <div className="bg-gray-800 px-4 py-2 rounded">
              Streak: <span className="text-yellow-400 font-bold">{streak}</span>
            </div>
            <div className="bg-gray-800 px-4 py-2 rounded">
              Total Votes: <span className="text-green-400 font-bold">{totalVotes}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="relative group">
            <div className="bg-gray-800 rounded-lg overflow-hidden transition-transform hover:scale-105">
              <div className="aspect-square relative">
                <Image
                  src={currentPair.firstNFT.imageUrl}
                  alt={currentPair.firstNFT.name || `NFT #${currentPair.firstNFT.tokenId}`}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold">
                  {currentPair.firstNFT.name || `NFT #${currentPair.firstNFT.tokenId}`}
                </h3>
                <div className="mt-2 flex justify-between text-sm text-gray-400">
                  <span>Rating: {currentPair.firstNFT.eloRating}</span>
                  <span>Votes: {currentPair.firstNFT.totalVotes}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleVote('FIRST')}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition-colors"
            >
              Choose Left (A)
            </button>
          </div>

          <div className="relative group">
            <div className="bg-gray-800 rounded-lg overflow-hidden transition-transform hover:scale-105">
              <div className="aspect-square relative">
                <Image
                  src={currentPair.secondNFT.imageUrl}
                  alt={currentPair.secondNFT.name || `NFT #${currentPair.secondNFT.tokenId}`}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold">
                  {currentPair.secondNFT.name || `NFT #${currentPair.secondNFT.tokenId}`}
                </h3>
                <div className="mt-2 flex justify-between text-sm text-gray-400">
                  <span>Rating: {currentPair.secondNFT.eloRating}</span>
                  <span>Votes: {currentPair.secondNFT.totalVotes}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => handleVote('SECOND')}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition-colors"
            >
              Choose Right (D)
            </button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => handleVote('SKIP')}
            className="bg-gray-700 hover:bg-gray-600 px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Skip (S)
          </button>
        </div>

        <div className="mt-8 text-center text-gray-400">
          <p>Use keyboard shortcuts: A (left), D (right), S (skip)</p>
          <p>Or use arrow keys: ← (left), → (right), ↓ (skip)</p>
        </div>
      </div>
    </div>
  )
}
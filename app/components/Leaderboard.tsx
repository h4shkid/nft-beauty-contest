'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { NFTData } from '@/app/types'

interface LeaderboardProps {
  contestId: number
}

export default function Leaderboard({ contestId }: LeaderboardProps) {
  const [topNFTs, setTopNFTs] = useState<NFTData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeaderboard()
    const interval = setInterval(fetchLeaderboard, 10000)
    return () => clearInterval(interval)
  }, [contestId])

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`/api/leaderboard?contestId=${contestId}`)
      const data = await response.json()
      setTopNFTs(data.nfts)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-xl text-white">Loading leaderboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-4">
      <h2 className="text-3xl font-bold text-white mb-6">Top 100 NFTs</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {topNFTs.slice(0, 100).map((nft, index) => (
          <div key={nft.id} className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="relative">
              <div className="absolute top-2 left-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded z-10">
                #{index + 1}
              </div>
              <div className="aspect-square relative">
                <Image
                  src={nft.imageUrl}
                  alt={nft.name || `NFT #${nft.tokenId}`}
                  fill
                  className="object-cover"
                />
              </div>
            </div>
            <div className="p-3">
              <h4 className="text-sm font-semibold text-white truncate">
                {nft.name || `NFT #${nft.tokenId}`}
              </h4>
              <div className="mt-1 text-xs text-gray-400">
                <div>Rating: {nft.eloRating}</div>
                <div>W: {nft.wins} L: {nft.losses}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'

interface ContestTimerProps {
  contestId: number
}

export default function ContestTimer({ contestId }: ContestTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<number>(3600000) // 60 minutes
  const [startTime, setStartTime] = useState<Date | null>(null)

  useEffect(() => {
    fetchContestDetails()
    const interval = setInterval(() => {
      if (startTime) {
        const elapsed = Date.now() - startTime.getTime()
        const remaining = Math.max(0, 3600000 - elapsed)
        setTimeRemaining(remaining)
        
        if (remaining === 0) {
          clearInterval(interval)
        }
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [startTime])

  const fetchContestDetails = async () => {
    try {
      const response = await fetch(`/api/contest/${contestId}`)
      const data = await response.json()
      if (data.startTime) {
        setStartTime(new Date(data.startTime))
      }
    } catch (error) {
      console.error('Failed to fetch contest details:', error)
    }
  }

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const percentage = ((3600000 - timeRemaining) / 3600000) * 100

  return (
    <div className="text-white">
      <div className="text-2xl font-bold text-center mb-2">
        {formatTime(timeRemaining)}
      </div>
      <div className="w-64 bg-gray-700 rounded-full h-2">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
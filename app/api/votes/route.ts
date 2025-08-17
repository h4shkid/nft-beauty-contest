import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import { calculateEloRating, calculateDrawRating, getAdaptiveKFactor, calculateUncertainty } from '@/app/lib/elo'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { comparisonId, choice, timeTaken } = body

    // Get or create user session
    const cookieStore = await cookies()
    let sessionId = cookieStore.get('sessionId')?.value
    
    if (!sessionId) {
      sessionId = crypto.randomUUID()
      cookieStore.set('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30 // 30 days
      })
    }

    // Get or create user
    let user = await prisma.user.findUnique({
      where: { sessionId }
    })

    if (!user) {
      user = await prisma.user.create({
        data: { sessionId }
      })
    }

    // Get comparison details
    const comparison = await prisma.comparison.findUnique({
      where: { id: parseInt(comparisonId) },
      include: {
        firstNFT: true,
        secondNFT: true,
        contest: true
      }
    })

    if (!comparison) {
      return NextResponse.json(
        { error: 'Comparison not found' },
        { status: 404 }
      )
    }

    // Calculate time elapsed for adaptive K-factor
    const timeElapsed = comparison.contest.startTime 
      ? Date.now() - comparison.contest.startTime.getTime()
      : 0
    
    const kFactor = getAdaptiveKFactor(
      comparison.firstNFT.totalVotes + comparison.secondNFT.totalVotes,
      timeElapsed
    )

    let firstNewRating = comparison.firstNFT.eloRating
    let secondNewRating = comparison.secondNFT.eloRating
    let result: 'FIRST_WIN' | 'SECOND_WIN' | 'DRAW' = 'DRAW'

    // Calculate new ratings based on choice
    if (choice === 'FIRST') {
      const ratings = calculateEloRating(
        comparison.firstNFT.eloRating,
        comparison.secondNFT.eloRating,
        kFactor
      )
      firstNewRating = ratings.winnerNewRating
      secondNewRating = ratings.loserNewRating
      result = 'FIRST_WIN'
    } else if (choice === 'SECOND') {
      const ratings = calculateEloRating(
        comparison.secondNFT.eloRating,
        comparison.firstNFT.eloRating,
        kFactor
      )
      secondNewRating = ratings.winnerNewRating
      firstNewRating = ratings.loserNewRating
      result = 'SECOND_WIN'
    } else if (choice === 'SKIP') {
      const ratings = calculateDrawRating(
        comparison.firstNFT.eloRating,
        comparison.secondNFT.eloRating,
        kFactor
      )
      firstNewRating = ratings.rating1New
      secondNewRating = ratings.rating2New
      result = 'DRAW'
    }

    // Update NFT ratings and stats
    await prisma.$transaction([
      prisma.nFT.update({
        where: { id: comparison.firstNFTId },
        data: {
          eloRating: firstNewRating,
          uncertainty: calculateUncertainty(
            comparison.firstNFT.uncertainty,
            comparison.firstNFT.totalVotes + 1
          ),
          totalVotes: { increment: 1 },
          wins: result === 'FIRST_WIN' ? { increment: 1 } : undefined,
          losses: result === 'SECOND_WIN' ? { increment: 1 } : undefined,
          draws: result === 'DRAW' ? { increment: 1 } : undefined
        }
      }),
      prisma.nFT.update({
        where: { id: comparison.secondNFTId },
        data: {
          eloRating: secondNewRating,
          uncertainty: calculateUncertainty(
            comparison.secondNFT.uncertainty,
            comparison.secondNFT.totalVotes + 1
          ),
          totalVotes: { increment: 1 },
          wins: result === 'SECOND_WIN' ? { increment: 1 } : undefined,
          losses: result === 'FIRST_WIN' ? { increment: 1 } : undefined,
          draws: result === 'DRAW' ? { increment: 1 } : undefined
        }
      }),
      prisma.comparison.update({
        where: { id: comparison.id },
        data: {
          result,
          firstRatingAfter: firstNewRating,
          secondRatingAfter: secondNewRating
        }
      }),
      prisma.vote.create({
        data: {
          userId: user.id,
          contestId: comparison.contestId,
          comparisonId: comparison.id,
          choice,
          timeTaken
        }
      }),
      prisma.user.update({
        where: { id: user.id },
        data: {
          totalVotes: { increment: 1 },
          currentStreak: choice !== 'SKIP' 
            ? { increment: 1 }
            : 0
        }
      }),
      prisma.contest.update({
        where: { id: comparison.contestId },
        data: {
          totalVotes: { increment: 1 }
        }
      })
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error submitting vote:', error)
    return NextResponse.json(
      { error: 'Failed to submit vote' },
      { status: 500 }
    )
  }
}
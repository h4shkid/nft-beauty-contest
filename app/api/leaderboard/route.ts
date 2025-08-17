import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const contestId = searchParams.get('contestId')
    const limit = parseInt(searchParams.get('limit') || '100')

    const nfts = await prisma.nFT.findMany({
      orderBy: { eloRating: 'desc' },
      take: limit,
      select: {
        id: true,
        tokenId: true,
        imageUrl: true,
        name: true,
        eloRating: true,
        uncertainty: true,
        totalVotes: true,
        wins: true,
        losses: true,
        draws: true
      }
    })

    return NextResponse.json({ nfts })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    )
  }
}
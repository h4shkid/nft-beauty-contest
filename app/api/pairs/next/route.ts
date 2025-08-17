import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const contestId = parseInt(searchParams.get('contestId') || '0')

    if (!contestId) {
      return NextResponse.json(
        { error: 'Contest ID is required' },
        { status: 400 }
      )
    }

    // Get NFTs prioritized by uncertainty and fewer total votes
    const nfts = await prisma.nFT.findMany({
      orderBy: [
        { uncertainty: 'desc' },
        { totalVotes: 'asc' }
      ],
      take: 20
    })

    if (nfts.length < 2) {
      return NextResponse.json(
        { error: 'Not enough NFTs available' },
        { status: 400 }
      )
    }

    // Simple random pairing from top candidates
    const firstIndex = Math.floor(Math.random() * Math.min(10, nfts.length))
    let secondIndex = Math.floor(Math.random() * Math.min(10, nfts.length))
    
    while (secondIndex === firstIndex) {
      secondIndex = Math.floor(Math.random() * Math.min(10, nfts.length))
    }

    const firstNFT = nfts[firstIndex]
    const secondNFT = nfts[secondIndex]

    // Create comparison record
    const comparison = await prisma.comparison.create({
      data: {
        contestId,
        firstNFTId: firstNFT.id,
        secondNFTId: secondNFT.id,
        firstRatingBefore: firstNFT.eloRating,
        secondRatingBefore: secondNFT.eloRating
      }
    })

    return NextResponse.json({
      pair: {
        id: comparison.id.toString(),
        firstNFT,
        secondNFT,
        contestId
      }
    })
  } catch (error) {
    console.error('Error fetching next pair:', error)
    return NextResponse.json(
      { error: 'Failed to fetch next pair' },
      { status: 500 }
    )
  }
}
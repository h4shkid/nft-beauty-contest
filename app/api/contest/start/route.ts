import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function POST() {
  try {
    const existingActive = await prisma.contest.findFirst({
      where: { status: 'ACTIVE' }
    })

    if (existingActive) {
      return NextResponse.json(
        { error: 'A contest is already active' },
        { status: 400 }
      )
    }

    const startTime = new Date()
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000) // 60 minutes

    const contest = await prisma.contest.create({
      data: {
        status: 'ACTIVE',
        startTime,
        endTime
      }
    })

    // Initialize NFTs if they don't exist
    const nftCount = await prisma.nFT.count()
    if (nftCount === 0) {
      // Create sample NFTs for testing
      const nfts = []
      for (let i = 1; i <= 100; i++) {
        nfts.push({
          tokenId: i,
          imageUrl: `https://picsum.photos/seed/${i}/500/500`,
          name: `NFT #${i}`,
          eloRating: 1500,
          uncertainty: 350,
        })
      }
      await prisma.nFT.createMany({ data: nfts })
    }

    return NextResponse.json({
      contestId: contest.id,
      startTime,
      endTime
    })
  } catch (error) {
    console.error('Error starting contest:', error)
    return NextResponse.json(
      { error: 'Failed to start contest' },
      { status: 500 }
    )
  }
}
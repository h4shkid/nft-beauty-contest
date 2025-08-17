import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET() {
  try {
    const activeContest = await prisma.contest.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' }
    })

    if (activeContest) {
      const now = new Date()
      const endTime = activeContest.endTime
      
      if (endTime && now > endTime) {
        await prisma.contest.update({
          where: { id: activeContest.id },
          data: { status: 'COMPLETED' }
        })
        
        return NextResponse.json({
          contestId: activeContest.id,
          status: 'COMPLETED'
        })
      }
      
      return NextResponse.json({
        contestId: activeContest.id,
        status: 'ACTIVE'
      })
    }

    const lastContest = await prisma.contest.findFirst({
      where: { status: 'COMPLETED' },
      orderBy: { createdAt: 'desc' }
    })

    if (lastContest) {
      return NextResponse.json({
        contestId: lastContest.id,
        status: 'COMPLETED'
      })
    }

    return NextResponse.json({
      contestId: null,
      status: 'PENDING'
    })
  } catch (error) {
    console.error('Error checking contest status:', error)
    return NextResponse.json(
      { error: 'Failed to check contest status' },
      { status: 500 }
    )
  }
}
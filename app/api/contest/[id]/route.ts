import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const contestId = parseInt(id)

    const contest = await prisma.contest.findUnique({
      where: { id: contestId },
      include: {
        _count: {
          select: {
            votes: true,
            comparisons: true
          }
        }
      }
    })

    if (!contest) {
      return NextResponse.json(
        { error: 'Contest not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(contest)
  } catch (error) {
    console.error('Error fetching contest:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contest' },
      { status: 500 }
    )
  }
}
# NFT Beauty Contest

A tournament-style rapid voting system to rank 6,969 NFTs through head-to-head comparisons.

## Features

- **Head-to-head comparisons**: Users choose between pairs of NFTs
- **Elo rating system**: Adaptive ranking based on voting results
- **60-minute contests**: Time-boxed rounds with real-time updates
- **Smart pairing algorithm**: Prioritizes uncertain rankings
- **Gamification**: Badges, streaks, and leaderboards
- **Real-time updates**: Live contest status and rankings

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Caching**: Vercel KV (Redis)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Vercel account (for deployment)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env.local`:
   ```
   DATABASE_URL="your_postgres_connection_string"
   KV_URL="your_vercel_kv_url"
   KV_REST_API_URL="your_vercel_kv_rest_api_url"
   KV_REST_API_TOKEN="your_vercel_kv_rest_api_token"
   KV_REST_API_READ_ONLY_TOKEN="your_vercel_kv_rest_api_read_only_token"
   ```

4. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Configure environment variables:
   - `DATABASE_URL`: Your production PostgreSQL connection string
   - Set up Vercel KV storage and it will automatically add the KV environment variables

4. Deploy!

### Database Setup

For production, you can use:
- Vercel Postgres
- Supabase
- Neon
- Any PostgreSQL provider

Make sure to run migrations after setting up your database:
```bash
npx prisma migrate deploy
```

## How It Works

1. **Contest Initialization**: All NFTs start with an Elo rating of 1500
2. **Smart Pairing**: Algorithm prioritizes NFTs with high uncertainty
3. **Voting**: Users choose between pairs using keyboard shortcuts
4. **Rating Updates**: Elo ratings update based on voting results
5. **Adaptive K-Factor**: Volatility decreases as the contest progresses
6. **Results**: Top 100 NFTs displayed with final rankings

## Keyboard Shortcuts

- **A** or **←**: Choose left NFT
- **D** or **→**: Choose right NFT  
- **S** or **↓**: Skip current pair

## License

MIT
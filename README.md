# SimplifyJobs Canada Friendly

A comprehensive internship tracker that automatically syncs job postings from SimplifyJobs GitHub repository, filters opportunities for Canadian students and international students seeking US sponsorship, and presents them through a clean, responsive interface.

## Problem It Solves

Finding internship opportunities as a Canadian student or international student seeking US sponsorship is challenging:
- Manual browsing through thousands of job postings across multiple categories
- No easy way to filter jobs by visa sponsorship requirements
- Static data that becomes outdated quickly
- No centralized view of Canada-specific opportunities

## Solution

This application automatically:
1. **Syncs** job data from SimplifyJobs repository twice daily
2. **Categorizes** jobs across 6 engineering disciplines  
3. **Filters** by location (Canada vs US with sponsorship)
4. **Tracks** posting dates and job lifecycle
5. **Serves** live data through a fast, mobile-friendly interface

## Architecture Flow

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   GitHub Repo   │    │   Raw Markdown   │    │   HTML Parser   │
│  SimplifyJobs   │───▶│      Fetch       │───▶│    (marked)     │
│   README.md     │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
                                                         ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Next.js UI    │    │   MongoDB Atlas  │    │  Normalization  │
│   (Frontend)    │◀───│   (Database)     │◀───│   & Flagging    │
│                 │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │
         ▼                       │
┌─────────────────┐              │
│   API Routes    │──────────────┘
│  /api/jobs      │
│  /api/sync      │
└─────────────────┘

Automated Sync: Vercel Cron (2x daily)
Data Flow: GitHub → Parse → Normalize → MongoDB → API → Frontend
```

## Features

### 🔍 **Smart Filtering**
- **Canada Jobs**: All internships in Canadian locations
- **US Sponsorship**: US jobs that don't require citizenship or prohibit sponsorship

### 📅 **Time-Based Search**
- Filter by posting recency: 24h, 3d, 7d, 30d
- Real-time job age tracking

### 🏷️ **Category Coverage**
- Software Engineering (💻)
- Data Science, AI & Machine Learning (🤖)  
- Product Management (📱)
- Quantitative Finance (📈)
- Hardware Engineering (🔧)
- Other (💼)

### 🚀 **Performance Optimized**
- Server-side filtering and pagination
- Automated daily sync via Vercel cron
- Mobile-responsive design
- Fast loading with Next.js optimization

### 📊 **Job Intelligence**
- Company flagging (🔥 for FAANG/unicorns)
- Visa sponsorship detection (🛂)
- Degree requirement flagging (🎓)
- Application status tracking

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Git

### Environment Setup

Create `.env.local` in the project root:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/internships?retryWrites=true&w=majority

# Optional: Database name override (defaults to 'internships')
MONGODB_DB_NAME=internships
```

### Installation & Running

```bash
# Clone the repository
git clone https://github.com/yourusername/SimplifyJobs-Canada-Friendly.git
cd SimplifyJobs-Canada-Friendly

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Initial Data Sync

After starting the server, trigger the initial sync:

```bash
curl http://localhost:3000/api/sync
```

This will fetch and normalize all ~1,400 current job postings.

## Folder Structure

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── jobs/route.ts      # Job filtering & search API
│   │   │   └── sync/route.ts      # Data synchronization endpoint
│   │   ├── globals.css            # Global styles
│   │   ├── layout.tsx             # App layout wrapper
│   │   └── page.tsx               # Main application page
│   ├── components/
│   │   ├── Header.tsx             # App header with branding
│   │   ├── Footer.tsx             # Footer with links
│   │   ├── SegmentedControl.tsx   # Location filter toggle
│   │   ├── TimeRangeChips.tsx     # Time range filter chips
│   │   └── JobsTable.tsx          # Job listings table
│   └── lib/
│       ├── db.ts                  # MongoDB connection handler
│       ├── parse.ts               # GitHub README parser
│       ├── normalize.ts           # Job data normalization
│       └── types.ts               # TypeScript interfaces
├── public/
├── tailwind.config.ts
├── vercel.json                    # Deployment & cron configuration
└── package.json
```

## Deployment

The application is deployed on Vercel with automated daily syncing.

**Live Application**: [View Deployment Link](https://simplify-jobs-canada-friendly.vercel.app)

The sync runs automatically twice daily at:
- 8:15 PM UTC (2:15 PM MDT/MST) - Handles DST transitions for Edmonton timezone

## Challenges & Fixes

### GitHub HTML Truncation
**Issue**: Rendered README only gave 1-2 categories (~459 jobs).  
**Fix**: Switched to raw markdown via raw.githubusercontent.com, converted to HTML with marked. Got all 1,400+ jobs.

### Continuation Rows ("↳")
**Issue**: Jobs missing company names on multi-location listings.  
**Fix**: Reused the last non-empty company for continuation rows.

### Country Inference Bugs
**Issue**: "Atlanta, GA" and "Reston, VA" misclassified as Canada.  
**Fix**: Replaced substring matching with boundary-aware regex for state/province codes.

### Mock vs. Live Data
**Issue**: Frontend only showed static JSON.  
**Fix**: Built /api/jobs with Mongo queries and swapped frontend fetch to live API.

### Syncing & Upserts
**Issue**: Needed to keep job history without duplicates.  
**Fix**: Deterministic _id with SHA1 + first_seen_at / last_seen_at, using Mongo upserts.

### TypeScript Compatibility
**Issue**: MongoDB ObjectId type conflicts with string IDs.  
**Fix**: Used type assertions for database operations while maintaining type safety.

### Cheerio Version Conflicts
**Issue**: Latest cheerio (1.1.2) incompatible with Next.js undici.  
**Fix**: Downgraded to cheerio@1.0.0-rc.12 for stability.

### Emoji Flag Extraction
**Issue**: Inconsistent emoji rendering in job titles affecting flag detection.  
**Fix**: Implemented comprehensive regex patterns for all flag combinations (🛂🇺🇸🔒🔥🎓).

### Time Zone Handling
**Issue**: Cron jobs needed to account for DST transitions.  
**Fix**: Configured dual UTC schedules (20:15 and 21:15) to maintain consistent local time.

---

**Author**: Misbah Ahmed Nauman  
**Portfolio**: [MisbahAN.com](https://MisbahAN.com)

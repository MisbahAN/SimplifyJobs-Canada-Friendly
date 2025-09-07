import { Job, LocationFilter, TimeRange } from './types';

export function filterJobs(jobs: Job[], location: LocationFilter, timeRange: TimeRange): Job[] {
  const now = new Date();
  const timeRangeMs = getTimeRangeMs(timeRange);
  const cutoffDate = new Date(now.getTime() - timeRangeMs);

  return jobs.filter(job => {
    // Time filter
    const postedAt = new Date(job.posted_at);
    if (postedAt < cutoffDate) return false;

    // Location filter
    if (location === 'CA') {
      return job.country === 'CA';
    } else if (location === 'US_SPONSOR') {
      return job.country === 'US' && 
             !job.flags.no_sponsorship && 
             !job.flags.us_citizenship;
    }

    return false;
  });
}

function getTimeRangeMs(range: TimeRange): number {
  switch (range) {
    case '24h': return 24 * 60 * 60 * 1000;
    case '3d': return 3 * 24 * 60 * 60 * 1000;
    case '7d': return 7 * 24 * 60 * 60 * 1000;
    case '30d': return 30 * 24 * 60 * 60 * 1000;
    default: return 24 * 60 * 60 * 1000;
  }
}

export function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const posted = new Date(dateString);
  const diffMs = now.getTime() - posted.getTime();
  
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else {
    return `${diffDays}d ago`;
  }
}
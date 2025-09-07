'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import SegmentedControl from '@/components/SegmentedControl';
import TimeRangeChips from '@/components/TimeRangeChips';
import JobsTable from '@/components/JobsTable';
import Footer from '@/components/Footer';
import { Job, LocationFilter, TimeRange } from '@/lib/types';
import { filterJobs } from '@/lib/filters';

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get initial values from URL or defaults
  const [location, setLocation] = useState<LocationFilter>(() => {
    const loc = searchParams.get('loc');
    return (loc === 'US_SPONSOR' ? 'US_SPONSOR' : 'CA') as LocationFilter;
  });

  const [timeRange, setTimeRange] = useState<TimeRange>(() => {
    const range = searchParams.get('range');
    return (['24h', '3d', '7d', '30d'].includes(range || '') ? range : '24h') as TimeRange;
  });

  // Load jobs data
  useEffect(() => {
    async function loadJobs() {
      try {
        const response = await fetch('/mock/jobs.json');
        const data = await response.json();
        setJobs(data);
      } catch (error) {
        console.error('Failed to load jobs:', error);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (location !== 'CA') params.set('loc', location);
    if (timeRange !== '24h') params.set('range', timeRange);
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/';
    router.replace(newUrl, { scroll: false });
  }, [location, timeRange, router]);

  const handleLocationChange = (newLocation: LocationFilter) => {
    setLocation(newLocation);
  };

  const handleTimeRangeChange = (newRange: TimeRange) => {
    setTimeRange(newRange);
  };

  const filteredJobs = filterJobs(jobs, location, timeRange);

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-4">
        <div className="max-w-6xl mx-auto pt-12">
          <Header />
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-6xl mx-auto pt-12 pb-20">
        <Header />
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
          <SegmentedControl value={location} onChange={handleLocationChange} />
          <TimeRangeChips value={timeRange} onChange={handleTimeRangeChange} />
        </div>

        <JobsTable jobs={filteredJobs} />
        
        <Footer />
      </div>
    </div>
  );
}
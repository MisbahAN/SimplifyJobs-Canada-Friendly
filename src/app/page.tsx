'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import SegmentedControl from '@/components/SegmentedControl';
import TimeRangeChips from '@/components/TimeRangeChips';
import JobsTable from '@/components/JobsTable';
import Footer from '@/components/Footer';
import { Job, LocationFilter, TimeRange } from '@/lib/types';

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
    return (['24h', '3d', '7d', '30d'].includes(range || '') ? range : '7d') as TimeRange;
  });

  // Load jobs data from API with filtering
  useEffect(() => {
    async function loadJobs() {
      setLoading(true);
      try {
        const response = await fetch(`/api/jobs?loc=${location}&range=${timeRange}`);
        const data = await response.json();
        setJobs(data.jobs || []);
      } catch (error) {
        console.error('Failed to load jobs:', error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, [location, timeRange]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (location !== 'CA') params.set('loc', location);
    if (timeRange !== '7d') params.set('range', timeRange);
    
    const newUrl = params.toString() ? `?${params.toString()}` : '/';
    router.replace(newUrl, { scroll: false });
  }, [location, timeRange, router]);

  const handleLocationChange = (newLocation: LocationFilter) => {
    setLocation(newLocation);
  };

  const handleTimeRangeChange = (newRange: TimeRange) => {
    setTimeRange(newRange);
  };

  // Jobs are already filtered by the API, so no client-side filtering needed

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sand-50 to-sand-100 p-4">
        <div className="max-w-6xl mx-auto pt-16">
          <Header />
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 mb-12">
            <div className="flex justify-center lg:justify-start">
              <div className="bg-white rounded-2xl p-1 shadow-soft inline-flex mx-auto lg:mx-0">
                <div className="px-6 py-3 rounded-xl bg-sand-200 animate-pulse min-w-[120px] h-12"></div>
                <div className="px-6 py-3 rounded-xl bg-sand-100 animate-pulse min-w-[120px] h-12"></div>
              </div>
            </div>
            <div className="flex justify-center lg:justify-start">
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                <div className="px-4 py-2 rounded-2xl bg-sand-200 animate-pulse w-12 h-10"></div>
                <div className="px-4 py-2 rounded-2xl bg-sand-100 animate-pulse w-8 h-10"></div>
                <div className="px-4 py-2 rounded-2xl bg-sand-100 animate-pulse w-8 h-10"></div>
                <div className="px-4 py-2 rounded-2xl bg-sand-100 animate-pulse w-12 h-10"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-soft p-12">
            <div className="space-y-4">
              <div className="h-4 bg-sand-200 rounded animate-pulse"></div>
              <div className="h-4 bg-sand-100 rounded animate-pulse w-3/4"></div>
              <div className="h-4 bg-sand-100 rounded animate-pulse w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand-50 to-sand-100 p-4">
      <div className="max-w-6xl mx-auto pt-16 pb-24">
        <Header />
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 mb-12">
          <div className="flex justify-center lg:justify-start">
            <SegmentedControl value={location} onChange={handleLocationChange} />
          </div>
          <div className="flex justify-center lg:justify-start">
            <TimeRangeChips value={timeRange} onChange={handleTimeRangeChange} />
          </div>
        </div>

        <JobsTable jobs={jobs} />
        
        <Footer />
      </div>
    </div>
  );
}
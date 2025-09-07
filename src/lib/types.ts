export interface Job {
  company: string;
  role: string;
  apply_url: string;
  location_raw: string;
  flags: {
    no_sponsorship: boolean;
    us_citizenship: boolean;
    closed: boolean;
  };
  country: 'CA' | 'US';
  posted_at: string;
}

export type LocationFilter = 'CA' | 'US_SPONSOR';
export type TimeRange = '24h' | '3d' | '7d' | '30d';
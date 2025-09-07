import { LocationFilter } from '@/lib/types';

interface SegmentedControlProps {
  value: LocationFilter;
  onChange: (value: LocationFilter) => void;
}

export default function SegmentedControl({ value, onChange }: SegmentedControlProps) {
  const options = [
    { value: 'CA' as LocationFilter, label: 'Canada' },
    { value: 'US_SPONSOR' as LocationFilter, label: 'US (sponsor)' },
  ];

  return (
    <div className="bg-white rounded-2xl p-1 shadow-soft inline-flex mx-auto lg:mx-0">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`
            px-6 py-3 rounded-xl font-medium transition-all duration-200 min-w-[120px]
            focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2
            ${value === option.value
              ? 'bg-cyan-500 text-white shadow-soft'
              : 'text-gray-700 hover:bg-gray-50'
            }
          `}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
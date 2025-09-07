import { TimeRange } from '@/lib/types';

interface TimeRangeChipsProps {
  value: TimeRange;
  onChange: (value: TimeRange) => void;
}

export default function TimeRangeChips({ value, onChange }: TimeRangeChipsProps) {
  const ranges: { value: TimeRange; label: string }[] = [
    { value: '24h', label: '24h' },
    { value: '3d', label: '3d' },
    { value: '7d', label: '7d' },
    { value: '30d', label: '30d' },
  ];

  return (
    <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
      {ranges.map((range) => (
        <button
          key={range.value}
          onClick={() => onChange(range.value)}
          className={`
            px-4 py-2 rounded-2xl font-medium transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2
            ${value === range.value
              ? 'bg-cyan-500 text-white shadow-soft'
              : 'bg-white text-gray-700 hover:bg-gray-50 shadow-soft'
            }
          `}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
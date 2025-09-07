import { Job } from '@/lib/types';
import { formatTimeAgo } from '@/lib/filters';

interface JobsTableProps {
  jobs: Job[];
}

export default function JobsTable({ jobs }: JobsTableProps) {
  if (jobs.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No results in this range
        </h3>
        <p className="text-gray-600">
          Try adjusting your filters or check back later for new opportunities.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-gray-800">Company</th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800">Role</th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800">Location</th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800">Posted</th>
              <th className="text-left py-4 px-6 font-semibold text-gray-800">Apply</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job, index) => (
              <tr key={index} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="py-4 px-6 font-medium text-gray-800">{job.company}</td>
                <td className="py-4 px-6 text-gray-700">{job.role}</td>
                <td className="py-4 px-6 text-gray-600">{job.location_raw}</td>
                <td className="py-4 px-6 text-gray-500 text-sm">{formatTimeAgo(job.posted_at)}</td>
                <td className="py-4 px-6">
                  <a
                    href={job.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      inline-flex items-center px-4 py-2 bg-cyan-500 text-white 
                      rounded-xl font-medium hover:bg-cyan-600 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2
                    "
                  >
                    Apply
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {jobs.map((job, index) => (
          <div key={index} className="p-6">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">{job.company}</h3>
                <p className="text-gray-600 text-sm">{formatTimeAgo(job.posted_at)}</p>
              </div>
              <a
                href={job.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex items-center px-4 py-2 bg-cyan-500 text-white 
                  rounded-xl font-medium hover:bg-cyan-600 transition-colors
                  focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2
                  text-sm
                "
              >
                Apply
              </a>
            </div>
            <p className="text-gray-700 font-medium mb-2">{job.role}</p>
            <p className="text-gray-600 text-sm">{job.location_raw}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
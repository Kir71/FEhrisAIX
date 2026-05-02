'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type ApplicationCategory = 'productivity' | 'analytics' | 'communication';

interface Application {
  id: string;
  name: string;
  description: string;
  category: ApplicationCategory;
  isActive: boolean;
  lastVisited?: string;
  icon?: string;
}

export default function ApplicationsPage() {
  // TODO: Replace with API call
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'recent'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  // TODO: Replace with actual API call to fetch applications
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        // const response = await fetch('/api/applications');
        // const data = await response.json();
        // setApplications(data);
        setApplications([]);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const activeApps = applications.filter((app) => app.isActive !== false);
  const recentApps = applications.slice(0, 3);

  const filteredApps =
    filterStatus === 'active'
      ? activeApps
      : filterStatus === 'recent'
      ? recentApps
      : applications;

  const searchedApps = filteredApps.filter(
    (app) =>
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const counts = {
    all: applications.length,
    active: activeApps.length,
    recent: recentApps.length,
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
        <p className="text-sm text-slate-600 mt-1">
          Access available applications based on your role
        </p>
      </div>

      {/* Main Content */}
      <div>
        <Card className="overflow-hidden shadow-lg border-slate-200">
          {/* Status Tabs */}
          <div className="border-b border-slate-200 bg-white px-6 py-3">
            <div className="flex gap-6">
              {[
                { value: 'all' as const, label: 'All', count: counts.all },
                { value: 'active' as const, label: 'Active', count: counts.active },
                { value: 'recent' as const, label: 'Recent', count: counts.recent },
              ].map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setFilterStatus(tab.value)}
                  className={cn(
                    'py-2 text-xs font-medium border-b-2 transition-colors capitalize',
                    filterStatus === tab.value
                      ? 'border-blue-600 text-blue-600 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  )}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {/* Header with search */}
          <div className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900">
                {searchedApps.length} application
                {searchedApps.length !== 1 ? 's' : ''}
              </h3>
              <Input
                type="text"
                placeholder="Search applications…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64"
              />
            </div>
          </div>

          {/* Column Headers */}
          <div className="grid grid-cols-[40px_1fr_120px_100px_120px] gap-0 border-b border-slate-200 bg-slate-50 px-6 py-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              #
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Application
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Category
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Status
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Last Visit
            </span>
          </div>

          {/* Rows */}
          <CardContent className="p-0">
            {loading ? (
              <div className="grid grid-cols-[40px_1fr_120px_100px_120px] gap-0 px-6 py-8 text-center text-muted-foreground">
                <span colSpan={5} className="col-span-full">
                  Loading applications...
                </span>
              </div>
            ) : searchedApps.length === 0 ? (
              <div className="grid grid-cols-[40px_1fr_120px_100px_120px] gap-0 px-6 py-8 text-center text-muted-foreground">
                <span colSpan={5} className="col-span-full">
                  No applications found
                </span>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {searchedApps.map((app, idx) => (
                  <div
                    key={app.id}
                    className="grid grid-cols-[40px_1fr_120px_100px_120px] gap-0 px-6 py-4 hover:bg-slate-50 transition-colors items-center cursor-pointer"
                  >
                    <span className="text-xs text-slate-500">{idx + 1}</span>

                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {app.name}
                      </p>
                      <p className="text-xs text-slate-600">
                        {app.description}
                      </p>
                    </div>

                    <Badge
                      className={cn(
                        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold border w-fit',
                        app.category === 'productivity'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : app.category === 'analytics'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-green-50 text-green-700 border-green-200'
                      )}
                    >
                      {app.category}
                    </Badge>

                    <Badge
                      className={cn(
                        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold border w-fit',
                        app.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      )}
                    >
                      {app.isActive ? 'Active' : 'Inactive'}
                    </Badge>

                    <span className="text-xs text-slate-600">
                      {app.lastVisited || 'Never'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>

          {/* Footer Info */}
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Available Applications
            </h4>
            <p className="text-xs text-slate-600">
              Access the applications based on your role and permissions. Contact
              your administrator if you need access to additional applications.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

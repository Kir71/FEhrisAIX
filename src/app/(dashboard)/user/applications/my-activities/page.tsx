'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  FileText,
  CheckSquare2,
  Send,
  Clock,
  Eye,
  Trash2,
} from 'lucide-react';

type ActivityType =
  | 'created'
  | 'updated'
  | 'assigned'
  | 'sent'
  | 'completed'
  | 'accessed'
  | 'deleted';

interface Activity {
  id: string;
  userId: string;
  type: ActivityType;
  entityType: string;
  entityName: string;
  entityId: string;
  description: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

const typeConfig: Record<
  ActivityType,
  { icon: React.ElementType; label: string; color: string }
> = {
  created: {
    icon: FileText,
    label: 'Created',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  updated: {
    icon: Clock,
    label: 'Updated',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  assigned: {
    icon: FileText,
    label: 'Assigned',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  sent: {
    icon: Send,
    label: 'Sent',
    color: 'bg-green-50 text-green-700 border-green-200',
  },
  completed: {
    icon: CheckSquare2,
    label: 'Completed',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  accessed: {
    icon: Eye,
    label: 'Accessed',
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  deleted: {
    icon: Trash2,
    label: 'Deleted',
    color: 'bg-red-50 text-red-700 border-red-200',
  },
};

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return 'Just now';
}

export default function MyActivitiesPage() {
  // TODO: Replace with API call to fetch user activities
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | ActivityType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // TODO: Replace with actual API call to fetch activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        // const response = await fetch('/api/activities');
        // const data = await response.json();
        // setActivities(data);
        setActivities([]);
      } catch (error) {
        console.error('Failed to fetch activities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const filteredActivities = useMemo(() => {
    let filtered = activities;

    if (filterType !== 'all') {
      filtered = filtered.filter((a) => a.type === filterType);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.description.toLowerCase().includes(query) ||
          a.entityName.toLowerCase().includes(query)
      );
    }

    return filtered.sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }, [filterType, searchQuery, activities]);

  const counts = {
    all: activities.length,
    created: activities.filter((a) => a.type === 'created').length,
    updated: activities.filter((a) => a.type === 'updated').length,
    assigned: activities.filter((a) => a.type === 'assigned').length,
    sent: activities.filter((a) => a.type === 'sent').length,
    completed: activities.filter((a) => a.type === 'completed').length,
    accessed: activities.filter((a) => a.type === 'accessed').length,
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Activities</h1>
        <p className="text-sm text-slate-600 mt-1">
          Track your recent actions and activities
        </p>
      </div>

      {/* Main Content */}
      <div>
        <Card className="overflow-hidden shadow-lg border-slate-200">
          {/* Tabs/Filters */}
          <div className="flex items-center gap-4 border-b border-slate-200 px-6 py-3 bg-white overflow-x-auto">
            {[
              { value: 'all' as const, label: 'All', count: counts.all },
              { value: 'created' as const, label: 'Created', count: counts.created },
              { value: 'updated' as const, label: 'Updated', count: counts.updated },
              { value: 'assigned' as const, label: 'Assigned', count: counts.assigned },
              { value: 'sent' as const, label: 'Sent', count: counts.sent },
              {
                value: 'completed' as const,
                label: 'Completed',
                count: counts.completed,
              },
              { value: 'accessed' as const, label: 'Accessed', count: counts.accessed },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilterType(tab.value)}
                className={cn(
                  'py-2 text-xs font-medium border-b-2 transition-colors capitalize whitespace-nowrap',
                  filterType === tab.value
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                )}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Header with search */}
          <div className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900">
                {filteredActivities.length} activit
                {filteredActivities.length !== 1 ? 'ies' : 'y'}
              </h3>
              <Input
                type="text"
                placeholder="Search activities…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64"
              />
            </div>
          </div>

          {/* Column Headers */}
          <div className="grid grid-cols-[40px_100px_1fr_100px_120px_100px] gap-0 border-b border-slate-200 bg-slate-50 px-6 py-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              #
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Type
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Description
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Entity
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Timestamp
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Action
            </span>
          </div>

          {/* Rows */}
          <CardContent className="p-0">
            {loading ? (
              <div className="grid grid-cols-[40px_100px_1fr_100px_120px_100px] gap-0 px-6 py-8 text-center text-muted-foreground">
                <span colSpan={6} className="col-span-full">
                  Loading activities...
                </span>
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="grid grid-cols-[40px_100px_1fr_100px_120px_100px] gap-0 px-6 py-8 text-center text-muted-foreground">
                <span colSpan={6} className="col-span-full">
                  No activities found
                </span>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredActivities.map((activity, idx) => {
                  const { icon: Icon, color, label } = typeConfig[activity.type];
                  return (
                    <div
                      key={activity.id}
                      className="grid grid-cols-[40px_100px_1fr_100px_120px_100px] gap-0 px-6 py-4 hover:bg-slate-50 transition-colors items-center"
                    >
                      <span className="text-xs text-slate-500">{idx + 1}</span>

                      <Badge
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold border w-fit',
                          color
                        )}
                      >
                        <Icon className="h-3 w-3" />
                        {label}
                      </Badge>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {activity.entityName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {activity.description}
                        </p>
                      </div>

                      <span className="text-xs text-slate-600">
                        {activity.entityType}
                      </span>

                      <span className="text-xs text-slate-500">
                        {formatTime(activity.timestamp)}
                      </span>

                      <button className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>

          {/* History Section */}
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Activity Snapshot
            </h4>
            <p className="text-xs text-slate-500">
              Total of {activities.length} activities in your account
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

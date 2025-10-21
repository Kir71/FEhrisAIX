'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Calendar,
  TrendingUp,
  Briefcase,
  Smile,
  AlertCircle,
  Award,
  Cake,
  PartyPopper,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function HRISHomepage() {
  const router = useRouter();

  const leaveRequests = [
    {
      id: 1,
      type: 'Annual Leave',
      startDate: '2025-01-15',
      endDate: '2025-01-17',
      days: 3,
      status: 'Approved',
      submittedDate: '2025-01-05',
    },
    {
      id: 2,
      type: 'Sick Leave',
      startDate: '2025-01-10',
      endDate: '2025-01-11',
      days: 2,
      status: 'Pending',
      submittedDate: '2025-01-08',
    },
    {
      id: 3,
      type: 'Emergency',
      startDate: '2024-12-20',
      endDate: '2024-12-20',
      days: 1,
      status: 'Rejected',
      submittedDate: '2024-12-19',
    },
  ];

  const upcomingEvents = [
    {
      id: 1,
      title: 'Sarah Johnson - Annual Leave',
      date: '2025-10-14',
      type: 'leave',
    },
    {
      id: 3,
      title: 'National Holiday',
      date: '2025-10-20',
      type: 'holiday',
    },
  ];

  const staffOnLeave = [
    {
      id: 1,
      name: 'Sarah Johnson',
      position: 'Senior Developer',
      leaveType: 'Annual Leave',
      endDate: '2025-10-18',
      status: 'On Leave',
    },
    {
      id: 2,
      name: 'Michael Chen',
      position: 'Frontend Developer',
      leaveType: 'Sick Leave',
      endDate: '2025-10-16',
      status: 'On Leave',
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'Pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'Rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className=" px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-balance">
            Hello, Alex Johnson{' '}
            <span className="inline-block animate-wave origin-[70%_70%]">
              👋
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back! Here's what's happening today.
          </p>
        </div>

        {/* Quick Actions */}
        <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
              <button
                onClick={() => router.push('/user/profile')}
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-3/30 bg-gradient-to-br from-chart-3/10 to-chart-3/5 p-6 transition-all hover:scale-105 hover:border-chart-3/50 hover:shadow-lg"
              >
                <div className="rounded-full bg-chart-3/20 p-3 transition-colors group-hover:bg-chart-3/30">
                  <Image
                    src="/icon/profile-user.png"
                    alt="profile"
                    width={100}
                    height={100}
                  />
                </div>
                <span className="text-center text-sm font-medium">
                  My Profile
                </span>
              </button>
              <button
                onClick={() => router.push('/user/request-leave')}
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-1/30 bg-gradient-to-br from-chart-1/10 to-chart-1/5 p-6 transition-all hover:scale-105 hover:border-chart-1/50 hover:shadow-lg"
              >
                <div className="rounded-full bg-chart-1/20 p-3 transition-colors group-hover:bg-chart-1/30">
                  <Image
                    src="/icon/leave.png"
                    alt="Leave"
                    width={100}
                    height={100}
                  />
                </div>
                <span className="text-center text-sm font-medium">
                  Request Leave
                </span>
              </button>

              <button className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-2/30 bg-gradient-to-br from-chart-2/10 to-chart-2/5 p-6 transition-all hover:scale-105 hover:border-chart-2/50 hover:shadow-lg">
                <div className="rounded-full bg-chart-2/20 p-3 transition-colors group-hover:bg-chart-2/30">
                  <Image
                    src="/icon/paycheck.png"
                    alt="paycheck"
                    width={100}
                    height={100}
                  />
                </div>
                <span className="text-center text-sm font-medium">
                  View Documents
                </span>
              </button>

              <button
                onClick={() => router.push('/user/directory')}
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-4/30 bg-gradient-to-br from-chart-4/10 to-chart-4/5 p-6 transition-all hover:scale-105 hover:border-chart-4/50 hover:shadow-lg"
              >
                <div className="rounded-full bg-chart-4/20 p-3 transition-colors group-hover:bg-chart-4/30">
                  <Image
                    src="/icon/directory.png"
                    alt="paycheck"
                    width={100}
                    height={100}
                  />
                </div>
                <span className="text-center text-sm font-medium">
                  Directory
                </span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Main Grid Layout */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - 2 cols */}
          <div className="space-y-6 lg:col-span-2">
            {/* Leave Balances */}
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="border-chart-1/30 bg-gradient-to-br from-chart-1/10 to-chart-1/5">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <Calendar className="h-4 w-4" />
                    Annual Leave
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-end justify-between">
                      <span className="text-3xl font-bold">3</span>
                      <span className="text-sm text-muted-foreground">
                        of 15 days
                      </span>
                    </div>
                    <Progress value={20} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-chart-2/30 bg-gradient-to-br from-chart-2/10 to-chart-2/5">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <Smile className="h-4 w-4" />
                    Sick Leave
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-end justify-between">
                      <span className="text-3xl font-bold">2</span>
                      <span className="text-sm text-muted-foreground">
                        of 10 days
                      </span>
                    </div>
                    <Progress value={20} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-chart-4/30 bg-gradient-to-br from-chart-4/10 to-chart-4/5">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <AlertCircle className="h-4 w-4" />
                    Emergency
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-end justify-between">
                      <span className="text-3xl font-bold">1</span>
                      <span className="text-sm text-muted-foreground">
                        of 3 days
                      </span>
                    </div>
                    <Progress value={33} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Leave Status
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/user/leave-status')}
                  >
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {leaveRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between rounded-lg border bg-muted/30 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getStatusIcon(request.status)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{request.type}</p>
                          <Badge
                            variant="secondary"
                            className={getStatusColor(request.status)}
                          >
                            {request.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(request.startDate)} -{' '}
                          {formatDate(request.endDate)} ({request.days}{' '}
                          {request.days === 1 ? 'day' : 'days'})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Submitted: {formatDate(request.submittedDate)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Upcoming Events
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/user/calendar')}
                  >
                    View Calendar
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`flex items-center justify-between rounded-lg border p-4`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5" />
                      <div>
                        <p className="text-sm font-medium">{event.title}</p>
                        <p className="text-xs opacity-80">
                          {formatDate(event.date)}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="capitalize">
                      {event.type}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Team Members On Leave
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push('/user/staff-status')}
                  >
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {staffOnLeave.map((staff) => (
                  <div
                    key={staff.id}
                    className="flex items-center justify-between rounded-lg border bg-muted/30 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {staff.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{staff.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {staff.position}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="secondary"
                        className="mb-1 bg-red-100 text-red-800"
                      >
                        {staff.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground">
                        Until {formatDate(staff.endDate)}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Promotional Banner */}
            <Card className="overflow-hidden border-pink-accent/30 bg-gradient-to-r from-pink-accent/80 to-pink-accent/60">
              <CardContent className="relative p-6">
                <div className="relative z-10 max-w-2xl">
                  <h3 className="mb-2 text-xl font-bold text-pink-accent-foreground">
                    Did You Know? 🎉
                  </h3>
                  <p className="mb-4 text-pink-accent-foreground/90 leading-relaxed">
                    Boosting productivity can be as simple as showing
                    appreciation. Surprise your team with exclusive coupons and
                    perks as small gesture that goes a long way in making your
                    staff feel valued, motivated, and happy at work.
                  </p>
                  <Button
                    variant="secondary"
                    className="bg-foreground text-background hover:bg-foreground/90"
                  >
                    Learn More
                  </Button>
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20">
                  <div className="flex gap-2">
                    <div className="h-24 w-24 rotate-12 rounded-lg bg-success/40" />
                    <div className="h-24 w-24 -rotate-6 rounded-lg bg-warning/40" />
                    <div className="h-24 w-24 rotate-6 rounded-lg bg-info/40" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - 1 col */}
          <div className="space-y-6">
            {/* Announcements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Announcements
                  </span>
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 rounded-lg border-l-4 border-l-info bg-muted/30 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">
                      New Health Benefits Available
                    </p>
                    <Badge variant="secondary" className="shrink-0">
                      New
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Check out our enhanced health coverage options for 2025.
                  </p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
                <div className="space-y-2 rounded-lg border-l-4 border-l-muted bg-muted/30 p-3">
                  <p className="text-sm font-medium">
                    Office Closure - Public Holiday
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Office will be closed on March 17th for St. Patrick's Day.
                  </p>
                  <p className="text-xs text-muted-foreground">1 day ago</p>
                </div>
                <div className="space-y-2 rounded-lg border-l-4 border-l-muted bg-muted/30 p-3">
                  <p className="text-sm font-medium">Team Building Event</p>
                  <p className="text-xs text-muted-foreground">
                    Join us for a fun team outing on March 20th!
                  </p>
                  <p className="text-xs text-muted-foreground">3 days ago</p>
                </div>
              </CardContent>
            </Card>

            {/* Team Celebrations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <PartyPopper className="h-5 w-5" />
                    Celebrations
                  </span>
                  <Button variant="ghost" size="sm">
                    See All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Cake className="h-4 w-4" />
                    Upcoming Birthdays
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-chart-1 text-white">
                            TS
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">Taylor's Swift</p>
                          <p className="text-xs text-muted-foreground">
                            Singer
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium">Sep 15th</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-chart-2 text-white">
                            JT
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">Jackie Tyler</p>
                          <p className="text-xs text-muted-foreground">
                            Singer
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium">Sep 21th</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Award className="h-4 w-4" />
                    Work Anniversaries
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-chart-3 text-white">
                            MJ
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">Michael Jordan</p>
                          <p className="text-xs text-muted-foreground">
                            5 years
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium">Sep 18th</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

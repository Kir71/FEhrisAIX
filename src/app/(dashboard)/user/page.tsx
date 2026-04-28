'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Megaphone,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import useAuthStore from '@/lib/stores/global/user';
import { useLeaveApplicationStore } from '@/lib/stores/hr/leave-applications';
import { useCalendarMaintenanceStore } from '@/lib/stores/hr/calendar-maintenance';
import { useAnnouncementStore } from '@/lib/stores/hr/announcements';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AvatarImage } from '@radix-ui/react-avatar';
import { formatDayType } from '@/components/utils/dayTypeFormat';

export default function HRISHomepage() {
  const router = useRouter();
  const { completeProfile, getEmployeeCompleteProfile } = useEmployeeStore();
  const { userDetails } = useAuthStore();
  const { leaveApplications, getEmployeeLeaveApplications } =
    useLeaveApplicationStore();
  const { holidays, getAllHolidays } = useCalendarMaintenanceStore();
  const {
    announcements: allAnnouncements,
    selectedAnnouncement,
    getAllAnnouncements,
    getAnnouncementById,
    resetSelectedAnnouncement,
  } = useAnnouncementStore();

  const [showAllAnnouncementsDialog, setShowAllAnnouncementsDialog] =
    useState(false);
  const [showAnnouncementDetailDialog, setShowAnnouncementDetailDialog] =
    useState(false);
  const [showCelebrationsDialog, setShowCelebrationsDialog] = useState(false);

  useEffect(() => {
    if (userDetails?.employee_id) {
      getEmployeeCompleteProfile(Number(userDetails.employee_id));
      getEmployeeLeaveApplications(Number(userDetails.employee_id));
    }
    getAllHolidays();
  }, [
    userDetails?.employee_id,
    getEmployeeCompleteProfile,
    getEmployeeLeaveApplications,
    getAllHolidays,
  ]);

  useEffect(() => { }, [leaveApplications]);

  const upcomingEvents = holidays
    .filter((holiday) => {
      const holidayDate = new Date(holiday.holiday_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return holidayDate >= today;
    })
    .sort(
      (a, b) =>
        new Date(a.holiday_date).getTime() - new Date(b.holiday_date).getTime()
    )
    .slice(0, 3);

  const teamMembersOnLeave = completeProfile?.teamMembersOnLeave?.data || [];

  const getStatusIcon = (status: string, statusCode?: string) => {
    const lowerStatus = status.toLowerCase();
    const codeLower = statusCode?.toLowerCase() || '';

    if (codeLower === 'fully_approved') {
      return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    }
    if (lowerStatus.includes('approved') || codeLower === 'approved') {
      return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
    }
    if (codeLower === 'pending_hr') {
      return <Clock className="h-4 w-4 text-amber-600" />;
    }
    if (codeLower === 'pending_supervisor') {
      return <Clock className="h-4 w-4 text-blue-600" />;
    }
    if (lowerStatus.includes('pending') || codeLower === 'pending') {
      return <Clock className="h-4 w-4 text-slate-600" />;
    }
    if (lowerStatus.includes('rejected')) {
      return <XCircle className="h-4 w-4 text-red-600" />;
    }
    if (lowerStatus.includes('withdrawn') || codeLower === 'withdrawn') {
      return <XCircle className="h-4 w-4 text-gray-600" />;
    }
    return null;
  };

  const getStatusColor = (status: string, statusCode?: string) => {
    const lowerStatus = status.toLowerCase();
    const codeLower = statusCode?.toLowerCase() || '';

    // Handle Fully Approved (All Tiers)
    if (codeLower === 'fully_approved') {
      return 'bg-green-100 text-green-800';
    }

    // Handle other approved statuses
    if (lowerStatus.includes('approved') || codeLower === 'approved') {
      return 'bg-emerald-100 text-emerald-800';
    }

    // Handle PENDING_HR specifically
    if (codeLower === 'pending_hr') {
      return 'bg-amber-100 text-amber-800';
    }

    // Handle PENDING_SUPERVISOR specifically
    if (codeLower === 'pending_supervisor') {
      return 'bg-blue-100 text-blue-800';
    }

    // Show other pending statuses
    if (lowerStatus.includes('pending') || codeLower === 'pending') {
      return 'bg-slate-100 text-slate-800';
    }

    if (lowerStatus.includes('rejected')) {
      return 'bg-red-100 text-red-800';
    }

    if (lowerStatus.includes('withdrawn') || codeLower === 'withdrawn') {
      return 'bg-gray-100 text-gray-700';
    }

    return 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateWithoutYear = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24)
      return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffInDays < 7)
      return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    return formatDate(dateString);
  };

  const announcements = completeProfile?.announcements?.data || [];

  const birthdays = completeProfile?.celebrations?.birthdays?.data || [];
  const anniversaries =
    completeProfile?.celebrations?.anniversaries?.data || [];

  const leaveBalances =
    completeProfile?.leaveBalances?.[0]?.balances_array?.slice(0, 1) || [];
  //console.log("leaveBalances",leaveBalances[0].leave_type_id)

  const recentLeaveApplications = (leaveApplications || [])
    .sort(
      (a, b) =>
        new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime()
    )
    .slice(0, 3);

  const getLeaveIcon = (leaveTypeName: string) => {
    const lowerName = leaveTypeName.toLowerCase();
    if (lowerName.includes('annual')) return Calendar;
    if (lowerName.includes('sick')) return Smile;
    return AlertCircle;
  };

  const getCardColor = (index: number) => {
    const colors = [
      'border-chart-1/30 bg-gradient-to-br from-chart-1/10 to-chart-1/5',
      'border-chart-2/30 bg-gradient-to-br from-chart-2/10 to-chart-2/5',
      'border-chart-4/30 bg-gradient-to-br from-chart-4/10 to-chart-4/5',
    ];
    return colors[index] || colors[0];
  };

  const handleViewAllAnnouncements = async () => {
    await getAllAnnouncements();
    setShowAllAnnouncementsDialog(true);
  };

  const handleViewAnnouncementDetail = async (id: number) => {
    await getAnnouncementById(id);
    setShowAllAnnouncementsDialog(false);
    setShowAnnouncementDetailDialog(true);
  };

  const handleCloseDetailDialog = () => {
    setShowAnnouncementDetailDialog(false);
    resetSelectedAnnouncement();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className=" px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-balance">
            Hello, {userDetails?.first_name} {userDetails?.last_name}{' '}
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
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-3/30 bg-gradient-to-br from-chart-3/10 to-chart-3/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:border-chart-3/50 hover:shadow-xl shadow-md"
              >
                <div className="rounded-full bg-chart-3/20 p-3 transition-all duration-300 group-hover:bg-chart-3/30 group-hover:scale-110">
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
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-1/30 bg-gradient-to-br from-chart-1/10 to-chart-1/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:border-chart-1/50 hover:shadow-xl shadow-md"
              >
                <div className="rounded-full bg-chart-1/20 p-3 transition-all duration-300 group-hover:bg-chart-1/30 group-hover:scale-110">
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

              <button
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-2/30 bg-gradient-to-br from-chart-2/10 to-chart-2/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:border-chart-2/50 hover:shadow-xl shadow-md"
                onClick={() => router.push('/user/profile?tab=documents')}
              >
                <div className="rounded-full bg-chart-2/20 p-3 transition-all duration-300 group-hover:bg-chart-2/30 group-hover:scale-110">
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
                className="group flex flex-col items-center gap-2 rounded-xl border-2 border-chart-4/30 bg-gradient-to-br from-chart-4/10 to-chart-4/5 p-6 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:border-chart-4/50 hover:shadow-xl shadow-md"
              >
                <div className="rounded-full bg-chart-4/20 p-3 transition-all duration-300 group-hover:bg-chart-4/30 group-hover:scale-110">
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
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Leave Balance</h2>
                <Link href="/user/leave-status?tab=balance">
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-1">
                {leaveBalances.length > 0 && leaveBalances[0].leave_type_id == 2 ? (
                  leaveBalances.map((balance, index) => {
                    const Icon = getLeaveIcon(balance.leave_type_name);

                    const colorThemes = [
                      {
                        bg: 'from-blue-50 to-white',
                        circle: 'from-blue-500/10',
                        badge: 'bg-blue-100',
                        icon: 'text-blue-600',
                        text: 'text-blue-900',
                        subtext: 'text-blue-700',
                      },
                      {
                        bg: 'from-purple-50 to-white',
                        circle: 'from-purple-500/10',
                        badge: 'bg-purple-100',
                        icon: 'text-purple-600',
                        text: 'text-purple-900',
                        subtext: 'text-purple-700',
                      },
                      {
                        bg: 'from-amber-50 to-white',
                        circle: 'from-amber-500/10',
                        badge: 'bg-amber-100',
                        icon: 'text-amber-600',
                        text: 'text-amber-900',
                        subtext: 'text-amber-700',
                      },
                    ];
                    const theme = colorThemes[index] || colorThemes[0];

                    return (
                      <Card
                        key={balance.id}
                        className={`relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br ${theme.bg}`}
                      >
                        {/* Decorative gradient circle */}
                        <div
                          className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${theme.circle} to-transparent rounded-full -mr-16 -mt-16`}
                        />

                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle
                              className={`text-sm font-medium ${theme.text}`}
                            >
                              {balance.leave_type_name}
                            </CardTitle>
                            <div
                              className={`h-10 w-10 rounded-full ${theme.badge} flex items-center justify-center`}
                            >
                              <Icon className={`h-5 w-5 ${theme.icon}`} />
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1">
                            <div
                              className={`text-4xl font-bold tracking-tight ${theme.text}`}
                            >
                              {balance.balance_days}
                            </div>
                            <p className={`text-xs ${theme.subtext}`}>
                              of {balance.entitled_days} days available
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                ) : (
                  <>
                    <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50 to-white">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full -mr-16 -mt-16" />
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm font-medium text-blue-900">
                            Annual Leave
                          </CardTitle>
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <Calendar className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-1">
                          <div className="text-4xl font-bold tracking-tight text-blue-900">
                            0
                          </div>
                          <p className="text-xs text-blue-700">
                            of 0 days available
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-purple-50 to-white">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full -mr-16 -mt-16" />
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm font-medium text-purple-900">
                            Sick Leave
                          </CardTitle>
                          <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                            <Smile className="h-5 w-5 text-purple-600" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-1">
                          <div className="text-4xl font-bold tracking-tight text-purple-900">
                            -
                          </div>
                          <p className="text-xs text-purple-700">
                            of - days available
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50 to-white">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full -mr-16 -mt-16" />
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm font-medium text-amber-900">
                            Emergency
                          </CardTitle>
                          <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                            <AlertCircle className="h-5 w-5 text-amber-600" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-1">
                          <div className="text-4xl font-bold tracking-tight text-amber-900">
                            -
                          </div>
                          <p className="text-xs text-amber-700">
                            of - days available
                          </p>
                        </div>
                      </CardContent>
                    </Card> */}
                  </>
                )}
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Leave Status
                  </span>
                  <Link href="/user/leave-status?tab=status">
                    <Button variant="ghost" size="sm">
                      View All
                    </Button>
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentLeaveApplications.length > 0 ? (
                  recentLeaveApplications.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between rounded-lg border bg-muted/30 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {getStatusIcon(
                            request.status_name,
                            request.status_code
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">
                              {request.leave_type_name}
                            </p>
                            <Badge
                              variant="secondary"
                              className={getStatusColor(
                                request.status_name,
                                request.status_code
                              )}
                            >
                              {request.status_name}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(request.start_date)} -{' '}
                            {formatDate(request.end_date)} (
                            {Number(request.total_days)}{' '}
                            {Number(request.total_days) === 1 ? 'day' : 'days'})
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Submitted: {formatDate(request.applied_at)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Calendar className="mb-2 h-12 w-12 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">
                      No leave applications yet
                    </p>
                  </div>
                )}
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
                {upcomingEvents.length > 0 ? (
                  upcomingEvents.map((event) => (
                    <div
                      key={event.id}
                      className={`flex items-center justify-between rounded-lg border p-4`}
                    >
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5" />
                        <div>
                          <p className="text-sm font-medium">
                            {event.holiday_name}
                          </p>
                          <p className="text-xs opacity-80">
                            {formatDate(event.holiday_date)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="capitalize">
                        {event.holiday_type_description}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Calendar className="mb-2 h-12 w-12 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">
                      No upcoming events
                    </p>
                  </div>
                )}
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
                {teamMembersOnLeave.length > 0 ? (
                  teamMembersOnLeave.map((member, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border bg-muted/30 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={member.img_url || '/placeholder.svg'}
                            alt={member.first_name}
                          />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {`${member.employee_no}`.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{`${member.first_name} ${member.last_name}`}</p>
                          <p className="text-xs text-muted-foreground">
                            {member.job_title || 'Employee'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant="secondary"
                          className="mb-1 bg-red-100 text-red-800"
                        >
                          On Leave
                        </Badge>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(member.start_date)} -{' '}
                          {formatDate(member.end_date)} | {member.total_days} Days ({formatDayType(member.day_type)})
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Users className="mb-2 h-12 w-12 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">
                      No team members on leave
                    </p>
                  </div>
                )}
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
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {announcements.length > 0 ? (
                  announcements.slice(0, 3).map((announcement) => {
                    const isNew = announcement.seconds_since_release
                      ? Number(announcement.seconds_since_release) <
                      7 * 24 * 60 * 60
                      : false;

                    return (
                      <div
                        key={announcement.id}
                        className={`space-y-2 rounded-lg border-l-4 ${isNew ? 'border-l-info' : 'border-l-muted'
                          } bg-muted/30 p-3`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">
                            {announcement.title}
                          </p>
                          {isNew && (
                            <Badge variant="secondary" className="shrink-0">
                              New
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {announcement.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {getRelativeTime(announcement.date_release)}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No announcements available
                  </p>
                )}
                {announcements.length > 0 && (
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={handleViewAllAnnouncements}
                    >
                      View More
                    </Button>
                  </div>
                )}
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
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Cake className="h-4 w-4" />
                    Upcoming Birthdays
                  </h4>
                  <div className="space-y-2">
                    {birthdays.length > 0 ? (
                      birthdays.slice(0, 2).map((birthday) => (
                        <div
                          key={birthday.id}
                          className="flex items-center justify-between rounded-lg bg-muted/50 p-2"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage
                                src={birthday.img_url || '/placeholder.svg'}
                                alt={birthday.first_name}
                              />
                              <AvatarFallback className="bg-chart-1 text-white">
                                {`${birthday.employee_no}`.toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{`${birthday.first_name} ${birthday.last_name}`}</p>
                              <p className="text-xs text-muted-foreground">
                                {birthday.job_title || 'Employee'}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-medium">
                            {formatDateWithoutYear(birthday.next_birthday_date)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No upcoming birthdays
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Award className="h-4 w-4" />
                    Work Anniversaries
                  </h4>
                  <div className="space-y-2">
                    {anniversaries.length > 0 ? (
                      anniversaries.slice(0, 2).map((anniversary) => (
                        <div
                          key={anniversary.id}
                          className="flex items-center justify-between rounded-lg bg-muted/50 p-2"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage
                                src={anniversary.img_url || '/placeholder.svg'}
                                alt={anniversary.first_name}
                              />
                              <AvatarFallback className="bg-chart-3 text-white">
                                {`${anniversary.employee_no}`.toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{`${anniversary.first_name} ${anniversary.last_name}`}</p>
                              <p className="text-xs text-muted-foreground">
                                {anniversary.years_of_service}{' '}
                                {anniversary.years_of_service === 1
                                  ? 'year'
                                  : 'years'}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-medium">
                            {formatDate(anniversary.next_anniversary_date)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No upcoming anniversaries
                      </p>
                    )}
                  </div>
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setShowCelebrationsDialog(true)}
                    >
                      View More
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Dialog for all announcements */}
      <Dialog
        open={showAllAnnouncementsDialog}
        onOpenChange={setShowAllAnnouncementsDialog}
      >
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              All Announcements
            </DialogTitle>
            <DialogDescription>
              View all company announcements and updates
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {allAnnouncements.length > 0 ? (
              allAnnouncements.map((announcement) => {
                const isNew = announcement.seconds_since_release
                  ? Number(announcement.seconds_since_release) <
                  7 * 24 * 60 * 60
                  : false;

                return (
                  <div
                    key={announcement.id}
                    className={`space-y-3 rounded-lg border-l-4 ${isNew ? 'border-l-info' : 'border-l-muted'
                      } bg-muted/30 p-4 hover:bg-muted/50 transition-colors`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold">
                        {announcement.title}
                      </h3>
                      {isNew && (
                        <Badge variant="secondary" className="shrink-0">
                          New
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {announcement.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          By {announcement.created_by_name || 'Unknown'}
                        </span>
                        <span>•</span>
                        <span>
                          {getRelativeTime(announcement.date_release)}
                        </span>
                      </div>
                      <Button
                        className="bg-blue-600 hover:bg-blue-700"
                        size="sm"
                        onClick={() =>
                          handleViewAnnouncementDetail(announcement.id)
                        }
                      >
                        Read More
                      </Button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Megaphone className="mb-4 h-16 w-16 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No announcements available
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog for announcement detail */}
      <Dialog
        open={showAnnouncementDetailDialog}
        onOpenChange={handleCloseDetailDialog}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedAnnouncement && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {selectedAnnouncement.title}
                </DialogTitle>
                <DialogDescription className="flex items-center gap-2 text-sm">
                  <span>
                    By {selectedAnnouncement.created_by_name || 'Unknown'}
                  </span>
                  <span>•</span>
                  <span>{formatDate(selectedAnnouncement.date_release)}</span>
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                {selectedAnnouncement.img_url && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                    <img
                      src={selectedAnnouncement.img_url || '/placeholder.svg'}
                      alt={selectedAnnouncement.title}
                      className="object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedAnnouncement.description}
                  </p>
                </div>
                <div className="flex items-center justify-end border-t pt-4">
                  <Button onClick={handleCloseDetailDialog}>Close</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog for celebrations */}
      <Dialog
        open={showCelebrationsDialog}
        onOpenChange={setShowCelebrationsDialog}
      >
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PartyPopper className="h-5 w-5" />
              Team Celebrations
            </DialogTitle>
            <DialogDescription>
              Celebrate with your team members
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="birthdays" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger
                value="birthdays"
                className="flex items-center gap-2"
              >
                <Cake className="h-4 w-4" />
                Upcoming Birthdays
              </TabsTrigger>
              <TabsTrigger
                value="anniversaries"
                className="flex items-center gap-2"
              >
                <Award className="h-4 w-4" />
                Work Anniversaries
              </TabsTrigger>
            </TabsList>
            <TabsContent value="birthdays" className="mt-4 space-y-3">
              {birthdays.length > 0 ? (
                birthdays.map((birthday) => (
                  <div
                    key={birthday.id}
                    className="flex items-center justify-between rounded-lg border bg-muted/30 p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={birthday.img_url || '/placeholder.svg'}
                          alt={birthday.first_name}
                        />
                        <AvatarFallback className="bg-chart-1 text-white text-base">
                          {`${birthday.employee_no}`.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{`${birthday.first_name} ${birthday.last_name}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {birthday.job_title || 'Employee'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {birthday.department_name || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="secondary"
                        className="mb-1 bg-pink-100 text-pink-800"
                      >
                        <Cake className="h-3 w-3 mr-1" />
                        Birthday
                      </Badge>
                      <p className="text-sm font-medium">
                        {formatDateWithoutYear(birthday.next_birthday_date)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Cake className="mb-4 h-16 w-16 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    No upcoming birthdays
                  </p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="anniversaries" className="mt-4 space-y-3">
              {anniversaries.length > 0 ? (
                anniversaries.map((anniversary) => (
                  <div
                    key={anniversary.id}
                    className="flex items-center justify-between rounded-lg border bg-muted/30 p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={anniversary.img_url || '/placeholder.svg'}
                          alt={anniversary.first_name}
                        />
                        <AvatarFallback className="bg-chart-3 text-white text-base">
                          {`${anniversary.employee_no}`.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{`${anniversary.first_name} ${anniversary.last_name}`}</p>
                        <p className="text-sm text-muted-foreground">
                          {anniversary.job_title || 'Employee'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {anniversary.department_name || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="secondary"
                        className="mb-1 bg-amber-100 text-amber-800"
                      >
                        <Award className="h-3 w-3 mr-1" />
                        {anniversary.years_of_service}{' '}
                        {anniversary.years_of_service === 1 ? 'Year' : 'Years'}
                      </Badge>
                      <p className="text-sm font-medium">
                        {formatDate(anniversary.next_anniversary_date)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Award className="mb-4 h-16 w-16 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    No upcoming work anniversaries
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}

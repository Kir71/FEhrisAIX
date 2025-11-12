'use client';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import React from 'react';
import {
  Users,
  Clock,
  UserPlus,
  TrendingUp,
  TrendingDown,
  Calendar,
  CheckCircle2,
  XCircle,
  Package,
  ArrowLeft,
  Activity,
} from 'lucide-react';
import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

export default function DashboardQuickStatsPage() {
  const router = useRouter();

  // Key metrics data
  const totalEmployees = 387;
  const onLeaveToday = 23;
  const pendingApprovals = 12;
  const newHiresThisMonth = 8;
  const licenseUsage = 77.4;

  // Department breakdown
  const departmentData = [
    { name: 'Engineering', count: 145, percentage: 37.5 },
    { name: 'Sales & Marketing', count: 89, percentage: 23.0 },
    { name: 'Operations', count: 67, percentage: 17.3 },
    { name: 'HR & Admin', count: 48, percentage: 12.4 },
    { name: 'Finance', count: 38, percentage: 9.8 },
  ];

  // Attendance overview
  const attendanceData = {
    present: 345,
    onLeave: 23,
    absent: 8,
    remote: 11,
  };

  // Monthly hiring trend data for line chart
  const hiringTrendData = [
    { month: 'Jan', hires: 5, resignations: 3 },
    { month: 'Feb', hires: 7, resignations: 2 },
    { month: 'Mar', hires: 4, resignations: 5 },
    { month: 'Apr', hires: 9, resignations: 4 },
    { month: 'May', hires: 6, resignations: 3 },
    { month: 'Jun', hires: 8, resignations: 2 },
  ];

  // Department headcount bar chart data
  const departmentHeadcountData = [
    { department: 'Engineering', count: 145, fill: 'hsl(217, 91%, 60%)' },
    { department: 'Sales', count: 89, fill: 'hsl(142, 71%, 45%)' },
    { department: 'Operations', count: 67, fill: 'hsl(262, 83%, 58%)' },
    { department: 'HR', count: 48, fill: 'hsl(48, 96%, 53%)' },
    { department: 'Finance', count: 38, fill: 'hsl(25, 95%, 53%)' },
  ];

  // Attendance trend over last 7 days for line chart
  const attendanceTrendData = [
    { day: 'Mon', present: 365, absent: 10, onLeave: 12 },
    { day: 'Tue', present: 368, absent: 8, onLeave: 11 },
    { day: 'Wed', present: 362, absent: 12, onLeave: 13 },
    { day: 'Thu', present: 370, absent: 7, onLeave: 10 },
    { day: 'Fri', present: 355, absent: 15, onLeave: 17 },
    { day: 'Sat', present: 345, absent: 8, onLeave: 23 },
    { day: 'Sun', present: 345, absent: 8, onLeave: 23 },
  ];

  // Heatmap data for attendance by day of week and time
  const attendanceHeatmapData = [
    {
      day: 'Mon',
      '8-10am': 92,
      '10-12pm': 95,
      '12-2pm': 88,
      '2-4pm': 93,
      '4-6pm': 85,
    },
    {
      day: 'Tue',
      '8-10am': 94,
      '10-12pm': 96,
      '12-2pm': 90,
      '2-4pm': 95,
      '4-6pm': 87,
    },
    {
      day: 'Wed',
      '8-10am': 91,
      '10-12pm': 94,
      '12-2pm': 87,
      '2-4pm': 92,
      '4-6pm': 84,
    },
    {
      day: 'Thu',
      '8-10am': 95,
      '10-12pm': 97,
      '12-2pm': 91,
      '2-4pm': 96,
      '4-6pm': 88,
    },
    {
      day: 'Fri',
      '8-10am': 89,
      '10-12pm': 92,
      '12-2pm': 85,
      '2-4pm': 90,
      '4-6pm': 80,
    },
  ];

  // Function to get heatmap color based on attendance percentage
  const getHeatmapColor = (value: number) => {
    if (value >= 95) return 'hsl(142, 71%, 45%)'; // Green
    if (value >= 90) return 'hsl(48, 96%, 53%)'; // Yellow
    if (value >= 85) return 'hsl(25, 95%, 53%)'; // Orange
    return 'hsl(0, 84%, 60%)'; // Red
  };

  const performanceTrendData = [
    {
      month: 'Jan',
      attendance: 94.2,
      leave: 62.0,
      satisfaction: 4.0,
      turnover: 9.5,
    },
    {
      month: 'Feb',
      attendance: 93.8,
      leave: 63.5,
      satisfaction: 4.1,
      turnover: 9.2,
    },
    {
      month: 'Mar',
      attendance: 95.1,
      leave: 64.0,
      satisfaction: 4.0,
      turnover: 8.8,
    },
    {
      month: 'Apr',
      attendance: 94.5,
      leave: 65.2,
      satisfaction: 4.2,
      turnover: 8.9,
    },
    {
      month: 'May',
      attendance: 93.2,
      leave: 63.8,
      satisfaction: 4.3,
      turnover: 8.6,
    },
    {
      month: 'Jun',
      attendance: 89.2,
      leave: 64.5,
      satisfaction: 4.2,
      turnover: 8.5,
    },
  ];

  const performanceRadialData = [
    {
      name: 'Attendance Rate',
      value: 89.2,
      target: 95,
      fill: 'hsl(142, 71%, 45%)',
      icon: CheckCircle2,
    },
    {
      name: 'Leave Utilization',
      value: 64.5,
      target: 70,
      fill: 'hsl(217, 91%, 60%)',
      icon: Calendar,
    },
    {
      name: 'Satisfaction',
      value: 84,
      target: 90,
      fill: 'hsl(48, 96%, 53%)',
      icon: TrendingUp,
    },
    {
      name: 'Turnover Rate',
      value: 8.5,
      target: 5,
      fill: 'hsl(25, 95%, 53%)',
      icon: TrendingDown,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Key Metrics - Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Employees */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total Employees
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {totalEmployees}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +2.5% from last month
              </p>
            </CardContent>
          </Card>

          {/* On Leave Today */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Calendar className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  On Leave Today
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {onLeaveToday}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                5.9% of workforce
              </p>
            </CardContent>
          </Card>

          {/* Pending Approvals */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-orange-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-orange-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Pending Approvals
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {pendingApprovals}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Leave requests
              </p>
            </CardContent>
          </Card>

          {/* New Hires This Month */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <UserPlus className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  New Hires
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {newHiresThisMonth}
              </p>
              <p className="text-xs text-muted-foreground mt-1">This month</p>
            </CardContent>
          </Card>

          {/* License Usage */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Package className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  License Usage
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {licenseUsage}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                387 of 500 licenses
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Overview & Leave Status */}
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          {/* Today's Attendance */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-500" />
                Today&apos;s Attendance
              </CardTitle>
              <CardDescription>
                Real-time attendance breakdown for today
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Present */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-medium text-foreground">Present</span>
                  </div>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {attendanceData.present}
                  </span>
                </div>

                {/* On Leave */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    <span className="font-medium text-foreground">
                      On Leave
                    </span>
                  </div>
                  <span className="text-lg font-bold text-amber-600 dark:text-amber-400">
                    {attendanceData.onLeave}
                  </span>
                </div>

                {/* Absent */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-3">
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                    <span className="font-medium text-foreground">Absent</span>
                  </div>
                  <span className="text-lg font-bold text-red-600 dark:text-red-400">
                    {attendanceData.absent}
                  </span>
                </div>

                {/* Remote */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span className="font-medium text-foreground">Remote</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {attendanceData.remote}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Metrics - Radial Progress */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                Performance Metrics (Current)
              </CardTitle>
              <CardDescription>
                Real-time workforce performance indicators vs targets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {performanceRadialData.map((metric, index) => {
                  const Icon = metric.icon;
                  const percentage =
                    metric.name === 'Turnover Rate'
                      ? ((metric.target / metric.value) * 100).toFixed(1)
                      : ((metric.value / metric.target) * 100).toFixed(1);
                  const displayValue =
                    metric.name === 'Satisfaction'
                      ? '4.2/5'
                      : `${metric.value}%`;

                  return (
                    <div
                      key={index}
                      className="p-4 rounded-lg border border-border/50 bg-muted/30"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon
                          className="h-4 w-4"
                          style={{ color: metric.fill }}
                        />
                        <span className="text-xs font-medium text-muted-foreground">
                          {metric.name}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span
                          className="text-2xl font-bold"
                          style={{ color: metric.fill }}
                        >
                          {displayValue}
                        </span>
                        <div className="relative h-12 w-12">
                          <svg
                            className="transform -rotate-90"
                            viewBox="0 0 36 36"
                          >
                            <circle
                              cx="18"
                              cy="18"
                              r="16"
                              fill="none"
                              className="stroke-muted"
                              strokeWidth="3"
                            />
                            <circle
                              cx="18"
                              cy="18"
                              r="16"
                              fill="none"
                              stroke={metric.fill}
                              strokeWidth="3"
                              strokeDasharray={`${percentage} 100`}
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Target:{' '}
                        {metric.name === 'Turnover Rate'
                          ? `<${metric.target}%`
                          : `${metric.target}%`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Performance Metrics - 6 Month Trend */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-500" />
                Performance Trends (6 Months)
              </CardTitle>
              <CardDescription>
                Historical performance metrics comparison
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  attendance: {
                    label: 'Attendance %',
                    color: 'hsl(142, 71%, 45%)',
                  },
                  leave: {
                    label: 'Leave Util %',
                    color: 'hsl(217, 91%, 60%)',
                  },
                  satisfaction: {
                    label: 'Satisfaction (x20)',
                    color: 'hsl(48, 96%, 53%)',
                  },
                  turnover: {
                    label: 'Turnover %',
                    color: 'hsl(25, 95%, 53%)',
                  },
                }}
                className="h-[280px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceTrendData}>
                    <defs>
                      <linearGradient
                        id="colorAttendance"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="hsl(142, 71%, 45%)"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="hsl(142, 71%, 45%)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="colorLeave"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="hsl(217, 91%, 60%)"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="hsl(217, 91%, 60%)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" domain={[0, 100]} />
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-lg border bg-background p-2 shadow-sm">
                              <div className="grid gap-2">
                                <div className="flex flex-col">
                                  <span className="text-xs font-semibold">
                                    {payload[0].payload.month}
                                  </span>
                                </div>
                                {payload.map((entry: any, index: number) => (
                                  <div
                                    key={index}
                                    className="flex items-center gap-2"
                                  >
                                    <div
                                      className="h-2 w-2 rounded-full"
                                      style={{ backgroundColor: entry.color }}
                                    />
                                    <span className="text-xs text-muted-foreground">
                                      {entry.name}:
                                    </span>
                                    <span className="text-xs font-bold">
                                      {entry.name.includes('Satisfaction')
                                        ? (entry.value / 20).toFixed(1)
                                        : entry.value.toFixed(1)}
                                      {!entry.name.includes('Satisfaction') &&
                                        '%'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="attendance"
                      stroke="hsl(142, 71%, 45%)"
                      fill="url(#colorAttendance)"
                      strokeWidth={2}
                      name="Attendance %"
                    />
                    <Area
                      type="monotone"
                      dataKey="leave"
                      stroke="hsl(217, 91%, 60%)"
                      fill="url(#colorLeave)"
                      strokeWidth={2}
                      name="Leave Util %"
                    />
                    <Line
                      type="monotone"
                      dataKey={(data) => data.satisfaction * 20}
                      stroke="hsl(48, 96%, 53%)"
                      strokeWidth={2}
                      name="Satisfaction (x20)"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="turnover"
                      stroke="hsl(25, 95%, 53%)"
                      strokeWidth={2}
                      name="Turnover %"
                      dot={{ r: 3 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Power BI style visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hiring vs Resignation Trend */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Hiring vs Resignation Trend
              </CardTitle>
              <CardDescription>
                Monthly comparison of hires and resignations (Last 6 months)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  hires: {
                    label: 'New Hires',
                    color: 'hsl(142, 71%, 45%)',
                  },
                  resignations: {
                    label: 'Resignations',
                    color: 'hsl(0, 84%, 60%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={hiringTrendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="hires"
                      stroke="hsl(142, 71%, 45%)"
                      strokeWidth={2}
                      name="New Hires"
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="resignations"
                      stroke="hsl(0, 84%, 60%)"
                      strokeWidth={2}
                      name="Resignations"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Weekly Attendance Trend */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-purple-500" />
                Weekly Attendance Trend
              </CardTitle>
              <CardDescription>
                Daily attendance breakdown (Last 7 days)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  present: {
                    label: 'Present',
                    color: 'hsl(142, 71%, 45%)',
                  },
                  absent: {
                    label: 'Absent',
                    color: 'hsl(0, 84%, 60%)',
                  },
                  onLeave: {
                    label: 'On Leave',
                    color: 'hsl(48, 96%, 53%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceTrendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="present"
                      stroke="hsl(142, 71%, 45%)"
                      strokeWidth={2}
                      name="Present"
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="absent"
                      stroke="hsl(0, 84%, 60%)"
                      strokeWidth={2}
                      name="Absent"
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="onLeave"
                      stroke="hsl(48, 96%, 53%)"
                      strokeWidth={2}
                      name="On Leave"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Heatmap */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-500" />
              Attendance Heatmap by Time of Day
            </CardTitle>
            <CardDescription>
              Attendance percentage by day and time slot (darker = higher
              attendance)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                <div className="grid grid-cols-6 gap-2">
                  {/* Header row */}
                  <div className="font-medium text-sm text-muted-foreground"></div>
                  <div className="font-medium text-sm text-muted-foreground text-center">
                    8-10am
                  </div>
                  <div className="font-medium text-sm text-muted-foreground text-center">
                    10-12pm
                  </div>
                  <div className="font-medium text-sm text-muted-foreground text-center">
                    12-2pm
                  </div>
                  <div className="font-medium text-sm text-muted-foreground text-center">
                    2-4pm
                  </div>
                  <div className="font-medium text-sm text-muted-foreground text-center">
                    4-6pm
                  </div>

                  {/* Data rows */}
                  {attendanceHeatmapData.map((row) => (
                    <React.Fragment key={row.day}>
                      <div className="font-medium text-sm text-muted-foreground py-3">
                        {row.day}
                      </div>
                      <div
                        className="rounded-lg flex items-center justify-center text-sm font-bold text-white py-3"
                        style={{
                          backgroundColor: getHeatmapColor(row['8-10am']),
                        }}
                      >
                        {row['8-10am']}%
                      </div>
                      <div
                        className="rounded-lg flex items-center justify-center text-sm font-bold text-white py-3"
                        style={{
                          backgroundColor: getHeatmapColor(row['10-12pm']),
                        }}
                      >
                        {row['10-12pm']}%
                      </div>
                      <div
                        className="rounded-lg flex items-center justify-center text-sm font-bold text-white py-3"
                        style={{
                          backgroundColor: getHeatmapColor(row['12-2pm']),
                        }}
                      >
                        {row['12-2pm']}%
                      </div>
                      <div
                        className="rounded-lg flex items-center justify-center text-sm font-bold text-white py-3"
                        style={{
                          backgroundColor: getHeatmapColor(row['2-4pm']),
                        }}
                      >
                        {row['2-4pm']}%
                      </div>
                      <div
                        className="rounded-lg flex items-center justify-center text-sm font-bold text-white py-3"
                        style={{
                          backgroundColor: getHeatmapColor(row['4-6pm']),
                        }}
                      >
                        {row['4-6pm']}%
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {/* Heatmap legend */}
                <div className="mt-6 flex items-center justify-center gap-4">
                  <span className="text-xs text-muted-foreground">Low</span>
                  <div className="flex gap-1">
                    <div
                      className="w-8 h-4 rounded"
                      style={{ backgroundColor: 'hsl(0, 84%, 60%)' }}
                    ></div>
                    <div
                      className="w-8 h-4 rounded"
                      style={{ backgroundColor: 'hsl(25, 95%, 53%)' }}
                    ></div>
                    <div
                      className="w-8 h-4 rounded"
                      style={{ backgroundColor: 'hsl(48, 96%, 53%)' }}
                    ></div>
                    <div
                      className="w-8 h-4 rounded"
                      style={{ backgroundColor: 'hsl(142, 71%, 45%)' }}
                    ></div>
                  </div>
                  <span className="text-xs text-muted-foreground">High</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

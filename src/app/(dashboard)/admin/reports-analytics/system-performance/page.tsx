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
import { Badge } from '@/components/ui/badge';
import {
  Monitor,
  Smartphone,
  Users,
  UserCheck,
  UserX,
  Activity,
  ArrowLeft,
  Clock,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Pie,
  PieChart as RePieChart,
  Cell,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

export default function SystemPerformancePage() {
  const router = useRouter();

  // Active vs Inactive Users data
  const totalUsers = 500;
  const activeUsers = 387;
  const inactiveUsers = 113;
  const activePercentage = (activeUsers / totalUsers) * 100;

  // Mobile vs Web Usage data
  const platformUsageData = [
    { name: 'Web', value: 245, fill: 'hsl(217, 91%, 60%)' },
    { name: 'Mobile', value: 142, fill: 'hsl(142, 76%, 65%)' },
  ];

  // Peak Usage Hours
  const peakHoursData = [
    { hour: '00:00', users: 12 },
    { hour: '03:00', users: 8 },
    { hour: '06:00', users: 45 },
    { hour: '09:00', users: 285 },
    { hour: '12:00', users: 320 },
    { hour: '15:00', users: 298 },
    { hour: '18:00', users: 165 },
    { hour: '21:00', users: 78 },
  ];

  // Feature Usage Analytics (Top modules)
  const featureUsageData = [
    { feature: 'Attendance', usage: 325, percentage: 84 },
    { feature: 'Leave Management', usage: 298, percentage: 77 },
    { feature: 'HR Dashboard', usage: 265, percentage: 68 },
    { feature: 'Payroll', usage: 185, percentage: 48 },
  ];

  // Session Duration by Platform (last 30 days)
  const sessionDurationData = [
    { week: 'Week 1', web: 28, mobile: 15 },
    { week: 'Week 2', web: 32, mobile: 18 },
    { week: 'Week 3', web: 30, mobile: 16 },
    { week: 'Week 4', web: 35, mobile: 20 },
  ];

  // System Response Time (ms)
  const responseTimeData = [
    { time: '00:00', responseTime: 125 },
    { time: '04:00', responseTime: 98 },
    { time: '08:00', responseTime: 165 },
    { time: '12:00', responseTime: 195 },
    { time: '16:00', responseTime: 178 },
    { time: '20:00', responseTime: 142 },
  ];

  return (
    <div className="min-h-screen bg-background">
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
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <UserCheck className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Active Users
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {activeUsers}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                {activePercentage.toFixed(1)}% of total
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <UserX className="h-5 w-5 text-red-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Inactive Users
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {inactiveUsers}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {((inactiveUsers / totalUsers) * 100).toFixed(1)}% of total
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Activity className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Avg Session
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">24 min</p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +8% vs last week
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Zap className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Avg Response
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">156 ms</p>
              <p className="text-xs text-muted-foreground mt-1">
                System performance
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Active vs Inactive Users & Mobile vs Web Usage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active vs Inactive Users */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                Active vs Inactive Users
              </CardTitle>
              <CardDescription>
                Current user activity status breakdown
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/20 rounded-lg">
                      <UserCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
                        Active Users
                      </p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">
                        Last 30 days activity
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {activeUsers}
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-500/20 rounded-lg">
                      <UserX className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-red-900 dark:text-red-100">
                        Inactive Users
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-400">
                        No activity in 30 days
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {inactiveUsers}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">
                      Activity Rate
                    </span>
                    <span className="font-semibold text-foreground">
                      {activePercentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-500"
                      style={{ width: `${activePercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mobile vs Web Usage */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Monitor className="h-5 w-5 text-purple-500" />
                Mobile vs Web Usage Statistics
              </CardTitle>
              <CardDescription>Platform usage distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  value: {
                    label: 'Users',
                  },
                }}
                className="h-[280px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={platformUsageData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      dataKey="value"
                    >
                      {platformUsageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-lg border bg-background p-2 shadow-sm">
                              <div className="grid gap-2">
                                <span className="text-sm font-semibold">
                                  {payload[0].name}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  Users:{' '}
                                  <span className="font-bold">
                                    {payload[0].value}
                                  </span>
                                </span>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                  </RePieChart>
                </ResponsiveContainer>
              </ChartContainer>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3 rounded-lg border border-border/50 bg-muted/30">
                  <div className="flex items-center gap-2 mb-1">
                    <Monitor className="h-4 w-4 text-blue-500" />
                    <p className="text-xs font-medium text-muted-foreground">
                      Web Platform
                    </p>
                  </div>
                  <p className="text-xl font-bold text-foreground">245</p>
                  <p className="text-xs text-muted-foreground">63.3% users</p>
                </div>
                <div className="p-3 rounded-lg border border-border/50 bg-muted/30">
                  <div className="flex items-center gap-2 mb-1">
                    <Smartphone className="h-4 w-4 text-emerald-500" />
                    <p className="text-xs font-medium text-muted-foreground">
                      Mobile Apps
                    </p>
                  </div>
                  <p className="text-xl font-bold text-foreground">142</p>
                  <p className="text-xs text-muted-foreground">36.7% users</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Peak Usage Hours & Feature Usage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Peak Usage Hours */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Peak Usage Hours
              </CardTitle>
              <CardDescription>Concurrent users by time of day</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  users: {
                    label: 'Concurrent Users',
                    color: 'hsl(217, 91%, 60%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={peakHoursData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="hour" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="users"
                      stroke="hsl(217, 91%, 60%)"
                      fill="hsl(217, 91%, 60%)"
                      fillOpacity={0.3}
                      name="Concurrent Users"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Feature Usage Analytics */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-500" />
                Feature Usage Analytics
              </CardTitle>
              <CardDescription>
                Most accessed modules and adoption rates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {featureUsageData.map((feature, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="h-5 px-1.5 text-[10px]"
                        >
                          #{index + 1}
                        </Badge>
                        <span className="text-sm font-medium text-foreground">
                          {feature.feature}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {feature.usage}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {feature.percentage}% users
                        </p>
                      </div>
                    </div>
                    <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${feature.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Session Duration & System Response Time */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Session Duration */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-emerald-500" />
                Average Session Duration (Minutes)
              </CardTitle>
              <CardDescription>
                Engagement time by platform over 4 weeks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  web: {
                    label: 'Web',
                    color: 'hsl(217, 91%, 60%)',
                  },
                  mobile: {
                    label: 'Mobile',
                    color: 'hsl(142, 76%, 65%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sessionDurationData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="week" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Bar
                      dataKey="web"
                      fill="hsl(217, 91%, 60%)"
                      radius={[8, 8, 0, 0]}
                      name="Web"
                    />
                    <Bar
                      dataKey="mobile"
                      fill="hsl(142, 76%, 65%)"
                      radius={[8, 8, 0, 0]}
                      name="Mobile"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* System Response Time */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-500" />
                System Response Time
              </CardTitle>
              <CardDescription>
                Average API response time throughout the day (ms)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  responseTime: {
                    label: 'Response Time (ms)',
                    color: 'hsl(142, 76%, 65%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={responseTimeData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="time" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="responseTime"
                      stroke="hsl(142, 76%, 65%)"
                      fill="hsl(195, 100%, 85%)"
                      fillOpacity={0.6}
                      name="Response Time (ms)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

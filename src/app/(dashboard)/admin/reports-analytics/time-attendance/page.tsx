'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Clock,
  Download,
  Search,
  Filter,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  Users,
  ArrowLeft,
  CalendarClock,
  Timer,
  BarChart3,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Line,
  LineChart,
  Area,
  AreaChart,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

export default function TimeAttendanceReportsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [dateRange, setDateRange] = useState('thisWeek');

  // Late Check-in / Early Checkout data
  const lateCheckInData = [
    {
      id: 'EMP001',
      name: 'John Doe',
      department: 'Engineering',
      date: '2024-01-15',
      scheduledIn: '09:00 AM',
      actualIn: '09:45 AM',
      lateBy: '45 min',
      type: 'Late Check-in',
    },
    {
      id: 'EMP003',
      name: 'Mike Johnson',
      department: 'Sales',
      date: '2024-01-15',
      scheduledOut: '06:00 PM',
      actualOut: '05:15 PM',
      earlyBy: '45 min',
      type: 'Early Checkout',
    },
    {
      id: 'EMP005',
      name: 'Tom Brown',
      department: 'Engineering',
      date: '2024-01-14',
      scheduledIn: '09:00 AM',
      actualIn: '09:30 AM',
      lateBy: '30 min',
      type: 'Late Check-in',
    },
    {
      id: 'EMP002',
      name: 'Jane Smith',
      department: 'HR',
      date: '2024-01-14',
      scheduledOut: '06:00 PM',
      actualOut: '05:30 PM',
      earlyBy: '30 min',
      type: 'Early Checkout',
    },
    {
      id: 'EMP006',
      name: 'Emily Davis',
      department: 'Operations',
      date: '2024-01-13',
      scheduledIn: '09:00 AM',
      actualIn: '10:15 AM',
      lateBy: '75 min',
      type: 'Late Check-in',
    },
  ];

  // Punctuality trend data (Last 30 days)
  const punctualityTrendData = [
    { date: 'Week 1', onTime: 92, late: 8, earlyCheckout: 5 },
    { date: 'Week 2', onTime: 89, late: 11, earlyCheckout: 7 },
    { date: 'Week 3', onTime: 94, late: 6, earlyCheckout: 4 },
    { date: 'Week 4', onTime: 88, late: 12, earlyCheckout: 8 },
  ];

  // Department punctuality comparison
  const departmentPunctualityData = [
    { department: 'Engineering', onTime: 89, late: 11 },
    { department: 'HR', onTime: 95, late: 5 },
    { department: 'Sales', onTime: 87, late: 13 },
    { department: 'Operations', onTime: 92, late: 8 },
    { department: 'Finance', onTime: 96, late: 4 },
  ];

  // Overtime tracking (Last 6 months)
  const overtimeData = [
    { month: 'Aug', hours: 245 },
    { month: 'Sep', hours: 298 },
    { month: 'Oct', hours: 312 },
    { month: 'Nov', hours: 278 },
    { month: 'Dec', hours: 356 },
    { month: 'Jan', hours: 289 },
  ];

  // Attendance pattern by day of week
  const weeklyAttendancePattern = [
    { day: 'Mon', present: 94, late: 6, absent: 2 },
    { day: 'Tue', present: 96, late: 4, absent: 1 },
    { day: 'Wed', present: 95, late: 5, absent: 2 },
    { day: 'Thu', present: 93, late: 7, absent: 3 },
    { day: 'Fri', present: 89, late: 9, absent: 4 },
  ];

  const filteredRecords = lateCheckInData.filter((record) => {
    const matchesSearch =
      record.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment =
      departmentFilter === 'all' || record.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  // Calculate stats
  const totalLateCheckIns = lateCheckInData.filter(
    (r) => r.type === 'Late Check-in'
  ).length;
  const totalEarlyCheckouts = lateCheckInData.filter(
    (r) => r.type === 'Early Checkout'
  ).length;
  const avgLateTime = '42 min';
  const totalOvertimeThisMonth = 289;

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
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Late Check-ins */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Late Check-ins
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {totalLateCheckIns}
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                This week
              </p>
            </CardContent>
          </Card>

          {/* Early Checkouts */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Early Checkouts
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {totalEarlyCheckouts}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                Decreased from last week
              </p>
            </CardContent>
          </Card>

          {/* Average Late Time */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Timer className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Avg Late Time
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {avgLateTime}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Per incident</p>
            </CardContent>
          </Card>

          {/* Overtime This Month */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <CalendarClock className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Overtime (Jan)
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {totalOvertimeThisMonth}h
              </p>
              <p className="text-xs text-muted-foreground mt-1">Total hours</p>
            </CardContent>
          </Card>
        </div>

        {/* Late Check-in / Early Checkout Report */}
        <Card className="border-border/40">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  Late Check-in / Early Checkout Reports
                </CardTitle>
                <CardDescription>
                  Detailed records of late arrivals and early departures
                </CardDescription>
              </div>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or employee ID..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select
                value={departmentFilter}
                onValueChange={setDepartmentFilter}
              >
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="Engineering">Engineering</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Operations">Operations</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="thisWeek">This Week</SelectItem>
                  <SelectItem value="thisMonth">This Month</SelectItem>
                  <SelectItem value="lastMonth">Last Month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Records Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Actual</TableHead>
                    <TableHead>Difference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={`${record.id}-${record.date}`}>
                      <TableCell className="font-medium">{record.id}</TableCell>
                      <TableCell>{record.name}</TableCell>
                      <TableCell>{record.department}</TableCell>
                      <TableCell>{record.date}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            record.type === 'Late Check-in'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className={
                            record.type === 'Late Check-in'
                              ? ''
                              : 'bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-950 dark:text-amber-400'
                          }
                        >
                          {record.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {record.type === 'Late Check-in'
                          ? record.scheduledIn
                          : record.scheduledOut}
                      </TableCell>
                      <TableCell>
                        {record.type === 'Late Check-in'
                          ? record.actualIn
                          : record.actualOut}
                      </TableCell>
                      <TableCell className="font-semibold text-red-600 dark:text-red-400">
                        {record.type === 'Late Check-in'
                          ? record.lateBy
                          : record.earlyBy}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Punctuality & Overtime Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Punctuality Trend */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Punctuality Trend (4 Weeks)
              </CardTitle>
              <CardDescription>
                Weekly punctuality rates showing on-time, late, and early
                departures
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  onTime: {
                    label: 'On Time',
                    color: 'hsl(142, 76%, 65%)',
                  },
                  late: {
                    label: 'Late',
                    color: 'hsl(0, 84%, 60%)',
                  },
                  earlyCheckout: {
                    label: 'Early Checkout',
                    color: 'hsl(38, 92%, 50%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={punctualityTrendData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="onTime"
                      stroke="hsl(142, 76%, 65%)"
                      strokeWidth={2}
                      name="On Time %"
                    />
                    <Line
                      type="monotone"
                      dataKey="late"
                      stroke="hsl(0, 84%, 60%)"
                      strokeWidth={2}
                      name="Late %"
                    />
                    <Line
                      type="monotone"
                      dataKey="earlyCheckout"
                      stroke="hsl(38, 92%, 50%)"
                      strokeWidth={2}
                      name="Early Checkout %"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Overtime Tracking */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-purple-500" />
                Overtime Tracking (6 Months)
              </CardTitle>
              <CardDescription>
                Monthly overtime hours across the organization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  hours: {
                    label: 'Overtime Hours',
                    color: 'hsl(271, 91%, 65%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={overtimeData}>
                    <defs>
                      <linearGradient
                        id="overtimeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="hsl(271, 91%, 65%)"
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="100%"
                          stopColor="hsl(271, 91%, 65%)"
                          stopOpacity={0.1}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="hours"
                      stroke="hsl(271, 91%, 65%)"
                      strokeWidth={2}
                      fill="url(#overtimeGradient)"
                      name="Overtime Hours"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Department Punctuality & Weekly Attendance Pattern */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Department Punctuality Comparison */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-emerald-500" />
                Department Punctuality Comparison
              </CardTitle>
              <CardDescription>
                On-time vs late percentages by department
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  onTime: {
                    label: 'On Time',
                    color: 'hsl(142, 76%, 65%)',
                  },
                  late: {
                    label: 'Late',
                    color: 'hsl(0, 84%, 60%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentPunctualityData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="department" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="onTime"
                      fill="hsl(142, 76%, 65%)"
                      radius={[8, 8, 0, 0]}
                      name="On Time %"
                    />
                    <Bar
                      dataKey="late"
                      fill="hsl(0, 84%, 60%)"
                      radius={[8, 8, 0, 0]}
                      name="Late %"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Weekly Attendance Pattern */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                Weekly Attendance Pattern
              </CardTitle>
              <CardDescription>
                Attendance breakdown by day of the week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  present: {
                    label: 'Present',
                    color: 'hsl(195, 100%, 85%)',
                  },
                  late: {
                    label: 'Late',
                    color: 'hsl(217, 91%, 60%)',
                  },
                  absent: {
                    label: 'Absent',
                    color: 'hsl(0, 84%, 60%)',
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyAttendancePattern}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="present"
                      fill="hsl(195, 100%, 85%)"
                      radius={[4, 4, 0, 0]}
                      name="Present %"
                      stackId="a"
                    />
                    <Bar
                      dataKey="late"
                      fill="hsl(217, 91%, 60%)"
                      radius={[4, 4, 0, 0]}
                      name="Late %"
                      stackId="a"
                    />
                    <Bar
                      dataKey="absent"
                      fill="hsl(0, 84%, 60%)"
                      radius={[4, 4, 0, 0]}
                      name="Absent %"
                      stackId="a"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

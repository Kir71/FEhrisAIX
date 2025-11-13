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
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Users,
  Download,
  TrendingUp,
  TrendingDown,
  MapPin,
  Briefcase,
  Award,
  UserCheck,
  ArrowLeft,
  BarChart3,
  Target,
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
} from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

export default function WorkforceAnalyticsPage() {
  const router = useRouter();
  const [timeRange, setTimeRange] = useState('12months');

  // Headcount by Department
  const departmentHeadcountData = [
    { department: 'Engineering', count: 145, change: '+8' },
    { department: 'Sales', count: 89, change: '+5' },
    { department: 'Operations', count: 67, change: '+3' },
    { department: 'HR', count: 48, change: '+2' },
    { department: 'Finance', count: 38, change: '-1' },
  ];

  // Headcount by Location
  const locationHeadcountData = [
    { location: 'New York', count: 187, fill: 'hsl(195, 100%, 85%)' },
    { location: 'San Francisco', count: 125, fill: 'hsl(217, 91%, 60%)' },
    { location: 'London', count: 78, fill: 'hsl(142, 76%, 65%)' },
    { location: 'Singapore', count: 45, fill: 'hsl(145, 80%, 50%)' },
  ];

  // Employment Type Distribution
  const employmentTypeData = [
    {
      type: 'Full-time',
      count: 342,
      percentage: 88.4,
      fill: 'hsl(217, 91%, 60%)',
    },
    {
      type: 'Part-time',
      count: 28,
      percentage: 7.2,
      fill: 'hsl(195, 100%, 85%)',
    },
    {
      type: 'Contract',
      count: 17,
      percentage: 4.4,
      fill: 'hsl(142, 76%, 65%)',
    },
  ];

  // Seniority Distribution
  const seniorityData = [
    { level: 'Junior', count: 148 },
    { level: 'Mid-level', count: 165 },
    { level: 'Senior', count: 58 },
    { level: 'Lead', count: 16 },
  ];

  // Age Distribution
  const ageDistributionData = [
    { ageGroup: '18-25', male: 28, female: 17 },
    { ageGroup: '26-35', male: 85, female: 73 },
    { ageGroup: '36-45', male: 62, female: 50 },
    { ageGroup: '46-55', male: 28, female: 24 },
    { ageGroup: '56+', male: 12, female: 8 },
  ];

  // Gender Diversity by Department
  const genderDiversityData = [
    { department: 'Engineering', male: 102, female: 43 },
    { department: 'Sales', male: 48, female: 41 },
    { department: 'Operations', male: 35, female: 32 },
    { department: 'HR', male: 18, female: 30 },
    { department: 'Finance', male: 20, female: 18 },
  ];

  // Tenure Analysis
  const tenureAnalysisData = [
    { range: '0-1 yr', count: 87, attrition: 18 },
    { range: '1-2 yrs', count: 95, attrition: 12 },
    { range: '2-3 yrs', count: 78, attrition: 8 },
    { range: '3-5 yrs', count: 72, attrition: 5 },
    { range: '5+ yrs', count: 55, attrition: 3 },
  ];

  // Workforce Growth Trend
  const workforceGrowthData = [
    { month: 'Jan', headcount: 365, hires: 8, resignations: 3 },
    { month: 'Feb', headcount: 370, hires: 7, resignations: 2 },
    { month: 'Mar', headcount: 375, hires: 9, resignations: 4 },
    { month: 'Apr', headcount: 380, hires: 10, resignations: 5 },
    { month: 'May', headcount: 385, hires: 8, resignations: 3 },
    { month: 'Jun', headcount: 390, hires: 9, resignations: 4 },
    { month: 'Jul', headcount: 395, hires: 11, resignations: 6 },
    { month: 'Aug', headcount: 400, hires: 9, resignations: 4 },
    { month: 'Sep', headcount: 405, hires: 8, resignations: 3 },
    { month: 'Oct', headcount: 410, hires: 10, resignations: 5 },
    { month: 'Nov', headcount: 415, hires: 9, resignations: 4 },
    { month: 'Dec', headcount: 420, hires: 12, resignations: 7 },
  ];

  // Role Distribution (Top 10 job titles)
  const roleDistributionData = [
    { title: 'Software Engineer', count: 68 },
    { title: 'Sales Executive', count: 45 },
    { title: 'Product Manager', count: 32 },
    { title: 'Data Analyst', count: 28 },
    { title: 'UI/UX Designer', count: 24 },
    { title: 'DevOps Engineer', count: 22 },
    { title: 'HR Specialist', count: 18 },
    { title: 'Accountant', count: 16 },
    { title: 'Customer Success', count: 15 },
    { title: 'Operations Manager', count: 12 },
  ];

  // Diversity Metrics (Radial)
  const diversityMetricsData = [
    {
      metric: 'Gender Balance',
      score: 47,
      target: 50,
      fill: 'hsl(217, 91%, 60%)',
    },
    {
      metric: 'Age Diversity',
      score: 72,
      target: 70,
      fill: 'hsl(142, 76%, 65%)',
    },
    {
      metric: 'Location Mix',
      score: 65,
      target: 60,
      fill: 'hsl(195, 100%, 85%)',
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
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6months">Last 6 Months</SelectItem>
                <SelectItem value="12months">Last 12 Months</SelectItem>
                <SelectItem value="24months">Last 24 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total Workforce
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">420</p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                +15% YoY
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <UserCheck className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Avg Tenure
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">2.8 yrs</p>
              <p className="text-xs text-muted-foreground mt-1">
                Company average
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Target className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Attrition Rate
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">8.2%</p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                -2.1% vs last year
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <MapPin className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Locations
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">4</p>
              <p className="text-xs text-muted-foreground mt-1">
                Active offices
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-pink-500/10 rounded-lg">
                  <Award className="h-5 w-5 text-pink-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Gender Balance
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">47%</p>
              <p className="text-xs text-muted-foreground mt-1">
                Female representation
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Headcount Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* By Department */}
          <Card className="border-border/40">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-500" />
                    Headcount by Department
                  </CardTitle>
                  <CardDescription>
                    Current employee distribution across departments
                  </CardDescription>
                </div>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {departmentHeadcountData.map((dept) => (
                  <div
                    key={dept.department}
                    className="flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">
                          {dept.department}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">
                            {dept.count}
                          </span>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] px-1.5 ${
                              dept.change.startsWith('+')
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
                            }`}
                          >
                            {dept.change}
                          </Badge>
                        </div>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${(dept.count / 145) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* By Location */}
          <Card className="border-border/40">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-purple-500" />
                    Headcount by Location
                  </CardTitle>
                  <CardDescription>
                    Employee distribution across office locations
                  </CardDescription>
                </div>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  count: {
                    label: 'Employees',
                  },
                }}
                className="h-[280px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={locationHeadcountData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ location, count }) => `${location}: ${count}`}
                      outerRadius={90}
                      dataKey="count"
                    >
                      {locationHeadcountData.map((entry, index) => (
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
                                  {payload[0].payload.location}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  Employees:{' '}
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
                  </RePieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Employment Type & Seniority */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Employment Type */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-emerald-500" />
                Employment Type Distribution
              </CardTitle>
              <CardDescription>
                Breakdown by employment contract type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {employmentTypeData.map((type) => (
                  <div key={type.type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{type.type}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{type.count}</span>
                        <span className="text-xs text-muted-foreground">
                          ({type.percentage}%)
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${type.percentage}%`,
                          backgroundColor: type.fill,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Seniority Distribution */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                Seniority Distribution
              </CardTitle>
              <CardDescription>
                Employee count by seniority level
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  count: {
                    label: 'Employees',
                    color: 'hsl(217, 91%, 60%)',
                  },
                }}
                className="h-[240px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={seniorityData} layout="vertical">
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis type="number" className="text-xs" />
                    <YAxis
                      dataKey="level"
                      type="category"
                      className="text-xs"
                      width={80}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="count"
                      fill="hsl(217, 91%, 60%)"
                      radius={[0, 8, 8, 0]}
                      name="Employees"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Demographics Dashboard */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Demographics Dashboard
            </CardTitle>
            <CardDescription>
              Age and gender distribution across the organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Age Distribution by Gender */}
              <div>
                <h4 className="text-sm font-semibold mb-4">
                  Age Distribution by Gender
                </h4>
                <ChartContainer
                  config={{
                    male: {
                      label: 'Male',
                      color: 'hsl(217, 91%, 60%)',
                    },
                    female: {
                      label: 'Female',
                      color: 'hsl(142, 76%, 65%)',
                    },
                  }}
                  className="h-[280px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ageDistributionData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="stroke-muted"
                      />
                      <XAxis dataKey="ageGroup" className="text-xs" />
                      <YAxis className="text-xs" />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Legend />
                      <Bar
                        dataKey="male"
                        fill="hsl(217, 91%, 60%)"
                        radius={[4, 4, 0, 0]}
                        name="Male"
                      />
                      <Bar
                        dataKey="female"
                        fill="hsl(142, 76%, 65%)"
                        radius={[4, 4, 0, 0]}
                        name="Female"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>

              {/* Gender Diversity by Department */}
              <div>
                <h4 className="text-sm font-semibold mb-4">
                  Gender Diversity by Department
                </h4>
                <ChartContainer
                  config={{
                    male: {
                      label: 'Male',
                      color: 'hsl(217, 91%, 60%)',
                    },
                    female: {
                      label: 'Female',
                      color: 'hsl(142, 76%, 65%)',
                    },
                  }}
                  className="h-[280px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={genderDiversityData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="stroke-muted"
                      />
                      <XAxis dataKey="department" className="text-xs" />
                      <YAxis className="text-xs" />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Legend />
                      <Bar
                        dataKey="male"
                        fill="hsl(217, 91%, 60%)"
                        radius={[4, 4, 0, 0]}
                        name="Male"
                        stackId="a"
                      />
                      <Bar
                        dataKey="female"
                        fill="hsl(142, 76%, 65%)"
                        radius={[4, 4, 0, 0]}
                        name="Female"
                        stackId="a"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tenure Analysis */}
        <Card className="border-border/40">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  Tenure Analysis & Attrition
                </CardTitle>
                <CardDescription>
                  Employee retention and attrition patterns by tenure
                </CardDescription>
              </div>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                count: {
                  label: 'Active Employees',
                  color: 'hsl(217, 91%, 60%)',
                },
                attrition: {
                  label: 'Attrition',
                  color: 'hsl(0, 84%, 60%)',
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tenureAnalysisData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis dataKey="range" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar
                    dataKey="count"
                    fill="hsl(217, 91%, 60%)"
                    radius={[4, 4, 0, 0]}
                    name="Active Employees"
                  />
                  <Bar
                    dataKey="attrition"
                    fill="hsl(0, 84%, 60%)"
                    radius={[4, 4, 0, 0]}
                    name="Attrition"
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

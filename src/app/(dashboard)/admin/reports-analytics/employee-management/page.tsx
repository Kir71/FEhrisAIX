// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Badge } from '@/components/ui/badge';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import {
//   Users,
//   Download,
//   Search,
//   Filter,
//   Calendar,
//   TrendingUp,
//   Clock,
//   FileText,
//   ArrowLeft,
//   ChevronRight,
//   BarChart3,
//   PieChart,
// } from 'lucide-react';
// import {
//   Bar,
//   BarChart,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   ResponsiveContainer,
//   Pie,
//   PieChart as RePieChart,
//   Cell,
//   Legend,
// } from 'recharts';
// import {
//   ChartContainer,
//   ChartTooltip,
//   ChartTooltipContent,
// } from '@/components/ui/chart';

// export default function EmployeeManagementReportsPage() {
//   const router = useRouter();
//   const [searchQuery, setSearchQuery] = useState('');
//   const [departmentFilter, setDepartmentFilter] = useState('all');
//   const [statusFilter, setStatusFilter] = useState('all');

//   // Employee Directory data
//   const employeeDirectory = [
//     {
//       id: 'EMP001',
//       name: 'John Doe',
//       department: 'Engineering',
//       position: 'Senior Developer',
//       status: 'Active',
//       joinDate: '2022-01-15',
//     },
//     {
//       id: 'EMP002',
//       name: 'Jane Smith',
//       department: 'HR',
//       position: 'HR Manager',
//       status: 'Active',
//       joinDate: '2021-06-20',
//     },
//     {
//       id: 'EMP003',
//       name: 'Mike Johnson',
//       department: 'Sales',
//       position: 'Sales Executive',
//       status: 'Active',
//       joinDate: '2023-03-10',
//     },
//     {
//       id: 'EMP004',
//       name: 'Sarah Wilson',
//       department: 'Finance',
//       position: 'Accountant',
//       status: 'On Leave',
//       joinDate: '2022-09-05',
//     },
//     {
//       id: 'EMP005',
//       name: 'Tom Brown',
//       department: 'Engineering',
//       position: 'DevOps Engineer',
//       status: 'Active',
//       joinDate: '2023-01-12',
//     },
//     {
//       id: 'EMP006',
//       name: 'Emily Davis',
//       department: 'Operations',
//       position: 'Operations Manager',
//       status: 'Active',
//       joinDate: '2021-11-30',
//     },
//   ];

//   // Leave Balance by Type data
//   const leaveBalanceData = [
//     { type: 'Annual Leave', total: 3850, used: 2420, remaining: 1430 },
//     { type: 'Sick Leave', total: 1540, used: 890, remaining: 650 },
//     { type: 'Casual Leave', total: 770, used: 520, remaining: 250 },
//     { type: 'Maternity/Paternity', total: 280, used: 140, remaining: 140 },
//   ];

//   // Leave Records by Type (Last 6 months)
//   const leaveRecordsData = [
//     { month: 'Jan', annual: 185, sick: 95, casual: 45, maternity: 15 },
//     { month: 'Feb', annual: 210, sick: 110, casual: 60, maternity: 20 },
//     { month: 'Mar', annual: 195, sick: 88, casual: 52, maternity: 18 },
//     { month: 'Apr', annual: 225, sick: 105, casual: 68, maternity: 25 },
//     { month: 'May', annual: 240, sick: 120, casual: 75, maternity: 22 },
//     { month: 'Jun', annual: 265, sick: 132, casual: 80, maternity: 28 },
//   ];

//   // Employee demographics by age
//   const ageDemographicsData = [
//     { ageGroup: '18-25', count: 45 },
//     { ageGroup: '26-35', count: 158 },
//     { ageGroup: '36-45', count: 112 },
//     { ageGroup: '46-55', count: 52 },
//     { ageGroup: '56+', count: 20 },
//   ];

//   // Employee tenure distribution
//   const tenureData = [
//     { name: '< 1 year', value: 87, fill: 'hsl(195, 100%, 85%)' }, // Light cyan
//     { name: '1-3 years', value: 145, fill: 'hsl(217, 91%, 60%)' }, // Medium blue
//     { name: '3-5 years', value: 98, fill: 'hsl(142, 76%, 65%)' }, // Light green
//     { name: '5+ years', value: 57, fill: 'hsl(145, 80%, 50%)' }, // Darker green
//   ];

//   // Department headcount
//   const departmentHeadcountData = [
//     { department: 'Engineering', headcount: 145, openPositions: 8 },
//     { department: 'Sales', headcount: 89, openPositions: 5 },
//     { department: 'Operations', headcount: 67, openPositions: 3 },
//     { department: 'HR', headcount: 48, openPositions: 2 },
//     { department: 'Finance', headcount: 38, openPositions: 1 },
//   ];

//   const filteredEmployees = employeeDirectory.filter((emp) => {
//     const matchesSearch =
//       emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       emp.id.toLowerCase().includes(searchQuery.toLowerCase());
//     const matchesDepartment =
//       departmentFilter === 'all' || emp.department === departmentFilter;
//     const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
//     return matchesSearch && matchesDepartment && matchesStatus;
//   });

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
//         <div className="px-6 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center space-x-4">
//               <Button variant="outline" size="sm" onClick={() => router.back()}>
//                 <ArrowLeft className="h-4 w-4 mr-2" />
//                 Back
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="p-6 space-y-6">
//         {/* Overview Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <Card className="border-border/40 bg-card/50 backdrop-blur">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="p-2 bg-blue-500/10 rounded-lg">
//                   <Users className="h-5 w-5 text-blue-500" />
//                 </div>
//                 <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
//                   Total Employees
//                 </p>
//               </div>
//               <p className="text-2xl font-bold text-foreground">387</p>
//               <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
//                 <TrendingUp className="h-3 w-3" />
//                 +8 this month
//               </p>
//             </CardContent>
//           </Card>

//           <Card className="border-border/40 bg-card/50 backdrop-blur">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="p-2 bg-emerald-500/10 rounded-lg">
//                   <Calendar className="h-5 w-5 text-emerald-500" />
//                 </div>
//                 <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
//                   Total Leave Days
//                 </p>
//               </div>
//               <p className="text-2xl font-bold text-foreground">6,440</p>
//               <p className="text-xs text-muted-foreground mt-1">
//                 Allocated this year
//               </p>
//             </CardContent>
//           </Card>

//           <Card className="border-border/40 bg-card/50 backdrop-blur">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="p-2 bg-amber-500/10 rounded-lg">
//                   <Clock className="h-5 w-5 text-amber-500" />
//                 </div>
//                 <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
//                   Leave Used
//                 </p>
//               </div>
//               <p className="text-2xl font-bold text-foreground">3,970</p>
//               <p className="text-xs text-muted-foreground mt-1">
//                 61.6% utilization
//               </p>
//             </CardContent>
//           </Card>

//           <Card className="border-border/40 bg-card/50 backdrop-blur">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="p-2 bg-purple-500/10 rounded-lg">
//                   <FileText className="h-5 w-5 text-purple-500" />
//                 </div>
//                 <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
//                   Avg Tenure
//                 </p>
//               </div>
//               <p className="text-2xl font-bold text-foreground">2.8 yrs</p>
//               <p className="text-xs text-muted-foreground mt-1">
//                 Company average
//               </p>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Employee Directory Report */}
//         <Card className="border-border/40">
//           <CardHeader>
//             <div className="flex items-center justify-between">
//               <div>
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <Users className="h-5 w-5 text-blue-500" />
//                   Employee Directory Report
//                 </CardTitle>
//                 <CardDescription>
//                   Comprehensive list of all employees with search and filter
//                   capabilities
//                 </CardDescription>
//               </div>
//               <Button size="sm" variant="outline">
//                 <Download className="h-4 w-4 mr-2" />
//                 Export CSV
//               </Button>
//             </div>
//           </CardHeader>
//           <CardContent className="space-y-4">
//             {/* Search and Filters */}
//             <div className="flex flex-col sm:flex-row gap-3">
//               <div className="relative flex-1">
//                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                 <Input
//                   placeholder="Search by name or employee ID..."
//                   className="pl-9"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                 />
//               </div>
//               <Select
//                 value={departmentFilter}
//                 onValueChange={setDepartmentFilter}
//               >
//                 <SelectTrigger className="w-full sm:w-[180px]">
//                   <Filter className="h-4 w-4 mr-2" />
//                   <SelectValue placeholder="Department" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Departments</SelectItem>
//                   <SelectItem value="Engineering">Engineering</SelectItem>
//                   <SelectItem value="HR">HR</SelectItem>
//                   <SelectItem value="Sales">Sales</SelectItem>
//                   <SelectItem value="Finance">Finance</SelectItem>
//                   <SelectItem value="Operations">Operations</SelectItem>
//                 </SelectContent>
//               </Select>
//               <Select value={statusFilter} onValueChange={setStatusFilter}>
//                 <SelectTrigger className="w-full sm:w-[180px]">
//                   <Filter className="h-4 w-4 mr-2" />
//                   <SelectValue placeholder="Status" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Status</SelectItem>
//                   <SelectItem value="Active">Active</SelectItem>
//                   <SelectItem value="On Leave">On Leave</SelectItem>
//                   <SelectItem value="Probation">Probation</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             {/* Employee Table */}
//             <div className="border rounded-lg">
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Employee ID</TableHead>
//                     <TableHead>Name</TableHead>
//                     <TableHead>Department</TableHead>
//                     <TableHead>Position</TableHead>
//                     <TableHead>Join Date</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead className="text-right">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {filteredEmployees.map((employee) => (
//                     <TableRow key={employee.id}>
//                       <TableCell className="font-medium">
//                         {employee.id}
//                       </TableCell>
//                       <TableCell>{employee.name}</TableCell>
//                       <TableCell>{employee.department}</TableCell>
//                       <TableCell>{employee.position}</TableCell>
//                       <TableCell>{employee.joinDate}</TableCell>
//                       <TableCell>
//                         <Badge
//                           variant={
//                             employee.status === 'Active'
//                               ? 'default'
//                               : 'secondary'
//                           }
//                           className={
//                             employee.status === 'Active'
//                               ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-400'
//                               : ''
//                           }
//                         >
//                           {employee.status}
//                         </Badge>
//                       </TableCell>
//                       <TableCell className="text-right">
//                         <Button variant="ghost" size="sm">
//                           View Details
//                           <ChevronRight className="h-4 w-4 ml-1" />
//                         </Button>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Demographics & Tenure Visualizations */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Age Demographics */}
//           <Card className="border-border/40">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <BarChart3 className="h-5 w-5 text-purple-500" />
//                 Employee Demographics (Age)
//               </CardTitle>
//               <CardDescription>
//                 Distribution of employees by age group
//               </CardDescription>
//             </CardHeader>
//             <CardContent>
//               <ChartContainer
//                 config={{
//                   count: {
//                     label: 'Employees',
//                     color: 'hsl(217, 91%, 60%)',
//                   },
//                 }}
//                 className="h-[300px]"
//               >
//                 <ResponsiveContainer width="100%" height="100%">
//                   <BarChart data={ageDemographicsData}>
//                     <CartesianGrid
//                       strokeDasharray="3 3"
//                       className="stroke-muted"
//                     />
//                     <XAxis dataKey="ageGroup" className="text-xs" />
//                     <YAxis className="text-xs" />
//                     <ChartTooltip content={<ChartTooltipContent />} />
//                     <Bar
//                       dataKey="count"
//                       fill="hsl(217, 91%, 60%)"
//                       radius={[8, 8, 0, 0]}
//                       name="Employees"
//                     />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </ChartContainer>
//             </CardContent>
//           </Card>

//           {/* Tenure Distribution */}
//           <Card className="border-border/40">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <PieChart className="h-5 w-5 text-blue-500" />
//                 Employee Tenure Distribution
//               </CardTitle>
//               <CardDescription>
//                 Breakdown of employees by years of service
//               </CardDescription>
//             </CardHeader>
//             <CardContent>
//               <ChartContainer
//                 config={{
//                   value: {
//                     label: 'Employees',
//                   },
//                 }}
//                 className="h-[300px]"
//               >
//                 <ResponsiveContainer width="100%" height="100%">
//                   <RePieChart>
//                     <Pie
//                       data={tenureData}
//                       cx="50%"
//                       cy="50%"
//                       labelLine={false}
//                       label={({ name, percent }) =>
//                         `${name}: ${(percent * 100).toFixed(0)}%`
//                       }
//                       outerRadius={100}
//                       dataKey="value"
//                     >
//                       {tenureData.map((entry, index) => (
//                         <Cell key={`cell-${index}`} fill={entry.fill} />
//                       ))}
//                     </Pie>
//                     <ChartTooltip
//                       content={({ active, payload }) => {
//                         if (active && payload && payload.length) {
//                           return (
//                             <div className="rounded-lg border bg-background p-2 shadow-sm">
//                               <div className="grid gap-2">
//                                 <span className="text-sm font-semibold">
//                                   {payload[0].name}
//                                 </span>
//                                 <span className="text-sm text-muted-foreground">
//                                   Employees:{' '}
//                                   <span className="font-bold">
//                                     {payload[0].value}
//                                   </span>
//                                 </span>
//                               </div>
//                             </div>
//                           );
//                         }
//                         return null;
//                       }}
//                     />
//                     <Legend />
//                   </RePieChart>
//                 </ResponsiveContainer>
//               </ChartContainer>
//             </CardContent>
//           </Card>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Department Headcount */}
//           <Card className="border-border/40">
//             <CardHeader>
//               <div className="flex items-center justify-between">
//                 <div>
//                   <CardTitle className="text-lg flex items-center gap-2">
//                     <BarChart3 className="h-5 w-5 text-emerald-500" />
//                     Department Headcount & Open Positions
//                   </CardTitle>
//                   <CardDescription>
//                     Current employee count and hiring needs by department
//                   </CardDescription>
//                 </div>
//                 <Button size="sm" variant="outline">
//                   <Download className="h-4 w-4 mr-2" />
//                   Export Report
//                 </Button>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <ChartContainer
//                 config={{
//                   headcount: {
//                     label: 'Current Headcount',
//                     color: 'hsl(217, 91%, 60%)',
//                   },
//                   openPositions: {
//                     label: 'Open Positions',
//                     color: 'hsl(142, 76%, 65%)',
//                   },
//                 }}
//                 className="h-[300px]"
//               >
//                 <ResponsiveContainer width="100%" height="100%">
//                   <BarChart data={departmentHeadcountData}>
//                     <CartesianGrid
//                       strokeDasharray="3 3"
//                       className="stroke-muted"
//                     />
//                     <XAxis dataKey="department" className="text-xs" />
//                     <YAxis className="text-xs" />
//                     <ChartTooltip content={<ChartTooltipContent />} />
//                     <Legend />
//                     <Bar
//                       dataKey="headcount"
//                       fill="hsl(217, 91%, 60%)"
//                       radius={[8, 8, 0, 0]}
//                       name="Current Headcount"
//                     />
//                     <Bar
//                       dataKey="openPositions"
//                       fill="hsl(142, 76%, 65%)"
//                       radius={[8, 8, 0, 0]}
//                       name="Open Positions"
//                     />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </ChartContainer>
//             </CardContent>
//           </Card>

//           {/* Leave Record Reports */}
//           <Card className="border-border/40">
//             <CardHeader>
//               <div className="flex items-center justify-between">
//                 <div>
//                   <CardTitle className="text-lg flex items-center gap-2">
//                     <FileText className="h-5 w-5 text-blue-500" />
//                     Employee Leave Record Reports (By Leave Type)
//                   </CardTitle>
//                   <CardDescription>
//                     Historical leave usage trends over the last 6 months
//                   </CardDescription>
//                 </div>
//                 <Button size="sm" variant="outline">
//                   <Download className="h-4 w-4 mr-2" />
//                   Export Report
//                 </Button>
//               </div>
//             </CardHeader>
//             <CardContent>
//               <ChartContainer
//                 config={{
//                   annual: {
//                     label: 'Annual Leave',
//                     color: 'hsl(195, 100%, 85%)',
//                   },
//                   sick: {
//                     label: 'Sick Leave',
//                     color: 'hsl(217, 91%, 60%)',
//                   },
//                   casual: {
//                     label: 'Casual Leave',
//                     color: 'hsl(142, 76%, 65%)',
//                   },
//                   maternity: {
//                     label: 'Maternity/Paternity',
//                     color: 'hsl(145, 80%, 50%)',
//                   },
//                 }}
//                 className="h-[350px]"
//               >
//                 <ResponsiveContainer width="100%" height="100%">
//                   <BarChart data={leaveRecordsData}>
//                     <CartesianGrid
//                       strokeDasharray="3 3"
//                       className="stroke-muted"
//                     />
//                     <XAxis dataKey="month" className="text-xs" />
//                     <YAxis className="text-xs" />
//                     <ChartTooltip content={<ChartTooltipContent />} />
//                     <Legend />
//                     <Bar
//                       dataKey="annual"
//                       fill="hsl(195, 100%, 85%)"
//                       radius={[4, 4, 0, 0]}
//                       name="Annual Leave"
//                       stackId="a"
//                     />
//                     <Bar
//                       dataKey="sick"
//                       fill="hsl(217, 91%, 60%)"
//                       radius={[4, 4, 0, 0]}
//                       name="Sick Leave"
//                       stackId="a"
//                     />
//                     <Bar
//                       dataKey="casual"
//                       fill="hsl(142, 76%, 65%)"
//                       radius={[4, 4, 0, 0]}
//                       name="Casual Leave"
//                       stackId="a"
//                     />
//                     <Bar
//                       dataKey="maternity"
//                       fill="hsl(145, 80%, 50%)"
//                       radius={[4, 4, 0, 0]}
//                       name="Maternity/Paternity"
//                       stackId="a"
//                     />
//                   </BarChart>
//                 </ResponsiveContainer>
//               </ChartContainer>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, CalendarIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
  Line,
  ComposedChart
} from 'recharts';
import { cn } from '@/lib/utils';

type SubTab = 'details' | 'leave' | 'tax' | 'discipline';

export default function EmploymentReportPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('summary');
  const [subTab, setSubTab] = useState<SubTab>('details');

  // --- Mock Data ---
  const branchSummaryData = [
    { branch: 'HQ', active: 45, newlyJoin: 5, resigned: 2, turnover: '4.4%', discipline: '0%' },
    { branch: 'Branch A', active: 32, newlyJoin: 3, resigned: 1, turnover: '3.1%', discipline: '2%' },
    { branch: 'Branch B', active: 28, newlyJoin: 2, resigned: 0, turnover: '0%', discipline: '1%' },
    { branch: 'Branch C', active: 50, newlyJoin: 8, resigned: 3, turnover: '6.0%', discipline: '0%' },
    { branch: 'Branch D', active: 15, newlyJoin: 1, resigned: 1, turnover: '6.6%', discipline: '0%' },
  ];

  const intakeData = [
    { month: 'Jan', currentYear: 20, previousYear: 15 },
    { month: 'Feb', currentYear: 25, previousYear: 18 },
    { month: 'Mar', currentYear: 30, previousYear: 22 },
    { month: 'Apr', currentYear: 28, previousYear: 25 },
    { month: 'May', currentYear: 35, previousYear: 28 },
    { month: 'Jun', currentYear: 40, previousYear: 30 },
    { month: 'Jul', currentYear: 38, previousYear: 32 },
    { month: 'Aug', currentYear: 45, previousYear: 35 },
    { month: 'Sep', currentYear: 50, previousYear: 38 },
    { month: 'Oct', currentYear: 55, previousYear: 42 },
    { month: 'Nov', currentYear: 60, previousYear: 45 },
    { month: 'Dec', currentYear: 65, previousYear: 48 },
  ];

  // Helper for Sub-tab styling
  const getSubTabClass = (tab: SubTab) => 
    cn(
      "flex-1 py-2 px-4 rounded-md border-2 transition-all font-semibold text-sm",
      subTab === tab 
        ? "bg-[#FF7F50] border-[#FF7F50] text-white shadow-sm" 
        : "bg-white border-[#FF7F50] text-[#FF7F50] hover:bg-orange-50"
    );

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <h1 className="text-xl font-bold text-slate-800">Employment Report</h1>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-slate-100 p-1 border">
            <TabsTrigger value="summary" className="px-8 data-[state=active]:bg-[#006684] data-[state=active]:text-white">
              Summary
            </TabsTrigger>
            <TabsTrigger value="listing" className="px-8 data-[state=active]:bg-[#006684] data-[state=active]:text-white border-l">
              Listing
            </TabsTrigger>
          </TabsList>

          {/* --- SUMMARY CONTENT --- */}
          <TabsContent value="summary" className="mt-4">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Summary Section</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="mb-6 w-64">
                  <Select defaultValue="2026">
                    <SelectTrigger className="bg-white"><SelectValue placeholder="Select Year" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2026">2026</SelectItem>
                      <SelectItem value="2025">2025</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                  <div className="xl:col-span-5">
                    <div className="rounded-md border border-slate-200 overflow-hidden">
                      <Table>
                        <TableHeader className="bg-[#006684]">
                          <TableRow className="hover:bg-[#006684]">
                            <TableHead className="text-white border-r border-white/20">Branch</TableHead>
                            <TableHead className="text-white text-center border-r border-white/20">Total Active</TableHead>
                            <TableHead className="text-white text-center border-r border-white/20">Total Newly Join</TableHead>
                            <TableHead className="text-white text-center border-r border-white/20">Total Resigned</TableHead>
                            <TableHead className="text-white text-center">Turnover %</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {branchSummaryData.map((row, i) => (
                            <TableRow key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                              <TableCell className="font-medium border-r">{row.branch}</TableCell>
                              <TableCell className="text-center border-r">{row.active}</TableCell>
                              <TableCell className="text-center border-r">{row.newlyJoin}</TableCell>
                              <TableCell className="text-center border-r">{row.resigned}</TableCell>
                              <TableCell className="text-center">{row.turnover}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  <div className="xl:col-span-7 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-semibold mb-6 text-slate-600">Monthly Employees Intake</h3>
                    <div className="h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={intakeData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} />
                          <YAxis axisLine={false} tickLine={false} fontSize={12} />
                          <Tooltip />
                          <Legend verticalAlign="top" align="right" />
                          <Bar dataKey="currentYear" name="Current Year" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                          <Line type="monotone" dataKey="previousYear" name="Previous Year" stroke="#94a3b8" strokeWidth={2} dot={false} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* --- LISTING CONTENT --- */}
          <TabsContent value="listing" className="mt-4">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold text-slate-700">Listing Section</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Employee No</Label>
                    <Input placeholder="Enter Employee No" className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Status</Label>
                    <Select defaultValue="all">
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="all">All Status</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Date Filter</Label>
                    <Select defaultValue="custom">
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="custom">Custom Range</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="relative">
                    <Input placeholder="Select Date Range" className="h-9 pr-10" />
                    <CalendarIcon className="absolute right-3 top-2 h-5 w-5 text-slate-400" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Branch</Label>
                    <Select defaultValue="all">
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="all">All Branch</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Division</Label>
                    <Select defaultValue="all">
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="all">All Division</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Department</Label>
                    <Select defaultValue="all">
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="all">All Department</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button className="h-9 px-6 bg-black text-white hover:bg-slate-800">Search</Button>
                    <Button className="h-9 px-4 bg-black text-white hover:bg-slate-800">Download to Excel</Button>
                  </div>
                </div>

                {/* Sub-Tabs Navigation */}
                <div className="flex flex-wrap gap-3 pt-4 border-t">
                  <button onClick={() => setSubTab('details')} className={getSubTabClass('details')}>Employee Details</button>
                  <button onClick={() => setSubTab('leave')} className={getSubTabClass('leave')}>Leave Entitlement</button>
                  <button onClick={() => setSubTab('tax')} className={getSubTabClass('tax')}>Income Tax</button>
                  <button onClick={() => setSubTab('discipline')} className={getSubTabClass('discipline')}>Discipline</button>
                </div>

                {/* Table Area */}
                <div className="rounded-md border border-orange-200 bg-[#FFF5F0]/30 p-1 overflow-x">
                  <div className="bg-white rounded-sm">
                    <h3 className="p-3 font-bold text-slate-800 border-b">List of Employees</h3>
                      <div className="overflow-x-auto w-full">
                      <Table className="min-w-[1200px]">
                        <TableHeader className="bg-[#FDE2D4]">
                          <TableRow>
                            {subTab === 'details' && (
                              <>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Emp Id/Initial</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">First Name</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Last Name</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">NRIC</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Religion</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">DOB</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Job Title</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Branch</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Department</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Division</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Joined Date</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Resigned Date</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Marital Status</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Spouse Name</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Spouse NRIC / Passport No</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Spouse Working Status</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Spouse Company</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Spouse Income Tax</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children below 18</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children above and 18 (SPM)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children above and 18 (Cert)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children above and 18 (Diploma/Degree)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Graduated Children</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children - Dependent</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children more or equal to 18 (SPM) - Dependent</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children more or equal 18 (Cert) - Dependant</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Children more or equal 18 (Diploma/Degree) - Dependant</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">No of Graduated Children -  Dependant</TableHead>
                              </>
                            )}
                            {subTab === 'leave' && (
                              <>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Emp Id/Initial</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">First Name</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Last Name</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">NRIC</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Religion</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">DOB</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Job Title</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Branch</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Department</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Division</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Joined Date</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Confirmed Date</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Resigned Date</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Marital Status</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Year od Service</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Ranking</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Annual (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Medical (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Hospitalization (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Compassionate (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Marriage (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Hajj (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Paternity (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Maternity (used / entitlement)</TableHead>
                                <TableHead className="!text-black !font-bold border border-black align-middle text-center">Meeting/Seminar (used / entitlement)</TableHead>
                              </>
                            )}
                            {subTab === 'tax' && (
                            <>
                              {/* ROW 1 - Main headers with colspan */}
                              <TableRow>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">No</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">Nama Pekerja</TableHead>
                                <TableHead colSpan={3} className="!text-black !font-bold border border-black text-center">Status Perkahwinan</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">Bilangan Anak</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center bg-green-100">Bil. Anak (Bawah 18 Tahun)</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center bg-green-100">Bil. Anak (18 Thn & Ke Atas - Sijil / Matrik)</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center bg-green-100">Bil. Anak (18 Thn & Ke Atas - Diploma / Ijazah)</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center bg-green-100">Bil. Anak (OKU)</TableHead>
                                <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center bg-green-100">Bil. Anak (Tamat Belajar)</TableHead>
                                <TableHead colSpan={2} className="!text-black !font-bold border border-black text-center">Anak 1</TableHead>
                                <TableHead colSpan={2} className="!text-black !font-bold border border-black text-center">Anak 2</TableHead>
                                <TableHead colSpan={2} className="!text-black !font-bold border border-black text-center">Anak 3</TableHead>
                                <TableHead colSpan={2} className="!text-black !font-bold border border-black text-center">Anak 4</TableHead>
                                <TableHead colSpan={2} className="!text-black !font-bold border border-black text-center">Anak 5</TableHead>
                              </TableRow>

                              {/* ROW 2 - Sub headers */}
                              <TableRow>
                                {/* Status Perkahwinan sub-columns */}
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Bujang</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Berkahwin, Pasangan Tidak Bekerja</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Berkahwin, Pasangan Bekerja / Bercerai / Kematian</TableHead>

                                {/* Anak 1 sub-columns */}
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Nama</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">No. KP</TableHead>
                                {/* Anak 2 sub-columns */}
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Nama</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">No. KP</TableHead>
                                {/* Anak 3 sub-columns */}
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Nama</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">No. KP</TableHead>

                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Nama</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">No. KP</TableHead>

                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">Nama</TableHead>
                                <TableHead className="!text-black !font-bold border border-black text-center text-xs">No. KP</TableHead>
                              </TableRow>
                            </>
                          )}
                            {subTab === 'discipline' && (
                              <>
                                {/* ROW 1 - Main headers */}
                                <TableRow>
                                  <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">Emp Id/Initial</TableHead>
                                  <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">First Name</TableHead>
                                  <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">Last Name</TableHead>
                                  <TableHead rowSpan={2} className="!text-black !font-bold border border-black align-middle text-center">Year</TableHead>

                                  {/* Month headers - each spans multiple sub-columns */}
                                  {['January','February','March','April','May','June','July','August','September','October','November','December'].map((month) => (
                                    <TableHead
                                      key={month}
                                      colSpan={4}
                                      className="!text-black !font-bold border border-black text-center bg-[#FDE2D4]"
                                    >
                                      {month}
                                    </TableHead>
                                  ))}
                                </TableRow>

                                {/* ROW 2 - Sub headers for each month */}
                                <TableRow>
                                  {Array(12).fill(null).map((_, i) => (
                                    <>
                                      <TableHead key={`w${i}`} className="!text-black !font-bold border border-black text-center text-[10px]">W1</TableHead>
                                      <TableHead key={`x${i}`} className="!text-black !font-bold border border-black text-center text-[10px]">W2</TableHead>
                                      <TableHead key={`y${i}`} className="!text-black !font-bold border border-black text-center text-[10px]">W3</TableHead>
                                      <TableHead key={`z${i}`} className="!text-black !font-bold border border-black text-center text-[10px]">W4</TableHead>
                                    </>
                                  ))}
                                </TableRow>
                              </>
                            )}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow>
                            <TableCell colSpan={10} className="text-center py-10 text-slate-400">
                              Perform a search to display employee records.
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
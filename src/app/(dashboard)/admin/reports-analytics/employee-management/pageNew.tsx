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
                <div className="rounded-md border border-orange-200 bg-[#FFF5F0]/30 p-1">
                  <div className="bg-white rounded-sm overflow-x-auto">
                    <h3 className="p-3 font-bold text-slate-800 border-b">List of Employees</h3>
                    <Table className="min-w-[1200px]">
                      <TableHeader className="bg-[#FDE2D4]">
                        <TableRow>
                          {subTab === 'details' && (
                            <>
                              <TableHead className="text-black font-bold">Emp Id/Initial</TableHead>
                              <TableHead className="text-black font-bold">First Name</TableHead>
                              <TableHead className="text-black font-bold">Last Name</TableHead>
                              <TableHead className="text-black font-bold">NRIC</TableHead>
                              <TableHead className="text-black font-bold">Religion</TableHead>
                              <TableHead className="text-black font-bold">DOB</TableHead>
                              <TableHead className="text-black font-bold">Job Title</TableHead>
                              <TableHead className="text-black font-bold">Branch</TableHead>
                              <TableHead className="text-black font-bold">Department</TableHead>
                              <TableHead className="text-black font-bold">Division</TableHead>
                              <TableHead className="text-black font-bold">Joined Date</TableHead>
                              <TableHead className="text-black font-bold">Resigned Date</TableHead>
                              <TableHead className="text-black font-bold">Marital Status</TableHead>
                              <TableHead className="text-black font-bold">Spouse Name</TableHead>
                              <TableHead className="text-black font-bold">Spouse NRIC / Passport No</TableHead>
                              <TableHead className="text-black font-bold">Spouse Working Status</TableHead>
                              <TableHead className="text-black font-bold">Spouse Company</TableHead>
                              <TableHead className="text-black font-bold">Spouse Income Tax</TableHead>
                              <TableHead className="text-black font-bold">No of Children below 18</TableHead>
                              <TableHead className="text-black font-bold">No of Children above and 18 (SPM)</TableHead>
                              <TableHead className="text-black font-bold">No of Children above and 18 (Cert)</TableHead>
                              <TableHead className="text-black font-bold">No of Children above and 18 (Diploma/Degree)</TableHead>
                              <TableHead className="text-black font-bold">No of Graduated Children</TableHead>
                              <TableHead className="text-black font-bold">No of Children - Dependent</TableHead>
                              <TableHead className="text-black font-bold">No of Children more or equal to 18 (SPM) - Dependent</TableHead>
                              <TableHead className="text-black font-bold">No of Children more or equal 18 (Cert) - Dependant</TableHead>
                              <TableHead className="text-black font-bold">No of Children more or equal 18 (Diploma/Degree) - Dependant</TableHead>
                              <TableHead className="text-black font-bold">No of Graduated Children -  Dependant</TableHead>
                            </>
                          )}
                          {subTab === 'leave' && (
                            <>
                              <TableHead className="text-black font-bold">Emp ID</TableHead>
                              <TableHead className="text-black font-bold">Full Name</TableHead>
                              <TableHead className="text-black font-bold">Annual (Used/Entitlement)</TableHead>
                              <TableHead className="text-black font-bold">Medical (Used/Entitlement)</TableHead>
                            </>
                          )}
                          {subTab === 'tax' && (
                            <>
                              <TableHead className="text-black font-bold">No</TableHead>
                              <TableHead className="text-black font-bold">Nama Pekerja</TableHead>
                              <TableHead className="text-black font-bold">Status Perkahwinan</TableHead>
                              <TableHead className="text-black font-bold">Bilangan Anak</TableHead>
                            </>
                          )}
                          {subTab === 'discipline' && (
                            <>
                              <TableHead className="text-black font-bold">Emp ID</TableHead>
                              <TableHead className="text-black font-bold">Name</TableHead>
                              <TableHead className="text-black font-bold text-center">Jan - Dec Activity</TableHead>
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
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
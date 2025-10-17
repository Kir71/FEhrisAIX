import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Clock,
  Loader2,
  AlertCircle,
  LogIn,
  LogOut,
  MapPin,
  Fingerprint,
  User,
  IdCard,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAttendanceStore } from '@/lib/stores/employee/attendance-store';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AttendanceTabProps {
  employeeNo: string;
}

export function AttendanceTab({ employeeNo }: AttendanceTabProps) {
  const { attendanceData, loading, error, getEmployeeAttendance } =
    useAttendanceStore();
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    if (employeeNo) {
      getEmployeeAttendance(employeeNo);
    }
  }, [employeeNo]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    if (timeString && timeString.includes(':') && !timeString.includes(' ')) {
      return timeString.substring(0, 5);
    }
    const time = timeString.split(' ')[1];
    return time ? time.substring(0, 5) : 'N/A';
  };

  const getDayOfWeek = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { weekday: 'short' });
  };

  const getMonthYear = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      '0'
    )}`;
  };

  const formatMonthYear = (monthYearString: string) => {
    const [year, month] = monthYearString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  };

  // Convert object to array if needed
  const dailyAttendanceArray = attendanceData?.daily_attendance
    ? Array.isArray(attendanceData.daily_attendance)
      ? attendanceData.daily_attendance
      : Object.values(attendanceData.daily_attendance).sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
    : [];

  // Group records by month and get statistics
  const monthlyData = useMemo(() => {
    const grouped: Record<string, typeof dailyAttendanceArray> = {};

    dailyAttendanceArray.forEach((record) => {
      const monthYear = getMonthYear(record.date);
      if (!grouped[monthYear]) {
        grouped[monthYear] = [];
      }
      grouped[monthYear].push(record);
    });

    // Sort months in descending order (newest first)
    const sortedMonths = Object.keys(grouped).sort((a, b) =>
      b.localeCompare(a)
    );

    return {
      grouped,
      months: sortedMonths,
      statistics: sortedMonths.reduce((acc, month) => {
        const records = grouped[month];
        const totalPunches = records.reduce(
          (sum, r) => sum + r.total_punches,
          0
        );
        acc[month] = {
          daysCount: records.length,
          totalPunches,
        };
        return acc;
      }, {} as Record<string, { daysCount: number; totalPunches: number }>),
    };
  }, [dailyAttendanceArray]);

  // Set initial selected month to current month or most recent month with data
  useEffect(() => {
    if (monthlyData.months.length > 0 && !selectedMonth) {
      const currentMonthYear = getMonthYear(new Date().toISOString());
      const hasCurrentMonth = monthlyData.months.includes(currentMonthYear);
      setSelectedMonth(
        hasCurrentMonth ? currentMonthYear : monthlyData.months[0]
      );
    }
  }, [monthlyData.months, selectedMonth]);

  // Get current month's records
  const currentMonthRecords = selectedMonth
    ? monthlyData.grouped[selectedMonth] || []
    : [];

  // Navigation functions
  const goToPreviousMonth = () => {
    const currentIndex = monthlyData.months.indexOf(selectedMonth);
    if (currentIndex < monthlyData.months.length - 1) {
      setSelectedMonth(monthlyData.months[currentIndex + 1]);
    }
  };

  const goToNextMonth = () => {
    const currentIndex = monthlyData.months.indexOf(selectedMonth);
    if (currentIndex > 0) {
      setSelectedMonth(monthlyData.months[currentIndex - 1]);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
          <p className="text-muted-foreground">Loading attendance records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Attendance Summary -{' '}
            {attendanceData?.year || new Date().getFullYear()}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {attendanceData && (
            <>
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="secondary" className="text-sm">
                  {attendanceData.period}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>Employee Name</span>
                  </div>
                  <p className="font-medium">{attendanceData.first_name}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <IdCard className="h-4 w-4" />
                    <span>Employee No</span>
                  </div>
                  <p className="font-medium">{attendanceData.employee_no}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Date Range</p>
                  <p className="font-medium text-sm">
                    {formatDate(attendanceData.dateRange.startDate)}
                  </p>
                  <p className="font-medium text-sm">
                    {formatDate(attendanceData.dateRange.endDate)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Days</p>
                  <p className="font-medium text-2xl">
                    {attendanceData.total_days}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    of {attendanceData.dateRange.daysInRange} days
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Punches</p>
                  <p className="font-medium text-2xl">
                    {attendanceData.total_records}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Attendance ID: {attendanceData.attendance_id}
                  </p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Monthly Records Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Daily Attendance Records
            </CardTitle>

            {monthlyData.months.length > 0 && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToPreviousMonth}
                  disabled={
                    monthlyData.months.indexOf(selectedMonth) ===
                    monthlyData.months.length - 1
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent>
                    {monthlyData.months.map((month) => (
                      <SelectItem key={month} value={month}>
                        <div className="flex items-center justify-between gap-4">
                          <span>{formatMonthYear(month)}</span>
                          <Badge variant="secondary" className="text-xs">
                            {monthlyData.statistics[month].daysCount}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToNextMonth}
                  disabled={monthlyData.months.indexOf(selectedMonth) === 0}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {selectedMonth && currentMonthRecords.length > 0 ? (
            <>
              {/* Month Statistics */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {formatMonthYear(selectedMonth)}
                  </span>
                </div>
                <Badge variant="secondary">
                  {monthlyData.statistics[selectedMonth].daysCount} days
                </Badge>
                <Badge variant="outline">
                  {monthlyData.statistics[selectedMonth].totalPunches} punches
                </Badge>
              </div>

              {/* Records List - Compact Table View (Desktop) */}
              <div className="hidden md:block border rounded-lg overflow-hidden">
                {/* Table Header */}
                <div className="bg-muted/50 px-4 py-2 border-b">
                  <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground">
                    <div className="col-span-2">Date</div>
                    <div className="col-span-2">Check In</div>
                    <div className="col-span-2">Check Out</div>
                    <div className="col-span-2">Hours</div>
                    <div className="col-span-1">Punches</div>
                    <div className="col-span-2">Location</div>
                    <div className="col-span-1">Method</div>
                  </div>
                </div>

                {/* Table Body */}
                <div className="divide-y">
                  {currentMonthRecords.map((record, index) => (
                    <div
                      key={record.date || index}
                      className="px-4 py-2.5 hover:bg-accent/50 transition-colors"
                    >
                      <div className="grid grid-cols-12 gap-2 items-center text-sm">
                        {/* Date Column */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-2">
                            <div className="text-center">
                              <p className="text-lg font-semibold leading-none">
                                {new Date(record.date).getDate()}
                              </p>
                              <p className="text-[10px] text-muted-foreground uppercase leading-none mt-0.5">
                                {getDayOfWeek(record.date)}
                              </p>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatDate(record.date)
                                .split(' ')
                                .slice(0, 2)
                                .join(' ')}
                            </div>
                          </div>
                        </div>

                        {/* Check In Column */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-1.5">
                            <LogIn className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
                            <span className="font-medium">
                              {formatTime(
                                record.check_in.time ||
                                  record.check_in.punch_time
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Check Out Column */}
                        <div className="col-span-2">
                          {record.check_out ? (
                            <div className="flex items-center gap-1.5">
                              <LogOut className="h-3.5 w-3.5 text-red-600 flex-shrink-0" />
                              <span className="font-medium">
                                {formatTime(
                                  record.check_out.time ||
                                    record.check_out.punch_time
                                )}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </div>

                        {/* Hours Column */}
                        <div className="col-span-2">
                          {record.working_hours ? (
                            <Badge
                              variant="outline"
                              className="text-xs font-normal"
                            >
                              {record.working_hours}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </div>

                        {/* Punches Column */}
                        <div className="col-span-1">
                          <Badge
                            variant={
                              record.total_punches > 2 ? 'secondary' : 'outline'
                            }
                            className="text-xs font-normal"
                          >
                            {record.total_punches}
                          </Badge>
                        </div>

                        {/* Location Column */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                            <span className="text-xs text-muted-foreground truncate">
                              {record.check_in.terminal_alias}
                            </span>
                          </div>
                        </div>

                        {/* Method Column */}
                        <div className="col-span-1">
                          <div className="flex items-center gap-1">
                            <Fingerprint className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                            <span className="text-xs text-muted-foreground truncate">
                              {record.check_in.verify_type_display}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile Compact List View */}
              <div className="md:hidden space-y-2">
                {currentMonthRecords.map((record, index) => (
                  <div
                    key={record.date || index}
                    className="border rounded-lg p-3 hover:bg-accent/50 transition-colors"
                  >
                    {/* Date Header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="text-center">
                          <p className="text-xl font-bold leading-none">
                            {new Date(record.date).getDate()}
                          </p>
                          <p className="text-[10px] text-muted-foreground uppercase leading-none mt-0.5">
                            {getDayOfWeek(record.date)}
                          </p>
                        </div>
                        <div className="text-sm font-medium">
                          {formatDate(record.date)}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {record.working_hours && (
                          <Badge variant="outline" className="text-xs">
                            {record.working_hours}
                          </Badge>
                        )}
                        <Badge
                          variant={
                            record.total_punches > 2 ? 'secondary' : 'outline'
                          }
                          className="text-xs"
                        >
                          {record.total_punches}×
                        </Badge>
                      </div>
                    </div>

                    {/* Time Info */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1.5">
                        <LogIn className="h-3.5 w-3.5 text-green-600" />
                        <span className="font-medium">
                          {formatTime(
                            record.check_in.time || record.check_in.punch_time
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {record.check_out ? (
                          <>
                            <LogOut className="h-3.5 w-3.5 text-red-600" />
                            <span className="font-medium">
                              {formatTime(
                                record.check_out.time ||
                                  record.check_out.punch_time
                              )}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No check-out
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Location & Method */}
                    <div className="mt-2 pt-2 border-t flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">
                          {record.check_in.terminal_alias}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Fingerprint className="h-3 w-3" />
                        <span>{record.check_in.verify_type_display}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">
                {error
                  ? 'Failed to load attendance records'
                  : 'No attendance records found for the selected period'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

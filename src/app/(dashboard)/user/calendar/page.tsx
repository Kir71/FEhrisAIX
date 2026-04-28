'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  ChevronLeft,
  ChevronRight,
  CalendarIcon,
  ArrowLeft,
  User,
} from 'lucide-react';
import { useCalendarMaintenanceStore } from '@/lib/stores/hr/calendar-maintenance';
import { useStaffStatusStore } from '@/lib/stores/hr/staff-status';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import useAuthStore from '@/lib/stores/global/user';
import { useCelebrationsStore } from '@/lib/stores/hr/celebrations';
import { useBranchStore } from '@/lib/stores/hr/branch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useRoleStore } from '@/lib/stores/hr/roles';
import { formatDayType } from '@/components/utils/dayTypeFormat';

type EventType = 'leave' | 'holiday' | 'birthday' | 'anniversary';

interface CalendarEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  type: EventType;
  holidayType?: string;
  description?: string;
  leaveData?: {
    leave_application_id: number;
    employee_name: string;
    employee_no: string;
    img_url: string;
    department: string;
    leave_type: string;
    start_date: string;
    end_date: string;
    total_leave_days: string;
    leave_status_description: string;
    leave_status_type: string;
    backup_person_name: string | null;
    backup_person_no: string | null;
    day_type: string;
  };
  celebrationData?: {
    employee_no: string;
    name: string;
    img_url: string | null;
    job_title: string;
    department: string;
    age?: number;
    years?: number;
    date: string;
  };
}

export default function CalendarPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [filterBranch, setFilterBranch] = useState<boolean>(false);

  const { employeeRole } = useRoleStore();

  const { holidays, selectedHoliday, getAllHolidays, getHolidayById, loading } =
    useCalendarMaintenanceStore();
  const {
    staffStatus,
    getStaffStatus,
    loading: staffLoading,
  } = useStaffStatusStore();
  const { completeProfile, getEmployeeCompleteProfile } = useEmployeeStore();
  const { userDetails } = useAuthStore();
  const { celebrations, getCelebrationsByBranch } = useCelebrationsStore();
  const { branches, getAllBranches } = useBranchStore();

  useEffect(() => {
    getAllHolidays();
    getAllBranches();

    if (userDetails?.employee_id) {
      getEmployeeCompleteProfile(Number(userDetails.employee_id));
    }
  }, [
    getAllHolidays,
    getAllBranches,
    getEmployeeCompleteProfile,
    userDetails?.employee_id,
  ]);

  useEffect(() => {
    if (
      completeProfile?.employmentInfo?.branch_id &&
      selectedBranchId === null
    ) {
      setSelectedBranchId(completeProfile.employmentInfo.branch_id);
    }
  }, [completeProfile?.employmentInfo?.branch_id, selectedBranchId]);

  useEffect(() => {
    if (selectedBranchId) {
      getStaffStatus(selectedBranchId);
      getCelebrationsByBranch(selectedBranchId);
    }
  }, [selectedBranchId, getStaffStatus, getCelebrationsByBranch]);

  const holidayEvents: any[] = holidays.map((holiday) => ({
    id: holiday.id,
    title: holiday.holiday_name,
    date: holiday.holiday_date,
    time: 'All Day',
    type: 'holiday' as EventType,
    holidayType: holiday.holiday_type_id,
    description: holiday.description || undefined,
  }));

  const leaveEvents: CalendarEvent[] = [];
  if (staffStatus?.all_leaves) {
    staffStatus.all_leaves.forEach((leave) => {
      const startDate = new Date(leave.start_date);
      const endDate = new Date(leave.end_date);

      for (
        let date = new Date(startDate);
        date <= endDate;
        date.setDate(date.getDate() + 1)
      ) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;

        leaveEvents.push({
          id: leave.leave_application_id,
          title: `${leave.employee_name} - ${leave.leave_type}`,
          date: dateString,
          time: 'All Day',
          type: 'leave' as EventType,
          leaveData: {
            leave_application_id: leave.leave_application_id,
            employee_name: leave.employee_name,
            employee_no: leave.employee_no,
            img_url: leave.img_url,
            department: leave.department,
            leave_type: leave.leave_type,
            start_date: leave.start_date,
            end_date: leave.end_date,
            total_leave_days: leave.total_leave_days,
            leave_status_description: leave.leave_status_description,
            leave_status_type: leave.leave_status_type,
            backup_person_name: leave.backup_person_name,
            backup_person_no: leave.backup_person_no,
            day_type:leave.day_type,
          },
        });
      }
    });
  }

  const formatDateWithoutYear = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  // Birthday events
  const birthdayEvents: CalendarEvent[] = [];
  if (celebrations?.birthdays?.celebrations) {
    celebrations.birthdays.celebrations.forEach((birthday) => {
      const nextBirthday = new Date(birthday.next_birthday_date);
      const year = nextBirthday.getFullYear();
      const month = String(nextBirthday.getMonth() + 1).padStart(2, '0');
      const day = String(nextBirthday.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      birthdayEvents.push({
        id: birthday.id,
        title: `${birthday.first_name} ${birthday.last_name}`,
        date: dateString,
        time: 'Birthday',
        type: 'birthday' as EventType,
        celebrationData: {
          employee_no: birthday.employee_no,
          name: `${birthday.first_name} ${birthday.last_name}`,
          img_url: birthday.img_url,
          job_title: birthday.job_title,
          department: birthday.department_name,
          age: birthday.current_age,
          date: formatDateWithoutYear(birthday.next_birthday_date),
        },
      });
    });
  }

  // Anniversary events
  const anniversaryEvents: CalendarEvent[] = [];
  if (celebrations?.anniversaries?.celebrations) {
    celebrations.anniversaries.celebrations.forEach((anniversary) => {
      const nextAnniversary = new Date(anniversary.next_anniversary_date);
      const year = nextAnniversary.getFullYear();
      const month = String(nextAnniversary.getMonth() + 1).padStart(2, '0');
      const day = String(nextAnniversary.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      anniversaryEvents.push({
        id: anniversary.id,
        title: `${anniversary.first_name} ${anniversary.last_name}`,
        date: dateString,
        time: 'Anniversary',
        type: 'anniversary' as EventType,
        celebrationData: {
          employee_no: anniversary.employee_no,
          name: `${anniversary.first_name} ${anniversary.last_name}`,
          img_url: anniversary.img_url,
          job_title: anniversary.job_title,
          department: anniversary.department_name,
          years: anniversary.years_of_service,
          date: anniversary.next_anniversary_date,
        },
      });
    });
  }

  const events: CalendarEvent[] = [
    ...holidayEvents,
    ...leaveEvents,
    ...birthdayEvents,
    ...anniversaryEvents,
  ];

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek =
      firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

    const days = [];
    const prevMonthDays = new Date(year, month, 0).getDate();

    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonthDays - i),
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(year, month, i),
      });
    }

    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(year, month + 1, i),
      });
    }

    return days;
  };

  const getEventsForDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    return events.filter((event) => event.date === dateString);
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const handleEventClick = async (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsDialogOpen(true);
    if (event.type === 'holiday') {
      await getHolidayById(event.id);
    }
  };

  const handleBack = () => {
    router.push('/user');
  };

  useEffect(() => {
    if (
      employeeRole?.role_code === 'HR' ||
      employeeRole?.role_code === 'ADMIN'
    ) {
      setFilterBranch(true);
    } else {
      setFilterBranch(false);
    }
  }, [employeeRole]);

  const days = getDaysInMonth(currentDate);
  const today = new Date();

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleBack}
                className="hover:bg-muted/80 transition-colors bg-transparent"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h1>
              <p className="text-sm text-muted-foreground">
                View holidays and team leave schedules
              </p>
              {filterBranch ? (
                <div className="pt-2">
                  <label className="text-sm font-medium mb-1.5 block">
                    Filter by Branch
                  </label>
                  <Select
                    value={selectedBranchId?.toString()}
                    onValueChange={(value) =>
                      setSelectedBranchId(Number(value))
                    }
                  >
                    <SelectTrigger className="w-[250px]">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map((branch) => (
                        <SelectItem
                          key={branch.id}
                          value={branch.id.toString()}
                        >
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2 rounded-xl border bg-background/80 backdrop-blur-sm p-1.5 shadow-md">
              <Button
                variant="ghost"
                size="sm"
                className="h-9 w-9 p-0 hover:bg-primary/10 hover:text-primary transition-all"
                onClick={handlePrevMonth}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-4 text-sm font-medium"
              >
                {monthNames[currentDate.getMonth()].slice(0, 3)}{' '}
                {currentDate.getDate()}, {currentDate.getFullYear()}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 w-9 p-0 hover:bg-primary/10 hover:text-primary transition-all"
                onClick={handleNextMonth}
                aria-label="Next month"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <Card className="overflow-hidden shadow-lg border-muted/50">
            <div className="grid grid-cols-7 border-b bg-gradient-to-r from-muted/30 via-muted/50 to-muted/30">
              {daysOfWeek.map((day) => (
                <div
                  key={day}
                  className="border-r p-4 text-center text-sm font-semibold text-foreground/80 last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {days.map((dayInfo, index) => {
                const dayEvents = getEventsForDate(dayInfo.date);
                const isToday =
                  dayInfo.date.toDateString() === today.toDateString() &&
                  dayInfo.isCurrentMonth;

                return (
                  <div
                    key={index}
                    className={`min-h-[130px] border-b border-r p-3 last:border-r-0 transition-colors hover:bg-muted/30 ${!dayInfo.isCurrentMonth ? 'bg-muted/10' : 'bg-background'
                      } ${index >= days.length - 7 ? 'border-b-0' : ''}`}
                  >
                    <div
                      className={`mb-2 flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium transition-all ${isToday
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white font-bold shadow-md shadow-blue-500/30'
                          : ''
                        } ${!dayInfo.isCurrentMonth
                          ? 'text-muted-foreground/50'
                          : 'text-foreground'
                        }`}
                    >
                      {dayInfo.day}
                    </div>
                    <div
                      className={`space-y-1.5 ${dayEvents.length > 3
                          ? 'max-h-[85px] overflow-y-auto pr-1'
                          : ''
                        }`}
                    >
                      {dayEvents.map((event) => (
                        <button
                          key={`${event.type}-${event.id}-${event.date}`}
                          onClick={() => handleEventClick(event)}
                          className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-all hover:scale-[1.02] hover:shadow-md ${event.type === 'leave'
                              ? 'bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200 text-emerald-900 hover:from-emerald-100 hover:to-emerald-200 hover:shadow-emerald-200/50'
                              : event.type === 'birthday'
                                ? 'bg-gradient-to-r from-pink-50 to-pink-100 border border-pink-200 text-pink-900 hover:from-pink-100 hover:to-pink-200 hover:shadow-pink-200/50'
                                : event.type === 'anniversary'
                                  ? 'bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 text-amber-900 hover:from-amber-100 hover:to-amber-200 hover:shadow-amber-200/50'
                                  : 'bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 text-purple-900 hover:from-purple-100 hover:to-purple-200 hover:shadow-purple-200/50'
                            }`}
                        >
                          <div className="truncate font-semibold">
                            {event.title}
                          </div>
                          <div className="truncate text-[10px] opacity-75">
                            {event.time}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px] shadow-2xl">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {selectedEvent?.type === 'leave'
                ? selectedEvent.leaveData?.employee_name
                : selectedEvent?.type === 'birthday' ||
                  selectedEvent?.type === 'anniversary'
                  ? selectedEvent.celebrationData?.name
                  : selectedHoliday?.holiday_name || selectedEvent?.title}
            </DialogTitle>
            <DialogDescription className="text-base">
              {selectedEvent?.type === 'leave' && selectedEvent.leaveData ? (
                <span className="font-medium">
                  {new Date(
                    selectedEvent.leaveData.start_date
                  ).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  -{' '}
                  {new Date(
                    selectedEvent.leaveData.end_date
                  ).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  {''} ({formatDayType(selectedEvent.leaveData.day_type)})
                </span>
              ) : (
                selectedEvent?.date &&
                new Date(selectedEvent.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {(selectedEvent?.type === 'birthday' ||
              selectedEvent?.type === 'anniversary') &&
              selectedEvent.celebrationData ? (
              <>
                <div className="flex items-center gap-4 pb-4 border-b">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/20 ring-offset-2">
                    <AvatarImage
                      src={
                        selectedEvent.celebrationData.img_url ||
                        '/placeholder.svg'
                      }
                      alt={selectedEvent.celebrationData.name}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {`${selectedEvent.celebrationData.employee_no}`.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold text-lg">
                      {selectedEvent.celebrationData.name}
                    </p>
                    <p className="text-sm text-muted-foreground font-medium">
                      {selectedEvent.type === 'birthday'
                        ? 'Birthday'
                        : 'Work Anniversary'}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border bg-gradient-to-br from-muted/30 to-muted/50 p-5 shadow-sm">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-medium">
                        Job Title:
                      </span>
                      <span className="font-semibold">
                        {selectedEvent.celebrationData.job_title}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-medium">
                        Department:
                      </span>
                      <span className="font-semibold">
                        {selectedEvent.celebrationData.department}
                      </span>
                    </div>
                    {selectedEvent.type === 'birthday' &&
                      selectedEvent.celebrationData.age && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground font-medium">
                            Age:
                          </span>
                          <span className="font-semibold">
                            {selectedEvent.celebrationData.age} years
                          </span>
                        </div>
                      )}
                    {selectedEvent.type === 'anniversary' &&
                      selectedEvent.celebrationData.years && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground font-medium">
                            Years of Service:
                          </span>
                          <span className="font-semibold">
                            {selectedEvent.celebrationData.years} years
                          </span>
                        </div>
                      )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-medium">
                        {selectedEvent.type === 'birthday'
                          ? 'Birthday Date:'
                          : 'Anniversary Date:'}
                      </span>
                      <span className="font-semibold">
                        {formatDateWithoutYear(
                          new Date(
                            selectedEvent.celebrationData.date
                          ).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            ) : selectedEvent?.type === 'leave' && selectedEvent.leaveData ? (
              <>
                <div className="flex items-center gap-4 pb-4 border-b">
                  <Avatar className="h-14 w-14 ring-2 ring-emerald-500/20 ring-offset-2">
                    <AvatarImage
                      src={
                        selectedEvent.leaveData.img_url || '/placeholder.svg'
                      }
                      alt={selectedEvent.leaveData.employee_name}
                    />
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      <User className="h-7 w-7" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold text-lg">
                      {selectedEvent.leaveData.employee_name}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 shadow-md shadow-purple-500/30">
                    <CalendarIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-purple-900">
                      Time
                    </p>
                    <p className="text-sm text-purple-700 font-medium">
                      {selectedEvent?.time}
                    </p>
                  </div>
                </div>

                {selectedEvent?.type === 'holiday' && (
                  <div className="rounded-xl border bg-gradient-to-br from-muted/30 to-muted/50 p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="text-sm px-3 py-1 font-semibold"
                      >
                        {selectedHoliday?.holiday_type_description ||
                          selectedEvent.holidayType}
                      </Badge>
                      {selectedHoliday?.is_recurring && (
                        <Badge
                          variant="outline"
                          className="text-sm px-3 py-1 font-semibold"
                        >
                          Recurring
                        </Badge>
                      )}
                    </div>

                    {(selectedHoliday?.description ||
                      selectedEvent.description) && (
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                          {selectedHoliday?.description ||
                            selectedEvent.description}
                        </p>
                      )}

                    {selectedHoliday && (
                      <div className="space-y-3 border-t pt-4">
                        {selectedHoliday.state_name && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground font-medium">
                              State:
                            </span>
                            <span className="font-semibold">
                              {selectedHoliday.state_name}
                            </span>
                          </div>
                        )}
                        {selectedHoliday.branch_name && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground font-medium">
                              Branch:
                            </span>
                            <span className="font-semibold">
                              {selectedHoliday.branch_name}
                            </span>
                          </div>
                        )}
                        {selectedHoliday.scope && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground font-medium">
                              Scope:
                            </span>
                            <span className="font-semibold capitalize">
                              {selectedHoliday.scope}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="hover:bg-muted/80 transition-colors"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

'use client';

import { useRouter } from 'next/navigation';

import { useState } from 'react';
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
import {
  ChevronLeft,
  ChevronRight,
  CalendarIcon,
  ArrowLeft,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

type EventType = 'leave' | 'holiday';

interface CalendarEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  type: EventType;
  staffName?: string;
  department?: string;
  leaveType?: string;
  description?: string;
}

const events: CalendarEvent[] = [
  {
    id: 1,
    title: 'Sarah Johnson - Annual Leave',
    date: '2025-10-02',
    time: 'All Day',
    type: 'leave',
    staffName: 'Sarah Johnson',
    department: 'Engineering',
    leaveType: 'Annual Leave',
    description: 'Family vacation',
  },
  {
    id: 2,
    title: 'Michael Chen - Sick Leave',
    date: '2025-10-03',
    time: 'All Day',
    type: 'leave',
    staffName: 'Michael Chen',
    department: 'Marketing',
    leaveType: 'Sick Leave',
    description: 'Medical appointment',
  },
  {
    id: 3,
    title: 'Emily Davis - Annual Leave',
    date: '2025-10-07',
    time: 'All Day',
    type: 'leave',
    staffName: 'Emily Davis',
    department: 'Sales',
    leaveType: 'Annual Leave',
    description: 'Personal time off',
  },
  {
    id: 4,
    title: 'James Wilson - Emergency Leave',
    date: '2025-10-08',
    time: 'All Day',
    type: 'leave',
    staffName: 'James Wilson',
    department: 'Operations',
    leaveType: 'Emergency Leave',
    description: 'Family emergency',
  },
  {
    id: 5,
    title: 'National Holiday',
    date: '2025-10-10',
    time: 'All Day',
    type: 'holiday',
    description: 'Office closed for national holiday',
  },
  {
    id: 6,
    title: 'Lisa Anderson - Maternity Leave',
    date: '2025-10-13',
    time: 'All Day',
    type: 'leave',
    staffName: 'Lisa Anderson',
    department: 'HR',
    leaveType: 'Maternity Leave',
    description: 'Maternity leave period',
  },
  {
    id: 7,
    title: 'David Brown - Annual Leave',
    date: '2025-10-14',
    time: 'All Day',
    type: 'leave',
    staffName: 'David Brown',
    department: 'Finance',
    leaveType: 'Annual Leave',
    description: 'Extended weekend trip',
  },
  {
    id: 8,
    title: 'Sophie Martinez - Sick Leave',
    date: '2025-10-15',
    time: 'All Day',
    type: 'leave',
    staffName: 'Sophie Martinez',
    department: 'Engineering',
    leaveType: 'Sick Leave',
    description: 'Recovery period',
  },
  {
    id: 9,
    title: 'Robert Taylor - Annual Leave',
    date: '2025-10-16',
    time: 'All Day',
    type: 'leave',
    staffName: 'Robert Taylor',
    department: 'Customer Success',
    leaveType: 'Annual Leave',
    description: 'Vacation',
  },
  {
    id: 10,
    title: 'Jennifer Lee - Annual Leave',
    date: '2025-10-18',
    time: 'All Day',
    type: 'leave',
    staffName: 'Jennifer Lee',
    department: 'Marketing',
    leaveType: 'Annual Leave',
    description: 'Personal time',
  },
  {
    id: 11,
    title: 'Public Holiday',
    date: '2025-10-20',
    time: 'All Day',
    type: 'holiday',
    description: 'Office closed for public holiday',
  },
  {
    id: 12,
    title: 'Thomas White - Sick Leave',
    date: '2025-10-22',
    time: 'All Day',
    type: 'leave',
    staffName: 'Thomas White',
    department: 'Operations',
    leaveType: 'Sick Leave',
    description: 'Medical treatment',
  },
  {
    id: 13,
    title: 'Amanda Garcia - Annual Leave',
    date: '2025-10-23',
    time: 'All Day',
    type: 'leave',
    staffName: 'Amanda Garcia',
    department: 'Sales',
    leaveType: 'Annual Leave',
    description: 'Family time',
  },
  {
    id: 14,
    title: 'Christopher Moore - Annual Leave',
    date: '2025-10-25',
    time: 'All Day',
    type: 'leave',
    staffName: 'Christopher Moore',
    department: 'Engineering',
    leaveType: 'Annual Leave',
    description: 'Long weekend',
  },
];

export default function CalendarPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date(2025, 9, 21)); // October 21, 2025
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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

    // Previous month days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonthDays - i),
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(year, month, i),
      });
    }

    // Next month days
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
    const dateString = date.toISOString().split('T')[0];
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

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsDialogOpen(true);
  };

  const handleBack = () => {
    router.push('/user');
  };

  const days = getDaysInMonth(currentDate);
  const totalEvents = events.length;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h1>
            </div>

            <div className="flex items-center gap-1 rounded-lg border bg-background p-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={handlePrevMonth}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 px-3 text-sm">
                {monthNames[currentDate.getMonth()].slice(0, 3)}{' '}
                {currentDate.getDate()}, {currentDate.getFullYear()}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={handleNextMonth}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <Card className="overflow-hidden">
            <div className="grid grid-cols-7 border-b bg-muted/50">
              {daysOfWeek.map((day) => (
                <div
                  key={day}
                  className="border-r p-3 text-center text-sm font-medium last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {days.map((dayInfo, index) => {
                const dayEvents = getEventsForDate(dayInfo.date);
                const isToday =
                  dayInfo.date.toDateString() ===
                    new Date(2025, 9, 21).toDateString() &&
                  dayInfo.isCurrentMonth;

                return (
                  <div
                    key={index}
                    className={`min-h-[120px] border-b border-r p-2 last:border-r-0 ${
                      !dayInfo.isCurrentMonth ? 'bg-muted/20' : ''
                    } ${index >= days.length - 7 ? 'border-b-0' : ''}`}
                  >
                    <div
                      className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-sm ${
                        isToday
                          ? 'bg-primary text-primary-foreground font-semibold'
                          : ''
                      } ${
                        !dayInfo.isCurrentMonth ? 'text-muted-foreground' : ''
                      }`}
                    >
                      {dayInfo.day}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <button
                          key={event.id}
                          onClick={() => handleEventClick(event)}
                          className="w-full rounded border border-border bg-muted/50 px-2 py-1 text-left text-xs font-medium text-foreground transition-all hover:scale-105 hover:shadow-sm hover:bg-muted"
                        >
                          <div className="truncate">{event.title}</div>
                          <div className="truncate text-[10px] text-muted-foreground">
                            {event.time}
                          </div>
                        </button>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="px-2 text-xs text-muted-foreground">
                          +{dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Event Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectedEvent?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedEvent?.date &&
                new Date(selectedEvent.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <CalendarIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Time</p>
                <p className="text-sm text-muted-foreground">
                  {selectedEvent?.time}
                </p>
              </div>
            </div>

            {selectedEvent?.type === 'leave' && (
              <>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {selectedEvent.staffName
                        ?.split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {selectedEvent.staffName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedEvent.department}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border bg-muted/50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Leave Type</span>
                    <Badge variant="secondary">{selectedEvent.leaveType}</Badge>
                  </div>
                  {selectedEvent.description && (
                    <p className="text-sm text-muted-foreground">
                      {selectedEvent.description}
                    </p>
                  )}
                </div>
              </>
            )}

            {selectedEvent?.type === 'holiday' && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary">Public Holiday</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {selectedEvent.description}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

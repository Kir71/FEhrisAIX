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
import {
  ChevronLeft,
  ChevronRight,
  CalendarIcon,
  ArrowLeft,
} from 'lucide-react';
import { useCalendarMaintenanceStore } from '@/lib/stores/hr/calendar-maintenance';

type EventType = 'leave' | 'holiday';

interface CalendarEvent {
  id: number;
  title: string;
  date: string;
  time: string;
  type: EventType;
  holidayType?: string;
  description?: string;
}

export default function CalendarPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date()); // Use actual current date instead of hardcoded date
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { holidays, selectedHoliday, getAllHolidays, getHolidayById, loading } =
    useCalendarMaintenanceStore();

  useEffect(() => {
    getAllHolidays();
  }, [getAllHolidays]);

  const events: CalendarEvent[] = holidays.map((holiday) => ({
    id: holiday.id,
    title: holiday.holiday_name,
    date: holiday.holiday_date,
    time: 'All Day',
    type: 'holiday' as EventType,
    holidayType: holiday.holiday_type,
    description: holiday.description || undefined,
  }));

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
    // Format the date as YYYY-MM-DD in local timezone instead of using toISOString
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

  const days = getDaysInMonth(currentDate);
  const today = new Date(); // Store actual today's date for comparison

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
                  dayInfo.date.toDateString() === today.toDateString() &&
                  dayInfo.isCurrentMonth; // Compare with actual today's date instead of hardcoded date

                return (
                  <div
                    key={index}
                    className={`min-h-[120px] border-b border-r p-2 last:border-r-0 ${
                      !dayInfo.isCurrentMonth ? 'bg-muted/20' : ''
                    } ${index >= days.length - 7 ? 'border-b-0' : ''}`}
                  >
                    <div
                      className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-sm ${
                        isToday ? 'bg-blue-500 text-white font-semibold' : '' // Changed today indicator to blue color
                      } ${
                        !dayInfo.isCurrentMonth ? 'text-muted-foreground' : ''
                      }`}
                    >
                      {dayInfo.day}
                    </div>
                    <div
                      className={`space-y-1 ${
                        dayEvents.length > 3
                          ? 'max-h-[80px] overflow-y-auto pr-1'
                          : ''
                      }`}
                    >
                      {' '}
                      {dayEvents.map((event) => (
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
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectedHoliday?.holiday_name || selectedEvent?.title}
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

            {selectedEvent?.type === 'holiday' && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Badge variant="secondary">
                    {selectedHoliday?.holiday_type || selectedEvent.holidayType}
                  </Badge>
                  {selectedHoliday?.is_recurring && (
                    <Badge variant="outline">Recurring</Badge>
                  )}
                </div>

                {(selectedHoliday?.description ||
                  selectedEvent.description) && (
                  <p className="text-sm text-muted-foreground mb-3">
                    {selectedHoliday?.description || selectedEvent.description}
                  </p>
                )}

                {selectedHoliday && (
                  <div className="space-y-2 border-t pt-3">
                    {selectedHoliday.state_name && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">State:</span>
                        <span className="font-medium">
                          {selectedHoliday.state_name}
                        </span>
                      </div>
                    )}
                    {selectedHoliday.branch_name && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Branch:</span>
                        <span className="font-medium">
                          {selectedHoliday.branch_name}
                        </span>
                      </div>
                    )}
                    {selectedHoliday.scope && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Scope:</span>
                        <span className="font-medium capitalize">
                          {selectedHoliday.scope}
                        </span>
                      </div>
                    )}
                  </div>
                )}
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

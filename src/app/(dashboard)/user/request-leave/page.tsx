'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Calendar,
  Upload,
  Check,
  ChevronsUpDown,
} from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useLeaveApplicationStore } from '@/lib/stores/leave-applications/leave-applications-store';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import useAuthStore from '@/lib/stores/global/user';
import { toast } from 'sonner';

export default function LeaveRequestPage() {
  const router = useRouter();
  const { applyLeave, loading } = useLeaveApplicationStore();
  const {
    employees,
    completeProfile,
    getAllEmployees,
    getEmployeeCompleteProfile,
  } = useEmployeeStore();
  const { userDetails } = useAuthStore();

  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('');
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<number>(0);
  const [openLeaveType, setOpenLeaveType] = useState(false);
  const [openBackupPerson, setOpenBackupPerson] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [leaveAddress, setLeaveAddress] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [leaveDuration, setLeaveDuration] = useState<
    'full_day' | 'half_day_am' | 'half_day_pm'
  >('full_day');
  const [backupPersonId, setBackupPersonId] = useState<number>(0);
  const [backupPersonName, setBackupPersonName] = useState('');
  const [dayTypes, setDayTypes] = useState<string[]>([]);

  useEffect(() => {
    if (userDetails?.employee_id) {
      getAllEmployees();
      getEmployeeCompleteProfile(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getAllEmployees, getEmployeeCompleteProfile]);

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      // Create array of day types based on duration selection
      const types: string[] = [];
      for (let i = 0; i < diffDays; i++) {
        types.push(leaveDuration);
      }
      setDayTypes(types);
    } else {
      setDayTypes([]);
    }
  }, [startDate, endDate, leaveDuration]);

  const handleBack = () => {
    router.push('/user');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userDetails?.employee_id) {
      toast.error('Error', {
        description: 'Employee ID not found. Please log in again.',
      });
      return;
    }

    const payload = {
      employee_id: Number(userDetails.employee_id),
      leave_type_id: selectedLeaveTypeId,
      start_date: startDate,
      end_date: endDate,
      day_types: dayTypes,
      leave_reason: reason,
      leave_address: leaveAddress,
      ...(backupPersonId && { backup_person_id: backupPersonId }),
      ...(file && { attachment_url: 'https://example.com/attachment.pdf' }), // TODO: Implement file upload
    };

    const response = await applyLeave(payload);

    if (response.ok) {
      toast.success('Success', {
        description: 'Leave application submitted successfully',
      });
      // Reset form
      setSelectedLeaveType('');
      setSelectedLeaveTypeId(0);
      setStartDate('');
      setEndDate('');
      setReason('');
      setLeaveAddress('');
      setBackupPersonId(0);
      setBackupPersonName('');
      setFile(null);
      setLeaveDuration('full_day');

      // Redirect to leave status page
      router.push('/user/leave-status');
    } else {
      toast.error('Error', {
        description:
          response.data?.message || 'Failed to submit leave application',
      });
    }
  };

  const calculateDays = () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      if (leaveDuration === 'half_day_am' || leaveDuration === 'half_day_pm') {
        diffDays = diffDays * 0.5;
      }
      return diffDays;
    }
    return 0;
  };

  const leaveBalances =
    completeProfile?.leaveBalances?.[0]?.balances_array || [];

  const backupPersonOptions = employees.map((emp) => ({
    value: emp.id,
    label: `${emp.first_name} ${emp.last_name}`,
  }));

  const getAvailableBalance = () => {
    const selectedLeave = leaveBalances.find(
      (leave) => leave.leave_type_name === selectedLeaveType
    );
    return selectedLeave ? selectedLeave.balance_days : 0;
  };

  const approverName =
    completeProfile?.employmentInfo?.manager_name || 'Not assigned';

  return (
    <div className="min-h-screen bg-white">
      {/* Header with Back Button */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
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

      {/* Main Content */}
      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto">
          <Card className="p-4 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                <Label className="text-base font-semibold">
                  Select Leave Type *
                </Label>
                <Popover open={openLeaveType} onOpenChange={setOpenLeaveType}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openLeaveType}
                      className="w-full justify-between bg-transparent"
                    >
                      {selectedLeaveType || 'Select leave type'}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] p-0"
                    align="start"
                    side="bottom"
                  >
                    <Command>
                      <CommandInput placeholder="Search leave type..." />
                      <CommandList>
                        <CommandEmpty>No leave type found.</CommandEmpty>
                        <CommandGroup>
                          {leaveBalances.map((leave) => (
                            <CommandItem
                              key={leave.leave_type_id}
                              value={leave.leave_type_name}
                              onSelect={() => {
                                setSelectedLeaveType(leave.leave_type_name);
                                setSelectedLeaveTypeId(leave.leave_type_id);
                                setOpenLeaveType(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  selectedLeaveType === leave.leave_type_name
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                )}
                              />
                              <div className="flex flex-col">
                                <span>{leave.leave_type_name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {leave.balance_days} days available
                                </span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {selectedLeaveType && (
                <div className="space-y-2">
                  <Label htmlFor="availableBalance">
                    Available Leave Balance
                  </Label>
                  <Input
                    id="availableBalance"
                    type="text"
                    value={`${getAvailableBalance()} days`}
                    disabled
                    className="bg-gray-50"
                  />
                </div>
              )}

              {/* Date Range */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <div className="relative">
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                      className="pl-10"
                    />
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date *</Label>
                  <div className="relative">
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                      min={startDate}
                      className="pl-10"
                    />
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Leave Duration *</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={
                      leaveDuration === 'full_day' ? 'default' : 'outline'
                    }
                    className={`flex-1 ${
                      leaveDuration === 'full_day'
                        ? 'bg-cyan-500 hover:bg-cyan-600'
                        : ''
                    }`}
                    onClick={() => setLeaveDuration('full_day')}
                  >
                    Full Day
                  </Button>
                  <Button
                    type="button"
                    variant={
                      leaveDuration === 'half_day_am' ? 'default' : 'outline'
                    }
                    className={`flex-1 ${
                      leaveDuration === 'half_day_am'
                        ? 'bg-cyan-500 hover:bg-cyan-600'
                        : ''
                    }`}
                    onClick={() => setLeaveDuration('half_day_am')}
                    disabled={!startDate || !endDate || startDate !== endDate}
                  >
                    Half Day A.M.
                  </Button>
                  <Button
                    type="button"
                    variant={
                      leaveDuration === 'half_day_pm' ? 'default' : 'outline'
                    }
                    className={`flex-1 ${
                      leaveDuration === 'half_day_pm'
                        ? 'bg-cyan-500 hover:bg-cyan-600'
                        : ''
                    }`}
                    onClick={() => setLeaveDuration('half_day_pm')}
                    disabled={!startDate || !endDate || startDate !== endDate}
                  >
                    Half Day P.M.
                  </Button>
                </div>
                {startDate && endDate && startDate !== endDate && (
                  <p className="text-xs text-muted-foreground">
                    Half day options are only available for single day leave
                  </p>
                )}
              </div>

              {/* Total Leave Apply */}
              {startDate && endDate && (
                <div className="space-y-2">
                  <Label htmlFor="totalLeave">Total Leave Apply</Label>
                  <Input
                    id="totalLeave"
                    type="text"
                    value={calculateDays()}
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
              )}

              {/* Reason */}
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Leave *</Label>
                <Textarea
                  id="reason"
                  placeholder="Please provide a brief reason for your leave request..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="leaveAddress">Leave Address *</Label>
                <Input
                  id="leaveAddress"
                  type="text"
                  placeholder="Where will you be during your leave?"
                  value={leaveAddress}
                  onChange={(e) => setLeaveAddress(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Backup Person</Label>
                <Popover
                  open={openBackupPerson}
                  onOpenChange={setOpenBackupPerson}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openBackupPerson}
                      className="w-full justify-between bg-transparent"
                    >
                      {backupPersonName || 'Select backup person'}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] p-0"
                    align="start"
                    side="bottom"
                  >
                    <Command>
                      <CommandInput placeholder="Search person..." />
                      <CommandList>
                        <CommandEmpty>No person found.</CommandEmpty>
                        <CommandGroup>
                          {backupPersonOptions.map((person) => (
                            <CommandItem
                              key={person.value}
                              value={person.label}
                              onSelect={() => {
                                setBackupPersonId(person.value);
                                setBackupPersonName(person.label);
                                setOpenBackupPerson(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  backupPersonId === person.value
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                )}
                              />
                              {person.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="approver">Approver</Label>
                <Input
                  id="approver"
                  type="text"
                  value={approverName}
                  disabled
                  className="bg-gray-50"
                />
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label htmlFor="attachment">
                  Attachment{' '}
                  <span className="text-muted-foreground text-xs">
                    (Optional - Medical certificate for sick leave)
                  </span>
                </Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 transition-colors">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <div className="text-center">
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-500"
                      >
                        Click to upload
                      </label>
                      <span className="text-sm text-muted-foreground">
                        {' '}
                        or drag and drop
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      PDF, PNG, JPG up to 10MB
                    </p>
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFile(e.target.files[0]);
                        }
                      }}
                    />
                    {file && (
                      <div className="mt-2 text-sm text-green-600 font-medium">
                        ✓ {file.name}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1 bg-transparent"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-black hover:bg-gray-800"
                  disabled={
                    !selectedLeaveType ||
                    !startDate ||
                    !endDate ||
                    !reason ||
                    !leaveAddress ||
                    loading
                  }
                >
                  {loading ? 'Submitting...' : 'Submit Request'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

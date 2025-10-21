'use client';

import type React from 'react';
import { useState } from 'react';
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

export default function LeaveRequestPage() {
  const router = useRouter();
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('');
  const [openLeaveType, setOpenLeaveType] = useState(false);
  const [openBackupPerson, setOpenBackupPerson] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [leaveMode, setLeaveMode] = useState<'full' | 'half-am' | 'half-pm'>(
    'full'
  );
  const [backupPerson, setBackupPerson] = useState('');

  const handleBack = () => {
    router.push('/user');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Leave request submitted:', {
      leaveType: selectedLeaveType,
      startDate,
      endDate,
      leaveMode,
      reason,
      backupPerson,
      file,
    });
    setSelectedLeaveType('');
    setStartDate('');
    setEndDate('');
    setReason('');
    setBackupPerson('');
    setFile(null);
  };

  const calculateDays = () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      if (leaveMode === 'half-am' || leaveMode === 'half-pm') {
        diffDays = diffDays * 0.5;
      }
      return diffDays;
    }
    return 0;
  };

  const leaveBalances = [
    {
      type: 'Annual Leave',
      available: 3,
      total: 15,
    },
    {
      type: 'Sick Leave',
      available: 2,
      total: 10,
    },
    {
      type: 'Emergency',
      available: 1,
      total: 3,
    },
  ];

  const backupPersonOptions = [
    { value: 'john-doe', label: 'John Doe' },
    { value: 'jane-smith', label: 'Jane Smith' },
    { value: 'mike-johnson', label: 'Mike Johnson' },
    { value: 'sarah-williams', label: 'Sarah Williams' },
    { value: 'david-brown', label: 'David Brown' },
  ];

  const getAvailableBalance = () => {
    const selectedLeave = leaveBalances.find(
      (leave) => leave.type === selectedLeaveType
    );
    return selectedLeave ? selectedLeave.available : 0;
  };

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
                      {selectedLeaveType
                        ? leaveBalances.find(
                            (leave) => leave.type === selectedLeaveType
                          )?.type
                        : 'Select leave type'}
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
                              key={leave.type}
                              value={leave.type}
                              onSelect={(currentValue) => {
                                setSelectedLeaveType(
                                  currentValue === selectedLeaveType
                                    ? ''
                                    : leave.type
                                );
                                setOpenLeaveType(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  selectedLeaveType === leave.type
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                )}
                              />
                              <div className="flex flex-col">
                                <span>{leave.type}</span>
                                <span className="text-xs text-muted-foreground">
                                  {leave.available} days available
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
                    variant={leaveMode === 'full' ? 'default' : 'outline'}
                    className={`flex-1 ${
                      leaveMode === 'full'
                        ? 'bg-cyan-500 hover:bg-cyan-600'
                        : ''
                    }`}
                    onClick={() => setLeaveMode('full')}
                  >
                    Full Day
                  </Button>
                  <Button
                    type="button"
                    variant={leaveMode === 'half-am' ? 'default' : 'outline'}
                    className={`flex-1 ${
                      leaveMode === 'half-am'
                        ? 'bg-cyan-500 hover:bg-cyan-600'
                        : ''
                    }`}
                    onClick={() => setLeaveMode('half-am')}
                  >
                    Half Day A.M.
                  </Button>
                  <Button
                    type="button"
                    variant={leaveMode === 'half-pm' ? 'default' : 'outline'}
                    className={`flex-1 ${
                      leaveMode === 'half-pm'
                        ? 'bg-cyan-500 hover:bg-cyan-600'
                        : ''
                    }`}
                    onClick={() => setLeaveMode('half-pm')}
                  >
                    Half Day P.M.
                  </Button>
                </div>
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
                      {backupPerson
                        ? backupPersonOptions.find(
                            (person) => person.value === backupPerson
                          )?.label
                        : 'Select backup person'}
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
                              value={person.value}
                              onSelect={(currentValue) => {
                                setBackupPerson(
                                  currentValue === backupPerson
                                    ? ''
                                    : currentValue
                                );
                                setOpenBackupPerson(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4',
                                  backupPerson === person.value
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
                  value="Sophie Lawrence"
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
                    !selectedLeaveType || !startDate || !endDate || !reason
                  }
                >
                  Submit Request
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Calendar,
  Upload,
  Check,
  ChevronsUpDown,
  Loader2,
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
import { useCalendarMaintenanceStore } from '@/lib/stores/hr/calendar-maintenance';
import useAuthStore from '@/lib/stores/global/user';
import { toast } from 'sonner';
import { useDocumentStore } from '@/lib/stores/hr/document';

// Utility function to generate document_no from dates
const generateDocumentNo = (startDate: string, endDate: string): string => {
  // Format: YYYYMMDDYYYYMMDD (start date + end date)
  const start = startDate.replace(/-/g, '');
  const end = endDate.replace(/-/g, '');
  return `${start}${end}`;
};

export default function LeaveRequestPage() {
  const router = useRouter();
  const { applyLeave, loading } = useLeaveApplicationStore();
  const {
    employees,
    completeProfile,
    getAllEmployees,
    getEmployeeCompleteProfile,
  } = useEmployeeStore();
  const { calculateWorkingDays } = useCalendarMaintenanceStore();
  const {
    uploadEmployeeDocument,
    getDocumentDownloadUrl,
    getDocumentTypes,
    documentTypes,
    loading: uploadLoading,
  } = useDocumentStore();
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
  const [workingDays, setWorkingDays] = useState<number>(0);
  const [uploadedDocumentUrl, setUploadedDocumentUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [generatedDocumentNo, setGeneratedDocumentNo] = useState<string>('');

  // Leave types that require document attachment
  const LEAVE_TYPES_REQUIRING_DOCUMENT = [3, 5, 6, 7, 8, 9, 10, 11];
  // 3: Compassionate Leave
  // 5: Hajj Leave
  // 6: Hospitalization Leave
  // 7: Medical Leave
  // 8: Marriage Leave
  // 9: Meeting/Seminar
  // 10: Maternity Leave
  // 11: Paternity Leave

  // Leave type to document type mapping
  const LEAVE_DOCUMENT_CONFIG: Record<number, {
    documentCode: string;
    documentLabel: string;
    noteTemplate: (startDate: string, endDate: string) => string;
    tags: string[];
  }> = {
    3: { // Compassionate Leave
      documentCode: 'COMPASSIONATE_DOC',
      documentLabel: 'compassionate leave document',
      noteTemplate: (start, end) => `Compassionate leave supporting document from ${start} to ${end}`,
      tags: ['leave', 'compassionate'],
    },
    5: { // Hajj Leave
      documentCode: 'OTHER',
      documentLabel: 'Hajj travel/booking document',
      noteTemplate: (start, end) => `Hajj leave supporting document from ${start} to ${end}`,
      tags: ['leave', 'hajj'],
    },
    6: { // Hospitalization Leave
      documentCode: 'MEDICAL_CERT',
      documentLabel: 'hospitalization certificate',
      noteTemplate: (start, end) => `Hospitalization certificate from ${start} to ${end}`,
      tags: ['leave', 'hospitalization', 'medical'],
    },
    7: { // Medical Leave
      documentCode: 'MEDICAL_CERT',
      documentLabel: 'medical certificate',
      noteTemplate: (start, end) => `Medical certificate for leave from ${start} to ${end}`,
      tags: ['leave', 'medical'],
    },
    8: { // Marriage Leave
      documentCode: 'MARRIAGE_CERT',
      documentLabel: 'marriage certificate',
      noteTemplate: (start, end) => `Marriage certificate for leave from ${start} to ${end}`,
      tags: ['leave', 'marriage'],
    },
    9: { // Meeting/Seminar
      documentCode: 'TRAINING_CERT',
      documentLabel: 'meeting/seminar invitation or confirmation',
      noteTemplate: (start, end) => `Meeting/Seminar document from ${start} to ${end}`,
      tags: ['leave', 'meeting', 'seminar'],
    },
    10: { // Maternity Leave
      documentCode: 'MATERNITY_CERT',
      documentLabel: 'maternity certificate',
      noteTemplate: (start, end) => `Maternity certificate for leave from ${start} to ${end}`,
      tags: ['leave', 'maternity'],
    },
    11: { // Paternity Leave
      documentCode: 'PATERNITY_CERT',
      documentLabel: 'paternity certificate (child birth certificate)',
      noteTemplate: (start, end) => `Paternity certificate for leave from ${start} to ${end}`,
      tags: ['leave', 'paternity'],
    },
  };

  const isDocumentRequired = (leaveTypeId: number): boolean => {
    return leaveTypeId in LEAVE_DOCUMENT_CONFIG;
  };

  const getDocumentConfig = (leaveTypeId: number) => {
    return LEAVE_DOCUMENT_CONFIG[leaveTypeId] || null;
  };

  useEffect(() => {
    if (userDetails?.employee_id) {
      getAllEmployees();
      getEmployeeCompleteProfile(Number(userDetails.employee_id));
      getDocumentTypes();
    }
  }, [
    userDetails?.employee_id,
    getAllEmployees,
    getEmployeeCompleteProfile,
    getDocumentTypes,
  ]);

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      const types: string[] = [];
      for (let i = 0; i < diffDays; i++) {
        types.push(leaveDuration);
      }
      setDayTypes(types);

      calculateDays();
    } else {
      setDayTypes([]);
      setWorkingDays(0);
    }
  }, [startDate, endDate, leaveDuration, selectedLeaveTypeId]); // Added selectedLeaveTypeId

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userDetails?.employee_id) {
      toast.error('Error', {
        description: 'Employee ID not found. Please log in again.',
      });
      return;
    }

    //let documentUrl = uploadedDocumentUrl;
    let documentId = null

    if (file && !uploadedDocumentUrl) {
      setIsUploading(true);

      try {
        const docConfig = getDocumentConfig(selectedLeaveTypeId);

        // If no config exists for this leave type, use a generic "OTHER" document type
        const effectiveDocConfig = docConfig || {
          documentCode: 'OTHER',
          documentLabel: 'supporting document',
          noteTemplate: (start: string, end: string) => `Leave supporting document from ${start} to ${end}`,
          tags: ['leave'],
        };

        const requiredDocType = documentTypes.find(
          (dt) => dt.code === effectiveDocConfig.documentCode
        );

        if (!requiredDocType) {
          toast.error('Error', {
            description: `Required document type (${effectiveDocConfig.documentCode}) not found. Please contact administrator.`,
          });
          setIsUploading(false);
          return;
        }

        const documentNo = generateDocumentNo(startDate, endDate);

        const uploadPayload = {
          document: file,
          document_type: requiredDocType.code,
          document_no: documentNo,
          issue_date: startDate,
          expiry_date: endDate,
          notes: effectiveDocConfig.noteTemplate(startDate, endDate),
          tags: effectiveDocConfig.tags,
        };

        const uploadResponse = await uploadEmployeeDocument(
          Number(userDetails.employee_id),
          uploadPayload
        );

        if (!uploadResponse.ok) {
          toast.error('Error', {
            description: uploadResponse.data?.message || 'Failed to upload document',
          });
          setIsUploading(false);
          return;
        }

        documentId = uploadResponse.data?.data?.document?.id;

        if (!documentId) {
          toast.error('Error', {
            description: 'Document uploaded but ID not found',
          });
          setIsUploading(false);
          return;
        }

        toast.success('Success', {
          description: 'Document uploaded successfully',
        });
      } catch (error) {
        console.error('Error uploading document:', error);
        toast.error('Error', {
          description: 'An unexpected error occurred while uploading document',
        });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    if (isDocumentRequired(selectedLeaveTypeId) && !documentId) {
      toast.error('Error', {
        description: `Supporting document is required for ${selectedLeaveType}.`,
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
      document_id: documentId,
      // ...(backupPersonId && { backup_person_id: backupPersonId }),
      //...(documentUrl && { attachment_url: documentUrl }),
    };

    const response = await applyLeave(payload);

    if (response.ok) {
      const responseData = response.data?.data?.leave_application;

      // Check if leave was converted to Emergency Leave
      if (responseData?.converted_to_el) {
        toast.success('Success', {
          description: response.data?.message,
          duration: 6000,
        });
      } else {
        toast.success('Success', {
          description: response.data?.message,
        });
      }

      setSelectedLeaveType('');
      setSelectedLeaveTypeId(0);
      setStartDate('');
      setEndDate('');
      setReason('');
      setLeaveAddress('');
      // setBackupPersonId(0);
      setBackupPersonName('');
      setFile(null);
      setLeaveDuration('full_day');
      setUploadedDocumentUrl('');
      setGeneratedDocumentNo('');
      router.push('/user/leave-status');
    } else {
      toast.error('Error', {
        description:
          response.data?.message || 'Failed to submit leave application',
      });
    }
  };

  const calculateDays = async () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      // If leave type uses consecutive days, skip API call
      if (isConsecutiveLeave) {
        if (leaveDuration === 'half_day_am' || leaveDuration === 'half_day_pm') {
          diffDays = diffDays * 0.5;
        }
        setWorkingDays(diffDays);
        return;
      }

      // Otherwise, calculate working days via API
      try {
        const payload = {
          startDate,
          endDate,
          state_id: completeProfile?.employmentInfo?.state_id || null,
          branch_id: completeProfile?.employmentInfo?.branch_id || null,
        };

        const response = await calculateWorkingDays(payload);

        if (response.ok && response.data?.data?.workingDays !== undefined) {
          let days = response.data.data.workingDays;

          if (leaveDuration === 'half_day_am' || leaveDuration === 'half_day_pm') {
            days = days * 0.5;
          }

          setWorkingDays(days);
        } else {
          // Fallback to calendar days
          if (leaveDuration === 'half_day_am' || leaveDuration === 'half_day_pm') {
            diffDays = diffDays * 0.5;
          }
          setWorkingDays(diffDays);
        }
      } catch (error) {
        console.error('Error calculating working days:', error);
        // Fallback to calendar days
        if (leaveDuration === 'half_day_am' || leaveDuration === 'half_day_pm') {
          diffDays = diffDays * 0.5;
        }
        setWorkingDays(diffDays);
      }
    }
  };

  // const leaveBalances =
  //   completeProfile?.leaveBalances?.[0]?.balances_array || [];

  const availableLeaveTypes =
    completeProfile?.availableLeaveTypes?.leave_types_array || [];

  const selectedLeaveTypeData = availableLeaveTypes.find(
    (leave) => leave.leave_type_id === selectedLeaveTypeId
  );

  const isConsecutiveLeave = Boolean(
    selectedLeaveTypeData &&
      (
        (selectedLeaveTypeData as { is_consecutive?: boolean }).is_consecutive ??
        selectedLeaveTypeData.max_consecutive_days > 0
      )
  );

  const consecutiveDaysLimit = selectedLeaveTypeData?.max_consecutive_days || 0;

  const getAutoEndDateForConsecutive = (
    startDateValue: string,
    maxConsecutiveDays: number
  ) => {
    if (!startDateValue || maxConsecutiveDays <= 0) return '';
    const start = new Date(startDateValue);
    start.setDate(start.getDate() + maxConsecutiveDays - 1);
    return start.toISOString().split('T')[0];
  };

  // Add a helper to get the selected leave type code
  const getSelectedLeaveTypeCode = () => {
    return selectedLeaveTypeData?.leave_type_code || '';
  };

  const backupPersonOptions = employees.map((emp) => ({
    value: emp.id,
    label: `${emp.first_name} ${emp.last_name}`,
  }));

  // const getAvailableBalance = () => {
  //   const selectedLeave = leaveBalances.find(
  //     (leave) => leave.leave_type_name === selectedLeaveType
  //   );
  //   return selectedLeave ? selectedLeave.balance_days : 0;
  // };

  const getAvailableBalance = () => {
    const selectedLeave = availableLeaveTypes.find(
      (leave) => leave.leave_type_name === selectedLeaveType
    );
    return selectedLeave ? selectedLeave.balance_days : 0;
  };

  const approverName =
    completeProfile?.employmentInfo?.manager_name || 'Not assigned';

  useEffect(() => {
    if (!startDate) return;
    if (!isConsecutiveLeave) return;
    if (consecutiveDaysLimit <= 0) return;

    const autoEndDate = getAutoEndDateForConsecutive(startDate, consecutiveDaysLimit);
    if (autoEndDate && endDate !== autoEndDate) {
      setEndDate(autoEndDate);
    }

    if (leaveDuration !== 'full_day') {
      setLeaveDuration('full_day');
    }
  }, [startDate, isConsecutiveLeave, consecutiveDaysLimit, endDate, leaveDuration]);

  const handleFileUpload = async (selectedFile: File) => {
    if (!startDate || !endDate) {
      toast.error('Error', {
        description:
          'Please select start and end dates before selecting a file.',
      });
      return;
    }

    setFile(selectedFile);
    const documentNo = generateDocumentNo(startDate, endDate);
    setGeneratedDocumentNo(documentNo);

    toast.success('File Selected', {
      description: 'File will be uploaded when you submit the form',
    });
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Request Leave</h1>
        <p className="text-sm text-slate-600 mt-1">
          Submit a new leave request
        </p>
      </div>

      {/* Main Content */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-hidden">
        <form onSubmit={handleSubmit}>

          {/* Leave Type Section */}
          <div className="border-b border-slate-200 p-6">
            <div className="grid grid-cols-3 gap-6">
              <div className="pr-4">
                <h2 className="text-lg font-semibold text-slate-900 mb-2">Leave Type</h2>
                <p className="text-sm text-slate-600">
                  Select the type of leave you want to apply for.
                </p>
              </div>
              <div className="col-span-2 space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-slate-700">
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
                            {availableLeaveTypes.map((leave) => (
                              <CommandItem
                                key={leave.leave_type_id}
                                value={leave.leave_type_name}
                                onSelect={() => {
                                  // Reset dependent fields whenever leave type changes
                                  setStartDate('');
                                  setEndDate('');
                                  setReason('');
                                  setLeaveAddress('');
                                  setBackupPersonId(0);
                                  setBackupPersonName('');
                                  setDayTypes([]);
                                  setWorkingDays(0);
                                  setFile(null);
                                  setUploadedDocumentUrl('');
                                  setGeneratedDocumentNo('');
                                  setLeaveDuration('full_day');

                                  setSelectedLeaveType(leave.leave_type_name);
                                  setSelectedLeaveTypeId(leave.leave_type_id);
                                  const leaveIsConsecutive = Boolean(
                                    (
                                      leave as {
                                        is_consecutive?: boolean;
                                        max_consecutive_days?: number;
                                      }
                                    ).is_consecutive ?? (leave.max_consecutive_days || 0) > 0
                                  );
                                  if (leaveIsConsecutive) {
                                    setLeaveDuration('full_day');
                                  }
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
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>
          </div>

          {/* Leave Period Section */}
          <div className="border-b border-slate-200 p-6">
            <div className="grid grid-cols-3 gap-6">
              <div className="pr-4">
                <h2 className="text-lg font-semibold text-slate-900 mb-2">Leave Period</h2>
                <p className="text-sm text-slate-600">
                  Choose your leave dates and duration type.
                </p>
              </div>
              <div className="col-span-2 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date *</Label>
                    <div className="relative">
                      <Input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                          const nextStartDate = e.target.value;
                          setStartDate(nextStartDate);
                          if (isConsecutiveLeave && consecutiveDaysLimit > 0) {
                            setEndDate(
                              getAutoEndDateForConsecutive(
                                nextStartDate,
                                consecutiveDaysLimit
                              )
                            );
                          }
                        }}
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
                        disabled={isConsecutiveLeave}
                        className="pl-10"
                      />
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-slate-700">Leave Duration *</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={leaveDuration === 'full_day' ? 'default' : 'outline'}
                      className={`flex-1 ${leaveDuration === 'full_day' ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
                      onClick={() => setLeaveDuration('full_day')}
                    >
                      Full Day
                    </Button>
                    <Button
                      type="button"
                      variant={leaveDuration === 'half_day_am' ? 'default' : 'outline'}
                      className={`flex-1 ${leaveDuration === 'half_day_am' ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
                      onClick={() => setLeaveDuration('half_day_am')}
                      disabled={isConsecutiveLeave || !startDate || !endDate || startDate !== endDate}
                    >
                      Half Day A.M.
                    </Button>
                    <Button
                      type="button"
                      variant={leaveDuration === 'half_day_pm' ? 'default' : 'outline'}
                      className={`flex-1 ${leaveDuration === 'half_day_pm' ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
                      onClick={() => setLeaveDuration('half_day_pm')}
                      disabled={isConsecutiveLeave || !startDate || !endDate || startDate !== endDate}
                    >
                      Half Day P.M.
                    </Button>
                  </div>
                  {isConsecutiveLeave && (
                    <p className="text-xs text-muted-foreground">
                      End date is auto-filled and half day is disabled for consecutive leave.
                    </p>
                  )}
                  {startDate && endDate && startDate !== endDate && (
                    <p className="text-xs text-muted-foreground">
                      Half day options are only available for single day leave
                    </p>
                  )}
                </div>

                {startDate && endDate && (
                  <div className="space-y-2">
                    <Label htmlFor="totalLeave">Total Leave Apply</Label>
                    <Input
                      id="totalLeave"
                      type="text"
                      value={workingDays}
                      readOnly
                      className="bg-gray-50"
                    />
                    {isConsecutiveLeave && (
                      <p className="text-xs text-muted-foreground">
                        * Includes weekends and public holidays (consecutive days)
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="border-b border-slate-200 p-6">
            <div className="grid grid-cols-3 gap-6">
              <div className="pr-4">
                <h2 className="text-lg font-semibold text-slate-900 mb-2">Details</h2>
                <p className="text-sm text-slate-600">
                  Provide additional information about your leave request.
                </p>
              </div>
              <div className="col-span-2 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reason" className="text-sm font-medium text-slate-700">Reason for Leave *</Label>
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
                  <Label htmlFor="leaveAddress">Leave Address</Label>
                  <Input
                    id="leaveAddress"
                    type="text"
                    placeholder="Where will you be during your leave?"
                    value={leaveAddress}
                    onChange={(e) => setLeaveAddress(e.target.value)}
                  />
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
              </div>
            </div>
          </div>

          {/* Attachment Section */}
          <div className="p-6">
            <div className="grid grid-cols-3 gap-6">
              <div className="pr-4">
                <h2 className="text-lg font-semibold text-slate-900 mb-2">
                  Attachment{' '}
                  {isDocumentRequired(selectedLeaveTypeId) && (
                    <span className="text-red-500">*</span>
                  )}
                </h2>
                <p className="text-sm text-slate-600">
                  Upload any supporting documents required for your leave type.
                </p>
              </div>
              <div className="col-span-2 space-y-4">
                {isDocumentRequired(selectedLeaveTypeId) && (
                  <p className="text-sm text-muted-foreground">
                    Please upload {getDocumentConfig(selectedLeaveTypeId)?.documentLabel || 'supporting document'}
                  </p>
                )}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 transition-colors">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    {isUploading ? (
                      <>
                        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                        <p className="text-sm text-muted-foreground">
                          Uploading document...
                        </p>
                      </>
                    ) : (
                      <>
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
                              handleFileUpload(e.target.files[0]);
                            }
                          }}
                          disabled={isUploading || !startDate || !endDate}
                        />
                        {file && (
                          <div className="mt-2 space-y-1">
                            <div className="text-sm text-blue-600 font-medium">
                              📎 {file.name}
                            </div>
                            {generatedDocumentNo && (
                              <div className="text-xs text-muted-foreground">
                                Document No: {generatedDocumentNo}
                              </div>
                            )}
                            <div className="text-xs text-muted-foreground">
                              Ready to upload on submit
                            </div>
                          </div>
                        )}
                        {(!startDate || !endDate) && (
                          <p className="text-xs text-amber-600">
                            Please select start and end dates first
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push('/user/leave-status')}
                    className="flex-1 bg-transparent"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
                    disabled={
                      !selectedLeaveType ||
                      !startDate ||
                      !endDate ||
                      !reason ||
                      loading ||
                      isUploading ||
                      (isDocumentRequired(selectedLeaveTypeId) && !file)
                    }
                  >
                    {loading ? 'Submitting...' : 'Submit Request'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

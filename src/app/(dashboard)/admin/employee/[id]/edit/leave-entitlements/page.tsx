'use client';

import type React from 'react';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, Calendar } from 'lucide-react';
import { useLeaveEntitlementStore } from '@/lib/stores/hr/leave-entitlements';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EditLeaveBalancePage() {
  const router = useRouter();
  const params = useParams();
  const employeeId = Number(params.id as string);

  const {
    selectedEntitlement,
    getLeaveEntitlementById,
    updateLeaveEntitlement,
    resetSelectedEntitlement,
    loading: entitlementsLoading,
  } = useLeaveEntitlementStore();

  const { completeProfile, getEmployeeCompleteProfile } = useEmployeeStore();

  const [leaveBalances, setLeaveBalances] = useState<Record<number, string>>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const employeeGenderId = completeProfile?.personalInfo?.gender_id;
  const employeeMaritalStatusId = completeProfile?.personalInfo?.marital_status_id;

  type LeaveTypeDisplay = {
    id: number;
    code: string;
    description: string;
    is_paid: boolean;
    max_consecutive_days?: number;
    requires_medical_cert?: boolean;
    is_active?: boolean;
    is_gender?: number | null;
    is_hajj?: boolean | null;
    is_married?: boolean | null;
    is_gender_eligible?: boolean;
    gender_restriction_reason?: string;
    is_consecutive?: boolean;
    requires_consecutive_days?: boolean;
  };

  const getEntitlementMetaByCode = (leaveTypeCode: string) =>
    selectedEntitlement?.entitlements_array?.find(
      (item) => item.leave_type_code === leaveTypeCode
    ) as
      | {
          is_gender_eligible?: boolean;
          gender_restriction_reason?: string;
          is_consecutive?: boolean;
          requires_consecutive_days?: boolean;
          max_consecutive_days?: number;
        }
      | undefined;

  // Reset selected entitlement when component mounts or employee ID changes
  useEffect(() => {
    resetSelectedEntitlement();
    setLeaveBalances({});
  }, [employeeId, resetSelectedEntitlement]);

  // Fetch employee profile for the selected employee
  useEffect(() => {
    if (employeeId) {
      getEmployeeCompleteProfile(employeeId);
    }
  }, [getEmployeeCompleteProfile, employeeId]);

  // Fetch entitlement once year is available from employee profile
  useEffect(() => {
    if (completeProfile?.leaveEntitlements?.[0]?.year) {
      const currentYear = completeProfile.leaveEntitlements[0].year;
      getLeaveEntitlementById(employeeId, currentYear);
    }
  }, [getLeaveEntitlementById, employeeId, completeProfile]);

  const leaveTypesForDisplay = useMemo(() => {
    const profileData = completeProfile as
      | {
          editLeaveEntitlement?: LeaveTypeDisplay[];
          edit_leave_entitlement?: LeaveTypeDisplay[];
        }
      | null;

    const entitlementData = selectedEntitlement as
      | {
          editLeaveEntitlement?: LeaveTypeDisplay[];
          edit_leave_entitlement?: LeaveTypeDisplay[];
        }
      | null;

    const entitlementLeaveTypes =
      profileData?.editLeaveEntitlement ??
      profileData?.edit_leave_entitlement ??
      entitlementData?.editLeaveEntitlement ??
      entitlementData?.edit_leave_entitlement ??
      [];

    return Array.isArray(entitlementLeaveTypes) ? entitlementLeaveTypes : [];
  }, [completeProfile, selectedEntitlement]);

  const activeLeaveTypes = useMemo(
    () =>
      leaveTypesForDisplay.filter((lt) => {
        if (lt.is_active === false) return false;

        const entitlementMeta = getEntitlementMetaByCode(lt.code);
        const leaveTypeGenderFlag = (lt as { is_gender?: unknown }).is_gender;
        const isFalseLike = (value: unknown) =>
          value === false ||
          value === 'false' ||
          value === 'FALSE';

        if (isFalseLike(leaveTypeGenderFlag)) {
          return false;
        }

        // Hide HAJ only when employee-context hajj eligibility explicitly says false.
        // Prefer entitlement meta flag; fallback to leave-type flag only when meta is absent.
        if (lt.code === 'HAJ') {
          const entitlementHajjFlag = (
            entitlementMeta as { is_hajj?: boolean | null } | undefined
          )?.is_hajj;
          const leaveTypeHajjFlag = (lt as { is_hajj?: boolean | null }).is_hajj;
          const effectiveHajjFlag =
            entitlementHajjFlag !== undefined && entitlementHajjFlag !== null
              ? entitlementHajjFlag
              : leaveTypeHajjFlag;

          if (effectiveHajjFlag === false) {
            return false;
          }
        }

        // Hide MAR only when backend flag is explicitly false.
        if (lt.code === 'MAR') {
          const marriedFlag = (lt as { is_married?: unknown }).is_married;
          if (isFalseLike(marriedFlag)) {
            return false;
          }
        }

        return true;
      }),
    [leaveTypesForDisplay, selectedEntitlement]
  );

  // Populate form when data is available
  useEffect(() => {
    if (selectedEntitlement && activeLeaveTypes.length > 0) {
      //console.log("selectedEntitlement", selectedEntitlement)
      const balances: Record<number, string> = {};

      activeLeaveTypes.forEach((leaveType) => {
        const entitlementMeta = getEntitlementMetaByCode(leaveType.code);
        const entitlement = selectedEntitlement.entitlements[leaveType.code];
        const isGenderEligible =
          entitlementMeta?.is_gender_eligible ??
          (leaveType as { is_gender_eligible?: boolean }).is_gender_eligible ??
          true;
        const isConsecutive = Boolean(
          entitlementMeta?.is_consecutive ??
            entitlementMeta?.requires_consecutive_days ??
            (leaveType as { is_consecutive?: boolean; requires_consecutive_days?: boolean })
              .is_consecutive ??
            (leaveType as { is_consecutive?: boolean; requires_consecutive_days?: boolean })
              .requires_consecutive_days
        );
        const maxDays = Number(
          entitlementMeta?.max_consecutive_days ?? leaveType.max_consecutive_days ?? 0
        );
        const hasMaxCap = maxDays > 0;

        if (!isGenderEligible) {
          balances[leaveType.id] = '0';
          return;
        }

        if (entitlement) {
          const parsedEntitledDays = Number(entitlement.entitled_days || 0);
          if (isConsecutive || hasMaxCap) {
            balances[leaveType.id] = String(
              Math.min(Math.max(parsedEntitledDays, 0), maxDays)
            );
            return;
          }

          balances[leaveType.id] = String(Math.max(parsedEntitledDays, 0));
        }
      });

      setLeaveBalances(balances);
    }
  }, [selectedEntitlement, activeLeaveTypes]);

  const handleInputChange = (leaveTypeId: number, value: string) => {
    setLeaveBalances((prev) => ({
      ...prev,
      [leaveTypeId]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEntitlement?.year) {
      toast.error('Error', {
        description: 'Unable to determine the year for this entitlement.',
      });
      return;
    }

    setSubmitting(true);

    try {
      const entitlementsPayload: Record<string, number> = {};

      activeLeaveTypes.forEach((leaveType) => {
        const entitlementMeta = getEntitlementMetaByCode(leaveType.code);
        const isGenderEligible =
          entitlementMeta?.is_gender_eligible ??
          (leaveType as { is_gender_eligible?: boolean }).is_gender_eligible ??
          true;
        const restrictionReason =
          entitlementMeta?.gender_restriction_reason ||
          (leaveType as { gender_restriction_reason?: string }).gender_restriction_reason ||
          `Leave type ${leaveType.code} is not eligible for this employee.`;

        if (!isGenderEligible) {
          const attemptedDays = Number.parseFloat(leaveBalances[leaveType.id] || '0');
          if (!Number.isNaN(attemptedDays) && attemptedDays > 0) {
            toast.error('Validation Error', { description: restrictionReason });
            throw new Error('GENDER_ELIGIBILITY_BLOCKED');
          }
          return;
        }

        const isConsecutive = Boolean(
          entitlementMeta?.is_consecutive ??
            entitlementMeta?.requires_consecutive_days ??
            (leaveType as { is_consecutive?: boolean; requires_consecutive_days?: boolean })
              .is_consecutive ??
            (leaveType as { is_consecutive?: boolean; requires_consecutive_days?: boolean })
              .requires_consecutive_days
        );
        const maxDays = Number(
          entitlementMeta?.max_consecutive_days ?? leaveType.max_consecutive_days ?? 0
        );
        const hasMaxCap = maxDays > 0;

        const days = leaveBalances[leaveType.id];
        if (days && days.trim() !== '') {
          const parsed = Number.parseFloat(days);
          if (Number.isNaN(parsed)) return;

          if (isConsecutive || hasMaxCap) {
            entitlementsPayload[leaveType.code] = Math.min(
              Math.max(parsed, 0),
              maxDays
            );
          } else {
            entitlementsPayload[leaveType.code] = parsed;
          }
        }
      });

      const response = await updateLeaveEntitlement(
        employeeId,
        selectedEntitlement.year,
        {
          entitlements: entitlementsPayload,
        }
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Leave entitlements have been updated successfully.',
        });
        const prefix = window.location.pathname.split('/')[1];
        router.push(`/${prefix}/employee/${employeeId}?tab=leave`);
      } else {
        toast.error('Error', {
          description:
            response.data?.message || 'Failed to update leave entitlements.',
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'GENDER_ELIGIBILITY_BLOCKED') {
        return;
      }
      toast.error('Error', {
        description: 'An unexpected error occurred.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const loading = entitlementsLoading;

  if (loading && leaveTypesForDisplay.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading leave types...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-2xl font-semibold">Edit Leave Entitlement</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Leave Entitlement
            </CardTitle>
            {selectedEntitlement?.year && (
              <p className="text-sm font-semibold mt-1">
                Year: {selectedEntitlement.year}
              </p>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {activeLeaveTypes.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No active leave types found
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeLeaveTypes.map((leaveType) => (
                    (() => {
                      const entitlementMeta = getEntitlementMetaByCode(leaveType.code);
                      const isConsecutive = Boolean(
                        entitlementMeta?.is_consecutive ??
                          entitlementMeta?.requires_consecutive_days ??
                          (leaveType as {
                            is_consecutive?: boolean;
                            requires_consecutive_days?: boolean;
                          }).is_consecutive ??
                          (leaveType as {
                            is_consecutive?: boolean;
                            requires_consecutive_days?: boolean;
                          }).requires_consecutive_days
                      );
                      const isGenderEligible =
                        entitlementMeta?.is_gender_eligible ??
                        (leaveType as { is_gender_eligible?: boolean }).is_gender_eligible ??
                        true;
                      const restrictionReason =
                        entitlementMeta?.gender_restriction_reason ||
                        (leaveType as { gender_restriction_reason?: string }).gender_restriction_reason ||
                        'Not eligible for this employee';
                      const maxDays = Number(
                        entitlementMeta?.max_consecutive_days ??
                          leaveType.max_consecutive_days ??
                          0
                      );
                      const hasMaxCap = maxDays > 0;

                      return (
                        <div
                          key={leaveType.id}
                          className="flex items-center gap-4 p-3 bg-white rounded-lg border"
                        >
                          <div className="flex-1">
                            <Label className="text-sm font-medium text-gray-900">
                              {leaveType.description}
                            </Label>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {leaveType.is_paid ? 'Paid' : 'Unpaid'} • Code:{' '}
                              {leaveType.code}
                            </p>
                            {(isConsecutive || hasMaxCap) && (
                              <p className="text-xs text-amber-700 mt-1">
                                Max allowed: {maxDays} day{maxDays === 1 ? '' : 's'}.
                              </p>
                            )}
                            {!isGenderEligible && (
                              <p className="text-xs text-red-600 mt-1">
                                {restrictionReason}
                              </p>
                            )}
                          </div>
                          <div className="w-24">
                            <Input
                              type="number"
                              min="0"
                              max={hasMaxCap ? maxDays : undefined}
                              placeholder="Days"
                              className="h-8 text-sm px-3"
                              value={leaveBalances[leaveType.id] || ''}
                              onChange={(e) => {
                                if (!isGenderEligible) {
                                  handleInputChange(leaveType.id, '0');
                                  return;
                                }

                                if (!hasMaxCap && !isConsecutive) {
                                  handleInputChange(leaveType.id, e.target.value);
                                  return;
                                }

                                const nextValue = e.target.value;
                                if (nextValue === '') {
                                  handleInputChange(leaveType.id, '');
                                  return;
                                }

                                const parsed = Number.parseFloat(nextValue);
                                if (Number.isNaN(parsed)) return;
                                const clamped = hasMaxCap
                                  ? Math.min(Math.max(parsed, 0), maxDays)
                                  : Math.max(parsed, 0);
                                handleInputChange(leaveType.id, String(clamped));
                              }}
                              disabled={!isGenderEligible}
                            />
                          </div>
                        </div>
                      );
                    })()
                  ))}
                </div>
              )}

              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

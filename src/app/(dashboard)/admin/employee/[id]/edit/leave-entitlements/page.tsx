'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, Calendar } from 'lucide-react';
import { useLeaveTypeStore } from '@/lib/stores/hr/leave-types';
import { useLeaveEntitlementStore } from '@/lib/stores/hr/leave-entitlements';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { toast } from 'sonner';

export default function EditLeaveBalancePage() {
  const router = useRouter();
  const params = useParams();
  const employeeId = Number(params.id as string);

  const {
    leaveTypes,
    getAllLeaveTypes,
    loading: leaveTypesLoading,
  } = useLeaveTypeStore();
  const {
    selectedEntitlement,
    getLeaveEntitlementById,
    updateLeaveEntitlement,
    resetSelectedEntitlement,
    loading: entitlementsLoading,
  } = useLeaveEntitlementStore();

  const { completeProfile } = useEmployeeStore();

  const [leaveBalances, setLeaveBalances] = useState<Record<number, string>>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);

  // Reset selected entitlement when component mounts or employee ID changes
  useEffect(() => {
    resetSelectedEntitlement();
    setLeaveBalances({});
  }, [employeeId, resetSelectedEntitlement]);

  // Fetch leave types and entitlement
  // Fetch leave types and entitlement
  useEffect(() => {
    getAllLeaveTypes();

    if (completeProfile?.leaveEntitlements?.[0]?.year) {
      const currentYear = completeProfile.leaveEntitlements[0].year;
      getLeaveEntitlementById(employeeId, currentYear);
    }
  }, [getAllLeaveTypes, getLeaveEntitlementById, employeeId, completeProfile]);

  // Populate form when data is available
  useEffect(() => {
    if (selectedEntitlement && leaveTypes.length > 0) {
      //console.log("selectedEntitlement", selectedEntitlement)
      const balances: Record<number, string> = {};

      leaveTypes.forEach((leaveType) => {
        const entitlement = selectedEntitlement.entitlements[leaveType.code];
        if (entitlement) {
          balances[leaveType.id] = entitlement.entitled_days.toString();
        }
      });

      setLeaveBalances(balances);
    }
  }, [selectedEntitlement, leaveTypes]);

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

      leaveTypes.forEach((leaveType) => {
        const days = leaveBalances[leaveType.id];
        if (days && days.trim() !== '') {
          entitlementsPayload[leaveType.code] = Number.parseFloat(days);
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
      toast.error('Error', {
        description: 'An unexpected error occurred.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const loading = leaveTypesLoading || entitlementsLoading;

  if (loading && leaveTypes.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading leave types...</p>
        </div>
      </div>
    );
  }

  const activeLeaveTypes = leaveTypes.filter((lt) => lt.is_active);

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
                      </div>
                      <div className="w-24">
                        <Input
                          type="number"
                          min="0"
                          placeholder="Days"
                          className="h-8 text-sm px-3"
                          value={leaveBalances[leaveType.id] || ''}
                          onChange={(e) =>
                            handleInputChange(leaveType.id, e.target.value)
                          }
                        />
                      </div>
                    </div>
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

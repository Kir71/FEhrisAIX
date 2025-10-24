'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useWorkModelAssignmentStore } from '@/lib/stores/work-model-assignment';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function EditWorkModelAssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const assignmentId = searchParams.get('id');
  const employeeId = Number(params.id);

  const {
    assignments,
    loading,
    getEmployeeWorkModel,
    updateEmployeeWorkModel,
  } = useWorkModelAssignmentStore();
  const { completeProfile, getEmployeeCompleteProfile } = useEmployeeStore();

  const [submitting, setSubmitting] = useState(false);
  const [assignment, setAssignment] = useState<any>(null);
  const [formData, setFormData] = useState({
    end_date: '',
    status: 'ACTIVE',
    notes: '',
  });

  useEffect(() => {
    if (employeeId) {
      getEmployeeWorkModel(employeeId);
      getEmployeeCompleteProfile(employeeId);
    }
  }, [employeeId]);

  useEffect(() => {
    if (assignmentId && assignments.length > 0) {
      const foundAssignment = assignments.find(
        (a) => a.id === Number(assignmentId)
      );
      if (foundAssignment) {
        setAssignment(foundAssignment);
        setFormData({
          end_date: foundAssignment.end_date || '',
          status: foundAssignment.status,
          notes: foundAssignment.notes || '',
        });
      }
    }
  }, [assignmentId, assignments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (!assignmentId) {
        toast.error('Assignment ID is missing');
        setSubmitting(false);
        return;
      }

      const payload = {
        end_date: formData.end_date || null,
        status: formData.status,
        notes: formData.notes,
      };

      const response = await updateEmployeeWorkModel(
        employeeId,
        Number(assignmentId),
        payload
      );

      if (response.ok) {
        toast.success('Work model assignment updated successfully');
        router.push(`/admin/employee/${employeeId}?tab=employee`);
      } else {
        toast.error(
          response.data?.message || 'Failed to update work model assignment'
        );
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !assignment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">
            Loading assignment information...
          </p>
        </div>
      </div>
    );
  }

  if (!assignment && !loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Assignment Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The assignment you're looking for doesn't exist.
          </p>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-2xl font-semibold">
                Edit Work Model Assignment
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Work Model Assignment Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Read-only fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Work Model</Label>
                  <Input
                    value={assignment?.work_model_name || ''}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Policy</Label>
                  <Input
                    value={assignment?.policy_name || ''}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    value={
                      assignment?.start_date
                        ? format(new Date(assignment.start_date), 'dd/MM/yyyy')
                        : ''
                    }
                    disabled
                    className="bg-muted"
                  />
                </div>

                {/* Editable End Date */}
                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) =>
                      setFormData({ ...formData, end_date: e.target.value })
                    }
                    placeholder="dd/mm/yyyy"
                  />
                </div>
              </div>

              {/* Editable Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Editable Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Add any additional notes..."
                  rows={5}
                  className="resize-none"
                />
              </div>

              {/* Display Custom Configuration if exists */}
              {assignment?.custom_config && (
                <div className="border-t pt-4">
                  <Label className="text-base font-semibold mb-3 block">
                    Custom Configuration
                  </Label>
                  <div className="space-y-2 text-sm bg-muted p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      {assignment.custom_config.onsite_days !== undefined && (
                        <div>
                          <span className="text-muted-foreground">
                            Onsite Days:{' '}
                          </span>
                          <span className="font-medium">
                            {assignment.custom_config.onsite_days}
                          </span>
                        </div>
                      )}
                      {assignment.custom_config.remote_days !== undefined && (
                        <div>
                          <span className="text-muted-foreground">
                            Remote Days:{' '}
                          </span>
                          <span className="font-medium">
                            {assignment.custom_config.remote_days}
                          </span>
                        </div>
                      )}
                    </div>
                    {assignment.custom_config.onsite_schedule &&
                      assignment.custom_config.onsite_schedule.length > 0 && (
                        <div>
                          <span className="text-muted-foreground">
                            Schedule:{' '}
                          </span>
                          <span className="font-medium">
                            {assignment.custom_config.onsite_schedule.join(
                              ', '
                            )}
                          </span>
                        </div>
                      )}
                    {assignment.custom_config.reason && (
                      <div>
                        <span className="text-muted-foreground">Reason: </span>
                        <span className="font-medium">
                          {assignment.custom_config.reason}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-black hover:bg-black/90"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Assignment'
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

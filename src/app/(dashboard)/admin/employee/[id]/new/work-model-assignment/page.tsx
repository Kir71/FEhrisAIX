'use client';

import type React from 'react';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWorkModelAssignmentStore } from '@/lib/stores/work-model-assignment';
import { useWorkModelStore } from '@/lib/stores/hr/work-models';
import { usePolicyStore } from '@/lib/stores/hr/policies';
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
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function NewWorkModelAssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const employeeId = Number(params.id);

  const { assignWorkModel } = useWorkModelAssignmentStore();
  const { workModels, getAllWorkModels } = useWorkModelStore();
  const { policies, getAllPolicies } = usePolicyStore();
  const { completeProfile, getEmployeeCompleteProfile } = useEmployeeStore();

  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    work_model_id: 0,
    policy_id: 0,
    start_date: '',
    end_date: '',
    status: 'ACTIVE',
    notes: '',
    custom_config: {
      onsite_days: 0,
      remote_days: 0,
      onsite_schedule: [] as string[],
      reason: '',
      approved_by_manager: false,
    },
  });

  useEffect(() => {
    if (employeeId) {
      getEmployeeCompleteProfile(employeeId);
    }
    getAllWorkModels();
    getAllPolicies();
  }, [employeeId]);

  const selectedWorkModel = workModels.find(
    (m) => m.id === formData.work_model_id
  );
  const isHybrid = selectedWorkModel?.name?.toLowerCase() === 'hybrid';

  const daysOfWeek = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const toggleOnsiteDay = (day: string) => {
    const currentSchedule = formData.custom_config.onsite_schedule;
    const newSchedule = currentSchedule.includes(day)
      ? currentSchedule.filter((d) => d !== day)
      : [...currentSchedule, day];

    setFormData({
      ...formData,
      custom_config: {
        ...formData.custom_config,
        onsite_schedule: newSchedule,
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (
        !formData.work_model_id ||
        !formData.policy_id ||
        !formData.start_date
      ) {
        toast.error(
          'Please fill in all required fields (Work Model, Policy, Start Date)'
        );
        setSubmitting(false);
        return;
      }

      const payload: any = {
        work_model_id: formData.work_model_id,
        policy_id: formData.policy_id,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        status: formData.status,
        notes: formData.notes,
      };

      if (isHybrid && formData.custom_config.onsite_days > 0) {
        payload.custom_config = {
          onsite_days: formData.custom_config.onsite_days,
          remote_days: formData.custom_config.remote_days,
          onsite_schedule: formData.custom_config.onsite_schedule,
          reason: formData.custom_config.reason,
          approved_by_manager: formData.custom_config.approved_by_manager,
        };
      }

      const response = await assignWorkModel(employeeId, payload);

      if (response.ok) {
        toast.success('Work model assigned successfully');
        router.push(`/admin/employee/${employeeId}`);
      } else {
        toast.error(response.data?.message || 'Failed to assign work model');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };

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
              <h1 className="text-2xl font-semibold">Assign Work Model</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>New Work Model Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Work Model */}
                <div className="space-y-2">
                  <Label htmlFor="work_model_id">
                    Work Model <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.work_model_id.toString()}
                    onValueChange={(value) =>
                      setFormData({ ...formData, work_model_id: Number(value) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select work model" />
                    </SelectTrigger>
                    <SelectContent>
                      {workModels.map((model) => (
                        <SelectItem key={model.id} value={model.id.toString()}>
                          {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Policy */}
                <div className="space-y-2">
                  <Label htmlFor="policy_id">
                    Policy <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.policy_id.toString()}
                    onValueChange={(value) =>
                      setFormData({ ...formData, policy_id: Number(value) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select policy" />
                    </SelectTrigger>
                    <SelectContent>
                      {policies.map((policy) => (
                        <SelectItem
                          key={policy.id}
                          value={policy.id.toString()}
                        >
                          {policy.policy_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Start Date */}
                <div className="space-y-2">
                  <Label htmlFor="start_date">
                    Start Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) =>
                      setFormData({ ...formData, start_date: e.target.value })
                    }
                  />
                </div>

                {/* End Date */}
                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) =>
                      setFormData({ ...formData, end_date: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Status */}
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
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Add any additional notes..."
                  rows={3}
                />
              </div>

              {/* Custom Configuration for Hybrid */}
              {isHybrid && (
                <div className="border-t pt-4 space-y-4">
                  <Label className="text-base font-semibold">
                    Custom Configuration (Optional)
                  </Label>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="onsite_days">Onsite Days</Label>
                      <Input
                        id="onsite_days"
                        type="number"
                        min="0"
                        value={formData.custom_config.onsite_days}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            custom_config: {
                              ...formData.custom_config,
                              onsite_days: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="remote_days">Remote Days</Label>
                      <Input
                        id="remote_days"
                        type="number"
                        min="0"
                        value={formData.custom_config.remote_days}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            custom_config: {
                              ...formData.custom_config,
                              remote_days: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Onsite Schedule</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {daysOfWeek.map((day) => (
                        <div key={day} className="flex items-center space-x-2">
                          <Checkbox
                            id={`day-${day}`}
                            checked={formData.custom_config.onsite_schedule.includes(
                              day
                            )}
                            onCheckedChange={() => toggleOnsiteDay(day)}
                          />
                          <label
                            htmlFor={`day-${day}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {day}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reason">Reason</Label>
                    <Textarea
                      id="reason"
                      value={formData.custom_config.reason}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          custom_config: {
                            ...formData.custom_config,
                            reason: e.target.value,
                          },
                        })
                      }
                      placeholder="Reason for custom configuration..."
                      rows={2}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="approved_by_manager"
                      checked={formData.custom_config.approved_by_manager}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          custom_config: {
                            ...formData.custom_config,
                            approved_by_manager: checked === true,
                          },
                        })
                      }
                    />
                    <label
                      htmlFor="approved_by_manager"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Approved by Manager
                    </label>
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
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    'Assign Work Model'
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

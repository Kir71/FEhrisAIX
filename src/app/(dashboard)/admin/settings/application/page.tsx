'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  ArrowLeft,
  Save,
  Info,
  Monitor,
  Smartphone,
  Users,
  CheckCircle2,
  Package,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ApplicationSettingsPage() {
  const router = useRouter();
  const [leaveControlEnabled, setLeaveControlEnabled] = useState(true);
  const [disabledMessage, setDisabledMessage] = useState(
    'e.g., System under maintenance until 3 PM. Please try again later.'
  );

  const handleSave = () => {
    toast.success('Settings Saved', {
      description: 'Application settings have been updated successfully.',
    });
  };

  const handleCancel = () => {
    router.back();
  };

  const totalLicenses = 500;
  const activeUsers = 387;
  const available = 113;
  const utilizationPercentage = (activeUsers / totalLicenses) * 100;

  return (
    <div className="min-h-screen">
      <div className="border-b bg-white">
        <div className="px-6 py-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Leave Application Control */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-lg font-semibold">
              Leave Application Control
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="flex items-start gap-3 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
              <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-900">
                When disabled, employees will not be able to submit new leave
                applications
              </p>
            </div>

            <div className="flex items-center justify-between p-4 rounded border">
              <div className="space-y-1">
                <Label className="text-base font-medium">
                  Leave Application Status
                </Label>
                <p className="text-sm text-muted-foreground">
                  {leaveControlEnabled ? (
                    <span className="text-green-600 font-medium">
                      ● Currently enabled
                    </span>
                  ) : (
                    <span className="text-red-600 font-medium">
                      ● Currently disabled
                    </span>
                  )}
                </p>
              </div>
              <Switch
                checked={leaveControlEnabled}
                onCheckedChange={setLeaveControlEnabled}
              />
            </div>

            <div className="space-y-3">
              <Label
                htmlFor="disabledMessage"
                className="text-base font-medium"
              >
                Message to Display (when disabled)
              </Label>
              <Textarea
                id="disabledMessage"
                value={disabledMessage}
                onChange={(e) => setDisabledMessage(e.target.value)}
                placeholder="Enter message to display when leave applications are disabled"
                className="min-h-[120px] resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="text-lg font-semibold">
              System Version Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* Web Version Card */}
              <div className="group relative overflow-hidden rounded-xl border-2 border-blue-100 bg-gradient-to-br from-blue-50 via-white to-blue-50/30 p-6 transition-all hover:shadow-lg hover:border-blue-200">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full -mr-16 -mt-16 opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-blue-500 rounded-xl shadow-sm">
                      <Monitor className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                        Web Version
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold bg-gradient-to-br from-blue-600 to-blue-500 bg-clip-text text-transparent">
                    v2.5.3
                  </p>
                </div>
              </div>

              {/* Mobile Version Card */}
              <div className="group relative overflow-hidden rounded-xl border-2 border-purple-100 bg-gradient-to-br from-purple-50 via-white to-purple-50/30 p-6 transition-all hover:shadow-lg hover:border-purple-200">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 rounded-full -mr-16 -mt-16 opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-purple-500 rounded-xl shadow-sm">
                      <Smartphone className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider">
                        Mobile Version
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold bg-gradient-to-br from-purple-600 to-purple-500 bg-clip-text text-transparent">
                    v1.8.2
                  </p>
                </div>
              </div>
            </div>

            {/* Last Updated */}
            <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 rounded-lg border border-slate-100">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span className="text-sm text-slate-600 font-medium">
                Last updated:
              </span>
              <span className="text-sm text-slate-900 font-semibold">
                October 28, 2025
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="text-lg font-semibold">
              User License Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Total Licenses Card */}
              <div className="group relative overflow-hidden rounded-xl border-2 border-slate-100 bg-white p-6 transition-all hover:shadow-lg hover:border-slate-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2.5 bg-slate-100 rounded-xl">
                    <Package className="h-5 w-5 text-slate-600" />
                  </div>
                </div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Total Licenses
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {totalLicenses}
                </p>
              </div>

              {/* Active Users Card */}
              <div className="group relative overflow-hidden rounded-xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-50/30 p-6 transition-all hover:shadow-lg hover:border-emerald-300">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-200 rounded-full -mr-12 -mt-12 opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 bg-emerald-500 rounded-xl shadow-sm">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex items-center gap-1 px-2 py-1 bg-emerald-100 rounded-full">
                      <TrendingUp className="h-3 w-3 text-emerald-600" />
                      <span className="text-xs font-semibold text-emerald-700">
                        Active
                      </span>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2">
                    Active Users
                  </p>
                  <p className="text-2xl font-bold text-emerald-600">
                    {activeUsers}
                  </p>
                </div>
              </div>

              {/* Available Card */}
              <div className="group relative overflow-hidden rounded-xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50/30 p-6 transition-all hover:shadow-lg hover:border-blue-300">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-200 rounded-full -mr-12 -mt-12 opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 bg-blue-500 rounded-xl shadow-sm">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
                    Available
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {available}
                  </p>
                </div>
              </div>
            </div>

            {/* Modern Progress Bar */}
            <div className="space-y-3 p-5 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-700">
                  License Utilization
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {utilizationPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-green-500 rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${utilizationPercentage}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {activeUsers} of {totalLicenses} licenses in use
                </span>
                <span>{available} remaining</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

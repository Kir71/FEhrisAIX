'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Monitor,
  Smartphone,
  Users,
  CheckCircle2,
  Package,
  Calendar,
  DollarSign,
  Key,
  ArrowLeft,
  AlertTriangle,
} from 'lucide-react';

export default function ApplicationSettingsPage() {
  const router = useRouter();

  // Maintenance mode state
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    'System under maintenance until 3 PM. Please try again later.'
  );

  // Module states
  const [modules, setModules] = useState({
    hrManagement: true,
    attendance: true,
    leaveManagement: true,
    payroll: false,
  });

  const toggleModule = (moduleName: keyof typeof modules) => {
    setModules((prev) => ({
      ...prev,
      [moduleName]: !prev[moduleName],
    }));
  };

  // License & User data
  const totalLicenses = 500;
  const activeUsers = 387;
  const available = totalLicenses - activeUsers;
  const utilizationPercentage = (activeUsers / totalLicenses) * 100;

  const moduleList = [
    {
      id: 'hrManagement',
      name: 'HR Management',
      description: 'Core HR functionality for employee data',
      icon: Users,
      enabled: modules.hrManagement,
    },
    {
      id: 'attendance',
      name: 'Attendance Tracking',
      description: 'Time tracking and attendance monitoring',
      icon: CheckCircle2,
      enabled: modules.attendance,
    },
    {
      id: 'leaveManagement',
      name: 'Leave Management',
      description: 'Leave requests and approvals workflow',
      icon: Calendar,
      enabled: modules.leaveManagement,
    },
    {
      id: 'payroll',
      name: 'Payroll',
      description: 'Salary processing and payslip generation',
      icon: DollarSign,
      enabled: modules.payroll,
    },
  ];

  const activeModules = Object.values(modules).filter(Boolean).length;
  const totalModules = Object.keys(modules).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* System Information Grid */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* System Version */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Monitor className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  System Version
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">v2.5.3</p>
              <p className="text-xs text-muted-foreground mt-1">
                Web Application
              </p>
            </CardContent>
          </Card>

          {/* Mobile Version */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Smartphone className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Mobile Version
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">v1.8.2</p>
              <p className="text-xs text-muted-foreground mt-1">
                iOS & Android
              </p>
            </CardContent>
          </Card>

          {/* License Type */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Key className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  License Type
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">Enterprise</p>
              <p className="text-xs text-muted-foreground mt-1">
                Expires Dec 2025
              </p>
            </CardContent>
          </Card>

          {/* Active Modules */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Package className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Active Modules
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {activeModules}/{totalModules}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Modules enabled
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Maintenance Mode section */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Maintenance Mode
            </CardTitle>
            <CardDescription>
              Enable maintenance mode to temporarily disable access to the
              system for all users
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">
                    Maintenance Mode
                  </p>
                  {maintenanceMode && (
                    <Badge
                      variant="destructive"
                      className="h-5 px-1.5 text-[10px]"
                    >
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {maintenanceMode
                    ? 'System is currently in maintenance mode'
                    : 'System is operational'}
                </p>
              </div>
              <Switch
                checked={maintenanceMode}
                onCheckedChange={setMaintenanceMode}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maintenanceMessage">
                Message to Display (when enabled)
              </Label>
              <Textarea
                id="maintenanceMessage"
                placeholder="e.g., System under maintenance until 3 PM. Please try again later."
                className="min-h-[100px] resize-none"
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                This message will be displayed to users when maintenance mode is
                enabled
              </p>
            </div>
          </CardContent>
        </Card>

        {/* User Capacity */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">User Capacity</CardTitle>
            <CardDescription>
              Current license utilization and available user slots
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Total Licenses */}
              <div className="p-4 rounded-lg border border-border/50 bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Total Licenses
                  </p>
                </div>
                <p className="text-3xl font-bold text-foreground">
                  {totalLicenses}
                </p>
              </div>

              {/* Active Users */}
              <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                    Active Users
                  </p>
                </div>
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  {activeUsers}
                </p>
              </div>

              {/* Available */}
              <div className="p-4 rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                    Available
                  </p>
                </div>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {available}
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">Utilization</span>
                <span className="font-semibold text-foreground">
                  {utilizationPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-500"
                  style={{ width: `${utilizationPercentage}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {activeUsers} of {totalLicenses} licenses in use
                </span>
                <span>{available} remaining</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Modules */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Modules</CardTitle>
            <CardDescription>
              Enable or disable system modules for your organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {moduleList.map((module) => {
                const Icon = module.icon;
                return (
                  <div
                    key={module.id}
                    className="flex items-start gap-4 p-4 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        module.enabled ? 'bg-blue-500/10' : 'bg-muted'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          module.enabled
                            ? 'text-blue-500'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-foreground">
                          {module.name}
                        </h4>
                        {module.enabled && (
                          <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                          >
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {module.description}
                      </p>
                    </div>
                    <Switch
                      checked={module.enabled}
                      onCheckedChange={() =>
                        toggleModule(module.id as keyof typeof modules)
                      }
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

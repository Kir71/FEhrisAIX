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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Plug,
  CheckCircle2,
  Clock,
  Mail,
  DollarSign,
  Settings,
} from 'lucide-react';

export default function IntegrationSettingsPage() {
  const router = useRouter();

  // Integration states
  const [integrations, setIntegrations] = useState({
    payroll: true,
    email: true,
    attendanceDevice: true,
  });

  const toggleIntegration = (integrationName: keyof typeof integrations) => {
    setIntegrations((prev) => ({
      ...prev,
      [integrationName]: !prev[integrationName],
    }));
  };

  // Integration data
  const activeIntegrations = Object.values(integrations).filter(Boolean).length;
  const totalIntegrations = Object.keys(integrations).length;

  const integrationList = [
    {
      id: 'attendanceDevice',
      name: 'Attendance System',
      description: 'Hardware attendance device integration',
      icon: Clock,
      enabled: integrations.attendanceDevice,
      status: 'connected',
      lastSync: '5 minutes ago',
    },
    {
      id: 'payroll',
      name: 'Payroll Integration',
      description: 'Connect to external payroll systems',
      icon: DollarSign,
      enabled: integrations.payroll,
      status: 'connected',
      lastSync: '1 hour ago',
    },
    {
      id: 'email',
      name: 'Email Service',
      description: 'SMTP and email notification service',
      icon: Mail,
      enabled: integrations.email,
      status: 'connected',
      lastSync: '30 seconds ago',
    },
  ];

  const connectedIntegrations = integrationList.filter(
    (int) => int.status === 'connected'
  ).length;

  // Sheet management state
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(
    null
  );

  // Function to render configuration forms based on integration type
  const renderConfigForm = () => {
    switch (selectedIntegration) {
      case 'attendanceDevice':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="device-ip">Device IP Address</Label>
              <Input id="device-ip" placeholder="192.168.1.100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="device-port">Port</Label>
              <Input id="device-port" placeholder="4370" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="device-type">Device Type</Label>
              <Select defaultValue="biometric">
                <SelectTrigger id="device-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="biometric">Biometric Scanner</SelectItem>
                  <SelectItem value="rfid">RFID Card Reader</SelectItem>
                  <SelectItem value="face">Face Recognition</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sync-interval">
                Auto-Sync Interval (minutes)
              </Label>
              <Input
                id="sync-interval"
                type="number"
                placeholder="5"
                defaultValue="5"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="device-location">Device Location</Label>
              <Input
                id="device-location"
                placeholder="Main Office - Entrance"
              />
            </div>
          </div>
        );
      case 'payroll':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="payroll-provider">Payroll Provider</Label>
              <Select defaultValue="custom">
                <SelectTrigger id="payroll-provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Custom API</SelectItem>
                  <SelectItem value="adp">ADP</SelectItem>
                  <SelectItem value="gusto">Gusto</SelectItem>
                  <SelectItem value="quickbooks">QuickBooks Payroll</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="api-endpoint">API Endpoint</Label>
              <Input
                id="api-endpoint"
                placeholder="https://api.payroll.com/v1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <Input
                id="api-key"
                type="password"
                placeholder="••••••••••••••••"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-id">Company ID</Label>
              <Input id="company-id" placeholder="COMP-12345" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sync-schedule">Sync Schedule</Label>
              <Select defaultValue="daily">
                <SelectTrigger id="sync-schedule">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">Real-time</SelectItem>
                  <SelectItem value="hourly">Hourly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      case 'email':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="smtp-host">SMTP Host</Label>
              <Input id="smtp-host" placeholder="smtp.gmail.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtp-port">SMTP Port</Label>
              <Input
                id="smtp-port"
                type="number"
                placeholder="587"
                defaultValue="587"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtp-user">SMTP Username</Label>
              <Input id="smtp-user" placeholder="noreply@company.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtp-pass">SMTP Password</Label>
              <Input
                id="smtp-pass"
                type="password"
                placeholder="••••••••••••••••"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="from-email">From Email Address</Label>
              <Input id="from-email" placeholder="noreply@company.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="from-name">From Name</Label>
              <Input id="from-name" placeholder="HR System" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-encryption">Encryption</Label>
              <Select defaultValue="tls">
                <SelectTrigger id="email-encryption">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tls">TLS</SelectItem>
                  <SelectItem value="ssl">SSL</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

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

      {/* Integration Overview */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Integrations */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Plug className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total Available
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {totalIntegrations}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Integration options
              </p>
            </CardContent>
          </Card>

          {/* Active Integrations */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Active
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {activeIntegrations}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Enabled integrations
              </p>
            </CardContent>
          </Card>

          {/* Connected */}
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Connected
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {connectedIntegrations}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Live connections
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Available Integrations */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Available Integrations</CardTitle>
            <CardDescription>
              Connect and manage third-party services and applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {integrationList.map((integration) => {
                const Icon = integration.icon;
                const isConnected = integration.status === 'connected';
                return (
                  <div
                    key={integration.id}
                    className="flex items-start gap-4 p-4 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        integration.enabled ? 'bg-blue-500/10' : 'bg-muted'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          integration.enabled
                            ? 'text-blue-500'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-foreground">
                          {integration.name}
                        </h4>
                        {isConnected ? (
                          <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                          >
                            Connected
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-[10px] bg-muted text-muted-foreground"
                          >
                            Disconnected
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {integration.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Last sync: {integration.lastSync}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Switch
                        checked={integration.enabled}
                        onCheckedChange={() =>
                          toggleIntegration(
                            integration.id as keyof typeof integrations
                          )
                        }
                      />
                      {integration.enabled && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2"
                          onClick={() => setSelectedIntegration(integration.id)}
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          <span className="text-xs">Config</span>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Integration Logs */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">
              Recent Integration Activity
            </CardTitle>
            <CardDescription>
              Monitor integration health and sync history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                {
                  integration: 'Email Service',
                  action: 'Notification sent',
                  time: '30 seconds ago',
                  status: 'success',
                },
                {
                  integration: 'Attendance System',
                  action: 'Records updated',
                  time: '5 minutes ago',
                  status: 'success',
                },
                {
                  integration: 'Payroll Integration',
                  action: 'Data synchronized',
                  time: '1 hour ago',
                  status: 'success',
                },
              ].map((log, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        log.status === 'success'
                          ? 'bg-emerald-500'
                          : 'bg-red-500'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {log.integration}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.action}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{log.time}</p>
                    <Badge
                      variant={
                        log.status === 'success' ? 'secondary' : 'destructive'
                      }
                      className="h-5 mt-1 text-[10px]"
                    >
                      {log.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sheet component for configuration forms */}
      <Sheet
        open={selectedIntegration !== null}
        onOpenChange={() => setSelectedIntegration(null)}
      >
        <SheetContent className="sm:max-w-[540px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {selectedIntegration === 'attendanceDevice' &&
                'Attendance System Configuration'}
              {selectedIntegration === 'payroll' &&
                'Payroll Integration Configuration'}
              {selectedIntegration === 'email' && 'Email Service Configuration'}
            </SheetTitle>
            <SheetDescription>
              Configure the integration settings and connection parameters
            </SheetDescription>
          </SheetHeader>
          <div className="py-6">{renderConfigForm()}</div>
          <SheetFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedIntegration(null)}
            >
              Cancel
            </Button>
            <Button onClick={() => setSelectedIntegration(null)}>
              Save Configuration
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

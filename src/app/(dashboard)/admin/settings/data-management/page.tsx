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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  Database,
  HardDrive,
  Download,
  Upload,
  FileText,
  Clock,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Archive,
  FileCheck,
} from 'lucide-react';
import { toast } from 'sonner';

export default function DataManagementPage() {
  const router = useRouter();

  // Storage state
  const totalStorage = 1024; // GB
  const usedStorage = 687; // GB
  const availableStorage = totalStorage - usedStorage;
  const storagePercentage = (usedStorage / totalStorage) * 100;

  // Backup settings
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupFrequency, setBackupFrequency] = useState('daily');

  // Data retention
  const [retentionPolicy, setRetentionPolicy] = useState({
    employeeRecords: '7',
    attendanceLogs: '5',
    leaveRecords: '3',
    payrollData: '10',
  });

  // Export options
  const [exportFormat, setExportFormat] = useState('csv');

  // Audit log settings
  const [auditLogEnabled, setAuditLogEnabled] = useState(true);
  const [auditLogRetention, setAuditLogRetention] = useState('90');

  // Compliance settings
  const [complianceSettings, setComplianceSettings] = useState({
    gdprCompliance: true,
    dataEncryption: true,
    anonymization: false,
  });

  // File type restrictions
  const [allowedFileTypes, setAllowedFileTypes] = useState({
    pdf: true,
    docx: true,
    xlsx: true,
    jpg: true,
    png: true,
    zip: false,
  });

  const handleExportData = () => {
    toast.success(
      "Data export initiated. You'll receive a download link via email."
    );
  };

  const handleBackupNow = () => {
    toast.success('Manual backup started successfully');
  };

  const handleCleanupStorage = () => {
    toast.success('Storage cleanup scheduled. Removing temporary files...');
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

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Storage Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <HardDrive className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total Storage
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {totalStorage} GB
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Enterprise Plan
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Database className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Used Storage
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {usedStorage} GB
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {storagePercentage.toFixed(1)}% utilized
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Available
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {availableStorage} GB
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Free space remaining
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <FileText className="h-5 w-5 text-purple-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total Documents
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">12,847</p>
              <p className="text-xs text-muted-foreground mt-1">
                Across all modules
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Storage Usage Progress */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Storage Capacity</CardTitle>
            <CardDescription>
              Current storage utilization and available space
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">
                  Storage Utilization
                </span>
                <span className="font-semibold text-foreground">
                  {storagePercentage.toFixed(1)}%
                </span>
              </div>
              <Progress value={storagePercentage} className="h-2" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {usedStorage} GB of {totalStorage} GB used
                </span>
                <span>{availableStorage} GB remaining</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <div className="p-4 rounded-lg border border-border/50 bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-blue-500" />
                  <p className="text-sm font-medium text-foreground">
                    Documents
                  </p>
                </div>
                <p className="text-2xl font-bold text-foreground">285 GB</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Employee files & records
                </p>
              </div>

              <div className="p-4 rounded-lg border border-border/50 bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  <Archive className="h-4 w-4 text-purple-500" />
                  <p className="text-sm font-medium text-foreground">Backups</p>
                </div>
                <p className="text-2xl font-bold text-foreground">402 GB</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Automated system backups
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCleanupStorage}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Cleanup Storage
              </Button>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Manage Files
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Document Storage Policies */}
        <Card className="border-border/40">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">
                  Document Storage Policies
                </CardTitle>
                <CardDescription>
                  Configure storage limits and file type restrictions
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/admin/hr-configuration/policies')}
              >
                View All Policies
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <Label>Maximum File Size</Label>
                <Select defaultValue="10">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 MB</SelectItem>
                    <SelectItem value="10">10 MB</SelectItem>
                    <SelectItem value="25">25 MB</SelectItem>
                    <SelectItem value="50">50 MB</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Storage Quota per User</Label>
                <Select defaultValue="500">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100">100 MB</SelectItem>
                    <SelectItem value="500">500 MB</SelectItem>
                    <SelectItem value="1000">1 GB</SelectItem>
                    <SelectItem value="2000">2 GB</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Allowed File Types</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(allowedFileTypes).map(([type, enabled]) => (
                  <div
                    key={type}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card"
                  >
                    <div className="flex items-center gap-2">
                      <FileCheck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium uppercase">
                        .{type}
                      </span>
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) =>
                        setAllowedFileTypes((prev) => ({
                          ...prev,
                          [type]: checked as boolean,
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Backup & Recovery */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Archive className="h-5 w-5 text-blue-500" />
              Backup & Recovery
            </CardTitle>
            <CardDescription>
              Automated backup configuration and manual backup options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">
                    Automatic Backups
                  </p>
                  {autoBackup && (
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-[10px] bg-emerald-500/10 text-emerald-600"
                    >
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {autoBackup
                    ? 'System backups are running on schedule'
                    : 'Automatic backups are disabled'}
                </p>
              </div>
              <Switch checked={autoBackup} onCheckedChange={setAutoBackup} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <Label>Backup Frequency</Label>
                <Select
                  value={backupFrequency}
                  onValueChange={setBackupFrequency}
                  disabled={!autoBackup}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Every Hour</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Last Backup</Label>
                <div className="flex items-center gap-2 h-10 px-3 py-2 border rounded-md bg-muted/50">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">
                    Today at 3:00 AM
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
              <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Next scheduled backup
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Tomorrow at 3:00 AM (in 18 hours)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={handleBackupNow}>
                <Database className="h-4 w-4 mr-2" />
                Backup Now
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download Backup
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Retention Policies */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Data Retention Policies</CardTitle>
            <CardDescription>
              Define how long different types of data should be retained
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label>Employee Records</Label>
                  <Select
                    value={retentionPolicy.employeeRecords}
                    onValueChange={(value) =>
                      setRetentionPolicy((prev) => ({
                        ...prev,
                        employeeRecords: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 years</SelectItem>
                      <SelectItem value="5">5 years</SelectItem>
                      <SelectItem value="7">7 years</SelectItem>
                      <SelectItem value="10">10 years</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Attendance Logs</Label>
                  <Select
                    value={retentionPolicy.attendanceLogs}
                    onValueChange={(value) =>
                      setRetentionPolicy((prev) => ({
                        ...prev,
                        attendanceLogs: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 year</SelectItem>
                      <SelectItem value="3">3 years</SelectItem>
                      <SelectItem value="5">5 years</SelectItem>
                      <SelectItem value="7">7 years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Leave Records</Label>
                  <Select
                    value={retentionPolicy.leaveRecords}
                    onValueChange={(value) =>
                      setRetentionPolicy((prev) => ({
                        ...prev,
                        leaveRecords: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 year</SelectItem>
                      <SelectItem value="3">3 years</SelectItem>
                      <SelectItem value="5">5 years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Payroll Data</Label>
                  <Select
                    value={retentionPolicy.payrollData}
                    onValueChange={(value) =>
                      setRetentionPolicy((prev) => ({
                        ...prev,
                        payrollData: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 years</SelectItem>
                      <SelectItem value="10">10 years</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-start gap-2 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                    Legal Compliance Notice
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Ensure retention policies comply with local labor laws and
                    regulations
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Export Data */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Export Data</CardTitle>
            <CardDescription>
              Download your organization's data in various formats
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <Label>Export Format</Label>
                <Select value={exportFormat} onValueChange={setExportFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csv">CSV (Comma Separated)</SelectItem>
                    <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="pdf">PDF Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Data Range</Label>
                <Select defaultValue="all">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">Current Month</SelectItem>
                    <SelectItem value="quarter">Last Quarter</SelectItem>
                    <SelectItem value="year">Last Year</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleExportData} className="w-full md:w-auto">
              <Download className="h-4 w-4 mr-2" />
              Export All Data
            </Button>
          </CardContent>
        </Card>

        {/* Audit Logs */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Audit Logs</CardTitle>
            <CardDescription>
              Track data access and modifications across the system
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">
                    Enable Audit Logging
                  </p>
                  {auditLogEnabled && (
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-[10px] bg-blue-500/10 text-blue-600"
                    >
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Track all data access and modifications
                </p>
              </div>
              <Switch
                checked={auditLogEnabled}
                onCheckedChange={setAuditLogEnabled}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <Label>Audit Log Retention</Label>
                <Select
                  value={auditLogRetention}
                  onValueChange={setAuditLogRetention}
                  disabled={!auditLogEnabled}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                    <SelectItem value="180">180 days</SelectItem>
                    <SelectItem value="365">1 year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Total Audit Entries</Label>
                <div className="flex items-center gap-2 h-10 px-3 py-2 border rounded-md bg-muted/50">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">
                    24,578 entries
                  </span>
                </div>
              </div>
            </div>

            <Button variant="outline" disabled={!auditLogEnabled}>
              <FileText className="h-4 w-4 mr-2" />
              View Audit Logs
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

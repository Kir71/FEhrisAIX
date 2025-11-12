'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Mail,
  MessageSquare,
  Smartphone,
  Bell,
  Send,
  Slack,
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

export default function NotificationsCommunicationsPage() {
  const router = useRouter();

  const [channels, setChannels] = useState({
    email: true,
    sms: true,
    push: true,
    inApp: true,
    slack: false,
    whatsapp: false,
  });

  const [testEmail, setTestEmail] = useState('');
  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState(
    'This is a test notification from the HR system.'
  );

  const [templates, setTemplates] = useState({
    leaveApproval: true,
    payslip: true,
    attendance: false,
    birthday: true,
    announcement: false,
  });

  const [scheduled, setScheduled] = useState({
    dailyReport: false,
    weeklyDigest: true,
    monthlyReport: false,
  });

  const toggleChannel = (channel: keyof typeof channels) => {
    setChannels((prev) => ({
      ...prev,
      [channel]: !prev[channel],
    }));
  };

  const toggleTemplate = (template: keyof typeof templates) => {
    setTemplates((prev) => ({
      ...prev,
      [template]: !prev[template],
    }));
  };

  const toggleScheduled = (scheduleId: keyof typeof scheduled) => {
    setScheduled((prev) => ({
      ...prev,
      [scheduleId]: !prev[scheduleId],
    }));
  };

  const handleTestEmail = () => {
    if (!testEmail) {
      toast.error('Email Required', {
        description: 'Please enter an email address to send test notification.',
      });
      return;
    }
    toast.success('Test Email Sent', {
      description: `Test email notification sent to ${testEmail}`,
    });
  };

  const handleTestSMS = () => {
    if (!testPhone) {
      toast.error('Phone Required', {
        description: 'Please enter a phone number to send test SMS.',
      });
      return;
    }
    toast.success('Test SMS Sent', {
      description: `Test SMS sent to ${testPhone}`,
    });
  };

  const handleTestPush = () => {
    toast.success('Test Push Sent', {
      description: 'Test push notification sent to all connected devices.',
    });
  };

  const handleTestInApp = () => {
    toast.success('Test In-App Notification', {
      description: 'This is how in-app notifications will appear.',
    });
  };

  // Stats
  const activeChannels = Object.values(channels).filter(Boolean).length;
  const totalChannels = Object.keys(channels).length;
  const activeTemplates = Object.values(templates).filter(Boolean).length;
  const sentToday = 1247;
  const sentThisMonth = 18532;

  const channelList = [
    {
      id: 'email',
      name: 'Email Notifications',
      description: 'Send notifications via email',
      icon: Mail,
      enabled: channels.email,
      color: 'blue',
    },
    {
      id: 'sms',
      name: 'SMS Notifications',
      description: 'Send text messages for urgent alerts',
      icon: MessageSquare,
      enabled: channels.sms,
      color: 'green',
    },
    {
      id: 'push',
      name: 'Push Notifications',
      description: 'Mobile app push notifications',
      icon: Smartphone,
      enabled: channels.push,
      color: 'purple',
    },
    {
      id: 'inApp',
      name: 'In-App Notifications',
      description: 'Notifications within the web application',
      icon: Bell,
      enabled: channels.inApp,
      color: 'amber',
    },
    {
      id: 'slack',
      name: 'Slack Integration',
      description: 'Send notifications to Slack channels',
      icon: Slack,
      enabled: channels.slack,
      color: 'pink',
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Business',
      description: 'Send notifications via WhatsApp',
      icon: MessageSquare,
      enabled: channels.whatsapp,
      color: 'emerald',
    },
  ];

  const templateList = [
    {
      id: 'leaveApproval',
      name: 'Leave Approval',
      enabled: templates.leaveApproval,
    },
    { id: 'payslip', name: 'Payslip Generated', enabled: templates.payslip },
    {
      id: 'attendance',
      name: 'Attendance Alert',
      enabled: templates.attendance,
    },
    { id: 'birthday', name: 'Birthday Wishes', enabled: templates.birthday },
    {
      id: 'announcement',
      name: 'Company Announcement',
      enabled: templates.announcement,
    },
  ];

  const scheduledList = [
    {
      id: 'dailyReport',
      name: 'Daily Attendance Report',
      time: '9:00 AM',
      enabled: scheduled.dailyReport,
    },
    {
      id: 'weeklyDigest',
      name: 'Weekly HR Digest',
      time: 'Monday 8:00 AM',
      enabled: scheduled.weeklyDigest,
    },
    {
      id: 'monthlyReport',
      name: 'Monthly Analytics',
      time: '1st of month',
      enabled: scheduled.monthlyReport,
    },
  ];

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
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Zap className="h-5 w-5 text-blue-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Active Channels
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {activeChannels}/{totalChannels}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Notification channels
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Send className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Sent Today
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {sentToday.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Notifications sent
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
                  Active Templates
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {activeTemplates}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Notification templates
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  This Month
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {sentThisMonth.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Total sent</p>
            </CardContent>
          </Card>
        </div>

        {/* Notification Channels */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Notification Channels</CardTitle>
            <CardDescription>
              Enable or disable notification delivery channels for your
              organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {channelList.map((channel) => {
                const Icon = channel.icon;
                return (
                  <div
                    key={channel.id}
                    className="flex items-start gap-4 p-4 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        channel.enabled
                          ? `bg-${channel.color}-500/10`
                          : 'bg-muted'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          channel.enabled
                            ? `text-${channel.color}-500`
                            : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-foreground">
                          {channel.name}
                        </h4>
                        {channel.enabled && (
                          <Badge
                            variant="secondary"
                            className="h-5 px-1.5 text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                          >
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {channel.description}
                      </p>
                    </div>
                    <Switch
                      checked={channel.enabled}
                      onCheckedChange={() =>
                        toggleChannel(channel.id as keyof typeof channels)
                      }
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Test Notifications Module */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-500" />
              Test Notifications
            </CardTitle>
            <CardDescription>
              Send test notifications to verify channel configuration and
              message delivery
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Email Test */}
            <div className="space-y-3 p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">
                  Test Email Notification
                </h4>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter email address"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={handleTestEmail}
                  variant="outline"
                  className="gap-2 bg-transparent"
                >
                  <Send className="h-4 w-4" />
                  Send Test
                </Button>
              </div>
            </div>

            {/* SMS Test */}
            <div className="space-y-3 p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">Test SMS Notification</h4>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter phone number"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={handleTestSMS}
                  variant="outline"
                  className="gap-2 bg-transparent"
                >
                  <Send className="h-4 w-4" />
                  Send Test
                </Button>
              </div>
            </div>

            {/* Message Content */}
            <div className="space-y-3 p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">Test Message Content</h4>
              </div>
              <Textarea
                placeholder="Enter test message content"
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                className="min-h-[80px] resize-none"
              />
            </div>

            {/* Quick Test Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleTestPush}
                variant="outline"
                className="gap-2 bg-transparent"
              >
                <Smartphone className="h-4 w-4" />
                Test Push Notification
              </Button>
              <Button
                onClick={handleTestInApp}
                variant="outline"
                className="gap-2 bg-transparent"
              >
                <Bell className="h-4 w-4" />
                Test In-App Notification
              </Button>
            </div>

            {/* Test Result */}
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div className="text-xs text-blue-600 dark:text-blue-400">
                  <p className="font-medium">Test notifications help verify:</p>
                  <ul className="mt-1 space-y-0.5 list-disc list-inside">
                    <li>Channel connectivity and configuration</li>
                    <li>Message formatting and delivery</li>
                    <li>User experience and timing</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Templates */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Notification Templates</CardTitle>
            <CardDescription>
              Manage automated notification templates for different events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {templateList.map((template) => (
                <div
                  key={template.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      {template.name}
                    </span>
                    {template.enabled && (
                      <Badge
                        variant="secondary"
                        className="h-5 px-1.5 text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                      >
                        Active
                      </Badge>
                    )}
                  </div>
                  <Switch
                    checked={template.enabled}
                    onCheckedChange={() =>
                      toggleTemplate(template.id as keyof typeof templates)
                    }
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Scheduled Notifications */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Scheduled Notifications</CardTitle>
            <CardDescription>
              Automated notifications sent at specific times
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {scheduledList.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <span className="text-sm font-medium text-foreground block">
                        {item.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.time}
                      </span>
                    </div>
                    {item.enabled && (
                      <Badge
                        variant="secondary"
                        className="h-5 px-1.5 text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                      >
                        Active
                      </Badge>
                    )}
                  </div>
                  <Switch
                    checked={item.enabled}
                    onCheckedChange={() =>
                      toggleScheduled(item.id as keyof typeof scheduled)
                    }
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notification Logs */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">Recent Notification Log</CardTitle>
            <CardDescription>
              Track sent notifications and delivery status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                {
                  type: 'Email',
                  message: 'Leave approval notification',
                  status: 'Delivered',
                  time: '2 mins ago',
                },
                {
                  type: 'SMS',
                  message: 'Attendance alert',
                  status: 'Delivered',
                  time: '15 mins ago',
                },
                {
                  type: 'Push',
                  message: 'Payslip generated',
                  status: 'Delivered',
                  time: '1 hour ago',
                },
                {
                  type: 'In-App',
                  message: 'New announcement',
                  status: 'Delivered',
                  time: '2 hours ago',
                },
              ].map((log, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-muted rounded">
                      <Bell className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {log.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.type} • {log.time}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className="bg-emerald-500/10 text-emerald-600 border-emerald-200"
                  >
                    {log.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

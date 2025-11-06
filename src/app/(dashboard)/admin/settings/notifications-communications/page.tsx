'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Save,
  Mail,
  MessageSquare,
  Smartphone,
  Bell,
} from 'lucide-react';
import { toast } from 'sonner';

export default function NotificationsCommunicationsPage() {
  const router = useRouter();
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [reminderFrequency, setReminderFrequency] = useState('daily-9am');

  const [reminders, setReminders] = useState({
    pendingLeave: true,
    expiringDocs: false,
    pendingClaims: true,
    upcomingReviews: false,
    incompleteTimesheets: true,
    probationEnding: false,
  });

  const handleSave = () => {
    toast.success('Settings Saved', {
      description: 'Notification settings have been updated successfully.',
    });
  };

  const handleCancel = () => {
    router.back();
  };

  const handleTestEmail = () => {
    toast.info('Test Email Sent', {
      description: 'A test email notification has been sent.',
    });
  };

  const handleTestSMS = () => {
    toast.info('Test SMS Sent', {
      description: 'A test SMS notification has been sent.',
    });
  };

  const handleTestPush = () => {
    toast.info('Test Push Sent', {
      description: 'A test push notification has been sent.',
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header with Back Button */}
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

      {/* Main Content */}
      <div className="p-6 space-y-6">
        {/* Notification Channels */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg">Notification Channels</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-600" />
                  <div>
                    <Label className="text-base font-medium">
                      Email Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Enable email notifications
                    </p>
                  </div>
                </div>
                <Switch
                  checked={emailEnabled}
                  onCheckedChange={setEmailEnabled}
                />
              </div>

              <div className="flex items-center justify-between py-3 border-b">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-gray-600" />
                  <div>
                    <Label className="text-base font-medium">
                      SMS Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Enable SMS notifications
                    </p>
                  </div>
                </div>
                <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5 text-gray-600" />
                  <div>
                    <Label className="text-base font-medium">
                      Push Notifications
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Enable push notifications (mobile app)
                    </p>
                  </div>
                </div>
                <Switch
                  checked={pushEnabled}
                  onCheckedChange={setPushEnabled}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Auto-reminders for Pending Tasks */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg">
              Auto-reminders for Pending Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="pendingLeave"
                  checked={reminders.pendingLeave}
                  onCheckedChange={(checked) =>
                    setReminders((prev) => ({
                      ...prev,
                      pendingLeave: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="pendingLeave"
                  className="text-sm font-normal cursor-pointer"
                >
                  Pending leave approvals
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="pendingClaims"
                  checked={reminders.pendingClaims}
                  onCheckedChange={(checked) =>
                    setReminders((prev) => ({
                      ...prev,
                      pendingClaims: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="pendingClaims"
                  className="text-sm font-normal cursor-pointer"
                >
                  Pending claim approvals
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="incompleteTimesheets"
                  checked={reminders.incompleteTimesheets}
                  onCheckedChange={(checked) =>
                    setReminders((prev) => ({
                      ...prev,
                      incompleteTimesheets: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="incompleteTimesheets"
                  className="text-sm font-normal cursor-pointer"
                >
                  Incomplete timesheets
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="expiringDocs"
                  checked={reminders.expiringDocs}
                  onCheckedChange={(checked) =>
                    setReminders((prev) => ({
                      ...prev,
                      expiringDocs: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="expiringDocs"
                  className="text-sm font-normal cursor-pointer"
                >
                  Expiring documents
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="upcomingReviews"
                  checked={reminders.upcomingReviews}
                  onCheckedChange={(checked) =>
                    setReminders((prev) => ({
                      ...prev,
                      upcomingReviews: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="upcomingReviews"
                  className="text-sm font-normal cursor-pointer"
                >
                  Upcoming performance reviews
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="probationEnding"
                  checked={reminders.probationEnding}
                  onCheckedChange={(checked) =>
                    setReminders((prev) => ({
                      ...prev,
                      probationEnding: checked as boolean,
                    }))
                  }
                />
                <Label
                  htmlFor="probationEnding"
                  className="text-sm font-normal cursor-pointer"
                >
                  Probation period ending
                </Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Reminder Frequency</Label>
              <Select
                value={reminderFrequency}
                onValueChange={setReminderFrequency}
              >
                <SelectTrigger className="w-full md:w-[300px]">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily-9am">Daily at 9:00 AM</SelectItem>
                  <SelectItem value="daily-2pm">Daily at 2:00 PM</SelectItem>
                  <SelectItem value="weekly-mon">Weekly on Monday</SelectItem>
                  <SelectItem value="weekly-fri">Weekly on Friday</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Test Notifications */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg">Test Notifications</CardTitle>
            <p className="text-sm text-muted-foreground">
              Send test notifications to verify your configuration
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={handleTestEmail}
                className="gap-2 bg-transparent"
              >
                <Mail className="h-4 w-4" />
                Send Test Email
              </Button>
              <Button
                variant="outline"
                onClick={handleTestSMS}
                className="gap-2 bg-transparent"
              >
                <MessageSquare className="h-4 w-4" />
                Send Test SMS
              </Button>
              <Button
                variant="outline"
                onClick={handleTestPush}
                className="gap-2 bg-transparent"
              >
                <Bell className="h-4 w-4" />
                Send Test Push
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90 z-50">
        <div className="px-6 py-4 flex items-center justify-end gap-3">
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
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function SecurityAccessControlPage() {
  const router = useRouter();
  const [passwordPolicies, setPasswordPolicies] = useState({
    minLength: '8',
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: false,
    expirationDays: '90',
    historyCount: '5',
    failedAttempts: '5',
  });

  const roles = [
    {
      name: 'Super Admin',
      users: 3,
      permissions: 'Full Access',
      status: 'Active',
    },
    {
      name: 'HR Manager',
      users: 12,
      permissions: 'HR Module Access',
      status: 'Active',
    },
    {
      name: 'Manager',
      users: 45,
      permissions: 'Team Management',
      status: 'Active',
    },
    {
      name: 'Employee',
      users: 327,
      permissions: 'Self Service Only',
      status: 'Active',
    },
  ];

  const changeLogs = [
    {
      date: 'Nov 5, 2025 10:30 AM',
      user: 'Admin User',
      module: 'Security Settings',
      action: 'Updated',
      details: 'Changed password expiration to 90 days',
    },
    {
      date: 'Nov 4, 2025 3:15 PM',
      user: 'HR Manager',
      module: 'Role Permissions',
      action: 'Created',
      details: 'Created new role: Department Head',
    },
    {
      date: 'Nov 3, 2025 9:20 AM',
      user: 'Admin User',
      module: 'Application Settings',
      action: 'Updated',
      details: 'Disabled leave application control',
    },
  ];

  const handleSave = () => {
    toast.success('Settings Saved', {
      description: 'Security settings have been updated successfully.',
    });
  };

  const handleCancel = () => {
    router.back();
  };

  const handleCreateRole = () => {
    toast.info('Create Role', {
      description: 'Role creation feature coming soon.',
    });
  };

  const handleEditRole = (roleName: string) => {
    toast.info('Edit Role', {
      description: `Editing ${roleName} role.`,
    });
  };

  const handleCloneRole = (roleName: string) => {
    toast.info('Clone Role', {
      description: `Cloning ${roleName} role.`,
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
        {/* Password Policies */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg">Password Policies</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="minLength">Minimum Password Length</Label>
                <Input
                  id="minLength"
                  type="number"
                  min="6"
                  max="20"
                  value={passwordPolicies.minLength}
                  onChange={(e) =>
                    setPasswordPolicies((prev) => ({
                      ...prev,
                      minLength: e.target.value,
                    }))
                  }
                  className="w-full md:w-[200px]"
                />
              </div>

              <div className="space-y-3">
                <Label>Password Complexity Requirements</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireUppercase"
                      checked={passwordPolicies.requireUppercase}
                      onCheckedChange={(checked) =>
                        setPasswordPolicies((prev) => ({
                          ...prev,
                          requireUppercase: checked as boolean,
                        }))
                      }
                    />
                    <Label
                      htmlFor="requireUppercase"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Require uppercase letter
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireLowercase"
                      checked={passwordPolicies.requireLowercase}
                      onCheckedChange={(checked) =>
                        setPasswordPolicies((prev) => ({
                          ...prev,
                          requireLowercase: checked as boolean,
                        }))
                      }
                    />
                    <Label
                      htmlFor="requireLowercase"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Require lowercase letter
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireNumber"
                      checked={passwordPolicies.requireNumber}
                      onCheckedChange={(checked) =>
                        setPasswordPolicies((prev) => ({
                          ...prev,
                          requireNumber: checked as boolean,
                        }))
                      }
                    />
                    <Label
                      htmlFor="requireNumber"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Require number
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireSpecial"
                      checked={passwordPolicies.requireSpecial}
                      onCheckedChange={(checked) =>
                        setPasswordPolicies((prev) => ({
                          ...prev,
                          requireSpecial: checked as boolean,
                        }))
                      }
                    />
                    <Label
                      htmlFor="requireSpecial"
                      className="text-sm font-normal cursor-pointer"
                    >
                      Require special character
                    </Label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expirationDays">
                    Password Expiration (days)
                  </Label>
                  <Input
                    id="expirationDays"
                    type="number"
                    min="30"
                    max="365"
                    value={passwordPolicies.expirationDays}
                    onChange={(e) =>
                      setPasswordPolicies((prev) => ({
                        ...prev,
                        expirationDays: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="historyCount">Password History Count</Label>
                  <Input
                    id="historyCount"
                    type="number"
                    min="0"
                    max="10"
                    value={passwordPolicies.historyCount}
                    onChange={(e) =>
                      setPasswordPolicies((prev) => ({
                        ...prev,
                        historyCount: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="failedAttempts">
                    Failed Login Attempt Limit
                  </Label>
                  <Input
                    id="failedAttempts"
                    type="number"
                    min="3"
                    max="10"
                    value={passwordPolicies.failedAttempts}
                    onChange={(e) =>
                      setPasswordPolicies((prev) => ({
                        ...prev,
                        failedAttempts: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role-based Permissions Management */}
        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                Role-based Permissions Management
              </CardTitle>
              <Button
                onClick={handleCreateRole}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New Role
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Users Count</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => (
                    <TableRow key={role.name}>
                      <TableCell className="font-medium">{role.name}</TableCell>
                      <TableCell>{role.users}</TableCell>
                      <TableCell>{role.permissions}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-green-50 text-green-700 border-green-200"
                        >
                          {role.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-blue-600"
                            onClick={() => handleEditRole(role.name)}
                          >
                            Edit
                          </Button>
                          <span className="text-muted-foreground">|</span>
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-blue-600"
                            onClick={() => handleCloneRole(role.name)}
                          >
                            Clone
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Change Log */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg">Change Log</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {changeLogs.map((log, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-sm">{log.date}</TableCell>
                      <TableCell className="text-sm">{log.user}</TableCell>
                      <TableCell className="text-sm">{log.module}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {log.details}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

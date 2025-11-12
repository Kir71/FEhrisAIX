'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import {
  ArrowLeft,
  Shield,
  Users,
  Key,
  Lock,
  Eye,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';
import { routePermissions, type RoleCode } from '@/config/route-permissions';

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

  const roles: Array<{
    code: RoleCode;
    name: string;
    description: string;
    users: number;
    color: string;
  }> = [
    {
      code: 'ADMIN',
      name: 'Admin',
      description: 'Full system access',
      users: 3,
      color: 'bg-red-100 text-red-700 border-red-200',
    },
    {
      code: 'HR',
      name: 'HR',
      description: 'HR management access',
      users: 12,
      color: 'bg-blue-100 text-blue-700 border-blue-200',
    },
    {
      code: 'MGR',
      name: 'Manager',
      description: 'Team management access',
      users: 45,
      color: 'bg-purple-100 text-purple-700 border-purple-200',
    },
    {
      code: 'SUP',
      name: 'Supervisor',
      description: 'Supervisory access',
      users: 28,
      color: 'bg-orange-100 text-orange-700 border-orange-200',
    },
    {
      code: 'IT',
      name: 'IT',
      description: 'Technical support access',
      users: 8,
      color: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    },
    {
      code: 'FIN',
      name: 'Finance',
      description: 'Financial access',
      users: 15,
      color: 'bg-green-100 text-green-700 border-green-200',
    },
    {
      code: 'EMP',
      name: 'Employee',
      description: 'Self-service only',
      users: 276,
      color: 'bg-gray-100 text-gray-700 border-gray-200',
    },
  ];

  const changeLogs = [
    {
      date: 'Nov 12, 2025 10:30 AM',
      user: 'Admin User',
      module: 'Password Policies',
      action: 'Updated',
      details: 'Changed password expiration to 90 days',
    },
    {
      date: 'Nov 10, 2025 3:15 PM',
      user: 'Admin User',
      module: 'Password Policies',
      action: 'Updated',
      details: 'Enabled special character requirement',
    },
    {
      date: 'Nov 8, 2025 9:20 AM',
      user: 'Admin User',
      module: 'Password Policies',
      action: 'Updated',
      details: 'Changed failed login attempt limit to 5',
    },
  ];

  const getRoleModules = (roleCode: RoleCode) => {
    const allowedRoutes = routePermissions
      .filter((permission) => permission.allowedRoles.includes(roleCode))
      .map((permission) => ({
        path: permission.path,
        description: permission.description || permission.path,
      }));
    return allowedRoutes;
  };

  const handleSave = () => {
    toast.success('Password policies updated successfully');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-blue-100">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Roles
                  </p>
                  <p className="text-2xl font-bold">{roles.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-green-100">
                  <Users className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Users
                  </p>
                  <p className="text-2xl font-bold">
                    {roles.reduce((sum, role) => sum + role.users, 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-orange-100">
                  <Key className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Active Sessions
                  </p>
                  <p className="text-2xl font-bold">142</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-purple-100">
                  <Activity className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Login Attempts (24h)
                  </p>
                  <p className="text-2xl font-bold">1,247</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Lock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle>Password Policies</CardTitle>
                <CardDescription>
                  Configure password requirements and security settings
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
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
                />
              </div>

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

            <div className="space-y-3">
              <Label>Complexity Requirements</Label>
              <div className="grid gap-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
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
                      className="font-normal cursor-pointer"
                    >
                      Require uppercase letters (A-Z)
                    </Label>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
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
                      className="font-normal cursor-pointer"
                    >
                      Require lowercase letters (a-z)
                    </Label>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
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
                      className="font-normal cursor-pointer"
                    >
                      Require numbers (0-9)
                    </Label>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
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
                      className="font-normal cursor-pointer"
                    >
                      Require special characters (!@#$%^&*)
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <Button
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Save Password Policies
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <CardTitle>Role-Based Access Control</CardTitle>
                <CardDescription>
                  View module access permissions for each role
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {roles.map((role) => {
                const modules = getRoleModules(role.code);
                return (
                  <Card key={role.code} className="border-2">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge
                            variant="outline"
                            className={`${role.color} font-semibold`}
                          >
                            {role.name}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {role.description}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">
                              Users
                            </p>
                            <p className="text-lg font-semibold">
                              {role.users}
                            </p>
                          </div>
                          <Badge className="bg-green-100 text-green-700 border-green-200">
                            Active
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase">
                          Module Access ({modules.length})
                        </Label>
                        <div className="flex flex-wrap gap-2">
                          {modules.map((module) => (
                            <Badge
                              key={module.path}
                              variant="outline"
                              className="bg-gray-50"
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              {module.description}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <Activity className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <CardTitle>Change Log</CardTitle>
                <CardDescription>
                  Recent password policy updates
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border">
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
                      <TableCell className="text-sm font-medium">
                        {log.date}
                      </TableCell>
                      <TableCell className="text-sm">{log.user}</TableCell>
                      <TableCell className="text-sm">{log.module}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-blue-50 text-blue-700"
                        >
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

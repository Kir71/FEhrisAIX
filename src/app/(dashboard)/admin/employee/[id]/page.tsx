'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Edit, Mail, Phone, User } from 'lucide-react';
import {
  useEmployeeStore,
  type Employee,
} from '@/lib/stores/employee/employee-store';

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getEmployeeById } = useEmployeeStore();
  const [employee, setEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    if (params.id) {
      const emp = getEmployeeById(params.id as string);
      setEmployee(emp || null);
    }
  }, [params.id, getEmployeeById]);

  if (!employee) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Employee Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The employee you're looking for doesn't exist.
          </p>
          <Button onClick={() => router.push('/')}>Go Back</Button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatCareerDate = (dateString?: string, isCurrent?: boolean) => {
    if (isCurrent) return 'Present';
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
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
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Edit className="h-4 w-4 mr-2" />
              Edit Employee
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 bg-white">
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger
              value="personal"
              className="text-blue-600 data-[state=active]:text-blue-600"
            >
              Personal Info
            </TabsTrigger>
            <TabsTrigger value="employee">Employee Details</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="payroll">Payroll History</TabsTrigger>
            <TabsTrigger value="leave">Leave History</TabsTrigger>
            <TabsTrigger value="medical">Medical History</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-6 mt-6">
            {/* Basic Information */}
            <Card>
              <CardHeader className="flex flex-row items-center space-y-0 pb-4">
                <CardTitle className="flex items-center space-x-2">
                  <span>Basic Information</span>
                  <Edit className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Column - Profile */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">
                          {employee.fullName}
                        </h3>
                        <p className="text-muted-foreground">
                          {employee.employeeId}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{employee.gender || 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{employee.email || 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{employee.phone || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Middle Column */}
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Place of Birth
                      </p>
                      <p className="font-medium">
                        {employee.placeOfBirth || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Birth Date
                      </p>
                      <p className="font-medium">
                        {formatDate(employee.birthDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Blood Type
                      </p>
                      <p className="font-medium">
                        {employee.bloodType || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Marital Status
                      </p>
                      <p className="font-medium">
                        {employee.maritalStatus || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Religion</p>
                      <p className="font-medium">
                        {employee.religion || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Address and Emergency Contact Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Address */}
              <Card>
                <CardHeader className="flex flex-row items-center space-y-0 pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <span>Address</span>
                    <Edit className="h-4 w-4 text-blue-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Citizen ID Address
                    </p>
                    <p className="font-medium">{employee.address || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Residential Address
                    </p>
                    <p className="font-medium">{employee.address || 'N/A'}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Emergency Contact */}
              <Card>
                <CardHeader className="flex flex-row items-center space-y-0 pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <span>Emergency Contact</span>
                    <Edit className="h-4 w-4 text-blue-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">
                      {employee.emergencyContactName || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Relationship
                    </p>
                    <p className="font-medium">
                      {employee.emergencyContactRelationship || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Phone Number
                    </p>
                    <p className="font-medium">
                      {employee.emergencyContactPhone || 'N/A'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Education and Family Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Education */}
              <Card>
                <CardHeader className="flex flex-row items-center space-y-0 pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <span>Education</span>
                    <Edit className="h-4 w-4 text-blue-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {employee.education?.map((edu, index) => (
                      <div key={edu.id} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        <div className="flex-1">
                          <h4 className="font-medium">{edu.degree}</h4>
                          <p className="text-sm text-muted-foreground">
                            {edu.field} • GPA ({edu.gpa})
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {edu.startYear} - {edu.endYear}
                          </p>
                        </div>
                      </div>
                    ))}
                    {(!employee.education ||
                      employee.education.length === 0) && (
                      <p className="text-muted-foreground text-sm">
                        No education records available
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Family */}
              <Card>
                <CardHeader className="flex flex-row items-center space-y-0 pb-4">
                  <CardTitle className="flex items-center space-x-2">
                    <span>Family</span>
                    <Edit className="h-4 w-4 text-blue-600" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm font-medium text-muted-foreground border-b pb-2">
                      <span>Family Type</span>
                      <span>Name</span>
                    </div>
                    {employee.family?.map((member) => (
                      <div
                        key={member.id}
                        className="grid grid-cols-2 gap-4 text-sm"
                      >
                        <span className="text-muted-foreground">
                          {member.type}
                        </span>
                        <span className="font-medium">{member.name}</span>
                      </div>
                    ))}
                    {(!employee.family || employee.family.length === 0) && (
                      <p className="text-muted-foreground text-sm">
                        No family records available
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Career History */}
            <Card>
              <CardHeader className="flex flex-row items-center space-y-0 pb-4">
                <CardTitle className="flex items-center space-x-2">
                  <span>Career History</span>
                  <Edit className="h-4 w-4 text-blue-600" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {employee.careerHistory?.map((career, index) => (
                    <div key={career.id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <h4 className="font-medium">
                          {career.position} at {career.company}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {career.employmentType} • {career.workType}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatCareerDate(career.startDate)} -{' '}
                          {formatCareerDate(career.endDate, career.isCurrent)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!employee.careerHistory ||
                    employee.careerHistory.length === 0) && (
                    <p className="text-muted-foreground text-sm">
                      No career history available
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other tabs - placeholder content */}
          <TabsContent value="employee" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">
                  Employee details content coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">
                  Attendance records coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payroll" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">
                  Payroll history coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leave" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">
                  Leave history coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medical" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">
                  Medical history coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="mt-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">
                  Documents coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

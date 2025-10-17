'use client';

import type React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Building2,
  Users,
  FileText,
  GraduationCap,
  Heart,
  Shield,
  Clock,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const employeeData = {
  basicInfo: {
    id: 138,
    employee_no: 'TEST02',
    first_name: 'Bruce',
    last_name: 'Lee',
    email: 'test@test.com',
    joined_date: '2025-10-01',
    retired_date: '2046-10-01',
    company_name: 'JB Jurunilai Bersekutu Sdn Bhd',
    company_code: 'JBSB',
    manager_name: 'Mohd Khairul A. Khalid',
    manager_employee_no: 'MKK',
  },
  personalInfo: {
    house_tel_no: '+60387654321',
    mobile_no: '+60198765432',
    personal_email: 'fi.doe.updated@gmail.com',
    address: 'No. 456, Jalan Baru, Taman Seri Petaling',
    postal: '43400',
    city_name: 'Muar',
    state_name: 'Johor',
    country_name: 'Malaysia',
    dob: '1990-10-08',
    gender: 'Male',
    nric_no: '333333333333',
    race: 'Malay',
    religion: 'Islam',
    marital_status: 'Married',
    no_of_children: 1,
    spouse_name: 'Fida Doe',
    spouse_contact_no: '+60123987654',
    img_url:
      'https://jurunilai-images.sgp1.digitaloceanspaces.com/employees/uat/employee-138-1760360653491.jpeg',
  },
  employmentInfo: {
    employment_type: 'Contract',
    job_title: 'Officer In Charge',
    qualification: 'Higher Diploma',
    qualification_level: 'Diploma',
    department_name: 'Technical',
    department_code: 'TEC',
    division_name: 'Property Management',
    division_code: 'PROP',
    branch_name: 'Desa Pandan',
    branch_code: 'DP',
    state_name: 'Kuala Lumpur',
    region_name: 'Central Region',
  },
  careerHistory: [
    {
      company_name: 'JB Jurunilai Bersekutu Sdn Bhd',
      job_title: 'Officer In Charge',
      employment_type: 'Contract',
      department_name: 'Technical',
      division_name: 'Property Management',
      branch_name: 'Desa Pandan',
      start_date: '2025-10-01',
      end_date: null,
      is_current: true,
    },
  ],
};

// Helper Components
function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="flex-1">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-sm">{value}</p>
      </div>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-4 rounded-full bg-muted p-4 text-muted-foreground">
        {icon}
      </div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${day}/${month}/${year}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const fullName = `${employeeData.basicInfo.first_name} ${employeeData.basicInfo.last_name}`;

  const handleBack = () => {
    router.push(`/${urlPrefix}`);
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
          {/* Left Sidebar - Profile Card */}
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  {/* Profile Photo with Badge */}
                  <div className="relative mb-4">
                    <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
                      <AvatarImage
                        src={
                          employeeData.personalInfo.img_url ||
                          '/placeholder.svg'
                        }
                        alt={fullName}
                      />
                      <AvatarFallback className="bg-primary text-3xl text-primary-foreground">
                        {employeeData.basicInfo.first_name[0]}
                        {employeeData.basicInfo.last_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <Badge className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700">
                      {employeeData.basicInfo.employee_no}
                    </Badge>
                  </div>

                  {/* Name and Title */}
                  <h2 className="text-2xl font-bold">{fullName}</h2>
                  <p className="mt-1 text-muted-foreground">
                    {employeeData.employmentInfo.job_title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {employeeData.basicInfo.company_code}
                  </p>

                  {/* Location */}
                  <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{employeeData.personalInfo.country_name}</span>
                  </div>

                  <Separator className="my-6" />

                  {/* Employment Status */}
                  <div className="w-full space-y-4">
                    <h3 className="text-left font-semibold">
                      Employment Status
                    </h3>

                    <div className="space-y-3">
                      <div className="flex items-start gap-3 rounded-lg border p-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-600" />
                        <div className="flex-1 text-left">
                          <p className="font-medium">
                            {employeeData.employmentInfo.employment_type}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Current Employment
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 rounded-lg border p-3">
                        <Building2 className="mt-0.5 h-5 w-5 text-blue-600" />
                        <div className="flex-1 text-left">
                          <p className="font-medium">
                            {employeeData.employmentInfo.department_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {employeeData.employmentInfo.division_name}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg bg-muted p-3 text-left">
                      <p className="text-xs text-muted-foreground">
                        Joined Date
                      </p>
                      <p className="font-medium">
                        {formatDate(employeeData.basicInfo.joined_date)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Content - Tabbed Information */}
          <div>
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 h-auto p-1">
                <TabsTrigger value="overview" className="text-xs sm:text-sm">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="personal" className="text-xs sm:text-sm">
                  Personal
                </TabsTrigger>
                <TabsTrigger value="employment" className="text-xs sm:text-sm">
                  Employment
                </TabsTrigger>
                <TabsTrigger value="career" className="text-xs sm:text-sm">
                  Career
                </TabsTrigger>
                <TabsTrigger value="documents" className="text-xs sm:text-sm">
                  Documents
                </TabsTrigger>
                <TabsTrigger value="emergency" className="text-xs sm:text-sm">
                  Emergency
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Personal Summary */}
                  <Card className="shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                          <User className="h-5 w-5" />
                        </div>
                        Personal Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <InfoRow
                        icon={<Phone />}
                        label="Mobile"
                        value={employeeData.personalInfo.mobile_no}
                      />
                      <InfoRow
                        icon={<Mail />}
                        label="Personal Email"
                        value={employeeData.personalInfo.personal_email}
                      />
                      <InfoRow
                        icon={<Calendar />}
                        label="Date of Birth"
                        value={formatDate(employeeData.personalInfo.dob)}
                      />
                      <InfoRow
                        icon={<User />}
                        label="Gender"
                        value={employeeData.personalInfo.gender}
                      />
                      <InfoRow
                        icon={<Heart />}
                        label="Marital Status"
                        value={employeeData.personalInfo.marital_status}
                      />
                    </CardContent>
                  </Card>

                  {/* Employment Summary */}
                  <Card className="shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <div className="rounded-lg bg-green-100 p-2 text-green-600">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        Employment Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <InfoRow
                        icon={<Building2 />}
                        label="Division"
                        value={employeeData.employmentInfo.division_name}
                      />
                      <InfoRow
                        icon={<Briefcase />}
                        label="Employment Type"
                        value={employeeData.employmentInfo.employment_type}
                      />
                      <InfoRow
                        icon={<GraduationCap />}
                        label="Qualification"
                        value={employeeData.employmentInfo.qualification}
                      />
                      <InfoRow
                        icon={<MapPin />}
                        label="Region"
                        value={employeeData.employmentInfo.region_name}
                      />
                      <InfoRow
                        icon={<Users />}
                        label="Reports To"
                        value={employeeData.basicInfo.manager_name}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="personal" className="space-y-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
                        <User className="h-5 w-5" />
                      </div>
                      Personal Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Contact Information
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Phone />}
                            label="Mobile Number"
                            value={employeeData.personalInfo.mobile_no}
                          />
                          <InfoRow
                            icon={<Phone />}
                            label="House Tel"
                            value={employeeData.personalInfo.house_tel_no}
                          />
                          <InfoRow
                            icon={<Mail />}
                            label="Personal Email"
                            value={employeeData.personalInfo.personal_email}
                          />
                          <InfoRow
                            icon={<Mail />}
                            label="Work Email"
                            value={employeeData.basicInfo.email}
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Address
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<MapPin />}
                            label="Street"
                            value={employeeData.personalInfo.address}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Postal Code"
                            value={employeeData.personalInfo.postal}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="City"
                            value={employeeData.personalInfo.city_name}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="State"
                            value={employeeData.personalInfo.state_name}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Country"
                            value={employeeData.personalInfo.country_name}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Personal Details
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Calendar />}
                            label="Date of Birth"
                            value={formatDate(employeeData.personalInfo.dob)}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Gender"
                            value={employeeData.personalInfo.gender}
                          />
                          <InfoRow
                            icon={<Shield />}
                            label="NRIC No"
                            value={employeeData.personalInfo.nric_no}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Race"
                            value={employeeData.personalInfo.race}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Religion"
                            value={employeeData.personalInfo.religion}
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Family Information
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Heart />}
                            label="Marital Status"
                            value={employeeData.personalInfo.marital_status}
                          />
                          <InfoRow
                            icon={<Users />}
                            label="Number of Children"
                            value={employeeData.personalInfo.no_of_children.toString()}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Spouse Name"
                            value={employeeData.personalInfo.spouse_name}
                          />
                          <InfoRow
                            icon={<Phone />}
                            label="Spouse Contact"
                            value={employeeData.personalInfo.spouse_contact_no}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Employment Tab */}
              <TabsContent value="employment" className="space-y-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      Employment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* ... existing employment content ... */}
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Position Details
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Briefcase />}
                            label="Job Title"
                            value={employeeData.employmentInfo.job_title}
                          />
                          <InfoRow
                            icon={<Building2 />}
                            label="Employment Type"
                            value={employeeData.employmentInfo.employment_type}
                          />
                          <InfoRow
                            icon={<GraduationCap />}
                            label="Qualification"
                            value={employeeData.employmentInfo.qualification}
                          />
                          <InfoRow
                            icon={<GraduationCap />}
                            label="Qualification Level"
                            value={
                              employeeData.employmentInfo.qualification_level
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Organization Structure
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Building2 />}
                            label="Company"
                            value={`${employeeData.basicInfo.company_name} (${employeeData.basicInfo.company_code})`}
                          />
                          <InfoRow
                            icon={<Building2 />}
                            label="Division"
                            value={`${employeeData.employmentInfo.division_name} (${employeeData.employmentInfo.division_code})`}
                          />
                          <InfoRow
                            icon={<Building2 />}
                            label="Department"
                            value={`${employeeData.employmentInfo.department_name} (${employeeData.employmentInfo.department_code})`}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Branch"
                            value={`${employeeData.employmentInfo.branch_name} (${employeeData.employmentInfo.branch_code})`}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Location & Region
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<MapPin />}
                            label="State"
                            value={employeeData.employmentInfo.state_name}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Region"
                            value={employeeData.employmentInfo.region_name}
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Reporting Structure
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Users />}
                            label="Manager"
                            value={`${employeeData.basicInfo.manager_name} (${employeeData.basicInfo.manager_employee_no})`}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                        Employment Dates
                      </h3>
                      <div className="grid gap-4 md:grid-cols-3">
                        <InfoRow
                          icon={<Calendar />}
                          label="Joined Date"
                          value={formatDate(employeeData.basicInfo.joined_date)}
                        />
                        <InfoRow
                          icon={<Calendar />}
                          label="Retirement Date"
                          value={formatDate(
                            employeeData.basicInfo.retired_date
                          )}
                        />
                        <InfoRow
                          icon={<Clock />}
                          label="Confirmed Date"
                          value="Not confirmed"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Career History Tab */}
              <TabsContent value="career" className="space-y-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="rounded-lg bg-teal-100 p-2 text-teal-600">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      Career History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* ... existing career history content ... */}
                    {employeeData.careerHistory.length > 0 ? (
                      <div className="space-y-6">
                        {employeeData.careerHistory.map((position, index) => (
                          <div
                            key={index}
                            className="relative border-l-2 border-primary pl-6 pb-6 last:pb-0"
                          >
                            <div className="absolute -left-2 top-0 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold">
                                  {position.job_title}
                                </h3>
                                {position.is_current && (
                                  <Badge className="bg-success text-success-foreground">
                                    Current
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {position.company_name}
                              </p>
                              <div className="grid gap-2 text-sm md:grid-cols-2">
                                <div className="flex items-center gap-2">
                                  <Building2 className="h-4 w-4 text-muted-foreground" />
                                  <span>
                                    {position.division_name} -{' '}
                                    {position.department_name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-muted-foreground" />
                                  <span>{position.branch_name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                                  <span>{position.employment_type}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  <span>
                                    {formatDate(position.start_date)} -{' '}
                                    {position.end_date
                                      ? formatDate(position.end_date)
                                      : 'Present'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Briefcase />}
                        title="No Career History"
                        description="Career history information will appear here once added."
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Documents Tab */}
              <TabsContent value="documents" className="space-y-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                        <FileText className="h-5 w-5" />
                      </div>
                      Documents
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <EmptyState
                      icon={<FileText />}
                      title="No Documents"
                      description="Employee documents will appear here once uploaded."
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Emergency Contacts Tab */}
              <TabsContent value="emergency" className="space-y-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="rounded-lg bg-red-100 p-2 text-red-600">
                        <Shield className="h-5 w-5" />
                      </div>
                      Emergency Contacts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <EmptyState
                      icon={<Shield />}
                      title="No Emergency Contacts"
                      description="Emergency contact information will appear here once added."
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

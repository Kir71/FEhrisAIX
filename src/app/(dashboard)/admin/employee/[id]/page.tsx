'use client';

import { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Mail, Phone, User } from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const { getEmployeeCompleteProfile, completeProfile, loading } =
    useEmployeeStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id)).catch(() => {
        setError('Failed to load employee profile');
      });
    }
  }, [params.id, getEmployeeCompleteProfile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Loading...</h2>
          <p className="text-muted-foreground">Fetching employee information</p>
        </div>
      </div>
    );
  }

  if (!completeProfile || error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Employee Not Found</h2>
          <p className="text-muted-foreground mb-4">
            {error || "The employee you're looking for doesn't exist."}
          </p>
          <Button onClick={() => router.push('/')}>Go Back</Button>
        </div>
      </div>
    );
  }

  const { basicInfo, personalInfo, employmentInfo, emergencyContacts } =
    completeProfile;

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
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
            <TabsTrigger value="employee">Employment Details</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="payroll">Payroll History</TabsTrigger>
            <TabsTrigger value="leave">Leave History</TabsTrigger>
            <TabsTrigger value="medical">Medical History</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-6 mt-6">
            {/* Basic Information */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Basic Information</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    router.push(
                      `${urlPrefix}/employee/${params.id}/edit/basic-information`
                    )
                  }
                >
                  <Edit className="h-4 w-4 text-blue-600" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Column - Profile */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                        {personalInfo?.img_url ? (
                          <img
                            src={personalInfo.img_url || '/placeholder.svg'}
                            alt={`${basicInfo.first_name} ${basicInfo.last_name}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="h-6 w-6 text-gray-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">
                          {basicInfo.first_name} {basicInfo.last_name}
                        </h3>
                        <p className="text-muted-foreground">
                          {basicInfo.employee_no}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{personalInfo?.gender || 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span>{basicInfo.email || 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{personalInfo?.mobile_no || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Middle Column */}
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        NRIC Number
                      </p>
                      <p className="font-medium">
                        {personalInfo?.nric_no || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Birth Date
                      </p>
                      <p className="font-medium">
                        {formatDate(personalInfo?.dob)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Race</p>
                      <p className="font-medium">
                        {personalInfo?.race || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Home Telephone
                      </p>
                      <p className="font-medium">
                        {personalInfo?.house_tel_no || 'N/A'}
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
                        {personalInfo?.marital_status || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Religion</p>
                      <p className="font-medium">
                        {personalInfo?.religion || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Number of Children
                      </p>
                      <p className="font-medium">
                        {personalInfo?.no_of_children ?? 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Personal Email
                      </p>
                      <p className="font-medium">
                        {personalInfo?.personal_email || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-6">
                {/* Address */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>Address</CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        router.push(
                          `${urlPrefix}/employee/${params.id}/edit/address`
                        )
                      }
                    >
                      <Edit className="h-4 w-4 text-blue-600" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Residential Address
                      </p>
                      <p className="font-medium">
                        {personalInfo?.address || 'N/A'}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {[
                          personalInfo?.postal,
                          personalInfo?.city_name,
                          personalInfo?.state_name,
                          personalInfo?.country_name,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'N/A'}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Spouse Information */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>Spouse Information</CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() =>
                        router.push(
                          `${urlPrefix}/employee/${params.id}/edit/spouse-information`
                        )
                      }
                    >
                      <Edit className="h-4 w-4 text-blue-600" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Spouse Name
                        </p>
                        <p className="font-medium">
                          {personalInfo?.spouse_name || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Spouse Contact
                        </p>
                        <p className="font-medium">
                          {personalInfo?.spouse_contact_no || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Emergency Contact */}
              <Card className="h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <CardTitle>Emergency Contact</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() =>
                      router.push(
                        `${urlPrefix}/employee/${params.id}/edit/emergency-contact`
                      )
                    }
                  >
                    <Edit className="h-4 w-4 text-blue-600" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {emergencyContacts && emergencyContacts.length > 0 ? (
                    emergencyContacts
                      .sort((a, b) => a.priority_order - b.priority_order)
                      .map((contact) => (
                        <div
                          key={contact.id}
                          className="space-y-2 pb-4 border-b last:border-b-0 last:pb-0"
                        >
                          {contact.is_primary && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                              Primary Contact
                            </span>
                          )}
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Name
                            </p>
                            <p className="font-medium">
                              {contact.contact_name || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Relationship
                            </p>
                            <p className="font-medium">
                              {contact.relationship || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Phone Number
                            </p>
                            <p className="font-medium">
                              {contact.contact_no || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Email
                            </p>
                            <p className="font-medium">
                              {contact.email || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Address
                            </p>
                            <p className="font-medium text-sm">
                              {contact.address || 'N/A'}
                            </p>
                          </div>
                        </div>
                      ))
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      No emergency contacts available
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Employment Details tab */}
          <TabsContent value="employee" className="space-y-6 mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Employment Information</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    router.push(
                      `${urlPrefix}/employee/${params.id}/edit/employment-information`
                    )
                  }
                >
                  <Edit className="h-4 w-4 text-blue-600" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Basic Info Section */}
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Employee Number
                    </p>
                    <p className="font-medium">
                      {basicInfo.employee_no || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Company</p>
                    <p className="font-medium">
                      {basicInfo.company_name || 'N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {basicInfo.company_code || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Reporting Manager
                    </p>
                    <p className="font-medium">
                      {basicInfo.manager_name || 'N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {basicInfo.manager_employee_no || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Employment Status
                    </p>
                    <div className="mt-1">
                      {basicInfo.employee_status ? (
                        <Badge className="bg-blue-600 hover:bg-blue-700 text-white">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500 hover:bg-red-600 text-white">
                          Inactive
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Joined Date</p>
                    <p className="font-medium">
                      {formatDate(basicInfo.joined_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Confirmed Date
                    </p>
                    <p className="font-medium">
                      {formatDate(basicInfo.confirmed_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Probation End Date
                    </p>
                    <p className="font-medium">
                      {formatDate(basicInfo.probation_end_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Resigned Date
                    </p>
                    <p className="font-medium">
                      {formatDate(basicInfo.resigned_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Retired Date
                    </p>
                    <p className="font-medium">
                      {formatDate(basicInfo.retired_date)}
                    </p>
                  </div>

                  {/* Employment Info Section */}
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Employment Type
                    </p>
                    <p className="font-medium">
                      {employmentInfo?.employment_type || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Job Title</p>
                    <p className="font-medium">
                      {employmentInfo?.job_title || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Qualification
                    </p>
                    <p className="font-medium">
                      {employmentInfo?.qualification || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Division</p>
                    <p className="font-medium">
                      {employmentInfo?.division_name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Department</p>
                    <p className="font-medium">
                      {employmentInfo?.department_name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Branch</p>
                    <p className="font-medium">
                      {employmentInfo?.branch_name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Region</p>
                    <p className="font-medium">
                      {employmentInfo?.region_name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">EPF Number</p>
                    <p className="font-medium">
                      {employmentInfo?.epf_no || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      SOCSO Number
                    </p>
                    <p className="font-medium">
                      {employmentInfo?.socso_no || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tax Number</p>
                    <p className="font-medium">
                      {employmentInfo?.tax_no || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tabung Haji Number
                    </p>
                    <p className="font-medium">
                      {employmentInfo?.tabung_haji_no || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">ASNB Number</p>
                    <p className="font-medium">
                      {employmentInfo?.asnb_no || 'N/A'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

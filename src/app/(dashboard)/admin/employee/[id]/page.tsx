'use client';

import { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ImageUploadDialog } from '@/components/employee/image-upload-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  User,
  Upload,
  Trash2,
  Loader2,
  Plus,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import { useEmployeeImageStore } from '@/lib/stores/employee/employee-image-store';
import { useEducationStore } from '@/lib/stores/hr/education';
import { useCareerStore } from '@/lib/stores/hr/career';
import { useFamilyMemberStore } from '@/lib/stores/hr/family';
import { useWorkModelAssignmentStore } from '@/lib/stores/work-model-assignment';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AttendanceTab } from '@/components/employee/attendance-tab';

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const [urlPrefix, setUrlPrefix] = useState('');
  const { getEmployeeCompleteProfile, completeProfile, loading } =
    useEmployeeStore();
  const [error, setError] = useState<string | null>(null);

  const { isUploading, isDeleting, uploadEmployeeImage, deleteEmployeeImage } =
    useEmployeeImageStore();
  const { educationHistory, getEmployeeEducationHistory } = useEducationStore();
  const { careerHistory, getEmployeeCareerHistory } = useCareerStore();
  const { deleteFamilyMember } = useFamilyMemberStore();
  const { deleteEmployeeWorkModel } = useWorkModelAssignmentStore();

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteEducationDialogOpen, setDeleteEducationDialogOpen] =
    useState(false);
  const [deleteCareerDialogOpen, setDeleteCareerDialogOpen] = useState(false);
  const [deleteFamilyDialogOpen, setDeleteFamilyDialogOpen] = useState(false);
  const [deleteWorkModelDialogOpen, setDeleteWorkModelDialogOpen] =
    useState(false);
  const [selectedEducationId, setSelectedEducationId] = useState<number | null>(
    null
  );
  const [selectedCareerId, setSelectedCareerId] = useState<number | null>(null);
  const [selectedFamilyId, setSelectedFamilyId] = useState<number | null>(null);
  const [selectedWorkModelId, setSelectedWorkModelId] = useState<number | null>(
    null
  );

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id)).catch(() => {
        setError('Failed to load employee profile');
      });
      getEmployeeEducationHistory(Number(params.id));
      getEmployeeCareerHistory(Number(params.id));
    }
  }, [
    params.id,
    getEmployeeCompleteProfile,
    getEmployeeEducationHistory,
    getEmployeeCareerHistory,
  ]);

  const handleImageUpload = async (croppedImage: File) => {
    if (!completeProfile?.basicInfo?.id) return;

    const response = await uploadEmployeeImage(
      completeProfile.basicInfo.id,
      croppedImage
    );
    if (response.ok) {
      await getEmployeeCompleteProfile(Number(params.id));
      setUploadDialogOpen(false);
    }
  };

  const handleImageDelete = async () => {
    if (!completeProfile?.basicInfo?.id) return;

    const response = await deleteEmployeeImage(completeProfile.basicInfo.id);
    if (response.ok) {
      await getEmployeeCompleteProfile(Number(params.id));
      setDeleteDialogOpen(false);
    }
  };

  const handleEducationDelete = async () => {
    if (!selectedEducationId || !params.id) return;

    const response = await useEducationStore
      .getState()
      .deleteEducationHistory(selectedEducationId, Number(params.id));
    if (response.ok) {
      setDeleteEducationDialogOpen(false);
      setSelectedEducationId(null);
    }
  };

  const handleCareerDelete = async () => {
    if (!selectedCareerId || !params.id) return;

    const response = await useCareerStore
      .getState()
      .deleteCareerHistory(selectedCareerId, Number(params.id));
    if (response.ok) {
      setDeleteCareerDialogOpen(false);
      setSelectedCareerId(null);
    }
  };

  const handleFamilyDelete = async () => {
    if (!selectedFamilyId || !params.id) return;

    const response = await deleteFamilyMember(selectedFamilyId);
    if (response.ok) {
      await getEmployeeCompleteProfile(Number(params.id));
      setDeleteFamilyDialogOpen(false);
      setSelectedFamilyId(null);
    }
  };

  const handleWorkModelDelete = async () => {
    if (!selectedWorkModelId || !params.id) return;

    const response = await deleteEmployeeWorkModel(
      Number(params.id),
      selectedWorkModelId
    );
    if (response.ok) {
      await getEmployeeCompleteProfile(Number(params.id));
      setDeleteWorkModelDialogOpen(false);
      setSelectedWorkModelId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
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

  const hasImage = personalInfo?.img_url;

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
          <TabsList className="grid w-full grid-cols-9">
            <TabsTrigger
              value="personal"
              className="text-blue-600 data-[state=active]:text-blue-600"
            >
              Personal Info
            </TabsTrigger>
            <TabsTrigger value="employee">Employment Details</TabsTrigger>
            <TabsTrigger value="education">Education</TabsTrigger>
            <TabsTrigger value="career">Career</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="payroll">Payroll History</TabsTrigger>
            <TabsTrigger value="leave">Leave History</TabsTrigger>
            <TabsTrigger value="medical">Medical History</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          {/* Personal Info Tab Content */}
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
                      <div className="relative group">
                        {hasImage ? (
                          <div className="relative">
                            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
                              <img
                                src={personalInfo.img_url || '/placeholder.svg'}
                                alt={`${basicInfo.first_name} ${basicInfo.last_name}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="secondary"
                                  className="absolute bottom-0 right-0 rounded-full shadow-lg h-8 w-8"
                                  disabled={isUploading || isDeleting}
                                >
                                  {isUploading || isDeleting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Edit className="w-4 h-4" />
                                  )}
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => setUploadDialogOpen(true)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit Image
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setDeleteDialogOpen(true)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Image
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        ) : (
                          <div className="relative">
                            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center">
                              <User className="h-16 w-16 text-gray-600" />
                            </div>
                            <Button
                              size="icon"
                              variant="secondary"
                              className="absolute bottom-0 right-0 rounded-full shadow-lg h-8 w-8"
                              onClick={() => setUploadDialogOpen(true)}
                              disabled={isUploading}
                            >
                              {isUploading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Upload className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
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

            {/* Family Members */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Family Members</CardTitle>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() =>
                    router.push(`${urlPrefix}/employee/${params.id}/new/family`)
                  }
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Family Member
                </Button>
              </CardHeader>
              <CardContent>
                {completeProfile.familyMembers &&
                  completeProfile.familyMembers.length > 0 ? (
                  <div className="space-y-4">
                    {completeProfile.familyMembers.map((member, index) => (
                      <div
                        key={member.id || index}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">
                              {member.full_name || 'N/A'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {member.relationship_name || 'N/A'}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                router.push(
                                  `${urlPrefix}/employee/${params.id}/edit/family?id=${member.id}`
                                )
                              }
                            >
                              <Edit className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                setSelectedFamilyId(member.id);
                                setDeleteFamilyDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">
                              Date of Birth
                            </p>
                            <p className="font-medium">
                              {formatDate(member.date_of_birth)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Occupation</p>
                            <p className="font-medium">
                              {member.occupation || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">
                              Contact Number
                            </p>
                            <p className="font-medium">
                              {member.phone_number || 'N/A'}
                            </p>
                          </div>
                        </div>
                        {member.address && (
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Address
                            </p>
                            <p className="text-sm font-medium">
                              {member.address}
                            </p>
                          </div>
                        )}
                        <div className="flex gap-2">
                          {member.is_dependent && (
                            <Badge variant="secondary" className="text-xs">
                              Dependent
                            </Badge>
                          )}
                          {member.is_emergency_contact && (
                            <Badge
                              variant="secondary"
                              className="text-xs bg-red-100 text-red-700"
                            >
                              Emergency Contact
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No family members information available
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Employment Details Tab Content */}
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

            <Card>
              <CardHeader className="space-y-1 pb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Work Model Assignments</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {basicInfo.first_name} {basicInfo.last_name}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() =>
                      router.push(
                        `${urlPrefix}/employee/${params.id}/new/work-model-assignment`
                      )
                    }
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Assign Work Model
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {completeProfile.workModelAssignments &&
                  completeProfile.workModelAssignments.length > 0 ? (
                  <div className="space-y-4">
                    {completeProfile.workModelAssignments.map((assignment) => (
                      <div
                        key={assignment.id}
                        className="border rounded-lg p-4 space-y-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">
                              {assignment.work_model_name}
                            </h3>
                            <Badge
                              className={
                                assignment.status === 'ACTIVE'
                                  ? 'bg-green-600 hover:bg-green-700'
                                  : 'bg-gray-500 hover:bg-gray-600'
                              }
                            >
                              {assignment.status === 'ACTIVE'
                                ? 'Active'
                                : 'Expired'}
                            </Badge>
                            <Badge variant="outline">{assignment.status}</Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                router.push(
                                  `${urlPrefix}/employee/${params.id}/edit/work-model-assignment?id=${assignment.id}`
                                )
                              }
                            >
                              <Edit className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                setSelectedWorkModelId(assignment.id);
                                setDeleteWorkModelDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-1">
                            Policy
                          </p>
                          <p className="font-medium">
                            {assignment.policy_name}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">
                              Start Date
                            </p>
                            <p className="font-medium">
                              {formatDate(assignment.start_date)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">
                              End Date
                            </p>
                            <p className="font-medium">
                              {assignment.end_date
                                ? formatDate(assignment.end_date)
                                : 'Ongoing'}
                            </p>
                          </div>
                        </div>

                        {assignment.custom_config && (
                          <div>
                            <p className="text-sm font-medium mb-2">
                              Custom Configuration
                            </p>
                            <div className="space-y-2 text-sm">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <span className="text-muted-foreground">
                                    Onsite Days:{' '}
                                  </span>
                                  <span className="font-medium">
                                    {assignment.custom_config.onsite_days || 0}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">
                                    Remote Days:{' '}
                                  </span>
                                  <span className="font-medium">
                                    {assignment.custom_config.remote_days || 0}
                                  </span>
                                </div>
                              </div>
                              {assignment.custom_config.schedule && (
                                <div>
                                  <span className="text-muted-foreground">
                                    Schedule:{' '}
                                  </span>
                                  <span className="font-medium">
                                    {assignment.custom_config.schedule}
                                  </span>
                                </div>
                              )}
                              {assignment.custom_config.reason && (
                                <div>
                                  <span className="text-muted-foreground">
                                    Reason:{' '}
                                  </span>
                                  <span className="font-medium">
                                    {assignment.custom_config.reason}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {assignment.notes && (
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">
                              Notes
                            </p>
                            <p className="text-sm">{assignment.notes}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No work model assignments available
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Education Tab Content */}
          <TabsContent value="education" className="space-y-6 mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Education History
                </CardTitle>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() =>
                    router.push(
                      `${urlPrefix}/employee/${params.id}/new/education`
                    )
                  }
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Education
                </Button>
              </CardHeader>
              <CardContent>
                {educationHistory && educationHistory.length > 0 ? (
                  <div className="space-y-4">
                    {educationHistory.map((edu) => (
                      <div
                        key={edu.id}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">
                              {edu.institution_name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {edu.qualification_name} - {edu.field_of_study}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                router.push(
                                  `${urlPrefix}/employee/${params.id}/edit/education?id=${edu.id}`
                                )
                              }
                            >
                              <Edit className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                setSelectedEducationId(edu.id);
                                setDeleteEducationDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Country</p>
                            <p className="font-medium">{edu.country_name}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Period</p>
                            <p className="font-medium">
                              {formatDate(edu.start_date)} -{' '}
                              {formatDate(edu.end_date)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Status</p>
                            <Badge variant="secondary">{edu.status}</Badge>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Grade</p>
                            <p className="font-medium">
                              {edu.grade_type}: {edu.grade_value}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      No education history available
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Career Tab Content */}
          <TabsContent value="career" className="space-y-6 mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Career History
                </CardTitle>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() =>
                    router.push(`${urlPrefix}/employee/${params.id}/new/career`)
                  }
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Career
                </Button>
              </CardHeader>
              <CardContent>
                {careerHistory && careerHistory.length > 0 ? (
                  <div className="space-y-4">
                    {careerHistory.map((career) => (
                      <div
                        key={career.id}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-lg">
                                {career.is_internal
                                  ? career.job_title
                                  : career.custom_job_title}
                              </h3>
                              {career.is_current && (
                                <Badge className="bg-green-600 hover:bg-green-700">
                                  Current
                                </Badge>
                              )}
                              <Badge variant="outline">
                                {career.is_internal ? 'Internal' : 'External'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {career.is_internal
                                ? career.company_name
                                : career.external_company_name}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                router.push(
                                  `${urlPrefix}/employee/${params.id}/edit/career?id=${career.id}`
                                )
                              }
                            >
                              <Edit className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                setSelectedCareerId(career.id);
                                setDeleteCareerDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">
                              Employment Type
                            </p>
                            <p className="font-medium">
                              {career.employment_type}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Work Model</p>
                            <p className="font-medium">{career.work_model}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Period</p>
                            <p className="font-medium">
                              {formatDate(career.start_date)} -{' '}
                              {career.end_date
                                ? formatDate(career.end_date)
                                : 'Present'}
                            </p>
                          </div>
                          {career.is_internal && (
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Department
                              </p>
                              <p className="font-medium">
                                {career.department_name || 'N/A'}
                              </p>
                            </div>
                          )}
                        </div>
                        {career.responsibilities && (
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Responsibilities
                            </p>
                            <p className="text-sm">{career.responsibilities}</p>
                          </div>
                        )}
                        {career.achievements && (
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Achievements
                            </p>
                            <p className="text-sm">{career.achievements}</p>
                          </div>
                        )}
                        {career.reason_for_leaving && (
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Reason for Leaving
                            </p>
                            <p className="text-sm">
                              {career.reason_for_leaving}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      No career history available
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other tabs remain empty for now */}
          {/* <TabsContent value="attendance" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Records</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Attendance information will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent> */}
          <TabsContent value="attendance" className="space-y-6 mt-6">
            <AttendanceTab employeeNo={basicInfo.employee_no} />
          </TabsContent>

          <TabsContent value="payroll" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Payroll History</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Payroll information will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leave" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Leave History</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Leave information will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medical" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Medical History</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Medical information will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Document information will be displayed here.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <ImageUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onImageCropped={handleImageUpload}
        isUploading={isUploading}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Profile Image</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this profile image? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleImageDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteEducationDialogOpen}
        onOpenChange={setDeleteEducationDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Education Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this education entry? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleEducationDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteCareerDialogOpen}
        onOpenChange={setDeleteCareerDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Career Entry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this career entry? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCareerDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteFamilyDialogOpen}
        onOpenChange={setDeleteFamilyDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Family Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this family member? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleFamilyDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteWorkModelDialogOpen}
        onOpenChange={setDeleteWorkModelDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Work Model Assignment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this work model assignment? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleWorkModelDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

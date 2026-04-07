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
  Download,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { useEmployeeStore } from '@/lib/stores/employee/employee-store';
import useAuthStore from '@/lib/stores/global/user';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useDocumentStore } from '@/lib/stores/hr/document';

// Constants
const DOCUMENTS_PER_PAGE = 10;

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

function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${day}/${month}/${year}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [downloadingDocId, setDownloadingDocId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Document pagination and filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('all');

  const { completeProfile, loading, error, getEmployeeCompleteProfile } =
    useEmployeeStore();
  const { userDetails } = useAuthStore();
  const {
    employeeDocuments,
    loading: documentsLoading,
    getEmployeeDocuments,
    getDocumentDownloadUrl,
  } = useDocumentStore();

  const handleBack = () => {
    router.push(`/${urlPrefix}`);
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  useEffect(() => {
    if (userDetails?.employee_id) {
      const employeeId = Number(userDetails.employee_id);
      getEmployeeCompleteProfile(employeeId);
      getEmployeeDocuments(employeeId);
    }
  }, [userDetails, getEmployeeCompleteProfile, getEmployeeDocuments]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(`/${urlPrefix}/profile?tab=${value}`);
  };

  const handleDownloadDocument = async (documentId: number) => {
    if (!userDetails?.employee_id) {
      toast.error('Error', {
        description: 'Employee ID not found',
      });
      return;
    }

    setDownloadingDocId(documentId);
    try {
      const response = await getDocumentDownloadUrl(
        Number(userDetails.employee_id),
        documentId
      );

      if (response.ok && response.data) {
        const downloadData = response.data.data;
        window.open(downloadData.downloadUrl, '_blank');
        toast.success('Success', {
          description: 'Document download started',
        });
      } else {
        toast.error('Error', {
          description: 'Failed to get download URL',
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Error', {
        description: 'Failed to download document',
      });
    } finally {
      setDownloadingDocId(null);
    }
  };

  // Get unique document types for filter
  const documentTypes = useMemo(() => {
    const types = new Set(employeeDocuments.map((doc) => doc.document_type));
    return Array.from(types).sort();
  }, [employeeDocuments]);

  // Filter and paginate documents
  const filteredDocuments = useMemo(() => {
    if (selectedDocumentType === 'all') {
      return employeeDocuments;
    }
    return employeeDocuments.filter(
      (doc) => doc.document_type === selectedDocumentType
    );
  }, [employeeDocuments, selectedDocumentType]);

  const totalPages = Math.ceil(filteredDocuments.length / DOCUMENTS_PER_PAGE);

  const paginatedDocuments = useMemo(() => {
    const startIndex = (currentPage - 1) * DOCUMENTS_PER_PAGE;
    const endIndex = startIndex + DOCUMENTS_PER_PAGE;
    return filteredDocuments.slice(startIndex, endIndex);
  }, [filteredDocuments, currentPage]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedDocumentType]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleDocumentTypeChange = (value: string) => {
    setSelectedDocumentType(value);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">
            Error loading profile: {error}
          </p>
          <Button onClick={() => router.push(`/${urlPrefix}`)}>Go Back</Button>
        </div>
      </div>
    );
  }

  if (!completeProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            No profile data available
          </p>
          <Button onClick={() => router.push(`/${urlPrefix}`)}>Go Back</Button>
        </div>
      </div>
    );
  }

  const {
    basicInfo,
    personalInfo,
    employmentInfo,
    careerHistory,
    emergencyContacts,
    familyMembers
  } = completeProfile;
  const fullName = `${basicInfo.first_name} ${basicInfo.last_name}`;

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
                    <Avatar className="h-32 w-32">
                      <AvatarImage
                        src={personalInfo?.img_url || '/placeholder.svg'}
                        alt={fullName}
                      />
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        <User className="h-16 w-16" />
                      </AvatarFallback>
                    </Avatar>
                    <Badge className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700">
                      {basicInfo.employee_no}
                    </Badge>
                  </div>

                  {/* Name and Title */}
                  <h2 className="text-2xl font-bold">{fullName}</h2>
                  <p className="mt-1 text-muted-foreground">
                    {employmentInfo?.job_title || 'N/A'}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {basicInfo.company_code}
                  </p>

                  {/* Location */}
                  <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{personalInfo?.country_name || 'N/A'}</span>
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
                            {employmentInfo?.employment_type || 'N/A'}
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
                            {employmentInfo?.department_name || 'N/A'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {employmentInfo?.division_name || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg bg-muted p-3 text-left">
                      <p className="text-xs text-muted-foreground">
                        Joined Date
                      </p>
                      <p className="font-medium">
                        {formatDate(basicInfo.joined_date)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Content - Tabbed Information */}
          <div>
            <Tabs
              value={activeTab}
              onValueChange={handleTabChange}
              className="space-y-6"
            >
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
                        value={personalInfo?.mobile_no || 'N/A'}
                      />
                      <InfoRow
                        icon={<Mail />}
                        label="Personal Email"
                        value={personalInfo?.personal_email || 'N/A'}
                      />
                      <InfoRow
                        icon={<Calendar />}
                        label="Date of Birth"
                        value={formatDate(personalInfo?.dob)}
                      />
                      <InfoRow
                        icon={<User />}
                        label="Gender"
                        value={personalInfo?.gender || 'N/A'}
                      />
                      <InfoRow
                        icon={<Heart />}
                        label="Marital Status"
                        value={personalInfo?.marital_status || 'N/A'}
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
                        icon={<MapPin />}
                        label="Branch"
                        value={employmentInfo?.branch_name || 'N/A'}
                      />
                      <InfoRow
                        icon={<Building2 />}
                        label="Division"
                        value={employmentInfo?.division_name || 'N/A'}
                      />
                      <InfoRow
                        icon={<Building2 />}
                        label="Department"
                        value={employmentInfo?.department_name || 'N/A'}
                      />
                      <InfoRow
                        icon={<GraduationCap />}
                        label="Qualification"
                        value={employmentInfo?.qualification || 'N/A'}
                      />
                      <InfoRow
                        icon={<Users />}
                        label="Reports To"
                        value={basicInfo.manager_name || 'N/A'}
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
                            value={personalInfo?.mobile_no || 'N/A'}
                          />
                          <InfoRow
                            icon={<Phone />}
                            label="House Tel"
                            value={personalInfo?.house_tel_no || 'N/A'}
                          />
                          <InfoRow
                            icon={<Mail />}
                            label="Personal Email"
                            value={personalInfo?.personal_email || 'N/A'}
                          />
                          <InfoRow
                            icon={<Mail />}
                            label="Work Email"
                            value={basicInfo.email}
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
                            value={personalInfo?.address || 'N/A'}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Postal Code"
                            value={personalInfo?.postal || 'N/A'}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="City"
                            value={personalInfo?.city_name || 'N/A'}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="State"
                            value={personalInfo?.state_name || 'N/A'}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Country"
                            value={personalInfo?.country_name || 'N/A'}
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
                            value={formatDate(personalInfo?.dob)}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Gender"
                            value={personalInfo?.gender || 'N/A'}
                          />
                          <InfoRow
                            icon={<Shield />}
                            label="NRIC No"
                            value={personalInfo?.nric_no || 'N/A'}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Race"
                            value={personalInfo?.race || 'N/A'}
                          />
                          <InfoRow
                            icon={<User />}
                            label="Religion"
                            value={personalInfo?.religion || 'N/A'}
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
                            value={personalInfo?.marital_status || 'N/A'}
                          />
                          <InfoRow
                            icon={<Users />}
                            label="Number of Children"
                            value={
                              personalInfo?.no_of_children?.toString() || '0'
                            }
                          />
                          <InfoRow
                            icon={<User />}
                            label="Spouse Name"
                            value={familyMembers.find(x => x.relationship_code.toLowerCase() == "spouse")?.full_name || personalInfo?.spouse_name || 'N/A'}
                          />
                          <InfoRow
                            icon={<Phone />}
                            label="Spouse Contact"
                            value={familyMembers.find(x => x.relationship_code.toLowerCase() == "spouse")?.phone_number || personalInfo?.spouse_contact_no || 'N/A'}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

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
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                          Position Details
                        </h3>
                        <div className="space-y-3">
                          <InfoRow
                            icon={<Briefcase />}
                            label="Job Title"
                            value={employmentInfo?.job_title || 'N/A'}
                          />
                          <InfoRow
                            icon={<GraduationCap />}
                            label="Qualification"
                            value={employmentInfo?.qualification || 'N/A'}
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
                            value={`${basicInfo.company_name}`}
                          />
                          <InfoRow
                            icon={<MapPin />}
                            label="Branch"
                            value={employmentInfo?.branch_name || 'N/A'}
                          />
                          <InfoRow
                            icon={<Building2 />}
                            label="Division"
                            value={employmentInfo?.division_name || 'N/A'}
                          />
                          <InfoRow
                            icon={<Building2 />}
                            label="Department"
                            value={employmentInfo?.department_name || 'N/A'}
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
                            label="Region"
                            value={employmentInfo?.region_name || 'N/A'}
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
                            value={basicInfo.manager_name || 'N/A'}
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
                          value={formatDate(basicInfo.joined_date)}
                        />
                        <InfoRow
                          icon={<Calendar />}
                          label="Retirement Date"
                          value={formatDate(basicInfo.retired_date)}
                        />
                        <InfoRow
                          icon={<Clock />}
                          label="Confirmed Date"
                          value={formatDate(basicInfo.confirmed_date)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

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
                    {careerHistory && careerHistory.length > 0 ? (
                      <div className="space-y-6">
                        {careerHistory.map((position, index) => (
                          <div
                            key={index}
                            className="relative border-l-2 border-primary pl-6 pb-6 last:pb-0"
                          >
                            <div className="absolute -left-2 top-0 h-4 w-4 rounded-full border-2 border-primary bg-background" />
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold">
                                  {position.job_title ||
                                    position.custom_job_title ||
                                    'N/A'}
                                </h3>
                                {position.is_current && (
                                  <Badge className="bg-green-600 hover:bg-green-700">
                                    Current
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {position.company_name ||
                                  position.external_company_name ||
                                  'N/A'}
                              </p>
                              <div className="grid gap-2 text-sm md:grid-cols-2">
                                <div className="flex items-center gap-2">
                                  <Building2 className="h-4 w-4 text-muted-foreground" />
                                  <span>
                                    {position.division_name || 'N/A'} -{' '}
                                    {position.department_name || 'N/A'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-muted-foreground" />
                                  <span>{position.branch_name || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                                  <span>
                                    {position.employment_type || 'N/A'}
                                  </span>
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
                        icon={<Briefcase className="h-8 w-8" />}
                        title="No Career History"
                        description="Career history information will appear here once added."
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents" className="space-y-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                          <FileText className="h-5 w-5" />
                        </div>
                        Documents
                      </CardTitle>

                      {/* Filter Section */}
                      {employeeDocuments.length > 0 && (
                        <div className="flex items-center gap-2">
                          <Filter className="h-4 w-4 text-muted-foreground" />
                          <Select
                            value={selectedDocumentType}
                            onValueChange={handleDocumentTypeChange}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Filter by type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Types</SelectItem>
                              {documentTypes.map((type) => (
                                <SelectItem key={type} value={type}>
                                  {type}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {documentsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
                          <p className="text-sm text-muted-foreground">
                            Loading documents...
                          </p>
                        </div>
                      </div>
                    ) : paginatedDocuments.length > 0 ? (
                      <div className="space-y-4">
                        <TooltipProvider>
                          <div className="rounded-lg border overflow-hidden">
                            <Table>
                              <TableHeader>
                                <TableRow className="bg-muted/50">
                                  <TableHead className="font-semibold">
                                    Type
                                  </TableHead>
                                  <TableHead className="font-semibold">
                                    Document No
                                  </TableHead>
                                  <TableHead className="font-semibold">
                                    File Name
                                  </TableHead>
                                  <TableHead className="font-semibold">
                                    Uploaded
                                  </TableHead>
                                  <TableHead className="text-right font-semibold">
                                    Actions
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {paginatedDocuments.map((doc) => (
                                  <TableRow
                                    key={doc.id}
                                    className="hover:bg-muted/30 transition-colors"
                                  >
                                    <TableCell>
                                      <Badge
                                        variant="secondary"
                                        className="font-medium"
                                      >
                                        {doc.document_type}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-sm">
                                      {doc.document_no || (
                                        <span className="text-muted-foreground">
                                          N/A
                                        </span>
                                      )}
                                    </TableCell>
                                    <TableCell className="max-w-[250px]">
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="truncate cursor-help text-sm">
                                            {doc.file_name}
                                          </div>
                                        </TooltipTrigger>
                                        <TooltipContent
                                          side="top"
                                          className="max-w-md"
                                        >
                                          <p className="break-all">
                                            {doc.file_name}
                                          </p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                      {formatDate(doc.uploaded_at)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="hover:bg-primary/10 hover:text-primary"
                                        onClick={() =>
                                          handleDownloadDocument(doc.id)
                                        }
                                        disabled={downloadingDocId === doc.id}
                                      >
                                        {downloadingDocId === doc.id ? (
                                          <>
                                            <div className="h-4 w-4 mr-1 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                            <span className="text-xs">
                                              Downloading...
                                            </span>
                                          </>
                                        ) : (
                                          <>
                                            <Download className="h-4 w-4 mr-1" />
                                            <span className="text-xs">
                                              Download
                                            </span>
                                          </>
                                        )}
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </TooltipProvider>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                          <div className="flex items-center justify-between border-t pt-4">
                            <p className="text-sm text-muted-foreground">
                              Showing{' '}
                              {(currentPage - 1) * DOCUMENTS_PER_PAGE + 1} to{' '}
                              {Math.min(
                                currentPage * DOCUMENTS_PER_PAGE,
                                filteredDocuments.length
                              )}{' '}
                              of {filteredDocuments.length} documents
                            </p>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                              >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                              </Button>
                              <div className="flex items-center gap-1">
                                {Array.from(
                                  { length: totalPages },
                                  (_, i) => i + 1
                                ).map((page) => (
                                  <Button
                                    key={page}
                                    variant={
                                      currentPage === page
                                        ? 'default'
                                        : 'outline'
                                    }
                                    size="sm"
                                    className="w-8 h-8 p-0"
                                    onClick={() => handlePageChange(page)}
                                  >
                                    {page}
                                  </Button>
                                ))}
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                              >
                                Next
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : filteredDocuments.length === 0 &&
                      selectedDocumentType !== 'all' ? (
                      <EmptyState
                        icon={<Filter className="h-8 w-8" />}
                        title="No Documents Found"
                        description={`No documents found for type "${selectedDocumentType}". Try selecting a different filter.`}
                      />
                    ) : (
                      <EmptyState
                        icon={<FileText className="h-8 w-8" />}
                        title="No Documents"
                        description="Employee documents will appear here once uploaded."
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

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
                    {emergencyContacts && emergencyContacts.length > 0 ? (
                      <div className="space-y-4">
                        {emergencyContacts.map((contact, index) => (
                          <div
                            key={contact.id}
                            className="rounded-lg border p-4"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="font-semibold">
                                  {contact.contact_name}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {contact.relationship}
                                </p>
                              </div>
                              {contact.is_primary && (
                                <Badge className="bg-red-600 hover:bg-red-700">
                                  Primary
                                </Badge>
                              )}
                            </div>
                            <div className="space-y-2">
                              <InfoRow
                                icon={<Phone className="h-4 w-4" />}
                                label="Contact Number"
                                value={contact.contact_no}
                              />
                              {contact.email && (
                                <InfoRow
                                  icon={<Mail className="h-4 w-4" />}
                                  label="Email"
                                  value={contact.email}
                                />
                              )}
                              {contact.address && (
                                <InfoRow
                                  icon={<MapPin className="h-4 w-4" />}
                                  label="Address"
                                  value={contact.address}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Shield className="h-8 w-8" />}
                        title="No Emergency Contacts"
                        description="Emergency contact information will appear here once added."
                      />
                    )}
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
'use client';

import type React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { cn } from '@/lib/utils';

// Constants
const DOCUMENTS_PER_PAGE = 10;

// Helper Components
function InfoRow({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </label>
      <div className="text-sm text-slate-900">{value}</div>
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
  const [isManualScroll, setIsManualScroll] = useState(false);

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

  // Scroll tracking for tabs
  useEffect(() => {
    const handleScroll = () => {
      if (isManualScroll) return;

      const sections = [
        { id: 'overview-section', tab: 'overview', threshold: 200 },
        { id: 'personal-section', tab: 'personal', threshold: 220 },
        { id: 'employment-section', tab: 'employment', threshold: 220 },
        { id: 'career-section', tab: 'career', threshold: 220 },
        { id: 'documents-section', tab: 'documents', threshold: 220 },
        { id: 'emergency-section', tab: 'emergency', threshold: 240 },
      ];

      for (let i = sections.length - 1; i >= 0; i--) {
        const element = document.getElementById(sections[i].id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top < sections[i].threshold) {
            setActiveTab(sections[i].tab);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isManualScroll]);

  const scrollToTab = (tab: string) => {
    setIsManualScroll(true);
    setActiveTab(tab);
    const element = document.getElementById(`${tab}-section`);
    if (element) {
      const elementTop = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: elementTop - 200, behavior: 'smooth' });
      setTimeout(() => setIsManualScroll(false), 1000);
    }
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
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-600 mt-1">
          View and manage your profile information
        </p>
      </div>

      {/* Main Content with Sticky Tabs */}
      <div className="border border-slate-200 bg-white rounded-lg overflow: clip">
        {/* Sticky Tabs Navigation */}
        <div className="sticky top-14 z-20 flex border-b border-slate-200 bg-white">
          {['overview', 'personal', 'employment', 'career', 'documents', 'emergency'].map((tab) => (
            <button
              key={tab}
              onClick={() => scrollToTab(tab)}
              className={cn(
                'px-6 py-4 text-sm font-medium transition-colors border-b-2',
                activeTab === tab
                  ? 'text-blue-600 border-blue-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              )}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview Section */}
        <div id="overview-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Column 1: Section Title and Description */}
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Overview</h2>
              <p className="text-sm text-slate-600">
                General profile information and employment summary at a glance.
              </p>
            </div>

            {/* Column 2 & 3: Profile Summary - 2 Column Grid */}
            <div className="col-span-2">
              <div className="grid grid-cols-2 gap-6">
                {/* Profile Photo */}
                <div className="col-span-2">
                  <div className="flex items-center gap-6">
                    <Avatar className="h-24 w-24">
                      <AvatarImage
                        src={personalInfo?.img_url || '/placeholder.svg'}
                        alt={fullName}
                      />
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        <User className="h-12 w-12" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900">{fullName}</h3>
                      <p className="text-slate-600">{employmentInfo?.job_title || 'N/A'}</p>
                      <p className="text-sm text-slate-500">{basicInfo.employee_no}</p>
                    </div>
                  </div>
                </div>

                {/* Mobile */}
                <InfoRow
                  label="Mobile"
                  value={personalInfo?.mobile_no || 'N/A'}
                />

                {/* Work Email */}
                <InfoRow
                  label="Work Email"
                  value={basicInfo.email || 'N/A'}
                />

                {/* Department */}
                <InfoRow
                  label="Department"
                  value={employmentInfo?.department_name || 'N/A'}
                />

                {/* Job Title */}
                <InfoRow
                  label="Job Title"
                  value={employmentInfo?.job_title || 'N/A'}
                />

                {/* Location */}
                <InfoRow
                  label="Location"
                  value={personalInfo?.country_name || 'N/A'}
                />

                {/* Joined Date */}
                <InfoRow
                  label="Joined Date"
                  value={formatDate(basicInfo.joined_date)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div id="personal-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Column 1: Section Title and Description */}
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Personal Information</h2>
              <p className="text-sm text-slate-600">
                Personal details including contact information, date of birth, and marital status.
              </p>
            </div>

            {/* Column 2 & 3: Form Fields - 2 Column Grid */}
            <div className="col-span-2">
              <div className="grid grid-cols-2 gap-6">
                {/* Personal Email */}
                <InfoRow
                  label="Personal Email"
                  value={personalInfo?.personal_email || 'N/A'}
                />

                {/* Phone */}
                <InfoRow
                  label="Phone"
                  value={personalInfo?.mobile_no || 'N/A'}
                />

                {/* Date of Birth */}
                <InfoRow
                  label="Date of Birth"
                  value={formatDate(personalInfo?.dob)}
                />

                {/* Gender */}
                <InfoRow
                  label="Gender"
                  value={personalInfo?.gender || 'N/A'}
                />

                {/* Marital Status */}
                <InfoRow
                  label="Marital Status"
                  value={personalInfo?.marital_status || 'N/A'}
                />

                {/* Nationality */}
                <InfoRow
                  label="Nationality"
                  value={personalInfo?.country_name || 'N/A'}
                />

                {/* Address */}
                <div className="col-span-2">
                  <InfoRow
                    label="Address"
                    value={personalInfo?.address || 'N/A'}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Employment Information Section */}
        <div id="employment-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Column 1: Section Title and Description */}
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Employment Information</h2>
              <p className="text-sm text-slate-600">
                Current employment details including department, position, and employment type.
              </p>
            </div>

            {/* Column 2 & 3: Form Fields - 2 Column Grid */}
            <div className="col-span-2">
              <div className="grid grid-cols-2 gap-6">
                {/* Job Title */}
                <InfoRow
                  label="Job Title"
                  value={employmentInfo?.job_title || 'N/A'}
                />

                {/* Job Ranking */}
                <InfoRow
                  label="Corporate Ranking"
                  value={employmentInfo?.job_title_grade_level || 'N/A'}
                />

                {/* Department */}
                <InfoRow
                  label="Department"
                  value={employmentInfo?.department_name || 'N/A'}
                />

                {/* Division */}
                <InfoRow
                  label="Division"
                  value={employmentInfo?.division_name || 'N/A'}
                />

                {/* Employment Type */}
                <InfoRow
                  label="Employment Type"
                  value={employmentInfo?.employment_type || 'N/A'}
                />

                {/* Reporting To */}
                <InfoRow
                  label="Reporting To"
                  value={employmentInfo?.manager_name || 'N/A'}
                />

                {/* Joined Date */}
                <InfoRow
                  label="Joined Date"
                  value={formatDate(basicInfo.joined_date)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Career History Section */}
        <div id="career-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Column 1: Section Title and Description */}
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Career History</h2>
              <p className="text-sm text-slate-600">
                Historical records of positions, promotions, and transfers within the organization.
              </p>
            </div>

            {/* Column 2 & 3: Content */}
            <div className="col-span-2">
              {careerHistory && careerHistory.length > 0 ? (
                <div className="space-y-4">
                  {careerHistory.map((career, index) => (
                    <div key={index} className="rounded-lg border p-4 bg-slate-50">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {career.job_title || career.custom_job_title || '—'}
                          </h3>
                          <p className="text-sm text-slate-600">
                            {career.company_name || career.external_company_name || '—'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge variant={career.is_internal ? 'default' : 'secondary'}>
                            {career.is_internal ? 'Internal' : 'External'}
                          </Badge>
                          {career.employment_type && (
                            <Badge variant="outline">{career.employment_type}</Badge>
                          )}
                        </div>
                      </div>
                      {career.is_internal && (career.department_name || career.division_name || career.branch_name) && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mb-2 text-xs text-slate-500">
                          {career.department_name && <span>Dept: {career.department_name}</span>}
                          {career.division_name && <span>Division: {career.division_name}</span>}
                          {career.branch_name && <span>Branch: {career.branch_name}</span>}
                        </div>
                      )}
                      <div className="text-xs text-slate-500">
                        {formatDate(career.start_date)} –{' '}
                        {career.is_current || !career.end_date ? 'Present' : formatDate(career.end_date)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Briefcase className="h-8 w-8" />}
                  title="No Career History"
                  description="Career history information will appear here once available."
                />
              )}
            </div>
          </div>
        </div>

        {/* Documents Section */}
        <div id="documents-section" className="border-b border-slate-200 p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Column 1: Section Title and Description */}
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Documents</h2>
              <p className="text-sm text-slate-600">
                Official documents including certifications, licenses, and supporting files.
              </p>
            </div>

            {/* Column 2 & 3: Documents List */}
            <div className="col-span-2">
              {/* Filter */}
              <div className="mb-6">
                <Select value={selectedDocumentType} onValueChange={handleDocumentTypeChange}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Documents</SelectItem>
                    {documentTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {paginatedDocuments.length > 0 ? (
                <>
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Document Name</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Upload Date</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedDocuments.map((doc) => (
                          <TableRow key={doc.id}>
                            <TableCell className="font-medium">{doc.file_name}</TableCell>
                            <TableCell>{doc.document_type}</TableCell>
                            <TableCell>{formatDate(doc.created_at)}</TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadDocument(doc.id)}
                                disabled={downloadingDocId === doc.id}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-4 flex items-center justify-end gap-2">
                      <span className="text-sm text-slate-600">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  icon={<FileText className="h-8 w-8" />}
                  title="No Documents"
                  description="No documents available for this profile."
                />
              )}
            </div>
          </div>
        </div>

        {/* Emergency Contacts Section */}
        <div id="emergency-section" className="p-6">
          <div className="grid grid-cols-3 gap-6">
            {/* Column 1: Section Title and Description */}
            <div className="pr-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Emergency Contacts</h2>
              <p className="text-sm text-slate-600">
                Emergency contact persons and their contact information for urgent situations.
              </p>
            </div>

            {/* Column 2 & 3: Emergency Contacts */}
            <div className="col-span-2">
              {emergencyContacts && emergencyContacts.length > 0 ? (
                <div className="space-y-4">
                  {emergencyContacts.map((contact) => (
                    <div key={contact.id} className="rounded-lg border p-4 bg-slate-50">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">{contact.contact_name}</h3>
                          <p className="text-sm text-slate-600">{contact.relationship}</p>
                        </div>
                        {contact.is_primary && (
                          <Badge className="bg-blue-600 hover:bg-blue-700">Primary</Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Contact Number</p>
                          <p className="text-slate-900">{contact.contact_no}</p>
                        </div>
                        {contact.email && (
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email</p>
                            <p className="text-slate-900">{contact.email}</p>
                          </div>
                        )}
                        {contact.address && (
                          <div className="col-span-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Address</p>
                            <p className="text-slate-900">{contact.address}</p>
                          </div>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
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
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  FileText,
  Download,
  Filter,
  TrendingUp,
  Check,
  ChevronsUpDown,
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
import { useLeaveTypeStore } from '@/lib/stores/hr/leave-types';
import { useLeaveApplicationStore } from '@/lib/stores/hr/leave-applications';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { DisciplineTab } from '@/components/employee/discipline-tab';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDocumentStore } from '@/lib/stores/hr/document';
import { formatDateTime } from '@/components/utils/formatDateTime';
import { formatDayType } from '@/components/utils/dayTypeFormat';

// Constants
const DOCUMENTS_PER_PAGE = 10;

interface LeaveHistoryItem {
  id: number;
  status: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  approver: string;
  submitted: string;
  details?: string;
}

interface LeaveBalance {
  leaveType: string;
  totalEntitlement: number;
  used: number;
  remaining: number;
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const [urlPrefix, setUrlPrefix] = useState('');
  const { getEmployeeCompleteProfile, completeProfile, loading } =
    useEmployeeStore();
  const [error, setError] = useState<string | null>(null);
  const earnedLeaveResigned = completeProfile?.earned_leave_resigned;

  const {
    isUploading: isImageUploading,
    isDeleting: isImageDeleting,
    uploadEmployeeImage,
    deleteEmployeeImage,
  } = useEmployeeImageStore();
  const { educationHistory, getEmployeeEducationHistory } = useEducationStore();
  const { careerHistory, getEmployeeCareerHistory } = useCareerStore();
  const { deleteFamilyMember } = useFamilyMemberStore();
  const { deleteEmployeeWorkModel } = useWorkModelAssignmentStore();

  const { leaveTypes, getAllLeaveTypes } = useLeaveTypeStore();
  const {
    leaveApplications,
    getEmployeeLeaveApplications: fetchLeaveApplications,
  } = useLeaveApplicationStore();

  // Document store and upload state
  const {
    employeeDocuments,
    documentTypes,
    loading: documentsLoading,
    getEmployeeDocuments,
    getDocumentTypes,
    getDocumentDownloadUrl,
    uploadEmployeeDocument,
    deleteEmployeeDocument,
  } = useDocumentStore();

  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadImageDialogOpen, setUploadImageDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteEducationDialogOpen, setDeleteEducationDialogOpen] =
    useState(false);
  const [deleteCareerDialogOpen, setDeleteCareerDialogOpen] = useState(false);
  const [deleteFamilyDialogOpen, setDeleteFamilyDialogOpen] = useState(false);
  const [deleteWorkModelDialogOpen, setDeleteWorkModelDialogOpen] =
    useState(false);
  const [deleteDocumentDialogOpen, setDeleteDocumentDialogOpen] =
    useState(false);
  const [selectedEducationId, setSelectedEducationId] = useState<number | null>(
    null
  );
  const [selectedCareerId, setSelectedCareerId] = useState<number | null>(null);
  const [selectedFamilyId, setSelectedFamilyId] = useState<number | null>(null);
  const [selectedWorkModelId, setSelectedWorkModelId] = useState<number | null>(
    null
  );
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(
    null
  );
  const [isDeletingDocument, setIsDeletingDocument] = useState(false);

  const [leaveDetailsDialogOpen, setLeaveDetailsDialogOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);

  const [leaveStatusFilter, setLeaveStatusFilter] = useState('all');
  const [leaveSubTab, setLeaveSubTab] = useState('history');
  const [leaveRowsPerPage, setLeaveRowsPerPage] = useState(30);
  const [leaveCurrentPage, setLeaveCurrentPage] = useState(1);
  const [leaveDateFrom, setLeaveDateFrom] = useState<Date | undefined>(
    undefined
  );
  const [leaveSortOrder, setLeaveSortOrder] = useState<'asc' | 'desc'>('desc');

  // State for active tab and setter function
  const [activeTab, setActiveTab] = useState('personal');

  // Document upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [documentTypeOpen, setDocumentTypeOpen] = useState(false);
  const [documentNo, setDocumentNo] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [documentNotes, setDocumentNotes] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [downloadingDocId, setDownloadingDocId] = useState<number | null>(null);

  const [documentSearchQuery, setDocumentSearchQuery] = useState('');

  // Document pagination and filter state
  const [documentCurrentPage, setDocumentCurrentPage] = useState(1);
  const [selectedDocumentTypeFilter, setSelectedDocumentTypeFilter] =
    useState<string>('all');

  // Medical History state
  const [medicalHistorySearchQuery, setMedicalHistorySearchQuery] = useState('');
  const [medicalHistoryCurrentPage, setMedicalHistoryCurrentPage] = useState(1);
  const [uploadMedicalDialogOpen, setUploadMedicalDialogOpen] = useState(false);
  const [selectedMedicalFile, setSelectedMedicalFile] = useState<File | null>(null);
  const [selectedMedicalDocumentType, setSelectedMedicalDocumentType] = useState('');
  const [medicalDocumentTypeOpen, setMedicalDocumentTypeOpen] = useState(false);
  const [medicalDocumentNo, setMedicalDocumentNo] = useState('');
  const [medicalIssueDate, setMedicalIssueDate] = useState('');
  const [medicalExpiryDate, setMedicalExpiryDate] = useState('');
  const [medicalDocumentNotes, setMedicalDocumentNotes] = useState('');
  const [isUploadingMedical, setIsUploadingMedical] = useState(false);
  const [selectedMedicalDocumentId, setSelectedMedicalDocumentId] = useState<number | null>(null);
  const [deleteMedicalDocumentDialogOpen, setDeleteMedicalDocumentDialogOpen] = useState(false);
  const [isDeletingMedicalDocument, setIsDeletingMedicalDocument] = useState(false);
  const numberOfChildren = useMemo(() => {
    const familyMembers = completeProfile?.familyMembers;
    if (!Array.isArray(familyMembers)) return null;

    return familyMembers.filter(
      (member) => member.relationship_id === 4 || member.relationship_id === 5
    ).length;
  }, [completeProfile?.familyMembers]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }

    const leaveSubTabParam = searchParams.get('leaveSubTab');
    if (leaveSubTabParam) {
      setLeaveSubTab(leaveSubTabParam);
    }
  }, [searchParams]);

  // Mock leave balance data - replace with actual API call later
  const mockLeaveBalance: LeaveBalance[] = [
    {
      leaveType: 'Annual Leave',
      totalEntitlement: 14,
      used: 20,
      remaining: -6,
    },
    { leaveType: 'Sick Leave', totalEntitlement: 14, used: 8, remaining: 6 },
    {
      leaveType: 'Medical Leave',
      totalEntitlement: 60,
      used: 5,
      remaining: 55,
    },
    { leaveType: 'Emergency', totalEntitlement: 5, used: 3, remaining: 2 },
  ];

  const handleViewLeaveDetails = (leave: any) => {
    setSelectedLeave(leave);
    setLeaveDetailsDialogOpen(true);
  };

  const filteredLeaveHistory = leaveApplications.filter((leave) => {
    // Status filter
    if (
      leaveStatusFilter !== 'all' &&
      leave.status_name.toLowerCase() !== leaveStatusFilter.toLowerCase()
    ) {
      return false;
    }

    if (leaveDateFrom) {
      const leaveSubmittedDate = new Date(leave.applied_at);
      leaveSubmittedDate.setHours(0, 0, 0, 0);

      const filterDate = new Date(leaveDateFrom);
      filterDate.setHours(0, 0, 0, 0);

      // Only show records with exact date match
      if (leaveSubmittedDate.getTime() !== filterDate.getTime()) {
        return false;
      }
    }

    return true;
  });

  const sortedLeaveHistory = [...filteredLeaveHistory].sort((a, b) => {
    const dateA = new Date(a.start_date).getTime();
    const dateB = new Date(b.start_date).getTime();
    return leaveSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  // Pagination calculations
  const totalLeavePages = Math.ceil(
    sortedLeaveHistory.length / leaveRowsPerPage
  );
  const startLeaveIndex = (leaveCurrentPage - 1) * leaveRowsPerPage;
  const endLeaveIndex = startLeaveIndex + leaveRowsPerPage;
  const paginatedLeaveHistory = sortedLeaveHistory.slice(
    startLeaveIndex,
    endLeaveIndex
  );

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      case 'rejected':
        return 'bg-red-100 text-red-700 hover:bg-red-100';
      default:
        return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
    }
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);
  }, [pathName]);

  useEffect(() => {
    getAllLeaveTypes();
  }, [getAllLeaveTypes]);

  useEffect(() => {
    if (params.id) {
      getEmployeeCompleteProfile(Number(params.id)).catch(() => {
        setError('Failed to load employee profile');
      });
      getEmployeeEducationHistory(Number(params.id));
      getEmployeeCareerHistory(Number(params.id));
      fetchLeaveApplications(Number(params.id));
      getEmployeeDocuments(Number(params.id));
    }
  }, [
    params.id,
    getEmployeeCompleteProfile,
    getEmployeeEducationHistory,
    getEmployeeCareerHistory,
    fetchLeaveApplications,
    getEmployeeDocuments,
  ]);

  useEffect(() => {
    if (uploadDialogOpen || uploadMedicalDialogOpen) {
      getDocumentTypes();
    }
  }, [uploadDialogOpen, uploadMedicalDialogOpen, getDocumentTypes]);

  const handleImageUpload = async (croppedImage: File) => {
    if (!completeProfile?.basicInfo?.id) return;

    const response = await uploadEmployeeImage(
      completeProfile.basicInfo.id,
      croppedImage
    );
    if (response.ok) {
      await getEmployeeCompleteProfile(Number(params.id));
      setUploadImageDialogOpen(false);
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

  const handleDownloadDocument = async (documentId: number) => {
    if (!params.id) return;

    setDownloadingDocId(documentId);
    try {
      const response = await getDocumentDownloadUrl(
        Number(params.id),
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

  const handleDeleteDocument = async () => {
    if (!selectedDocumentId || !params.id) return;

    setIsDeletingDocument(true);
    try {
      const response = await deleteEmployeeDocument(
        Number(params.id),
        selectedDocumentId
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Document deleted successfully',
        });
        // Refresh documents list
        getEmployeeDocuments(Number(params.id));
        setDeleteDocumentDialogOpen(false);
        setSelectedDocumentId(null);
      } else {
        toast.error('Error', {
          description: 'Failed to delete document',
        });
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Error', {
        description: 'Failed to delete document',
      });
    } finally {
      setIsDeletingDocument(false);
    }
  };

  const handleUploadDocument = async () => {
    if (!selectedFile || !selectedDocumentType || !issueDate || !params.id) {
      toast.error('Error', {
        description: 'Please fill in all mandatory fields: Document Type, Document File, and Issue Date',
      });
      return;
    }

    setIsUploading(true);
    try {
      const payload = {
        document: selectedFile,
        document_type: selectedDocumentType,
        document_no: documentNo || undefined,
        issue_date: issueDate || undefined,
        expiry_date: expiryDate || undefined,
        notes: documentNotes || undefined,
      };

      const response = await uploadEmployeeDocument(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Document uploaded successfully',
        });
        setUploadDialogOpen(false);
        // Reset form
        setSelectedFile(null);
        setSelectedDocumentType('');
        setDocumentNo('');
        setIssueDate('');
        setExpiryDate('');
        setDocumentNotes('');
        // Refresh documents list
        getEmployeeDocuments(Number(params.id));

        // Check if the uploaded document is medical-related
        if (selectedDocumentType.startsWith('MEDICAL_') || selectedDocumentType === 'MATERNITY_CERT' || selectedDocumentType === 'PATERNITY_CERT') {
          // Switch to Medical History tab
          setActiveTab('medical');
          toast.success('Redirected to Medical History', {
            description: 'Medical document will appear in the Medical History tab',
          });
        } else if (selectedDocumentType === 'WARNING_LETTER') {
          // Switch to Discipline tab
          setActiveTab('discipline');
          toast.success('Redirected to Discipline', {
            description: 'Warning letter will appear in the Discipline tab',
          });
        }
      } else {
        toast.error('Error', {
          description: 'Failed to upload document',
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error', {
        description: 'Failed to upload document',
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Get unique document types for filter - only non-medical and non-warning letter documents
  const uniqueDocumentTypes = useMemo(() => {
    const types = new Set(
      employeeDocuments
        .filter((doc) => !doc.document_type.startsWith('MEDICAL_') && doc.document_type !== 'MATERNITY_CERT' && doc.document_type !== 'PATERNITY_CERT' && doc.document_type !== 'WARNING_LETTER')
        .map((doc) => doc.document_type)
    );
    return Array.from(types).sort();
  }, [employeeDocuments]);

  // Filter documents by type and search query - exclude medical and warning letter documents
  const filteredEmploymentDocuments = useMemo(() => {
    let filtered = employeeDocuments.filter(
      (doc) => !doc.document_type.startsWith('MEDICAL_') && doc.document_type !== 'MATERNITY_CERT' && doc.document_type !== 'PATERNITY_CERT' && doc.document_type !== 'WARNING_LETTER'
    );

    // Apply document type filter
    if (selectedDocumentTypeFilter !== 'all') {
      filtered = filtered.filter(
        (doc) => doc.document_type === selectedDocumentTypeFilter
      );
    }

    // Apply search query filter
    if (documentSearchQuery) {
      const searchLower = documentSearchQuery.toLowerCase();
      filtered = filtered.filter((doc) => {
        const typeMatch = doc.document_type.toLowerCase().includes(searchLower);
        const fileNameMatch = doc.file_name.toLowerCase().includes(searchLower);
        return typeMatch || fileNameMatch;
      });
    }

    return filtered;
  }, [employeeDocuments, selectedDocumentTypeFilter, documentSearchQuery]);

  // Pagination calculations for documents
  const totalDocumentPages = Math.ceil(
    filteredEmploymentDocuments.length / DOCUMENTS_PER_PAGE
  );

  const paginatedDocuments = useMemo(() => {
    const startIndex = (documentCurrentPage - 1) * DOCUMENTS_PER_PAGE;
    const endIndex = startIndex + DOCUMENTS_PER_PAGE;
    return filteredEmploymentDocuments.slice(startIndex, endIndex);
  }, [filteredEmploymentDocuments, documentCurrentPage]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setDocumentCurrentPage(1);
  }, [selectedDocumentTypeFilter, documentSearchQuery]);

  const handleDocumentPageChange = (page: number) => {
    setDocumentCurrentPage(page);
  };

  const handleDocumentTypeFilterChange = (value: string) => {
    setSelectedDocumentTypeFilter(value);
  };

  // Get selected document type name for display in upload dialog
  const selectedDocumentTypeName = useMemo(() => {
    if (!selectedDocumentType) return '';
    const docType = documentTypes.find((dt) => dt.code === selectedDocumentType);
    return docType?.name || selectedDocumentType;
  }, [selectedDocumentType, documentTypes]);

  // Get medical document types
  const medicalDocumentTypes = useMemo(() => {
    return documentTypes.filter((dt) => dt.code.startsWith('MEDICAL_') || dt.code === 'MATERNITY_CERT' || dt.code === 'PATERNITY_CERT');
  }, [documentTypes]);

  // Get selected medical document type name for display
  const selectedMedicalDocumentTypeName = useMemo(() => {
    if (!selectedMedicalDocumentType) return '';
    const docType = medicalDocumentTypes.find((dt) => dt.code === selectedMedicalDocumentType);
    return docType?.name || selectedMedicalDocumentType;
  }, [selectedMedicalDocumentType, medicalDocumentTypes]);

  // Medical History filtering and pagination
  const medicalRelatedDocuments = useMemo(() => {
    return employeeDocuments.filter(
      (doc) => doc.document_type.startsWith('MEDICAL_') || doc.document_type === 'MATERNITY_CERT' || doc.document_type === 'PATERNITY_CERT'
    );
  }, [employeeDocuments]);

  const filteredMedicalDocuments = useMemo(() => {
    let filtered = medicalRelatedDocuments;

    // Apply search query filter
    if (medicalHistorySearchQuery) {
      const searchLower = medicalHistorySearchQuery.toLowerCase();
      filtered = filtered.filter((doc) => {
        const documentNoMatch = (doc.document_no || '').toLowerCase().includes(searchLower);
        const fileNameMatch = doc.file_name.toLowerCase().includes(searchLower);
        return documentNoMatch || fileNameMatch;
      });
    }

    return filtered;
  }, [medicalRelatedDocuments, medicalHistorySearchQuery]);

  // Pagination calculations for medical documents
  const totalMedicalPages = Math.ceil(
    filteredMedicalDocuments.length / DOCUMENTS_PER_PAGE
  );

  const paginatedMedicalDocuments = useMemo(() => {
    const startIndex = (medicalHistoryCurrentPage - 1) * DOCUMENTS_PER_PAGE;
    const endIndex = startIndex + DOCUMENTS_PER_PAGE;
    return filteredMedicalDocuments.slice(startIndex, endIndex);
  }, [filteredMedicalDocuments, medicalHistoryCurrentPage]);

  // Reset to page 1 when search changes
  useEffect(() => {
    setMedicalHistoryCurrentPage(1);
  }, [medicalHistorySearchQuery]);

  const handleMedicalPageChange = (page: number) => {
    setMedicalHistoryCurrentPage(page);
  };

  const handleUploadMedicalDocument = async () => {
    if (!selectedMedicalFile || !selectedMedicalDocumentType || !params.id) {
      toast.error('Error', {
        description: 'Please select a file and document type',
      });
      return;
    }

    setIsUploadingMedical(true);
    try {
      const payload = {
        document: selectedMedicalFile,
        document_type: selectedMedicalDocumentType,
        document_no: medicalDocumentNo || undefined,
        issue_date: medicalIssueDate || undefined,
        expiry_date: medicalExpiryDate || undefined,
        notes: medicalDocumentNotes || undefined,
      };

      const response = await uploadEmployeeDocument(Number(params.id), payload);

      if (response.ok) {
        toast.success('Success', {
          description: 'Medical document uploaded successfully',
        });
        setUploadMedicalDialogOpen(false);
        // Reset form
        setSelectedMedicalFile(null);
        setSelectedMedicalDocumentType('');
        setMedicalDocumentNo('');
        setMedicalIssueDate('');
        setMedicalExpiryDate('');
        setMedicalDocumentNotes('');
        // Refresh documents list
        getEmployeeDocuments(Number(params.id));
      } else {
        toast.error('Error', {
          description: 'Failed to upload medical document',
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error', {
        description: 'Failed to upload medical document',
      });
    } finally {
      setIsUploadingMedical(false);
    }
  };

  const handleDeleteMedicalDocument = async () => {
    if (!selectedMedicalDocumentId || !params.id) return;

    setIsDeletingMedicalDocument(true);
    try {
      const response = await deleteEmployeeDocument(
        Number(params.id),
        selectedMedicalDocumentId
      );

      if (response.ok) {
        toast.success('Success', {
          description: 'Medical certificate deleted successfully',
        });
        // Refresh documents list
        getEmployeeDocuments(Number(params.id));
        setDeleteMedicalDocumentDialogOpen(false);
        setSelectedMedicalDocumentId(null);
      } else {
        toast.error('Error', {
          description: 'Failed to delete medical certificate',
        });
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Error', {
        description: 'Failed to delete medical certificate',
      });
    } finally {
      setIsDeletingMedicalDocument(false);
    }
  };

  const handleDownloadMedicalDocument = async (docId: number) => {
    setDownloadingDocId(docId);
    try {
      const response = await getDocumentDownloadUrl(Number(params.id), docId);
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

  const employmentDocumentTypes = documentTypes;

  const EMPLOYEE_TABS = [
    { key: 'personal', label: 'Personal Info' },
    { key: 'employee', label: 'Employment Details' },
    { key: 'education', label: 'Education' },
    { key: 'career', label: 'Career' },
    { key: 'attendance', label: 'Attendance' },
    { key: 'discipline', label: 'Discipline' },
    { key: 'payroll', label: 'Payroll History' },
    { key: 'leave', label: 'Leave' },
    { key: 'medical', label: 'Medical History' },
    { key: 'documents', label: 'Documents' },
  ] as const;

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', value);
    window.history.pushState({}, '', url.toString());
  };

  const fullName = `${basicInfo.first_name} ${basicInfo.last_name}`;

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Employee Profile</h1>
        <p className="text-sm text-slate-600 mt-1">View and manage employee information</p>
      </div>

      {/* Main Card */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-clip">

        {/* Sticky Name + Tabs Navigation */}
        <div className="sticky top-14 z-20 bg-white border-b border-slate-200">
          {/* Employee Name Row */}
          <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-100">
            {hasImage ? (
              <img
                src={personalInfo.img_url || '/placeholder.svg'}
                alt={fullName}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <User className="h-5 w-5 text-gray-500" />
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-900 leading-tight">{fullName}</p>
              <p className="text-sm text-slate-500">{basicInfo.employee_no}</p>
            </div>
          </div>

          {/* Tab Buttons */}
          <div className="flex gap-0 overflow-x-auto bg-white">
            {EMPLOYEE_TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => handleTabChange(key)}
                className={cn(
                  'shrink-0 px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap border-b-2',
                  activeTab === key
                    ? 'text-blue-600 border-blue-600 bg-white'
                    : 'text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-50'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">

          {/* Personal Info Tab Content */}
          {activeTab === 'personal' && (
            <div className="space-y-6">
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
                                  disabled={isImageUploading || isImageDeleting}
                                >
                                  {isImageUploading || isImageDeleting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Edit className="w-4 h-4" />
                                  )}
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => setUploadImageDialogOpen(true)}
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
                              onClick={() => setUploadImageDialogOpen(true)}
                              disabled={isImageUploading}
                            >
                              {isImageUploading ? (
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
                        {numberOfChildren ?? 'N/A'}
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
                              {member.relationship_name || 'N/A'}{' '}/{' '}<strong>{member.nric || 'N/A'}</strong>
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
                          {member.is_disabled && (
                            <Badge variant="secondary" className="text-xs">
                              Disabled / OKU 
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
          </div>
          )}

          {/* Employment Details Tab Content */}
          {activeTab === 'employee' && (
            <div className="space-y-6">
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
                    {/* <p className="text-sm text-muted-foreground">
                      {basicInfo.company_code || 'N/A'}
                    </p> */}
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
                    <p className="text-sm text-muted-foreground">Corporate Ranking</p>
                    <p className="font-medium">
                      {employmentInfo?.job_title_grade_level || 'N/A'}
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
                    <p className="text-sm text-muted-foreground">Work Email</p>
                    <p className="font-medium">
                      {basicInfo?.email || 'N/A'}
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
            </div>
          )}

          {/* Education Tab Content */}
          {activeTab === 'education' && (
            <div className="space-y-6">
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
            </div>
          )}

          {/* Career Tab Content */}
          {activeTab === 'career' && (
            <div className="space-y-6">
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
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <AttendanceTab employeeNo={basicInfo.employee_no} />
            </div>
          )}

          {activeTab === 'discipline' && (
            <div className="space-y-6">
              <DisciplineTab employeeId={Number(params.id)} />
            </div>
          )}

          {activeTab === 'payroll' && (
            <div className="space-y-6">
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
            </div>
          )}

          {/* Enhanced Leave Tab Content - Single Card with Sub-tabs */}
          {activeTab === 'leave' && (
            <div className="space-y-6">
              <Card>
              <CardContent className="pt-6">
                <Tabs
                  value={leaveSubTab}
                  onValueChange={(value) => {
                    setLeaveSubTab(value);
                    const url = new URL(window.location.href);
                    url.searchParams.set('leaveSubTab', value);
                    window.history.pushState({}, '', url.toString());
                  }}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-4 mb-6">
                    <TabsTrigger value="history">Leave History</TabsTrigger>
                    <TabsTrigger value="entitlement">Leave Entitlement</TabsTrigger>
                    <TabsTrigger value="balance">Leave Balance</TabsTrigger>
                    <TabsTrigger value="earned">Earned Leave (Resignation)</TabsTrigger>
                  </TabsList>

                  {/* Leave History Sub-tab */}
                  <TabsContent value="history" className="space-y-4">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Filter by status:
                          </span>
                          <Select
                            value={leaveStatusFilter}
                            onValueChange={setLeaveStatusFilter}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="All Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Status</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Submitted on:
                          </span>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  'w-[180px] justify-start text-left font-normal',
                                  !leaveDateFrom && 'text-muted-foreground'
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {leaveDateFrom
                                  ? format(leaveDateFrom, 'dd MMM yyyy')
                                  : 'Select date'}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                              side="top"
                              sideOffset={4}
                            >
                              <Calendar
                                mode="single"
                                selected={leaveDateFrom}
                                onSelect={setLeaveDateFrom}
                                initialFocus
                                className="w-[320px]"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        {leaveDateFrom && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setLeaveDateFrom(undefined);
                            }}
                          >
                            Clear date
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Table */}
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Status</TableHead>
                            <TableHead>Leave Type</TableHead>
                            <TableHead>Total Days</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 hover:bg-transparent"
                                onClick={() =>
                                  setLeaveSortOrder(
                                    leaveSortOrder === 'asc' ? 'desc' : 'asc'
                                  )
                                }
                              >
                                Start Date
                                <ArrowUpDown className="ml-2 h-4 w-4" />
                              </Button>
                            </TableHead>
                            <TableHead>End Date</TableHead>
                            <TableHead>Submitted</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedLeaveHistory.length > 0 ? (
                            paginatedLeaveHistory.map((leave) => (
                              <TableRow key={leave.id}>
                                <TableCell>
                                  <Badge
                                    className={getStatusBadgeColor(
                                      leave.status_name
                                    )}
                                  >
                                    {leave.status_name}
                                  </Badge>
                                </TableCell>
                                <TableCell className="font-medium">
                                  {leave.leave_type_name}
                                </TableCell>
                                <TableCell>
                                  {(leave.total_days)} Days
                                </TableCell>
                                <TableCell>
                                  {formatDayType(leave.days?.[0]?.day_type)}
                                </TableCell>
                                <TableCell>
                                  {formatDate(leave.start_date)}
                                </TableCell>
                                <TableCell>
                                  {formatDate(leave.end_date)}
                                </TableCell>
                                <TableCell>
                                  {formatDateTime(leave.applied_at)}
                                </TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                    onClick={() =>
                                      handleViewLeaveDetails(leave)
                                    }
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    More
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell
                                colSpan={6}
                                className="text-center text-muted-foreground py-8"
                              >
                                No leave history found
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          Rows per page:
                        </span>
                        <Select
                          value={leaveRowsPerPage.toString()}
                          onValueChange={(value) => {
                            setLeaveRowsPerPage(Number(value));
                            setLeaveCurrentPage(1);
                          }}
                        >
                          <SelectTrigger className="w-[100px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10">10</SelectItem>
                            <SelectItem value="30">30</SelectItem>
                            <SelectItem value="50">50</SelectItem>
                            <SelectItem value="100">100</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center gap-4">
                        <p className="text-sm text-muted-foreground">
                          Showing {startLeaveIndex + 1} to{' '}
                          {Math.min(endLeaveIndex, sortedLeaveHistory.length)}{' '}
                          of {sortedLeaveHistory.length} results
                        </p>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setLeaveCurrentPage((prev) =>
                                Math.max(1, prev - 1)
                              )
                            }
                            disabled={leaveCurrentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          {Array.from(
                            { length: Math.min(totalLeavePages, 5) },
                            (_, i) => {
                              let pageNum;
                              if (totalLeavePages <= 5) {
                                pageNum = i + 1;
                              } else if (leaveCurrentPage <= 3) {
                                pageNum = i + 1;
                              } else if (
                                leaveCurrentPage >=
                                totalLeavePages - 2
                              ) {
                                pageNum = totalLeavePages - 4 + i;
                              } else {
                                pageNum = leaveCurrentPage - 2 + i;
                              }
                              return (
                                <Button
                                  key={pageNum}
                                  variant={
                                    pageNum === leaveCurrentPage
                                      ? 'default'
                                      : 'outline'
                                  }
                                  size="sm"
                                  onClick={() => setLeaveCurrentPage(pageNum)}
                                  className={
                                    pageNum === leaveCurrentPage
                                      ? 'bg-black text-white hover:bg-black/90 min-w-[36px]'
                                      : 'min-w-[36px]'
                                  }
                                >
                                  {pageNum}
                                </Button>
                              );
                            }
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setLeaveCurrentPage((prev) =>
                                Math.min(totalLeavePages, prev + 1)
                              )
                            }
                            disabled={leaveCurrentPage === totalLeavePages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Leave Entitlement Sub-tab */}
                  <TabsContent value="entitlement" className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        {completeProfile.leaveEntitlements &&
                          completeProfile.leaveEntitlements.length > 0 &&
                          completeProfile.leaveEntitlements[0].year && (
                            <p className="text-sm font-semibold">
                              Year: {completeProfile.leaveEntitlements[0].year}
                            </p>
                          )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          router.push(
                            `${urlPrefix}/employee/${params.id}/edit/leave-entitlements`
                          )
                        }
                      >
                        <Edit className="h-4 w-4 mr-2 text-blue-600" />
                        Edit Entitlements
                      </Button>
                    </div>

                    {completeProfile.leaveEntitlements &&
                    completeProfile.leaveEntitlements.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Object.entries(
                          completeProfile.leaveEntitlements[0].entitlements
                        ).map(([code, entitlement]) => (
                          <Card key={code} className="border">
                            <CardContent className="pt-4 pb-4 space-y-2">
                              <div className="flex items-start justify-between">
                                <h4 className="font-semibold text-sm">
                                  {entitlement.leave_type_name}
                                </h4>
                                {entitlement.is_paid && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    Paid
                                  </Badge>
                                )}
                              </div>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between items-center">
                                  <span className="text-muted-foreground">
                                    Total Entitlement:
                                  </span>
                                  <span className="font-semibold">
                                    {entitlement.entitled_days} days
                                  </span>
                                </div>
                                {entitlement.max_consecutive_days > 0 && (
                                  <div className="flex justify-between items-center">
                                    <span className="text-muted-foreground">
                                      Max Consecutive:
                                    </span>
                                    <span className="font-medium">
                                      {entitlement.max_consecutive_days} days
                                    </span>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground">
                          No leave entitlement data available
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  {/* Leave Balance Sub-tab */}
                  <TabsContent value="balance" className="space-y-4">
                    <div className="mb-4">
                      {completeProfile.leaveBalances &&
                        completeProfile.leaveBalances.length > 0 &&
                        completeProfile.leaveBalances[0].year && (
                          <p className="text-sm font-semibold">
                            Year: {completeProfile.leaveBalances[0].year}
                          </p>
                        )}
                    </div>

                    {completeProfile.leaveBalances &&
                    completeProfile.leaveBalances.length > 0 &&
                    completeProfile.leaveBalances[0].balances_array &&
                    completeProfile.leaveBalances[0].balances_array.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {completeProfile.leaveBalances[0].balances_array.map((balance) => (
                          <Card key={balance.id} className="border">
                            <CardContent className="pt-4 pb-4 space-y-3">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-sm">
                                    {balance.leave_type_name}
                                  </h4>
                                  <p className="text-xs text-muted-foreground">
                                    {balance.leave_type_code}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  {balance.is_paid && (
                                    <Badge
                                      variant="secondary"
                                      className="text-xs bg-blue-100 text-blue-700"
                                    >
                                      Paid
                                    </Badge>
                                  )}
                                </div>
                              </div>

                              {/* Progress Bar */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                  <span>Used: {balance.used_days} days</span>
                                  <span>Entitled: {balance.entitled_days} days</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={cn(
                                      'h-2 rounded-full transition-all',
                                      balance.used_days > balance.entitled_days
                                        ? 'bg-red-500'
                                        : balance.used_days >= balance.entitled_days * 0.8
                                          ? 'bg-orange-500'
                                          : 'bg-blue-500'
                                    )}
                                    style={{
                                      width: `${Math.min(
                                        (balance.used_days / Math.max(balance.entitled_days, 1)) * 100,
                                        100
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>

                              {/* Balance Display */}
                              <div className="flex justify-between items-center pt-1">
                                <span className="text-sm text-muted-foreground">Balance:</span>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    'text-sm font-semibold',
                                    balance.balance_days > 0
                                      ? 'border-green-500 text-green-700'
                                      : balance.balance_days < 0
                                        ? 'border-red-500 text-red-700'
                                        : 'border-gray-400 text-gray-600'
                                  )}
                                >
                                  {balance.balance_days} days
                                </Badge>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground">
                          No leave balance data available
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  {/* Earned Leave Sub-tab - Placeholder */}
                  <TabsContent value="earned" className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      {/* <p className="text-sm font-semibold">
                        Year: {new Date().getFullYear()}
                      </p> */}
                    </div>

                    <div className="mt-4 p-4 bg-white rounded-lg border">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-xs text-muted-foreground">Resigned Year</p>
                          <p className="text-lg font-bold text-black">
                            {earnedLeaveResigned?.year ?? '—-'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Resigned Date</p>
                          <p className="text-lg font-bold text-black">
                            {employmentInfo?.resigned_date
                              ? new Date(employmentInfo.resigned_date).toLocaleDateString('en-GB') // dd/mm/yyyy
                              : '--'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Earned Leave (Day)</p>
                          <p className="text-lg font-bold text-black">
                            {earnedLeaveResigned?.earned_resigned_days
                              ? `${parseFloat(earnedLeaveResigned.earned_resigned_days)} days`
                              : '--'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* <div className="border border-dashed rounded-lg p-6 bg-gray-50/50">
                      <div className="text-center mb-6">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <TrendingUp className="h-6 w-6 text-gray-400" />
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">
                          Monthly Leave Accrual Tracking
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Leave is earned monthly based on entitlement. For example, 12 days Annual Leave = 1 day earned per month.
                        </p>
                      </div>


                      <div className="rounded-lg border overflow-hidden bg-white">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/50">
                              <TableHead className="font-semibold">Month</TableHead>
                              <TableHead className="font-semibold">Annual Leave</TableHead>
                              <TableHead className="font-semibold">Sick Leave</TableHead>
                              <TableHead className="font-semibold">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => {
                              const currentMonth = new Date().getMonth();
                              const isPast = index < currentMonth;
                              const isCurrent = index === currentMonth;
                              return (
                                <TableRow key={month} className={isCurrent ? 'bg-blue-50/50' : ''}>
                                  <TableCell className="font-medium">{month}</TableCell>
                                  <TableCell className="text-muted-foreground">-- day</TableCell>
                                  <TableCell className="text-muted-foreground">-- day</TableCell>
                                  <TableCell>
                                    {isPast ? (
                                      <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                                        Earned
                                      </Badge>
                                    ) : isCurrent ? (
                                      <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                                        Current
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline" className="text-xs text-gray-500">
                                        Upcoming
                                      </Badge>
                                    )}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="mt-4 p-4 bg-white rounded-lg border">
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <p className="text-xs text-muted-foreground">Total Earned YTD</p>
                            <p className="text-lg font-bold text-gray-400">-- days</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Remaining to Earn</p>
                            <p className="text-lg font-bold text-gray-400">-- days</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Full Year Entitlement</p>
                            <p className="text-lg font-bold text-gray-400">-- days</p>
                          </div>
                        </div>
                      </div>
                    </div> */}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="space-y-6">
              <Card>
              <CardHeader className="flex flex-col gap-4 space-y-0 pb-4">
                <div className="flex flex-row items-center justify-between">
                  <CardTitle>Medical History</CardTitle>
                </div>

                {/* Search Row */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 sm:max-w-xs">
                    <Input
                      placeholder="Search by document no or file name..."
                      value={medicalHistorySearchQuery}
                      onChange={(e) => setMedicalHistorySearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {documentsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Loading medical certificates...
                      </p>
                    </div>
                  </div>
                ) : paginatedMedicalDocuments.length > 0 ? (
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
                                Issue Date
                              </TableHead>
                              <TableHead className="font-semibold">
                                Expiry Date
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
                            {paginatedMedicalDocuments.map((doc) => (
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
                                  {doc.issue_date ? formatDate(doc.issue_date) : 'N/A'}
                                </TableCell>
                                <TableCell className="text-sm">
                                  {doc.expiry_date ? (
                                    <Badge
                                      variant={
                                        new Date(doc.expiry_date) < new Date()
                                          ? 'destructive'
                                          : new Date(doc.expiry_date).getTime() - new Date().getTime() < 30 * 24 * 60 * 60 * 1000
                                            ? 'secondary'
                                            : 'outline'
                                      }
                                    >
                                      {formatDate(doc.expiry_date)}
                                    </Badge>
                                  ) : (
                                    <span className="text-muted-foreground">N/A</span>
                                  )}
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {formatDate(doc.uploaded_at)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="hover:bg-primary/10 hover:text-primary"
                                      onClick={() =>
                                        handleDownloadMedicalDocument(doc.id)
                                      }
                                      disabled={downloadingDocId === doc.id}
                                    >
                                      {downloadingDocId === doc.id ? (
                                        <>
                                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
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
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="hover:bg-destructive/10 hover:text-destructive"
                                      onClick={() => {
                                        setSelectedMedicalDocumentId(doc.id);
                                        setDeleteMedicalDocumentDialogOpen(true);
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </TooltipProvider>

                    {/* Pagination Controls */}
                    {totalMedicalPages > 1 && (
                      <div className="flex items-center justify-between border-t pt-4">
                        <p className="text-sm text-muted-foreground">
                          Showing{' '}
                          {(medicalHistoryCurrentPage - 1) * DOCUMENTS_PER_PAGE + 1} to{' '}
                          {Math.min(
                            medicalHistoryCurrentPage * DOCUMENTS_PER_PAGE,
                            filteredMedicalDocuments.length
                          )}{' '}
                          of {filteredMedicalDocuments.length} certificates
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleMedicalPageChange(medicalHistoryCurrentPage - 1)
                            }
                            disabled={medicalHistoryCurrentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          <div className="flex items-center gap-1">
                            {Array.from(
                              { length: totalMedicalPages },
                              (_, i) => i + 1
                            ).map((page) => (
                              <Button
                                key={page}
                                variant={
                                  medicalHistoryCurrentPage === page
                                    ? 'default'
                                    : 'outline'
                                }
                                size="sm"
                                className="w-8 h-8 p-0"
                                onClick={() => handleMedicalPageChange(page)}
                              >
                                {page}
                              </Button>
                            ))}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleMedicalPageChange(medicalHistoryCurrentPage + 1)
                            }
                            disabled={
                              medicalHistoryCurrentPage === totalMedicalPages
                            }
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : medicalHistorySearchQuery ? (
                  <div className="text-center py-12">
                    <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No Medical Certificates Found</p>
                    <p className="text-sm text-muted-foreground">
                      Try adjusting your search query
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No Medical Certificates</p>
                    <p className="text-sm text-muted-foreground">
                      Medical certificates will appear here once uploaded.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
              <Card>
              <CardHeader className="flex flex-col gap-4 space-y-0 pb-4">
                <div className="flex flex-row items-center justify-between">
                  <CardTitle>Documents</CardTitle>
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => setUploadDialogOpen(true)}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Document
                  </Button>
                </div>

                {/* Filter and Search Row */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select
                      value={selectedDocumentTypeFilter}
                      onValueChange={handleDocumentTypeFilterChange}
                    >
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        {uniqueDocumentTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="relative">
                    <Input
                      placeholder="Search by type or file name..."
                      value={documentSearchQuery}
                      onChange={(e) => setDocumentSearchQuery(e.target.value)}
                      className="w-full sm:w-[300px]"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {documentsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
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
                                  <div className="flex items-center justify-end gap-1">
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
                                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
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
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="hover:bg-red-100 hover:text-red-600"
                                      onClick={() => {
                                        setSelectedDocumentId(doc.id);
                                        setDeleteDocumentDialogOpen(true);
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4 mr-1" />
                                      <span className="text-xs">Delete</span>
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </TooltipProvider>

                    {/* Pagination Controls */}
                    {totalDocumentPages > 1 && (
                      <div className="flex items-center justify-between border-t pt-4">
                        <p className="text-sm text-muted-foreground">
                          Showing{' '}
                          {(documentCurrentPage - 1) * DOCUMENTS_PER_PAGE + 1} to{' '}
                          {Math.min(
                            documentCurrentPage * DOCUMENTS_PER_PAGE,
                            filteredEmploymentDocuments.length
                          )}{' '}
                          of {filteredEmploymentDocuments.length} documents
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleDocumentPageChange(documentCurrentPage - 1)
                            }
                            disabled={documentCurrentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          <div className="flex items-center gap-1">
                            {Array.from(
                              { length: totalDocumentPages },
                              (_, i) => i + 1
                            ).map((page) => (
                              <Button
                                key={page}
                                variant={
                                  documentCurrentPage === page
                                    ? 'default'
                                    : 'outline'
                                }
                                size="sm"
                                className="w-8 h-8 p-0"
                                onClick={() => handleDocumentPageChange(page)}
                              >
                                {page}
                              </Button>
                            ))}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleDocumentPageChange(documentCurrentPage + 1)
                            }
                            disabled={
                              documentCurrentPage === totalDocumentPages
                            }
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : filteredEmploymentDocuments.length === 0 &&
                  (selectedDocumentTypeFilter !== 'all' ||
                    documentSearchQuery) ? (
                  <div className="text-center py-12">
                    <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No Documents Found</p>
                    <p className="text-sm text-muted-foreground">
                      Try adjusting your filter or search query
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No Documents</p>
                    <p className="text-sm text-muted-foreground">
                      Employee documents will appear here once uploaded.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          )}
        </div>
      </div>

      <ImageUploadDialog
        open={uploadImageDialogOpen}
        onOpenChange={setUploadImageDialogOpen}
        onImageCropped={handleImageUpload}
        isUploading={isImageUploading}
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
              disabled={isImageDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isImageDeleting ? (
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

      {/* Delete Document Dialog */}
      <AlertDialog
        open={deleteDocumentDialogOpen}
        onOpenChange={setDeleteDocumentDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this document? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingDocument}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDocument}
              disabled={isDeletingDocument}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeletingDocument ? (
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

      {/* Delete Medical Document Dialog */}
      <AlertDialog
        open={deleteMedicalDocumentDialogOpen}
        onOpenChange={setDeleteMedicalDocumentDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Medical Certificate</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this medical certificate? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingMedicalDocument}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteMedicalDocument}
              disabled={isDeletingMedicalDocument}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeletingMedicalDocument ? (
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

      <Dialog
        open={leaveDetailsDialogOpen}
        onOpenChange={setLeaveDetailsDialogOpen}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Leave Application Details</DialogTitle>
            <DialogDescription>
              Complete information about this leave application
            </DialogDescription>
          </DialogHeader>
          {selectedLeave && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge
                    className={getStatusBadgeColor(selectedLeave.status_name)}
                  >
                    {selectedLeave.status_name}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Leave Type</p>
                  <p className="font-medium">{selectedLeave.leave_type_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Start Date</p>
                  <p className="font-medium">
                    {formatDate(selectedLeave.start_date)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">End Date</p>
                  <p className="font-medium">
                    {formatDate(selectedLeave.end_date)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Number of Days
                  </p>
                  <p className="font-medium">{selectedLeave.total_days}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Submitted Date
                  </p>
                  <p className="font-medium">
                    {formatDateTime(selectedLeave.applied_at)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Approver</p>
                  <p className="font-medium">
                    {selectedLeave.approved_by_name || 'Pending'}
                  </p>
                </div>
                {selectedLeave.backup_person_name && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Backup Person
                    </p>
                    <p className="font-medium">
                      {selectedLeave.backup_person_name}
                    </p>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Reason</p>
                <p className="font-medium">{selectedLeave.leave_reason}</p>
              </div>
              {selectedLeave.leave_address && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Leave Address
                  </p>
                  <p className="text-sm">{selectedLeave.leave_address}</p>
                </div>
              )}
              {selectedLeave.rejection_reason && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Rejection Reason
                  </p>
                  <p className="text-sm text-red-600">
                    {selectedLeave.rejection_reason}
                  </p>
                </div>
              )}
              {selectedLeave.days && selectedLeave.days.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Leave Days Breakdown
                  </p>
                  <div className="space-y-1">
                    {selectedLeave.days.map((day: any) => (
                      <div
                        key={day.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span>{formatDate(day.leave_date)}</span>
                        <Badge variant="outline" className="text-xs">
                          {day.day_type === 'full_day'
                            ? 'Full Day'
                            : day.day_type === 'half_day_am'
                              ? 'Half Day A.M.'
                              : 'Half Day P.M.'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Upload dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>
              Upload a new employment document for this employee
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="document-type">
                Document Type <span className="text-red-500">*</span>
              </Label>
              <Popover open={documentTypeOpen} onOpenChange={setDocumentTypeOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={documentTypeOpen}
                    className="w-full justify-between font-normal"
                  >
                    <span className="truncate">
                      {selectedDocumentType
                        ? selectedDocumentTypeName
                        : 'Select document type'}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search document type..." />
                    {/* fix scroll */}
                      <div className="flex-1 overflow-y-auto overscroll-contain" onWheel={(e) => e.stopPropagation()}>
                    <CommandList>
                      <CommandEmpty>No document type found.</CommandEmpty>
                      <CommandGroup>
                        {employmentDocumentTypes.sort((a: any, b: any) => a.sort_order - b.sort_order).map((type) => (
                          <CommandItem
                            key={type.id}
                            value={type.name}
                            onSelect={() => {
                              setSelectedDocumentType(type.code);
                              setDocumentTypeOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedDocumentType === type.code
                                  ? 'opacity-100'
                                  : 'opacity-0'
                              )}
                            />
                            <div className="flex flex-col">
                              <span>{type.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {type.code}
                              </span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                    </div>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="document-file">
                Document File <span className="text-red-500">*</span>
              </Label>
              <Input
                id="document-file"
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setSelectedFile(file);
                  }
                }}
              />
              {selectedFile && (
                <p className="text-sm text-muted-foreground">
                  {selectedFile.name}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="document-no">Document Number</Label>
              <Input
                id="document-no"
                placeholder="Enter document number"
                value={documentNo}
                onChange={(e) => setDocumentNo(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="issue-date">
                  Issue Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="issue-date"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiry-date">Expiry Date</Label>
                <Input
                  id="expiry-date"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                placeholder="Add any notes"
                value={documentNotes}
                onChange={(e) => setDocumentNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setUploadDialogOpen(false)}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUploadDocument}
                disabled={isUploading || !selectedFile || !selectedDocumentType || !issueDate}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>


    </div>
  );
}

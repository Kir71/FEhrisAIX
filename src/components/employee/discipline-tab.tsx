import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertTriangle,
  ChevronDown,
  Loader2,
  Download,
  FileText,
  Trash2,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { getEmployeeDisciplineWarningLetters } from '@/services/api/employee';
import { useDocumentStore } from '@/lib/stores/hr/document';
import type { EmployeeDocument } from '@/lib/stores/hr/document';
import { toast } from 'sonner';

interface DisciplineTabProps {
  employeeId: number;
}

interface DisciplineData {
  year: number;
  previousYear: number;
  yearTotal: number;
  previousYearTotal: number;
  monthlyData: Record<string, number[]>; // Month -> array of weekly counts
}

export function DisciplineTab({ employeeId }: DisciplineTabProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear));
  const [disciplineData, setDisciplineData] = useState<DisciplineData | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [warningLetterSearchQuery, setWarningLetterSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [downloadingDocId, setDownloadingDocId] = useState<number | null>(null);

  // Document store
  const { employeeDocuments, getEmployeeDocuments, deleteEmployeeDocument, getDocumentDownloadUrl } = useDocumentStore();

  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const months = [
    { name: 'JAN', key: 'january', days: 31 },
    { name: 'FEB', key: 'february', days: 28 },
    { name: 'MAR', key: 'march', days: 31 },
    { name: 'APR', key: 'april', days: 30 },
    { name: 'MAY', key: 'may', days: 31 },
    { name: 'JUNE', key: 'june', days: 30 },
    { name: 'JULY', key: 'july', days: 31 },
    { name: 'AUG', key: 'august', days: 31 },
    { name: 'SEPT', key: 'september', days: 30 },
    { name: 'OCT', key: 'october', days: 31 },
    { name: 'NOV', key: 'november', days: 30 },
    { name: 'DEC', key: 'december', days: 31 },
  ];

  // Fetch discipline data
  const fetchDisciplineData = async () => {
    if (employeeId && selectedYear) {
      setLoading(true);
      try {
        const response = await getEmployeeDisciplineWarningLetters(
          String(employeeId),
          selectedYear
        );

        if (response.ok && response.data) {
          const fullResponse = response.data as any;
          const data = fullResponse.data || {};
          setDisciplineData({
            year: data.year || new Date().getFullYear(),
            previousYear: data.previousYear || new Date().getFullYear() - 1,
            yearTotal: data.yearTotal || 0,
            previousYearTotal: data.previousYearTotal || 0,
            monthlyData: data.monthlyData || {},
          });
        }
      } catch (err) {
        console.error('Failed to fetch warning letters', err);
      } finally {
        setLoading(false);
      }
    }
  };

  // Fetch discipline data and documents when employeeId or selectedYear changes
  useEffect(() => {
    fetchDisciplineData();
    // Also fetch documents for this employee
    if (employeeId) {
      getEmployeeDocuments(employeeId);
    }
  }, [employeeId, selectedYear, getEmployeeDocuments]);

  // Calculate total for selected year
  const yearTotal = useMemo(() => {
    if (!disciplineData) return 0;
    return disciplineData.yearTotal;
  }, [disciplineData]);

  // Calculate weeks for each month
  const getWeeksInMonth = (monthIndex: number, year: number) => {
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    return Math.ceil(daysInMonth / 7);
  };

  // Filter warning letter documents
  const warningLetterDocuments = useMemo(() => {
    return employeeDocuments.filter(
      (doc) => doc.document_type === 'WARNING_LETTER'
    );
  }, [employeeDocuments]);

  // Filter and search warning letter documents
  const filteredWarningLetters = useMemo(() => {
    let filtered = warningLetterDocuments;

    if (warningLetterSearchQuery) {
      const searchLower = warningLetterSearchQuery.toLowerCase();
      filtered = filtered.filter((doc) => {
        const documentNoMatch = (doc.document_no || '').toLowerCase().includes(searchLower);
        const fileNameMatch = doc.file_name.toLowerCase().includes(searchLower);
        return documentNoMatch || fileNameMatch;
      });
    }

    return filtered;
  }, [warningLetterDocuments, warningLetterSearchQuery]);

  // Reset to page 1 when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [warningLetterSearchQuery]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredWarningLetters.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedWarningLetters = filteredWarningLetters.slice(startIndex, endIndex);

  // Handle document download
  const handleDownloadDocument = async (doc: EmployeeDocument) => {
    setDownloadingDocId(doc.id);
    try {
      const response = await getDocumentDownloadUrl(employeeId, doc.id);
      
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

  // Handle document delete
  const handleDeleteDocument = async (doc: EmployeeDocument) => {
    if (!window.confirm(`Are you sure you want to delete ${doc.file_name}?`)) {
      return;
    }
    try {
      const response = await deleteEmployeeDocument(employeeId, doc.id);
      if (response.ok) {
        // Refresh the documents list
        await getEmployeeDocuments(employeeId);
        // Refresh the discipline data to recalculate counts
        await fetchDisciplineData();
        toast.success('Success', {
          description: 'Warning letter deleted successfully',
        });
      } else {
        toast.error('Error', {
          description: 'Failed to delete document. Please try again.',
        });
      }
    } catch (err) {
      console.error('Failed to delete document', err);
      toast.error('Error', {
        description: 'Error deleting document',
      });
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading && !disciplineData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
          <p className="text-muted-foreground">Loading discipline records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Single Card with Summary on Left and Chart on Right */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Warning Letters Count
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-6">
            {/* Summary Section - Top */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground">Summary</h3>
              <div className="flex items-center gap-8">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total This Year</p>
                  <p className="text-3xl font-bold text-blue-600">{yearTotal}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total Previous Year</p>
                  <p className="text-2xl font-bold text-gray-600">
                    {disciplineData?.previousYearTotal || 0}
                  </p>
                </div>
              </div>
              <div className="border-t pt-4"></div>
            </div>

            {/* Chart Section - Full Width Below */}
            <div className="space-y-6">
              {/* Year Selector */}
              <div className="flex items-center gap-4">
                <p>Year:</p>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={String(year)}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* First Half - Months 1-6 */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/50 text-left text-xs font-semibold text-muted-foreground w-28">
                        Month / Week
                      </th>
                      {months.slice(0, 6).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return (
                          <th
                            key={month.key}
                            className="border px-1 py-1 bg-muted/50 text-center text-xs font-semibold text-muted-foreground"
                            colSpan={weeksCount}
                          >
                            {month.name}
                          </th>
                        );
                      })}
                    </tr>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/30 text-left text-xs font-semibold text-muted-foreground w-28"></th>
                      {months.slice(0, 6).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return Array.from({ length: weeksCount }, (_, i) => (
                          <th
                            key={`${month.key}-week${i + 1}`}
                            className="border px-1 py-1 bg-muted/30 text-center text-xs font-semibold text-muted-foreground w-8"
                          >
                            W{i + 1}
                          </th>
                        ));
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border px-2 py-2 bg-muted/20 font-medium text-xs w-28">
                        Count
                      </td>
                      {disciplineData &&
                        months.slice(0, 6).map((month) => {
                          const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                          const weekData = disciplineData.monthlyData[month.key] || [];
                          return Array.from({ length: weeksCount }, (_, i) => (
                            <td
                              key={`${month.key}-week${i + 1}`}
                              className="border px-1 py-2 text-center"
                            >
                              <div className="flex items-center justify-center">
                                {weekData[i] !== undefined ? (
                                  <Badge
                                    variant={weekData[i] > 0 ? 'destructive' : 'outline'}
                                    className="text-xs font-semibold"
                                  >
                                    {weekData[i]}
                                  </Badge>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </div>
                            </td>
                          ));
                        })}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Second Half - Months 7-12 */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/50 text-left text-xs font-semibold text-muted-foreground w-28">
                        Month / Week
                      </th>
                      {months.slice(6, 12).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return (
                          <th
                            key={month.key}
                            className="border px-1 py-1 bg-muted/50 text-center text-xs font-semibold text-muted-foreground"
                            colSpan={weeksCount}
                          >
                            {month.name}
                          </th>
                        );
                      })}
                    </tr>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/30 text-left text-xs font-semibold text-muted-foreground w-28"></th>
                      {months.slice(6, 12).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return Array.from({ length: weeksCount }, (_, i) => (
                          <th
                            key={`${month.key}-week${i + 1}`}
                            className="border px-1 py-1 bg-muted/30 text-center text-xs font-semibold text-muted-foreground w-8"
                          >
                            W{i + 1}
                          </th>
                        ));
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border px-2 py-2 bg-muted/20 font-medium text-xs w-28">
                        Count
                      </td>
                      {disciplineData &&
                        months.slice(6, 12).map((month) => {
                          const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                          const weekData = disciplineData.monthlyData[month.key] || [];
                          return Array.from({ length: weeksCount }, (_, i) => (
                            <td
                              key={`${month.key}-week${i + 1}`}
                              className="border px-1 py-2 text-center"
                            >
                              <div className="flex items-center justify-center">
                                {weekData[i] !== undefined ? (
                                  <Badge
                                    variant={weekData[i] > 0 ? 'destructive' : 'outline'}
                                    className="text-xs font-semibold"
                                  >
                                    {weekData[i]}
                                  </Badge>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </div>
                            </td>
                          ));
                        })}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Footer Note */}
              <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                <p>
                  This chart displays warning letters issued during each week of the selected year.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Warning Letter Documents Section */}
      <Card>
        <CardHeader className="flex flex-col gap-4 space-y-0 pb-4">
          <div className="flex flex-row items-center justify-between">
            <CardTitle>Warning Letters</CardTitle>
          </div>

          {/* Search Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Input
                placeholder="Search by document no or file name..."
                value={warningLetterSearchQuery}
                onChange={(e) => setWarningLetterSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </CardHeader>

        {/* Pagination Header */}
        {filteredWarningLetters.length > 0 && (
          <div className="sticky top-14 z-10 bg-white flex items-center justify-between px-6 py-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-medium">
                {filteredWarningLetters.length === 0
                  ? '0 items'
                  : `${startIndex + 1}–${Math.min(
                      endIndex,
                      filteredWarningLetters.length
                    )} of ${filteredWarningLetters.length}`}
              </span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={15}>15 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCurrentPage(Math.max(1, currentPage - 1))
                }
                disabled={currentPage === 1}
                className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronDown className="h-3 w-3 rotate-90" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from(
                  { length: Math.min(totalPages, 5) },
                  (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={cn(
                          'px-2 py-1 h-8 text-xs font-medium rounded transition-colors',
                          currentPage === pageNum
                            ? 'bg-slate-600 text-white'
                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                        )}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}
                className="px-2 py-1 h-8 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronDown className="h-3 w-3 -rotate-90" />
              </button>
            </div>
          </div>
        )}

        <CardContent>
          {filteredWarningLetters.length > 0 ? (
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
                      {paginatedWarningLetters.map((doc) => (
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
                                onClick={() => handleDownloadDocument(doc)}
                                disabled={downloadingDocId === doc.id}
                              >
                                {downloadingDocId === doc.id ? (
                                  <>
                                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                    <span className="text-xs">Downl...</span>
                                  </>
                                ) : (
                                  <>
                                    <Download className="h-4 w-4 mr-1" />
                                    <span className="text-xs">Download</span>
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="hover:bg-red-50 hover:text-red-600"
                                onClick={() => handleDeleteDocument(doc)}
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
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No Warning Letters</p>
              <p className="text-sm text-muted-foreground">
                Warning letter documents will appear here once uploaded.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

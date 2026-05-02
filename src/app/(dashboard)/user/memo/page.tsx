'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FileDown, Plus, Columns3, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type MemoStatus = 'live' | 'scheduled' | 'draft' | 'archived';
type MemoType = 'info' | 'request' | 'alert';
type ResponseStatus = 'acknowledged' | 'pending' | 'pending_response';

interface Memo {
  id: string;
  subject: string;
  createdBy: string;
  createdById: string;
  type: MemoType;
  response: ResponseStatus;
  status: MemoStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
}

const typeStyle: Record<MemoType, string> = {
  info: 'bg-blue-50 border border-blue-200 text-blue-700',
  request: 'bg-slate-50 border border-slate-200 text-slate-600',
  alert: 'bg-red-50 border border-red-200 text-red-700',
};

const typeLabel: Record<MemoType, string> = {
  info: 'INFO',
  request: 'REQ',
  alert: 'ALERT',
};

const statusStyle: Record<MemoStatus, string> = {
  live: 'bg-emerald-50 border border-emerald-200 text-emerald-700',
  scheduled: 'bg-amber-50 border border-amber-200 text-amber-700',
  draft: 'bg-slate-50 border border-slate-200 text-slate-600',
  archived: 'bg-red-50 border border-red-200 text-red-700',
};

const statusLabel: Record<MemoStatus, string> = {
  live: 'LIVE',
  scheduled: 'SCHEDULED',
  draft: 'DRAFT',
  archived: 'ARCHIVED',
};

const responseStyle: Record<ResponseStatus, string> = {
  acknowledged: 'bg-emerald-50 border border-emerald-200 text-emerald-700',
  pending: 'bg-amber-50 border border-amber-200 text-amber-700',
  pending_response: 'bg-slate-50 border border-slate-200 text-slate-600',
};

const responseLabel: Record<ResponseStatus, string> = {
  acknowledged: 'ACK',
  pending: 'PENDING',
  pending_response: 'PENDING RSP',
};

export default function MemoPage() {
  // TODO: Replace with API call
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<MemoStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const columnRef = useRef<HTMLDivElement>(null);

  const [visibleColumns, setVisibleColumns] = useState({
    subject: true,
    createdBy: true,
    type: true,
    response: true,
    startDate: true,
    endDate: true,
  });

  // TODO: Replace with actual API call to fetch memos
  useEffect(() => {
    const fetchMemos = async () => {
      try {
        // const response = await fetch('/api/memos');
        // const data = await response.json();
        // setMemos(data);
        setMemos([]);
      } catch (error) {
        console.error('Failed to fetch memos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMemos();
  }, []);

  // Close column panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        columnRef.current &&
        !columnRef.current.contains(event.target as Node)
      ) {
        setShowColumnPanel(false);
      }
    };

    if (showColumnPanel) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showColumnPanel]);

  const filteredMemos = useMemo(() => {
    let result = memos;

    if (filterStatus !== 'all') {
      result = result.filter((m) => m.status === filterStatus);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.subject.toLowerCase().includes(query) ||
          m.createdBy.toLowerCase().includes(query)
      );
    }

    return result;
  }, [memos, filterStatus, searchQuery]);

  const totalPages = Math.ceil(filteredMemos.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMemos = filteredMemos.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const statusCounts = {
    all: memos.length,
    live: memos.filter((m) => m.status === 'live').length,
    scheduled: memos.filter((m) => m.status === 'scheduled').length,
    draft: memos.filter((m) => m.status === 'draft').length,
    archived: memos.filter((m) => m.status === 'archived').length,
  };

  const handleDownloadCSV = () => {
    if (filteredMemos.length === 0) return;

    const headers = [
      'ID',
      'Subject',
      'Created By',
      'Type',
      'Response',
      'Start Date',
      'End Date',
      'Status',
    ];
    const rows = filteredMemos.map((memo) => [
      memo.id,
      memo.subject,
      memo.createdBy,
      typeLabel[memo.type],
      responseLabel[memo.response],
      memo.startDate,
      memo.endDate,
      statusLabel[memo.status],
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row
          .map((cell) => {
            if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"'))) {
              return `"${cell.replace(/"/g, '""')}"`;
            }
            return cell;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `memos_${new Date().toISOString().split('T')[0]}.csv`
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Memo</h1>
        {/* Admin */}
        {/* <p className="text-sm text-slate-600 mt-1">
          View and manage organizational memos
        </p> */}
        <p className="text-sm text-slate-600 mt-1">
          View organizational memos
        </p>
      </div>

      {/* Main Content */}
      <div>
        <Card style={{ overflow: 'clip' }}>
          {/* Header with filters and actions */}
          <div className="border-b bg-white px-6 py-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center flex-1">
                <div className="relative w-full sm:flex-1">
                  <Input
                    placeholder="Search memos..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadCSV}
                  disabled={filteredMemos.length === 0}
                  className="gap-2"
                >
                  <FileDown className="h-4 w-4" />
                  Export
                </Button>

                <div className="relative" ref={columnRef}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowColumnPanel(!showColumnPanel)}
                    className="gap-1"
                  >
                    <Columns3 className="h-4 w-4" />
                  </Button>

                  {showColumnPanel && (
                    <div className="fixed right-6 top-32 w-48 rounded-lg border border-slate-200 bg-white shadow-xl z-50">
                      <div className="border-b border-slate-200 px-4 py-3">
                        <p className="text-xs font-semibold text-slate-700">
                          Visible Columns
                        </p>
                      </div>
                      <div className="space-y-2 px-4 py-3">
                        {Object.entries(visibleColumns).map(([column, visible]) => (
                          <label
                            key={column}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={visible}
                              onChange={() => {
                                setVisibleColumns((prev) => ({
                                  ...prev,
                                  [column]: !prev[column as keyof typeof visibleColumns],
                                }));
                              }}
                              className="h-4 w-4 rounded border-slate-300"
                            />
                            <span className="text-xs text-slate-700 capitalize">
                              {column}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Status tabs */}
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
            <div className="flex gap-4 overflow-x-auto">
              {[
                { value: 'all' as const, label: 'All', count: statusCounts.all },
                {
                  value: 'live' as const,
                  label: 'Live',
                  count: statusCounts.live,
                },
                // {
                //   value: 'scheduled' as const,
                //   label: 'Scheduled',
                //   count: statusCounts.scheduled,
                // },
                // {
                //   value: 'draft' as const,
                //   label: 'Draft',
                //   count: statusCounts.draft,
                // },
                // {
                //   value: 'archived' as const,
                //   label: 'Archived',
                //   count: statusCounts.archived,
                // },
              ].map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => {
                    setFilterStatus(tab.value);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    'px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                    filterStatus === tab.value
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  )}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {visibleColumns.subject && (
                      <TableHead>Subject</TableHead>
                    )}
                    {visibleColumns.createdBy && (
                      <TableHead>Created By</TableHead>
                    )}
                    {visibleColumns.type && <TableHead>Type</TableHead>}
                    {visibleColumns.response && (
                      <TableHead>Response</TableHead>
                    )}
                    {visibleColumns.startDate && (
                      <TableHead>Start Date</TableHead>
                    )}
                    {visibleColumns.endDate && <TableHead>End Date</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Loading memos...
                      </TableCell>
                    </TableRow>
                  ) : paginatedMemos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No memos found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedMemos.map((memo) => (
                      <TableRow key={memo.id}>
                        {visibleColumns.subject && (
                          <TableCell className="font-medium">
                            {memo.subject}
                          </TableCell>
                        )}
                        {visibleColumns.createdBy && (
                          <TableCell>{memo.createdBy}</TableCell>
                        )}
                        {visibleColumns.type && (
                          <TableCell>
                            <Badge className={cn('text-xs', typeStyle[memo.type])}>
                              {typeLabel[memo.type]}
                            </Badge>
                          </TableCell>
                        )}
                        {visibleColumns.response && (
                          <TableCell>
                            <Badge className={cn('text-xs', responseStyle[memo.response])}>
                              {responseLabel[memo.response]}
                            </Badge>
                          </TableCell>
                        )}
                        {visibleColumns.startDate && (
                          <TableCell>{memo.startDate}</TableCell>
                        )}
                        {visibleColumns.endDate && (
                          <TableCell>{memo.endDate}</TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-slate-200 bg-white px-6 py-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600 font-medium">
                  {filteredMemos.length === 0
                    ? '0 items'
                    : `${startIndex + 1}–${Math.min(
                      startIndex + itemsPerPage,
                      filteredMemos.length
                    )} of ${filteredMemos.length}`}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

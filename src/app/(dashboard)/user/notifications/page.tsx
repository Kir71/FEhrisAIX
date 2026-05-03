'use client';

import { useState, useMemo, useEffect } from 'react';
import { Trash2, Bell, ChevronLeft, ChevronRight, X, Columns3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import useAuthStore from '@/lib/stores/global/user';
import { useNotificationStore } from '@/lib/stores/employee/notifications-store';
import { useRouter } from 'next/navigation';

type FilterType = 'all' | 'unread' | 'read';

export default function NotificationsPage() {
  const router = useRouter();
  const { userDetails } = useAuthStore();
  const notificationStore = useNotificationStore();
  const { notifications, unreadCount, getNotifications, markNotificationAsRead, deleteNotification } = notificationStore;

  const [filterStatus, setFilterStatus] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [showColumnPanel, setShowColumnPanel] = useState(false);

  // Load notifications on mount
  useEffect(() => {
    if (userDetails?.employee_id) {
      getNotifications(Number(userDetails.employee_id));
    }
  }, [userDetails?.employee_id, getNotifications]);

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    let filtered = notifications;

    if (filterStatus === 'unread') {
      filtered = filtered.filter((n) => !n.is_read);
    } else if (filterStatus === 'read') {
      filtered = filtered.filter((n) => n.is_read);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.message.toLowerCase().includes(query)
      );
    }

    // Sort newest first
    return filtered.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [notifications, filterStatus, searchQuery]);

  // Pagination logic
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedNotifications = filteredNotifications.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchQuery, itemsPerPage]);

  const handleDelete = async (id: number) => {
    if (userDetails?.employee_id) {
      await deleteNotification(id, Number(userDetails.employee_id));
      await getNotifications(Number(userDetails.employee_id));
    }
  };

  const handleMarkAsRead = async (id: number) => {
    if (userDetails?.employee_id) {
      await markNotificationAsRead(id, Number(userDetails.employee_id));
      await getNotifications(Number(userDetails.employee_id));
    }
  };

  const handleRowClick = (notification: any) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }
    setSelectedNotification(notification);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-red-700 bg-red-50';
      case 'medium':
        return 'text-amber-700 bg-amber-50';
      case 'low':
        return 'text-green-700 bg-green-50';
      default:
        return 'text-blue-700 bg-blue-50';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        <p className="text-sm text-slate-600 mt-1">
          View and manage all your notifications
        </p>
      </div>

      {/* Search Bar */}
      <div>
        <input
          type="text"
          placeholder="Search notifications..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Main Table Container */}
      <div className="rounded-lg border border-slate-200 bg-white" style={{ overflow: 'clip' }}>
        {/* Sticky Header */}
        <div className="sticky top-14 z-20 bg-white">
          {/* Tabs/Filters */}
          <div className="flex items-center gap-6 border-b border-slate-200 px-6 py-3">
            {['all', 'unread', 'read'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterStatus(tab as FilterType)}
                className={cn(
                  'py-2 text-xs font-medium border-b-2 transition-colors capitalize',
                  filterStatus === tab
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                )}
              >
                {tab === 'all'
                  ? `All (${notifications.length})`
                  : tab === 'unread'
                    ? `Unread (${unreadCount})`
                    : `Read (${notifications.filter((n) => n.is_read).length})`}
              </button>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3 gap-4">
            <span className="text-xs text-slate-600">
              {filteredNotifications.length === 0
                ? '0 items'
                : `${startIndex + 1}–${Math.min(
                  startIndex + itemsPerPage,
                  filteredNotifications.length
                )} of ${filteredNotifications.length}`}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 bg-white hover:bg-slate-50 transition-colors"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={15}>15 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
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
                        'px-2 py-1 text-xs font-medium border rounded transition-colors',
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      )}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-xs font-medium border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {/* <button
                onClick={() => setShowColumnPanel(!showColumnPanel)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors ml-2"
                title="Column settings"
              >
                <Columns3 className="h-4 w-4" />
              </button> */}
            </div>
          </div>
        </div>

        {/* Notification Items */}
        <div className="divide-y">
          {paginatedNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-medium">No notifications</p>
              <p className="text-xs text-slate-500 mt-1">
                {searchQuery
                  ? 'Try adjusting your search terms'
                  : "You're all caught up!"}
              </p>
            </div>
          ) : (
            paginatedNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleRowClick(notification)}
                className={cn(
                  'p-4 hover:bg-slate-50 cursor-pointer transition-colors',
                  !notification.is_read ? 'bg-blue-50/30' : ''
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Unread Indicator */}
                  {!notification.is_read && (
                    <div className="mt-2 h-2 w-2 rounded-full bg-blue-600 flex-shrink-0" />
                  )}
                  {notification.is_read && <div className="w-2 flex-shrink-0" />}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {notification.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'text-xs px-2 py-1 rounded font-medium flex-shrink-0',
                          getPriorityColor(notification.priority_level)
                        )}
                      >
                        {notification.priority_level || 'Normal'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      <span>{formatTime(notification.created_at)}</span>
                      <span className="text-slate-300">•</span>
                      <span className="capitalize">
                        {notification.notification_type.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!notification.is_read && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAsRead(notification.id);
                        }}
                        className="p-1 hover:bg-slate-200 rounded transition-colors"
                        title="Mark as read"
                      >
                        <div className="h-2 w-2 rounded-full bg-blue-600" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notification.id);
                      }}
                      className="p-1 hover:bg-red-100 rounded transition-colors text-red-600"
                      title="Delete notification"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Column Selection Panel */}
      {showColumnPanel && (
        <>
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
            onClick={() => setShowColumnPanel(false)}
          />

          {/* Slide-Out Panel */}
          <div className="fixed right-0 top-0 h-screen w-80 bg-white z-50 transition-transform duration-300 ease-in-out flex flex-col overflow-hidden shadow-lg">
            {/* Header */}
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Columns</h3>
              <button
                onClick={() => setShowColumnPanel(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-700"
                aria-label="Close panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
              <p className="text-xs text-slate-600 mb-4">
                Configure which columns are visible in the notifications table.
              </p>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Title (Always visible)</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Priority (Always visible)</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Time (Always visible)</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Actions (Always visible)</span>
                </label>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Column Selection Panel */}
      {showColumnPanel && (
        <>
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
            onClick={() => setShowColumnPanel(false)}
          />

          {/* Slide-Out Panel */}
          <div className="fixed right-0 top-0 h-screen w-80 bg-white z-50 transition-transform duration-300 ease-in-out flex flex-col overflow-hidden shadow-lg">
            {/* Header */}
            <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Columns</h3>
              <button
                onClick={() => setShowColumnPanel(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-700"
                aria-label="Close panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
              <p className="text-xs text-slate-600 mb-4">
                Configure which columns are visible in the notifications table.
              </p>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Title (Always visible)</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Priority (Always visible)</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Time (Always visible)</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer accent-blue-600"
                    disabled
                  />
                  <span className="text-sm text-slate-600">Actions (Always visible)</span>
                </label>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedNotification && (
        <div
          className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedNotification(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-96 overflow-y-auto bg-white rounded-lg shadow-lg"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedNotification.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatTime(selectedNotification.created_at)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedNotification(null)}
                  className="p-1 hover:bg-slate-100 rounded transition-colors"
                >
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>

              {/* Priority Badge */}
              <div className="mb-4">
                <span
                  className={cn(
                    'text-xs px-3 py-1 rounded font-medium inline-block',
                    getPriorityColor(selectedNotification.priority_level)
                  )}
                >
                  {selectedNotification.priority_level || 'Normal'}
                </span>
              </div>

              {/* Message */}
              <div className="mb-6">
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedNotification.message}
                </p>
              </div>

              {/* Metadata */}
              {selectedNotification.metadata && (
                <div className="bg-slate-50 rounded-lg p-4 mb-6 text-sm">
                  <h4 className="font-semibold text-slate-900 mb-3">Details</h4>
                  <div className="space-y-2">
                    {(Object.entries(selectedNotification.metadata) as [string, unknown][]).map(
                      ([key, value]) =>
                        value != null && (
                          <div key={key} className="flex justify-between">
                            <span className="text-slate-600 capitalize">
                              {key.replace(/_/g, ' ')}:
                            </span>
                            <span className="text-slate-900 font-medium">
                              {String(value)}
                            </span>
                          </div>
                        )
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleDelete(selectedNotification.id)}
                  className="flex-1"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
                <Button
                  onClick={() => setSelectedNotification(null)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

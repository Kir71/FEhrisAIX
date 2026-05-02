'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useAnnouncementStore } from '@/lib/stores/hr/announcements';
import type { Announcement } from '@/lib/stores/hr/announcements';
import { useCompanyStore } from '@/lib/stores/hr/company';
import useAuthStore from '@/lib/stores/global/user';

interface AnnouncementFormData {
  company_id: number;
  title: string;
  description: string;
  img_url: string;
  date_release: string;
  date_expiry: string;
  priority_level: string;
  target_audience: string;
  is_active: boolean;
}

export default function AnnouncementPage() {
  const { userDetails } = useAuthStore();

  const {
    announcements,
    loading,
    getAllAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useAnnouncementStore();

  const { companies, getAllCompanies } = useCompanyStore();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<Announcement | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<AnnouncementFormData>({
    company_id: 1,
    title: '',
    description: '',
    img_url: '',
    date_release: '',
    date_expiry: '',
    priority_level: 'normal',
    target_audience: 'all',
    is_active: true,
  });

  useEffect(() => {
    getAllAnnouncements();
    getAllCompanies();
  }, []);

  const resetForm = () => {
    setFormData({
      company_id: companies[0]?.id || 1,
      title: '',
      description: '',
      img_url: '',
      date_release: '',
      date_expiry: '',
      priority_level: 'normal',
      target_audience: 'all',
      is_active: true,
    });
  };

  const handleCreate = () => {
    resetForm();
    setIsCreateDialogOpen(true);
  };

  const handleEdit = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setFormData({
      company_id: announcement.company_id,
      title: announcement.title,
      description: announcement.description,
      img_url: announcement.img_url || '',
      date_release: announcement.date_release.split('T')[0],
      date_expiry: announcement.date_expiry.split('T')[0],
      priority_level: announcement.priority_level,
      target_audience: announcement.target_audience,
      is_active: announcement.is_active,
    });
    setIsEditDialogOpen(true);
  };

  const handleDelete = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setIsDeleteDialogOpen(true);
  };

  const handleSubmitCreate = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Validation Error', {
        description: 'Title and description are required.',
      });
      return;
    }

    if (!formData.date_release || !formData.date_expiry) {
      toast.error('Validation Error', {
        description: 'Release date and expiry date are required.',
      });
      return;
    }

    if (new Date(formData.date_expiry) < new Date(formData.date_release)) {
      toast.error('Validation Error', {
        description: 'Expiry date must be after release date.',
      });
      return;
    }

    const response = await createAnnouncement({
      company_id: formData.company_id,
      title: formData.title,
      description: formData.description,
      img_url: formData.img_url,
      date_release: formData.date_release,
      date_expiry: formData.date_expiry,
      priority_level: formData.priority_level,
      target_audience: formData.target_audience,
      is_active: formData.is_active,
    });

    if (response.ok) {
      toast.success('Success', {
        description: 'Announcement created successfully.',
      });
      setIsCreateDialogOpen(false);
      resetForm();
    } else {
      toast.error('Error', {
        description: 'Failed to create announcement. Please try again.',
      });
    }
  };

  const handleSubmitEdit = async () => {
    if (!selectedAnnouncement) return;

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Validation Error', {
        description: 'Title and description are required.',
      });
      return;
    }

    if (!formData.date_release || !formData.date_expiry) {
      toast.error('Validation Error', {
        description: 'Release date and expiry date are required.',
      });
      return;
    }

    if (new Date(formData.date_expiry) < new Date(formData.date_release)) {
      toast.error('Validation Error', {
        description: 'Expiry date must be after release date.',
      });
      return;
    }

    const response = await updateAnnouncement(selectedAnnouncement.id, {
      title: formData.title,
      description: formData.description,
      img_url: formData.img_url,
      date_release: formData.date_release,
      date_expiry: formData.date_expiry,
      priority_level: formData.priority_level,
      target_audience: formData.target_audience,
      is_active: formData.is_active,
    });

    if (response.ok) {
      toast.success('Success', {
        description: 'Announcement updated successfully.',
      });
      setIsEditDialogOpen(false);
      setSelectedAnnouncement(null);
      resetForm();
    } else {
      toast.error('Error', {
        description: 'Failed to update announcement. Please try again.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedAnnouncement) return;

    const response = await deleteAnnouncement(selectedAnnouncement.id);

    if (response.ok) {
      toast.success('Success', {
        description: 'Announcement deleted successfully.',
      });
      setIsDeleteDialogOpen(false);
      setSelectedAnnouncement(null);
    } else {
      toast.error('Error', {
        description: 'Failed to delete announcement. Please try again.',
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      urgent: 'bg-red-100 text-red-700',
      high: 'bg-orange-100 text-orange-700',
      normal: 'bg-blue-100 text-blue-700',
      low: 'bg-gray-100 text-gray-700',
    };
    return colors[priority as keyof typeof colors] || colors.normal;
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Announcements</h1>
          <p className="text-sm text-slate-600 mt-1">Create and manage organizational announcements</p>
        </div>
        <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Create New
        </Button>
      </div>

      {/* Content Card */}
      <div className="border border-slate-200 bg-white rounded-lg overflow-hidden">
        {/* Search */}
        <div className="p-6 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search announcements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 h-9 text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Release Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : announcements.filter(
                  (announcement) =>
                    announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    announcement.description.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    No announcements found
                  </td>
                </tr>
              ) : (
                announcements
                  .filter(
                    (announcement) =>
                      announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      announcement.description.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((announcement) => (
                    <tr key={announcement.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {announcement.title}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">
                        {announcement.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(announcement.date_release)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(announcement.date_expiry)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityBadge(
                            announcement.priority_level
                          )}`}
                        >
                          {announcement.priority_level}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            announcement.is_active
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {announcement.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(announcement)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(announcement)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Announcement</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new announcement.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="create-company">Company *</Label>
              <Select
                value={formData.company_id.toString()}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    company_id: Number.parseInt(value),
                  })
                }
              >
                <SelectTrigger id="create-company">
                  <SelectValue placeholder="Select a company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id.toString()}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-title">Title *</Label>
              <Input
                id="create-title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Enter announcement title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-description">Description *</Label>
              <Textarea
                id="create-description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Enter announcement description"
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-img-url">Image URL</Label>
              <Input
                id="create-img-url"
                value={formData.img_url}
                onChange={(e) =>
                  setFormData({ ...formData, img_url: e.target.value })
                }
                placeholder="Enter image URL (optional)"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="create-date-release">Release Date *</Label>
                <Input
                  id="create-date-release"
                  type="date"
                  value={formData.date_release}
                  onChange={(e) =>
                    setFormData({ ...formData, date_release: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-date-expiry">Expiry Date *</Label>
                <Input
                  id="create-date-expiry"
                  type="date"
                  value={formData.date_expiry}
                  onChange={(e) =>
                    setFormData({ ...formData, date_expiry: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="create-priority">Priority Level</Label>
                <Select
                  value={formData.priority_level}
                  onValueChange={(value) =>
                    setFormData({ ...formData, priority_level: value })
                  }
                >
                  <SelectTrigger id="create-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-audience">Target Audience</Label>
                <Select
                  value={formData.target_audience}
                  onValueChange={(value) =>
                    setFormData({ ...formData, target_audience: value })
                  }
                >
                  <SelectTrigger id="create-audience">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Employees</SelectItem>
                    <SelectItem value="management">Management</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="create-active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
                className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200"
              />
              <Label htmlFor="create-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitCreate} disabled={loading}>
              Create Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Announcement</DialogTitle>
            <DialogDescription>
              Update the announcement details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Enter announcement title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description *</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Enter announcement description"
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-img-url">Image URL</Label>
              <Input
                id="edit-img-url"
                value={formData.img_url}
                onChange={(e) =>
                  setFormData({ ...formData, img_url: e.target.value })
                }
                placeholder="Enter image URL (optional)"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-date-release">Release Date *</Label>
                <Input
                  id="edit-date-release"
                  type="date"
                  value={formData.date_release}
                  onChange={(e) =>
                    setFormData({ ...formData, date_release: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-date-expiry">Expiry Date *</Label>
                <Input
                  id="edit-date-expiry"
                  type="date"
                  value={formData.date_expiry}
                  onChange={(e) =>
                    setFormData({ ...formData, date_expiry: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority Level</Label>
                <Select
                  value={formData.priority_level}
                  onValueChange={(value) =>
                    setFormData({ ...formData, priority_level: value })
                  }
                >
                  <SelectTrigger id="edit-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-audience">Target Audience</Label>
                <Select
                  value={formData.target_audience}
                  onValueChange={(value) =>
                    setFormData({ ...formData, target_audience: value })
                  }
                >
                  <SelectTrigger id="edit-audience">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Employees</SelectItem>
                    <SelectItem value="management">Management</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
              <Label htmlFor="edit-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitEdit} disabled={loading}>
              Update Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alert Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold">
                {selectedAnnouncement?.title}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

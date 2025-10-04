'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, ArrowLeft, Briefcase } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useWorkModelStore, type WorkModel } from '@/lib/stores/hr/work-models';
import { toast } from 'sonner';

export default function WorkModelPage() {
  const router = useRouter();
  const {
    workModels,
    loading,
    error,
    getAllWorkModels,
    createWorkModel,
    updateWorkModel,
    deleteWorkModel,
  } = useWorkModelStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingWorkModel, setEditingWorkModel] = useState<WorkModel | null>(
    null
  );
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    is_active: true,
  });

  useEffect(() => {
    getAllWorkModels();
  }, [getAllWorkModels]);

  const filteredWorkModels = workModels.filter(
    (model) =>
      model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingWorkModel) {
        const updateData = {
          name: formData.name,
          code: formData.code,
          description: formData.description,
          is_active: formData.is_active,
        };
        await updateWorkModel(editingWorkModel.id, updateData);
        toast.success('Success', {
          description: 'Work model has been updated successfully.',
        });
      } else {
        await createWorkModel(formData);
        toast.success('Success', {
          description: 'Work model has been created successfully.',
        });
      }
      setShowForm(false);
      setEditingWorkModel(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        is_active: true,
      });
    } catch (error) {
      console.error('Error saving work model:', error);
      toast.error('Error', {
        description: 'Failed to save work model. Please try again.',
      });
    }
  };

  const handleEdit = (model: WorkModel) => {
    setEditingWorkModel(model);
    setFormData({
      name: model.name,
      code: model.code,
      description: model.description || '',
      is_active: model.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this work model?')) {
      try {
        await deleteWorkModel(id);
        toast.success('Success', {
          description: 'Work model has been deleted successfully.',
        });
      } catch (error) {
        console.error('Error deleting work model:', error);
        toast.error('Error', {
          description: 'Failed to delete work model. Please try again.',
        });
      }
    }
  };

  const handleBack = () => {
    router.push('/admin');
  };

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
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => setShowForm(true)}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Work Model
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 bg-white">
        <div className="bg-white">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search work models..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                Loading...
              </div>
            ) : filteredWorkModels.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                No work models found
              </div>
            ) : (
              filteredWorkModels.map((model) => (
                <div
                  key={model.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-cyan-100 rounded-lg">
                        <Briefcase className="w-5 h-5 text-cyan-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {model.name}
                        </h3>
                        <p className="text-sm text-gray-500">{model.code}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              model.is_active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {model.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(model)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(model.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {model.description && (
                    <p className="text-sm text-gray-600 mb-3">
                      {model.description}
                    </p>
                  )}
                  {model.employee_count !== undefined && (
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Employees:</span>
                        <span className="font-medium text-gray-900">
                          {model.employee_count}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold">
                {editingWorkModel ? 'Edit Work Model' : 'Add Work Model'}
              </h3>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Work Model Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Work Model Code *</Label>
                  <Input
                    id="code"
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="is_active" className="text-sm font-medium">
                      Active Status
                    </Label>
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, is_active: checked })
                      }
                      className="data-[state=checked]:bg-blue-600"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Toggle to set work model as active or inactive
                  </p>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingWorkModel(null);
                      setFormData({
                        name: '',
                        code: '',
                        description: '',
                        is_active: true,
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-cyan-600 hover:bg-cyan-700"
                  >
                    {editingWorkModel ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

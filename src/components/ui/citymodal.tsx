import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { CityEntry } from "@/hooks/useCityModal";

interface CityModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: CityEntry;
  setForm: (form: CityEntry) => void;
  cityList: CityEntry[];
  editIndex: number | null;
  onSave: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  stateList: { name: string }[];
}

export function CityModal({
  isOpen,
  onClose,
  form,
  setForm,
  cityList,
  editIndex,
  onSave,
  onEdit,
  onDelete,
  stateList,
}: CityModalProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSaveClick = () => {
    if (!form.state || !form.city) return;
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    onSave();
    setShowConfirm(false);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add City</DialogTitle>
          </DialogHeader>

          {/* Input Row */}
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <Label className="text-xs">State</Label>
              <select
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">Select state</option>
                {stateList.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 space-y-1">
              <Label className="text-xs">City</Label>
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Enter city"
              />
            </div>
            <Button type="button" onClick={handleSaveClick}>
              {editIndex !== null ? "Update" : "Save"}
            </Button>
          </div>

          {/* Table */}
          <div className="mt-4 border rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-blue-100">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">State</th>
                  <th className="text-left px-5 py-3 font-medium">City</th>
                  <th className="text-left px-5 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {cityList.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center py-4 text-muted-foreground text-xs">
                      No cities added yet
                    </td>
                  </tr>
                ) : (
                  cityList.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-4 py-2">{item.state}</td>
                      <td className="px-4 py-2">{item.city}</td>
                      <td className="px-4 py-2 flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onEdit(index)}
                        >
                          <Pencil className="h-3.5 w-3.5 text-blue-500" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onDelete(index)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Add City</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to {editIndex !== null ? "update" : "add"} the city{" "}
              <span className="font-semibold text-foreground">"{form.city}"</span>{" "}
              under state{" "}
              <span className="font-semibold text-foreground">"{form.state}"</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowConfirm(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>
              Yes, {editIndex !== null ? "Update" : "Add"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
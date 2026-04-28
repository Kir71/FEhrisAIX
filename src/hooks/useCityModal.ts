import { useState } from "react";

export interface CityEntry {
  state: string;
  city: string;
}

export function useCityModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [cityList, setCityList] = useState<CityEntry[]>([]);
  const [form, setForm] = useState<CityEntry>({ state: "", city: "" });
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const open = () => setIsOpen(true);
  const close = () => {
    setIsOpen(false);
    setForm({ state: "", city: "" });
    setEditIndex(null);
  };

  const handleSave = () => {
    if (!form.state || !form.city) return;

    if (editIndex !== null) {
      // Update existing entry
      setCityList((prev) =>
        prev.map((item, i) => (i === editIndex ? form : item))
      );
      setEditIndex(null);
    } else {
      // Add new entry
      setCityList((prev) => [...prev, form]);
    }

    setForm({ state: "", city: "" });
  };

  const handleEdit = (index: number) => {
    setForm(cityList[index]);
    setEditIndex(index);
  };

  const handleDelete = (index: number) => {
    setCityList((prev) => prev.filter((_, i) => i !== index));
  };

  return {
    isOpen,
    open,
    close,
    form,
    setForm,
    cityList,
    editIndex,
    handleSave,
    handleEdit,
    handleDelete,
  };
}
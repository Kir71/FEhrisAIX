import { useState } from "react";

export interface CityEntry {
  id?: number; 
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

  const handleSave = (newId?: number) => { // accept id from API response
    if (!form.state || !form.city) return;

    if (editIndex !== null) {
      setCityList((prev) =>
        prev.map((item, i) => (i === editIndex ? { ...form } : item))
      );
      setEditIndex(null);
    } else {
      setCityList((prev) => [...prev, { ...form, id: newId }]); // store id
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
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import api from "@/lib/api";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export default function SpecializationTab({ doctorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);
  const [specializationList, setSpecializationList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { watch,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { field: "", description: "" },
  });
  const contentTranslations = useContentTranslations(watch(), [["field","Field"],["description","Description"]], "Doctors");


  // Fetch
  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const res = await api.get(`/doctor/${doctorId}`);
        setSpecializationList(res.data?.specialization || []);
      } catch {
        toast.error(_t("Failed to fetch specializations"));
      }
    };

    fetchSpecializations();
  }, [doctorId]);

  // Add / Update
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      if (editingId) {
        await api.put(`/doctor/${doctorId}/specialization/${editingId}`, data);
        await contentTranslations.sync();
      toast.success(_t("Specialization updated"));
      } else {
        await api.post(`/doctor/${doctorId}/specialization`, data);
        await contentTranslations.sync();
      toast.success(_t("Specialization added"));
      }

      const res = await api.get(`/doctor/${doctorId}`);
      setSpecializationList(res.data.specialization);

      reset();
      setEditingId(null);
    } catch {
      toast.error(_t("Failed to save specialization"));
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await api.delete(`/doctor/${doctorId}/specialization/${id}`);

      toast.success(_t("Specialization deleted"));

      setSpecializationList((prev) => prev.filter((s) => s._id !== id));
    } catch {
      toast.error(_t("Failed to delete specialization"));
    } finally {
      setDeleteLoading(false);
    }
  };

  // Edit
  const handleEdit = (spec) => {
    reset({
      field: spec.field,
      description: spec.description || "",
    });
    setEditingId(spec._id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Specialization")}</CardTitle>
        <CardDescription>{_t("Manage doctor’s specializations")}</CardDescription>
      </CardHeader>

      <CardContent>
        {/* FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>{_t("Field")}</Label>
              <Input {...register("field", { required: true })} />
              {errors.field && <p className="text-red-500 text-sm">{_t("Required")}</p>}
            </div>

            <div>
              <Label>{_t("Description")}</Label>
              <Input {...register("description")} />
            </div>
          </div>

          {contentTranslations.panel}
            <Button type="submit" disabled={loading}>
            {_t(loading
              ? "Saving..."
              : editingId
                ? "Update Specialization"
                : "Add Specialization")}
          </Button>

          {editingId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setEditingId(null);
              }}
            >
              {_t("Cancel")}</Button>
          )}

        </form>

        {/* LIST */}
        <div className="space-y-4">
          {specializationList.length === 0 ? (
            <p className="text-gray-500">{_t("No specialization records yet.")}</p>
          ) : (
            specializationList.map((spec) => (
              <div
                key={spec._id}
                className="flex justify-between border p-3 rounded-lg"
              >
                <div>
                  <p className="font-medium">{_t(spec.field)}</p>
                  {spec.description && (
                    <p className="text-sm text-gray-600">{_t(spec.description)}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  {/* EDIT */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(spec)}
                  >
                    {_t("Edit")}</Button>

                  {/* DELETE CONFIRM */}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        {_t("Delete")}</Button>
                    </AlertDialogTrigger>

                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          {_t("Delete Specialization")}</AlertDialogTitle>

                        <AlertDialogDescription>
                          {_t("Are you sure you want to delete this specialization? This action cannot be undone.")}</AlertDialogDescription>
                      </AlertDialogHeader>

                      <AlertDialogFooter>
                        <AlertDialogCancel>{_t("Cancel")}</AlertDialogCancel>

                        <AlertDialogAction
                          onClick={() => handleDelete(spec._id)}
                          disabled={deleteLoading}
                        >
                          {_t(deleteLoading ? "Deleting..." : "Delete")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

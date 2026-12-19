// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import RecordView from "@/components/RecordView";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PaginationBar } from "@/components/ui/pagination-bar";

export default function DoctorsPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [department,setDepartment] = useState("");
  const {data: departments = []} = useQuery({queryKey:["doctor-departments"],queryFn:async()=> (await api.get("/doctor/departments")).data});
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDoctor, setDeleteDoctor] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("Active");

  const queryClient = useQueryClient();

  const { data: responseData, isLoading } = useQuery({
    queryKey: ["doctors", searchTerm, page, status, department],
    queryFn: async () => {
      const response = await api.get("/doctor", {
        params: {
          search: searchTerm, department: department || undefined,
          page,
          limit: 10,
          status: status === "all" ? undefined : status,
        },
      });
      return response.data;
    },
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
  // Flatten doctors data
  const flattenedDoctors =
    responseData?.data?.map((doc) => ({
      id: doc?.id,
      firstName: doc?.personalDetails?.firstName || "",
      middleName: doc?.personalDetails?.middleName || "",
      lastName: doc?.personalDetails?.lastName || "",
      email: doc?.personalDetails?.email || "",
      phone: doc?.personalDetails?.phone || "",
      status: doc?.professional?.status || "N/A",
      order: doc?.professional?.order || 1,
      featured: Boolean(doc?.featured),
    })) || [];

  // Delete doctor mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/doctor/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      toast.success(_t("Doctor deleted successfully"));
      setDeleteDoctor(null);
    },
    onError: (error) => {
      toast.error(_t(error.response?.data?.message || "Failed to delete doctor"));
    },
  });
  const featureMutation = useMutation({
    mutationFn: async (doctor) => api.put(`/doctor/${doctor.id}/professional`, { featured: !doctor.featured }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["doctors"] }); toast.success(_t("Top doctor status updated")); },
    onError: (error) => toast.error(_t(error.response?.data?.message || "Top doctor status could not be updated")),
  });
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{_t("Doctors")}</h1>
          <p className="text-gray-500">{_t("Active count matches the public directory. Inactive profiles are private.")}</p><select aria-label={_t("Doctor status")} className="mt-2 rounded border px-3 py-2" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="Active">{_t("Active (public)")}</option><option value="Inactive">{_t("Inactive")}</option><option value="all">{_t("All records")}</option></select>
        </div>
        <Button asChild>
          <Link
            href="/admin/doctors/create"
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> {_t("Add Doctor")}</Link>
        </Button>
      </div>

      {/* Search Input */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="relative min-w-48 flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder={_t("Search doctors...")}
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="pl-10"
          />
        </div>
        <select className="max-w-full rounded-md border p-2" aria-label={_t("Department")} value={department} onChange={e=>{setDepartment(e.target.value);setPage(1)}}>
          <option value="">{_locale.startsWith("bn")?"সব বিভাগ":"All departments"}</option>
          {departments.map(d=><option key={d} value={d}>{_t(d)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-lg shadow-sm">
        <table className="mobile-record-table min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{_t("Serial")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{_t("Top Doctor")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Name")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Email")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Phone")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Status")}</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Actions")}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  {_t("Loading...")}</td>
              </tr>
            ) : flattenedDoctors.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  {_t("No doctors found.")}</td>
              </tr>
            ) : (
              flattenedDoctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td data-label={_t("Serial")} className="px-6 py-4 text-gray-600"><div className="record-cell-value">{_t(doc.order)}</div></td>
                  <td data-label={_t("Top Doctor")} className="px-6 py-4"><div className="record-cell-value"><Button size="sm" variant={doc.featured ? "default" : "outline"} disabled={featureMutation.isPending} onClick={() => featureMutation.mutate(doc)}>{_t(doc.featured ? "Top" : "Set top")}</Button></div></td>
                  <td data-label={_t("Name")} className="px-6 py-4 whitespace-nowrap font-medium text-gray-900"><div className="record-cell-value">
                    <RecordView endpoint={`/doctor/${doc.id}`} title={_t("Doctor details")}>{_t(doc.firstName)} {_t(doc.middleName ? doc.middleName + " " : "")}{_t(doc.lastName)}</RecordView>
                  </div></td>
                  <td data-label={_t("Email")} className="px-6 py-4 whitespace-nowrap text-gray-600"><div className="record-cell-value">
                    {_t(doc.email)}
                  </div></td>
                  <td data-label={_t("Phone")} className="px-6 py-4 whitespace-nowrap text-gray-600"><div className="record-cell-value">
                    {_t(doc.phone)}
                  </div></td>
                  <td data-label={_t("Status")} className="px-6 py-4 whitespace-nowrap"><div className="record-cell-value">
                    <Badge
                      variant={
                        doc?.status === "Active" ? "default" : "secondary"
                      }
                    >
                      {_t(doc?.status)}
                    </Badge>
                  </div></td>
                  <td data-label={_t("Actions")} className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2"><div className="record-cell-value">
                    <RecordView endpoint={`/doctor/${doc.id}`} title={_t("Doctor details")} />
                    <Link href={`/admin/doctors/${doc.id}/edit`}>
                      <Button size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteDoctor(doc)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar pagination={{ currentPage: responseData?.currentPage, totalPages: responseData?.totalPages, totalItems: responseData?.totalItems }} page={page} onPageChange={setPage} />

      {/* Delete confirm dialog */}
      <ConfirmDialog
        open={!!deleteDoctor}
        onOpenChange={() => setDeleteDoctor(null)}
        title={_t("Delete Doctor")}
        description={_t("Are you sure you want to delete \"{{p0}} {{p1}}\"? This action cannot be undone.", {p0: (deleteDoctor?.firstName), p1: (deleteDoctor?.lastName)})}
        onConfirm={() => deleteMutation.mutate(deleteDoctor.id)}
        loading={deleteMutation.isLoading}
      />
    </div>
  );
}

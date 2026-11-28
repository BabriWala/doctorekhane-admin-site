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

export default function HospitalsPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [searchTerm, setSearchTerm] = useState("");
  const [deleteHospital, setDeleteHospital] = useState(null);
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();

  // Fetch hospitals
  const { data: hospitals, isLoading } = useQuery({
    queryKey: ["hospitals", searchTerm, page],
    queryFn: async () => {
      const res = await api.get("/hospital", {
        params: { search: searchTerm, page, limit: 10 },
      });
      return { items: res.data, total: Number(res.headers["x-total-count"] || res.data.length) };
    },
    refetchOnMount: "always", // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when tab/window regains focus
    refetchOnReconnect: true, // Refetch if browser reconnects to network
  });

  // Flatten hospital data for table
  const flattenedHospitals =
    hospitals?.items?.map((h) => ({
      _id: h._id,
      name: h.basicInfo?.name || "",
      type: h.basicInfo?.type || "",
      city: h.address?.city || "",
      phone: h.contact?.phone || "",
      status: h.basicInfo?.status || "N/A",
    })) || [];

  // Delete hospital mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/hospital/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["hospitals"]);
      toast.success(_t("Hospital deleted successfully"));

      setDeleteHospital(null);
    },
    onError: (error) => {
      toast.error(_t(error.response?.data?.message || "Failed to delete hospital"));
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{_t("Hospitals")}</h1>
          <p className="text-gray-500">{_t("Manage your hospitals")}</p>
        </div>
        <Button asChild>
          <Link
            href="/admin/hospitals/create"
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> {_t("Add Hospital")}</Link>
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder={_t("Search hospitals...")}
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-lg shadow-sm">
        <table className="mobile-record-table min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Name")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("Type")}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {_t("City")}</th>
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
                <td colSpan={6} className="text-center py-4 text-gray-500">
                  {_t("Loading...")}</td>
              </tr>
            ) : flattenedHospitals.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4 text-gray-500">
                  {_t("No hospitals found.")}</td>
              </tr>
            ) : (
              flattenedHospitals.map((h) => (
                <tr key={h._id} className="hover:bg-gray-50">
                  <td data-label={_t("Name")} className="px-6 py-4 whitespace-nowrap font-medium text-gray-900"><div className="record-cell-value">
                    <RecordView endpoint={`/hospital/${h._id}`} title={_t("Hospital details")}>{_t(h.name)}</RecordView>
                  </div></td>
                  <td data-label={_t("Type")} className="px-6 py-4 whitespace-nowrap text-gray-600"><div className="record-cell-value">
                    {_t(h.type)}
                  </div></td>
                  <td data-label={_t("City")} className="px-6 py-4 whitespace-nowrap text-gray-600"><div className="record-cell-value">
                    {_t(h.city)}
                  </div></td>
                  <td data-label={_t("Phone")} className="px-6 py-4 whitespace-nowrap text-gray-600"><div className="record-cell-value">
                    {_t(h.phone)}
                  </div></td>
                  <td data-label={_t("Status")} className="px-6 py-4 whitespace-nowrap"><div className="record-cell-value">
                    <Badge
                      variant={h.status === "active" ? "default" : "secondary"}
                    >
                      {_t(h.status)}
                    </Badge>
                  </div></td>
                  <td data-label={_t("Actions")} className="px-6 py-4 whitespace-nowrap text-center flex justify-center gap-2"><div className="record-cell-value">
                    <RecordView endpoint={`/hospital/${h._id}`} title={_t("Hospital details")} />
                    <Link href={`/admin/hospitals/${h._id}/edit`}>
                      <Button size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    {/* <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteHospital(h)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button> */}
                  </div></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar pagination={{ currentPage: page, totalPages: Math.ceil((hospitals?.total || 0) / 10), totalItems: hospitals?.total || 0 }} page={page} onPageChange={setPage} />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteHospital}
        onOpenChange={() => setDeleteHospital(null)}
        title={_t("Delete Hospital")}
        description={_t("Are you sure you want to delete \"{{p0}}\"? This action cannot be undone.", {p0: (deleteHospital?.name)})}
        onConfirm={() => deleteMutation.mutate(deleteHospital._id)}
        loading={deleteMutation.isLoading}
      />
    </div>
  );
}

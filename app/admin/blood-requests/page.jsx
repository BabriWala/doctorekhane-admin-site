// @ts-nocheck
"use client";
import { useLanguage as useInterfaceLanguage, getLocale } from "@/lib/localization/language";
import RecordView from "@/components/RecordView";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { toast } from "sonner";

const statuses = ["pending", "matched", "fulfilled", "cancelled"];
export default function BloodRequestsPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [status, setStatus] = useState("all"); const [page, setPage] = useState(1); const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["blood-requests", status, page], queryFn: async () => (await api.get("/blood-requests", { params: { page, limit: 12, status: status === "all" ? undefined : status } })).data });
  const update = async (id, nextStatus) => { try { await api.patch(`/blood-requests/${id}`, { status: nextStatus }); toast.success(_t("Blood request updated")); queryClient.invalidateQueries({ queryKey: ["blood-requests"] }); } catch (error) { toast.error(_t(error.response?.data?.message || "Update failed")); } };
  return <div className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">{_t("Blood Requests")}</h1><p className="text-muted-foreground">{_t("Track customer blood needs and fulfillment.")}</p></div><Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{_t("All requests")}</SelectItem>{statuses.map((item) => <SelectItem key={item} value={item}>{_t(item)}</SelectItem>)}</SelectContent></Select></div>{isLoading ? <p>{_t("Loading…")}</p> : <div className="grid gap-4 lg:grid-cols-2">{(data?.data || []).map((item) => <Card key={item._id}><CardHeader><div className="flex justify-between gap-3"><div><CardTitle>{_t(item.requestNumber)}</CardTitle><p className="text-sm text-muted-foreground">{_t("Required")} {_t(new Date(item.requiredDate).toLocaleDateString(getLocale()))}</p></div><Badge variant={item.urgency === "critical" ? "destructive" : "secondary"}>{_t(item.urgency)}</Badge></div></CardHeader><CardContent className="space-y-3 text-sm"><p><b>{_t("Patient:")}</b> {_t(item.patientName)} · {_t(item.bloodGroup)}</p><p><b>{_t("Hospital:")}</b> {_t(item.hospital)}</p><p><b>{_t("District:")}</b> {_t(item.district || "Not provided")}</p><p><b>{_t("Contact:")}</b> {_t(item.contactNumber)}</p><RecordView record={item} title={_t("Blood request details")} /><Select value={item.status} onValueChange={(value) => update(item._id, value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{statuses.map((value) => <SelectItem key={value} value={value}>{_t(value)}</SelectItem>)}</SelectContent></Select></CardContent></Card>)}</div>}<PaginationBar pagination={data?.pagination} page={page} onPageChange={setPage} /></div>;
}

// @ts-nocheck
"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { formatDateTime } from "@/lib/time";
import RecordView from "@/components/RecordView";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, MapPin, Phone, Truck, UserRound } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PaginationBar } from "@/components/ui/pagination-bar";

const statuses = ["pending", "assigned", "dispatched", "completed", "cancelled"];

export default function AmbulanceRequestsPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    refetchInterval: 20000, queryKey: ["ambulance-requests", filter, page], queryFn: async () => (await api.get("/ambulance-requests", { params: { page, limit: 12, status: filter === "all" ? undefined : filter } })).data });
  const requests = data?.data || [];
  const { data: ambulances = [] } = useQuery({ queryKey: ["ambulances-for-dispatch"], queryFn: async () => (await api.get("/ambulance", { params: { limit: 100 } })).data.ambulances || [] });
  const updateRequest = async (id, updates) => { try { await api.patch(`/ambulance-requests/${id}`, updates); toast.success(_t("Request updated")); queryClient.invalidateQueries({ queryKey: ["ambulance-requests"] }); queryClient.invalidateQueries({ queryKey: ["ambulances-for-dispatch"] }); } catch (error) { toast.error(_t(error.response?.data?.message || "Update failed")); } };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">{_t("Ambulance Requests")}</h1><p className="text-muted-foreground">{_t("Dispatch and track customer ambulance requests.")}</p></div><Select value={filter} onValueChange={(value) => { setFilter(value); setPage(1); }}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{_t("All requests")}</SelectItem>{statuses.map((status) => <SelectItem key={status} value={status}>{_t(status)}</SelectItem>)}</SelectContent></Select></div>
    {isError && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{_t("Could not refresh requests. Previously loaded records are retained.")} <button type="button" className="underline" onClick={() => refetch()}>{_t("Retry")}</button></div>}
    {isLoading ? <p>{_t("Loading requests…")}</p> : !requests.length ? <Card><CardContent className="py-12 text-center text-muted-foreground">{_t("No ambulance requests found.")}</CardContent></Card> : <div className="grid gap-4 lg:grid-cols-2">{requests.map((request) => <Card key={request._id}><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle className="text-lg">{_t(request.requestNumber)}</CardTitle><p className="text-sm text-muted-foreground">{_t(request.serviceType)}  {_t("ambulance")}</p></div><Badge variant={request.status === "cancelled" ? "destructive" : request.status === "completed" ? "default" : "secondary"}>{_t(request.status)}</Badge></div></CardHeader><CardContent className="space-y-3 text-sm"><p className="flex gap-2"><UserRound className="h-4 w-4 shrink-0" />{_t(request.patientName)}</p><p className="flex gap-2"><Phone className="h-4 w-4 shrink-0" />{_t(request.contactNumber)}</p><p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" />{_t(request.pickupLocation)} → {_t(request.dropLocation)}</p><p className="flex gap-2"><Calendar className="h-4 w-4 shrink-0" />{_t(formatDateTime(request.scheduledAt))}</p>{request.emergencyDetails && <p className="rounded-md bg-muted p-3">{_t(request.emergencyDetails)}</p>}<RecordView record={request} title={_t("Ambulance request details")} /><div className="space-y-1"><p className="font-medium">{_t("Assigned ambulance")}</p><Select value={request.ambulance?._id || "unassigned"} onValueChange={(value) => updateRequest(request._id, { ambulance: value })}><SelectTrigger><SelectValue placeholder={_t("Assign an ambulance")} /></SelectTrigger><SelectContent><SelectItem value="unassigned" disabled>{_t("Choose ambulance")}</SelectItem>{ambulances.filter((ambulance) => ambulance.basicInfo?.type === request.serviceType && (ambulance.availability?.isAvailable || ambulance._id === request.ambulance?._id)).map((ambulance) => <SelectItem key={ambulance._id} value={ambulance._id}>{_t(ambulance.basicInfo?.vehicleNumber)} · {_t(ambulance.basicInfo?.driverName)}</SelectItem>)}</SelectContent></Select></div><div className="space-y-1"><p className="font-medium">{_t("Status")}</p><Select value={request.status} onValueChange={(value) => updateRequest(request._id, { status: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{statuses.map((status) => <SelectItem key={status} value={status}>{_t(status)}</SelectItem>)}</SelectContent></Select></div></CardContent></Card>)}</div>}
    <PaginationBar pagination={data?.pagination} page={page} onPageChange={setPage} />
  </div>;
}

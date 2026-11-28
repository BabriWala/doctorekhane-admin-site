// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";
import { useLanguage as useInterfaceLanguage, getLocale } from "@/lib/localization/language";
import { formatTimeRange } from "@/lib/time";
import RecordView from "@/components/RecordView";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Phone, UserRound } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PaginationBar } from "@/components/ui/pagination-bar";

const statuses = ["pending", "confirmed", "completed", "cancelled", "no-show"];
export default function AppointmentsPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    refetchInterval: 20000,
    queryKey: ["appointments", filter, page],
    queryFn: async () => (await api.get("/appointments", { params: { page, limit: 12, status: filter === "all" ? undefined : filter } })).data,
  });
  const appointments = data?.data || [];
  const changeStatus = async (id, status) => {
    try { await api.patch(`/appointments/${id}`, { status }); toast.success(_t("Appointment updated")); queryClient.invalidateQueries({ queryKey: ["appointments"] }); queryClient.invalidateQueries({ queryKey: ["admin-stats"] }); }
    catch (error) { toast.error(_t(error.response?.data?.message || "Could not update appointment")); }
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">{_t("Appointments")}</h1><p className="text-muted-foreground">{_t("Confirm and manage patient appointment requests.")}</p></div><Select value={filter} onValueChange={(value) => { setFilter(value); setPage(1); }}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{_t("All appointments")}</SelectItem>{statuses.map((status) => <SelectItem value={status} key={status}>{_t(status)}</SelectItem>)}</SelectContent></Select></div>
    {isError && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{_t("Could not refresh requests. Previously loaded records are retained.")} <button type="button" className="underline" onClick={() => refetch()}>{_t("Retry")}</button></div>}
    {isLoading ? <p>{_t("Loading appointments…")}</p> : appointments.length === 0 ? <Card><CardContent className="py-12 text-center text-muted-foreground">{_t("No appointments found.")}</CardContent></Card> : <div className="grid gap-4 lg:grid-cols-2">{appointments.map((item) => <Card key={item._id}><CardHeader><div className="flex items-start justify-between gap-3"><CardTitle className="text-lg">{_t(item.doctor?.personalDetails?.firstName)} {_t(item.doctor?.personalDetails?.lastName)}</CardTitle><Badge variant={item.status === "confirmed" || item.status === "completed" ? "default" : item.status === "cancelled" ? "destructive" : "secondary"}>{_t(item.status)}</Badge></div><p className="font-mono text-xs text-muted-foreground">{_t(item.appointmentNumber)}</p></CardHeader><CardContent className="space-y-3"><p className="flex items-center gap-2"><UserRound className="h-4 w-4" />{_t(item.patient?.name)}</p><p className="flex items-center gap-2"><Phone className="h-4 w-4" />{_t(item.patient?.phone)}</p><p className="flex items-center gap-2"><Calendar className="h-4 w-4" />{_t(new Date(item.appointmentDate).toLocaleDateString(getLocale()))}  {_t("at")} {_t(formatTimeRange(item.timeSlot))}</p>{item.reason && <p className="rounded-md bg-muted p-3 text-sm">{_t(item.reason)}</p>}<RecordView record={item} title={_t("Appointment details")} /><Select value={item.status} onValueChange={(value) => changeStatus(item._id, value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{statuses.map((status) => <SelectItem value={status} key={status}>{_t(status)}</SelectItem>)}</SelectContent></Select></CardContent></Card>)}</div>}
    <PaginationBar pagination={data?.pagination} page={page} onPageChange={setPage} />
  </div>;
}

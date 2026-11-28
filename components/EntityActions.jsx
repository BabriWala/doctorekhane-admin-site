"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
export default function EntityActions({ resource, id, queryKey, active }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  const run = async (remove) => {
    if (remove && !window.confirm(_t("Permanently delete this record? This cannot be undone."))) return;
    setBusy(true);
    try {
      if (remove) await api.delete(`/${resource}/${id}`);
      else await api.put(`/${resource}/${id}/donation-info`, { isActive: !active });
      toast.success(_t(remove ? "Record deleted" : "Publication status updated"));
      client.invalidateQueries({ queryKey: [queryKey] });
    } catch (error) { toast.error(_t(error.response?.data?.message || "Action failed")); }
    finally { setBusy(false); }
  };
  return <span className="inline-flex flex-wrap gap-2 sm:ml-2">{resource === "blood-donor" && <Button disabled={busy} size="sm" variant="outline" onClick={() => run(false)}>{_t(active ? "Unpublish" : "Approve & publish")}</Button>}<Button disabled={busy} size="sm" variant="destructive" onClick={() => run(true)}>{_t("Delete")}</Button></span>;
}

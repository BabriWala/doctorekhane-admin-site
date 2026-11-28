"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { Button } from "./button";
export function PaginationBar({ pagination, page, onPageChange }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  if (!pagination || pagination.totalPages <= 1) return null;
  return <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm"><span>{_t(pagination.totalItems)}  {_t("results · Page")} {_t(pagination.currentPage)}  {_t("of")} {_t(pagination.totalPages)}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>{_t("Previous")}</Button><Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => onPageChange(page + 1)}>{_t("Next")}</Button></div></div>;
}

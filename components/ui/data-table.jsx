"use client"

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronLeft, ChevronRight, Download } from "lucide-react"

export function DataTable({
  columns,
  data,
  pagination,
  onPageChange,
  onSort,
  onBulkAction,
  onExport,
  selectable = false,
}) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [selectedRows, setSelectedRows] = useState(new Set())
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" })

  const handleSort = (key) => {
    let direction = "asc"
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
    onSort?.(key, direction)
  }

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedRows(new Set(data.map((row) => row.id)))
    } else {
      setSelectedRows(new Set())
    }
  }

  const handleSelectRow = (id, checked) => {
    const newSelected = new Set(selectedRows)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedRows(newSelected)
  }

  return (
    <div className="min-w-0 space-y-4">
      {selectedRows.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-muted rounded-md">
          <span className="text-sm text-muted-foreground">{_t(selectedRows.size)}  {_t("selected")}</span>
          <Button size="sm" variant="outline" onClick={() => onBulkAction?.("delete", Array.from(selectedRows))}>
            {_t("Delete Selected")}</Button>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="h-4 w-4 mr-2" />
              {_t("Export CSV")}</Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:hidden">
        {selectable && <label className="flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={selectedRows.size === data.length && data.length > 0} onCheckedChange={handleSelectAll} />{_t("Select all records")}</label>}
        {columns.filter(column => column.sortable).map(column => <Button key={column.key} size="sm" variant="outline" onClick={() => handleSort(column.key)}>{_t("Sort by")} {_t(column.title)}{_t(sortConfig.key === column.key ? (sortConfig.direction === "asc" ? " ↑" : " ↓") : "")}</Button>)}
      </div>
      <div className="max-w-full overflow-x-auto rounded-md border">
        <Table className="mobile-record-table min-w-[760px]">
          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedRows.size === data.length && data.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
              )}
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={column.sortable ? "cursor-pointer hover:bg-muted" : ""}
                  onClick={() => column.sortable && handleSort(column.key)}
                >
                  <div className="flex items-center gap-2">
                    {_t(column.title)}
                    {column.sortable && sortConfig.key === column.key && (
                      <span className="text-xs">{_t(sortConfig.direction === "asc" ? "↑" : "↓")}</span>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.id}>
                {selectable && (
                  <TableCell data-label={_t("Select")}>
                    <Checkbox
                      aria-label={_t("Select record")}
                      checked={selectedRows.has(row.id)}
                      onCheckedChange={(checked) => handleSelectRow(row.id, checked)}
                    />
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell key={column.key} data-label={_t(column.title)}><div className="record-cell-value">
                    {_t(column.render ? column.render(row[column.key], row) : row[column.key])}</div>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground">
            {_t("Showing")}{_t(pagination.from)}  {_t("to")} {_t(pagination.to)}  {_t("of")} {_t(pagination.total)} {_t("results")}</div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.currentPage - 1)}
              disabled={pagination.currentPage <= 1}
            >
              <span className="sr-only">{_t("Previous page")}</span><ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{_t("Previous")}</span>
            </Button>
            <span className="text-sm">
              {_t("Page")}{_t(pagination.currentPage)}  {_t("of")} {_t(pagination.totalPages)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(pagination.currentPage + 1)}
              disabled={pagination.currentPage >= pagination.totalPages}
            >
              <span className="hidden sm:inline">{_t("Next")}</span>
              <span className="sr-only">{_t("Next page")}</span><ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

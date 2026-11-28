// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";
import { useLanguage as useInterfaceLanguage, getLocale } from "@/lib/localization/language";
import RecordView from "@/components/RecordView";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Search } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

const UserStatusBadge = ({ status }) => {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const variants = {
    active: "default",
    blocked: "destructive",
    pending: "secondary",
  };

  return <Badge variant={variants[status] || "default"}>{_t(status)}</Badge>;
};

const UserRoleBadge = ({ role }) => {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const variants = {
    admin: "default",
    superadmin: "destructive",
    user: "secondary",
  };

  return <Badge variant={variants[role] || "secondary"}>{_t(role)}</Badge>;
};

export default function UsersPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["users", page, search, roleFilter, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        ...(search && { search }),
        ...(roleFilter !== "all" && { role: roleFilter }),
        ...(statusFilter !== "all" && { status: statusFilter }),
      });

      const response = await api.get(`/users/admin/all?${params}`);
      // console.log(response.data.users);
      return response.data.data;
    },
  });


  const { data: stats } = useQuery({
    queryKey: ["user-stats"],
    queryFn: async () => {
      const response = await api.get("/users/stats");
      return response.data;
    },
  });

  const handleBulkAction = async (action, userIds) => {
    try {
      await api.post("/users/bulk-action", { action, userIds });

      toast.success(_t("{{p0}} completed for {{p1}} users", {p0: (action), p1: (userIds.length)})); // ✅ success toast

      refetch();
    } catch (error) {
      toast.error(_t(error.response?.data?.message || "Action failed"));
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get("/users/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "users.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(_t("Failed to export users"));
    }
  };

  const columns = [
    {
      key: "name",
      title: "Name",
      sortable: true,
      render: (value, row) => (
        <RecordView endpoint={`/users/admin/${row.id}`} title={_t("User details")}>{_t(value)}</RecordView>
      ),
    },
    {
      key: "email",
      title: "Email",
      sortable: true,
    },
    {
      key: "role",
      title: "Role",
      render: (value) => <UserRoleBadge role={value} />,
    },
    {
      key: "status",
      title: "Status",
      render: (value) => <UserStatusBadge status={value} />,
    },
    {
      key: "createdAt",
      title: "Created",
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(getLocale()),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{_t("Users")}</h1>
          <p className="text-muted-foreground">
            {_t("Manage user accounts and permissions")}</p>
        </div>
        <Button asChild>
          <Link href="/admin/users/create">
            <Plus className="h-4 w-4 mr-2" />
            {_t("Create Admin")}</Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{_t("Total Users")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{_t(stats?.total || 0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{_t("Active")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {_t(stats?.active || 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{_t("Blocked")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {_t(stats?.blocked || 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{_t("Admins")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {_t(stats?.admins || 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>{_t("Filters")}</CardTitle>
          <CardDescription>{_t("Filter and search users")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <div className="w-full min-w-0 sm:flex-1 sm:min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={_t("Search users...")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder={_t("Role")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{_t("All Roles")}</SelectItem>
                <SelectItem value="user">{_t("User")}</SelectItem>
                <SelectItem value="admin">{_t("Admin")}</SelectItem>
                <SelectItem value="superadmin">{_t("Super Admin")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder={_t("Status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{_t("All Status")}</SelectItem>
                <SelectItem value="active">{_t("Active")}</SelectItem>
                <SelectItem value="blocked">{_t("Blocked")}</SelectItem>
                <SelectItem value="pending">{_t("Pending")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>{_t("Users List")}</CardTitle>
          <CardDescription>{_t("All registered users in the system")}</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={data?.users || []}
            pagination={data?.pagination}
            onPageChange={setPage}
            onBulkAction={handleBulkAction}
            onExport={handleExport}
            selectable={true}
            loading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}

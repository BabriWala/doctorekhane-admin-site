"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState } from "react";
import BrandMark from "@/components/BrandMark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  Calendar,
  FileText,
  Settings,
  Menu,
  Component,
  X,
  Home,
  Star,
  Stethoscope,
  Building2,
  Droplets,
  Ambulance,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: Home },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Doctors", href: "/admin/doctors", icon: Stethoscope },
  { name: "Doctor Accounts", href: "/admin/doctor-accounts", icon: Users },
  { name: "Hospitals", href: "/admin/hospitals", icon: Building2 },
  { name: "Blood Donors", href: "/admin/blood-donors", icon: Droplets },
  { name: "Blood Requests", href: "/admin/blood-requests", icon: Droplets },
  { name: "Ambulances", href: "/admin/ambulances", icon: Ambulance },
  { name: "Ambulance Requests", href: "/admin/ambulance-requests", icon: FileText },
  { name: "Ambulance Page", href: "/admin/ambulance-settings", icon: Settings },
  { name: "Appointments", href: "/admin/appointments", icon: Calendar },
  { name: "Reviews", href: "/admin/reviews", icon: Star },
  { name: "Languages & Translations", href: "/admin/languages", icon: Settings },
  { name: "Health Blogs", href: "/admin/blogs", icon: FileText },
  { name: "Contact Inquiries", href: "/admin/inquiries", icon: FileText },
  // { name: "Bookings", href: "/admin/bookings", icon: Calendar },
  // {
  //   name: "Visa Applications",
  //   href: "/admin/visa-applications",
  //   icon: FileText,
  // },
  // { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function Sidebar({ className, onNavigate }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <div className={cn("flex flex-col h-full bg-card border-r", className)}>
      <div className="flex items-center justify-between p-4">
        {!collapsed && <h2 className="flex items-center gap-2 text-lg font-semibold"><BrandMark />{_t("Admin Panel")}</h2>}
        <Button
          variant="ghost"
          size="sm"
          aria-label={_t(onNavigate ? "Close navigation" : collapsed ? "Expand navigation" : "Collapse navigation")}
          onClick={() => onNavigate ? onNavigate() : setCollapsed(!collapsed)}
        >
          {collapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
        </Button>
      </div>

      <Separator />

      <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
          return (
            <Button key={item.name} asChild
                variant={isActive ? "default" : "ghost"}
                className={cn("w-full justify-start", collapsed && "px-2")}
              >
                <Link href={item.href} onClick={onNavigate} aria-label={_t(item.name)} aria-current={isActive ? "page" : undefined}><item.icon className="h-4 w-4" />
                {!collapsed && <span className="ml-2">{_t(item.name)}</span>}
              </Link>
            </Button>
          );
        })}
      </nav>
    </div>
  );
}

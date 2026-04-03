"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  MonitorPlay, 
  Clock, 
  ShoppingCart, 
  Users, 
  Settings,
  PackageSearch,
  UserCheck
} from "lucide-react"

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Tổng quan" },
  { href: "/dashboard/pcs", icon: MonitorPlay, label: "Máy trạm" },
  { href: "/dashboard/pos", icon: ShoppingCart, label: "Bán hàng" },
  { href: "/dashboard/sessions", icon: Clock, label: "Lịch sử GD" },
  { href: "/dashboard/members", icon: UserCheck, label: "Hội viên" },
  { href: "/dashboard/products", icon: PackageSearch, label: "Dịch vụ" },
  { href: "/dashboard/staff", icon: Users, label: "Nhân viên" },
  { href: "/dashboard/reports", icon: Settings, label: "Báo cáo" },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r border-zinc-800 bg-zinc-950/50 backdrop-blur-md hidden md:flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-emerald-500 opacity-90 shadow-[0_0_15px_rgba(16,185,129,0.5)] flex items-center justify-center">
          <MonitorPlay className="w-5 h-5 text-black" />
        </div>
        <span className="font-bold text-xl tracking-wider text-emerald-400">NETCAFE</span>
      </div>
      
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(`${item.href}/`) && item.href !== "/dashboard")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                isActive 
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
      
      <div className="p-4 border-t border-zinc-800 text-xs text-zinc-500 text-center">
        NETCAFE V1.0 © 2026
      </div>
    </aside>
  )
}

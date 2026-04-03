import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Monitor, DollarSign, Users, Activity } from "lucide-react"
import { RevenueChart } from "./components/revenue-chart"
import { getDashboardStats } from "@/actions/dashboard"

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight text-white mb-6">Tổng quan hệ thống</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Doanh thu hôm nay
            </CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.todayRevenue.toLocaleString()} VNĐ</div>
            <p className="text-xs text-zinc-500 mt-1">
              Cập nhật lúc {new Date().toLocaleTimeString('vi-VN')}
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Máy đang sử dụng
            </CardTitle>
            <Monitor className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.activePcs} / {stats.totalPcs}</div>
            <p className="text-xs text-zinc-500 mt-1">
              Tỷ lệ trống: {stats.totalPcs > 0 ? Math.round((stats.totalPcs - stats.activePcs) / stats.totalPcs * 100) : 0}%
            </p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Khách hàng mới
            </CardTitle>
            <Users className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">+{stats.newCustomers}</div>
            <p className="text-xs text-zinc-500 mt-1">
              Đăng ký trong tháng này
            </p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Trạng thái máy chủ
            </CardTitle>
            <Activity className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-400">Bình thường</div>
            <p className="text-xs text-zinc-500 mt-1">
              Ping: 14ms - Uptime: 99.9%
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
        <Card className="col-span-1 lg:col-span-4 bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-100">Doanh thu qua các ngày (VNĐ)</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 border-t border-zinc-800">
            <RevenueChart data={stats.chartData} />
          </CardContent>
        </Card>
        <Card className="col-span-1 lg:col-span-3 bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-100">Cập nhật hệ thống</CardTitle>
          </CardHeader>
          <CardContent className="text-zinc-400 flex flex-col gap-4">
            {stats.activities.length > 0 ? (
              stats.activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                  <div className="w-2 h-2 mt-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="font-medium text-zinc-200">{activity.message}</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {new Date(activity.time).toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-start gap-4 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                <div className="w-2 h-2 mt-2 rounded-full bg-emerald-500" />
                <div>
                  <p className="font-medium text-zinc-200">Hệ thống sẵn sàng</p>
                  <p className="text-xs text-zinc-500 mt-1">Chưa có hoạt động nào</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

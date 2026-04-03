"use client"

import { useState, useEffect } from "react"
import { getRevenueReport } from "@/actions/report"
import { BarChart3, Download, DollarSign, Target, Receipt, PackageSearch } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

export default function ReportClient() {
  const [dateRange, setDateRange] = useState("7")
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState<{
    summary: { totalRevenue: number; pcRevenue: number; serviceRevenue: number; sessionCount: number; orderCount: number },
    topProducts: { name: string; quantity: number; total: number }[],
    exportData: any[]
  } | null>(null)

  useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      const end = new Date()
      const start = new Date()
      start.setDate(end.getDate() - parseInt(dateRange))
      start.setHours(0, 0, 0, 0)
      
      try {
        const report = await getRevenueReport(start, end)
        setData(report)
      } catch (e) {
        console.error("Failed to load report", e)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [dateRange])

  const exportCSV = () => {
    if (!data?.exportData || data.exportData.length === 0) return

    const headers = ["Session ID", "PC Run Time (mins)", "PC Revenue", "Service Revenue", "Total Revenue", "End Time"]
    const csvContent = [
      headers.join(","),
      ...data.exportData.map(row => 
        [row.session_id, row.machine_run_time, row.pc_revenue, row.service_revenue, row.total_revenue, row.end_time].join(",")
      )
    ].join("\n")

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `revenue_report_${dateRange}days.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const pieData = data ? [
    { name: "Tiền Máy", value: data.summary.pcRevenue },
    { name: "Dịch Vụ", value: data.summary.serviceRevenue }
  ] : []
  const COLORS = ["#10b981", "#3b82f6"] // Emerald & Blue

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-emerald-400" />
          Trung tâm Báo cáo
        </h1>
        <div className="flex gap-4 items-center">
          <Select value={dateRange} onValueChange={(val) => setDateRange(val || "7")}>
            <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-800 text-white">
              <SelectValue placeholder="Chọn thời gian" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
              <SelectItem value="1">Hôm qua đến nay (24h)</SelectItem>
              <SelectItem value="7">7 ngày qua</SelectItem>
              <SelectItem value="30">30 ngày qua</SelectItem>
              <SelectItem value="90">90 ngày qua</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={exportCSV} 
            disabled={!data || data.exportData.length === 0}
            className="bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Xuất file CSV
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
        </div>
      ) : data ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-zinc-900 border-zinc-800 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.1)]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">Tổng Doanh Thu</CardTitle>
                <DollarSign className="h-4 w-4 text-emerald-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{data.summary.totalRevenue.toLocaleString()} VNĐ</div>
                <p className="text-xs text-zinc-500 mt-1">Gồm tiền giờ và dịch vụ đi kèm</p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">Giao dịch Máy</CardTitle>
                <Target className="h-4 w-4 text-emerald-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{data.summary.pcRevenue.toLocaleString()} VNĐ</div>
                <p className="text-xs text-zinc-500 mt-1">{data.summary.sessionCount} phiên chơi hoàn thành</p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">Giao dịch Dịch vụ</CardTitle>
                <Receipt className="h-4 w-4 text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{data.summary.serviceRevenue.toLocaleString()} VNĐ</div>
                <p className="text-xs text-zinc-500 mt-1">{data.summary.orderCount} hóa đơn được thanh toán</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Chart */}
            <Card className="col-span-1 lg:col-span-3 bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-zinc-100 flex items-center">
                  Cơ cấu doanh thu
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                {data.summary.totalRevenue > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: any) => `${(typeof value === 'number' ? value : 0).toLocaleString()} VNĐ`}
                        contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#fff" }}
                        itemStyle={{ color: "#fff" }}
                      />
                      <Legend wrapperStyle={{ color: "#a1a1aa" }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-zinc-500 text-sm">Chưa có dữ liệu giao dịch</div>
                )}
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card className="col-span-1 lg:col-span-4 bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-zinc-100 flex items-center">
                  <PackageSearch className="w-5 h-5 mr-2 text-amber-500" /> 
                  Top 5 Dịch Vụ Bán Chạy Nhất
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.topProducts.length > 0 ? (
                  <div className="space-y-4">
                    {data.topProducts.map((p, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/50 border border-zinc-800/50 relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                        <div className="flex items-center gap-4 relative z-10">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${index === 0 ? 'bg-amber-500/20 text-amber-500' : index === 1 ? 'bg-zinc-300/20 text-zinc-300' : index === 2 ? 'bg-amber-700/20 text-amber-600' : 'bg-zinc-800 text-zinc-400'}`}>
                            #{index + 1}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-200">{p.name}</div>
                            <div className="text-xs text-zinc-500">Đã bán: <span className="font-medium text-emerald-400">{p.quantity}</span> bản</div>
                          </div>
                        </div>
                        <div className="text-right relative z-10 font-medium text-emerald-400">
                          +{p.total.toLocaleString()} đ
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-[200px] flex items-center justify-center text-zinc-500 text-sm">
                    Chưa có hạng mục nào bán được
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  )
}

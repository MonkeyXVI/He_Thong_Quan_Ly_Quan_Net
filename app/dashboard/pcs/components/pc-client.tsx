"use client"

import { useState } from "react"
import { Monitor, MonitorPlay, Wrench, PowerOff, Plus, Trash } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateComputerStatus } from "@/actions/pc"

export default function PcClient({ initialPcs }: { initialPcs: any[] }) {
  const [pcs, setPcs] = useState(initialPcs)
  const [selectedPc, setSelectedPc] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "IDLE": return "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500"
      case "IN_USE": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]"
      case "MAINTENANCE": return "bg-amber-500/20 text-amber-500 border-amber-500/50 hover:border-amber-400"
      case "OFFLINE": return "bg-red-500/20 text-red-500 border-red-500/50 hover:border-red-400"
      default: return "bg-zinc-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "IDLE": return <Monitor className="w-8 h-8 opacity-50" />
      case "IN_USE": return <MonitorPlay className="w-8 h-8 text-emerald-400" />
      case "MAINTENANCE": return <Wrench className="w-8 h-8 text-amber-500" />
      case "OFFLINE": return <PowerOff className="w-8 h-8 text-red-500" />
      default: return <Monitor className="w-8 h-8" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "IDLE": return "Sẵn sàng"
      case "IN_USE": return "Đang sử dụng"
      case "MAINTENANCE": return "Bảo trì"
      case "OFFLINE": return "Tắt"
      default: return "Không rõ"
    }
  }

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    await updateComputerStatus(id, newStatus)
    setPcs(pcs.map(pc => pc.id === id ? { ...pc, status: newStatus } : pc))
    setIsModalOpen(false)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2 sm:mb-0">Máy Trạm</h1>
        
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex gap-4 text-sm font-medium bg-zinc-900/50 px-4 py-2 border border-zinc-800 rounded-lg">
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-zinc-500"></span> <span className="hidden sm:inline">Trống</span> ({pcs.filter(p => p.status === 'IDLE').length})</div>
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></span> <span className="hidden sm:inline">Đang dùng</span> ({pcs.filter(p => p.status === 'IN_USE').length})</div>
            <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> <span className="hidden sm:inline">Bảo trì</span> ({pcs.filter(p => p.status === 'MAINTENANCE').length})</div>
          </div>
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold h-10">
            <Plus className="w-4 h-4 mr-2" /> Thêm mới
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {pcs.map(pc => (
          <Dialog key={pc.id} open={isModalOpen && selectedPc?.id === pc.id} onOpenChange={(open) => {
            setIsModalOpen(open)
            if (open) setSelectedPc(pc)
          }}>
            <DialogTrigger render={<div className={`cursor-pointer transition-all duration-300 rounded-xl border p-5 flex flex-col items-center justify-center gap-3 hover:-translate-y-1 ${getStatusColor(pc.status)}`} />}>
                {getStatusIcon(pc.status)}
                <div className="text-center w-full">
                  <div className="font-bold text-lg tracking-wider truncate">{pc.name}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider mt-1 opacity-80">{getStatusText(pc.status)}</div>
                  <div className="text-[10px] mt-1.5 opacity-40 bg-black/20 rounded-full px-2 py-0.5 inline-block">{pc.group}</div>
                </div>
            </DialogTrigger>
            <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl flex items-center gap-2 text-white">
                  <Monitor className="text-emerald-400" />
                  Quản lý {selectedPc?.name}
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-5 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right text-zinc-400">Trạng thái</Label>
                  <Select 
                    defaultValue={selectedPc?.status} 
                    onValueChange={(val) => handleUpdateStatus(selectedPc.id, val)}
                  >
                    <SelectTrigger className="col-span-3 bg-zinc-900 border-zinc-800 text-white focus:ring-emerald-500 transition-colors hover:border-zinc-700">
                      <SelectValue placeholder="Chọn trạng thái" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                      <SelectItem value="IDLE">Sẵn sàng (Trống)</SelectItem>
                      <SelectItem value="IN_USE">Đang sử dụng</SelectItem>
                      <SelectItem value="MAINTENANCE">Bảo trì</SelectItem>
                      <SelectItem value="OFFLINE">Tắt máy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right text-zinc-400">Nhóm máy</Label>
                  <div className="col-span-3 font-medium px-4 py-2 bg-zinc-900/50 rounded-md border border-zinc-800/80 text-sm text-zinc-300">
                    {selectedPc?.group}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right text-zinc-400">Đơn giá</Label>
                  <div className="col-span-3 font-medium px-4 py-2 bg-zinc-900/50 rounded-md border border-zinc-800/80 text-sm text-emerald-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    {selectedPc?.pricePerHour?.toLocaleString()} VNĐ/h
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center mt-6 pt-4 border-t border-zinc-800">
                <Button variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 transition-colors">
                  <Trash className="w-4 h-4 mr-2" /> Xóa máy
                </Button>
                <div className="flex gap-3">
                  <Button variant="outline" className="border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                  <Button className="bg-emerald-500 hover:bg-emerald-600 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]">Lưu lại</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  )
}

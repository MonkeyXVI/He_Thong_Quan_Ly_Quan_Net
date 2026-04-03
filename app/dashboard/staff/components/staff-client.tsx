"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserPlus, Clock, Trash } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { addStaff, deleteStaff } from "@/actions/staff"
import { useSession } from "next-auth/react"

export default function StaffClient({ initialStaff }: { initialStaff: any[] }) {
  const { data: session } = useSession()
  const [staffList, setStaffList] = useState(initialStaff)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [formData, setFormData] = useState({ username: "", fullName: "", passwordOrigin: "", role: "CASHIER" })
  const [error, setError] = useState("")

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    try {
      if (staffList.some(s => s.username === formData.username)) {
        setError("Tên đăng nhập đã tồn tại")
        return
      }
      const newStaff = await addStaff(formData)
      setStaffList([newStaff, ...staffList])
      setIsAddOpen(false)
      setFormData({ username: "", fullName: "", passwordOrigin: "", role: "CASHIER" })
    } catch (err: any) {
      setError("Có lỗi xảy ra khi thêm nhân viên. Có thể Username đã trùng.")
      console.error(err)
    }
  }

  const handleDelete = async (id: string, username: string) => {
    if (session?.user?.username === username) {
      alert("Không thể xóa tài khoản bạn đang đăng nhập!")
      return
    }
    if (confirm(`Bạn có chắc muốn xóa nhân viên ${username}?`)) {
      await deleteStaff(id)
      setStaffList(staffList.filter(s => s.id !== id))
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-emerald-400" />
          Nhân sự & Ca làm việc
        </h1>
        <div className="flex gap-4">
          <Button variant="outline" className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white">
            <Clock className="w-4 h-4 mr-2 text-amber-500" /> Lịch làm việc
          </Button>
          {session?.user?.role === "ADMIN" && (
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger render={<Button className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold shadow-[0_0_15px_rgba(16,185,129,0.3)]" />}>
                <UserPlus className="w-4 h-4 mr-2" /> Thêm nhân viên
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-xl">Thêm tài khoản nhân sự mới</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAdd} className="space-y-4 pt-4">
                  {error && <div className="text-red-500 text-sm bg-red-500/10 p-2 rounded border border-red-500/20">{error}</div>}
                  <div className="space-y-2">
                    <Label>Họ và tên</Label>
                    <Input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500 text-white" placeholder="Nguyễn Văn A" />
                  </div>
                  <div className="space-y-2">
                    <Label>Tên đăng nhập (Username)</Label>
                    <Input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500 text-white" placeholder="nhanvien01" />
                  </div>
                  <div className="space-y-2">
                    <Label>Mật khẩu khởi tạo</Label>
                    <Input type="password" required minLength={6} value={formData.passwordOrigin} onChange={e => setFormData({...formData, passwordOrigin: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500 text-white" />
                  </div>
                  <div className="space-y-2">
                    <Label>Vai trò (Phân quyền)</Label>
                    <Select value={formData.role} onValueChange={v => setFormData({...formData, role: v || "CASHIER"})}>
                      <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white focus:ring-emerald-500">
                        <SelectValue placeholder="Chọn vai trò" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                        <SelectItem value="CASHIER">Thu ngân (Cashier)</SelectItem>
                        <SelectItem value="MANAGER">Quản lý (Manager)</SelectItem>
                        <SelectItem value="ADMIN">Quản trị viên (Admin)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold mt-4">
                    Tạo tài khoản
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {staffList.map(staff => (
          <Card key={staff.id} className="bg-zinc-900/50 border-zinc-800 hover:border-emerald-500/30 transition-colors relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-xl -mr-12 -mt-12 pointer-events-none ${staff.role === 'ADMIN' ? 'bg-purple-500/10' : 'bg-emerald-500/10'}`}></div>
            <CardHeader className="pb-2 relative z-10">
              <CardTitle className="flex justify-between items-center">
                <span className="text-lg text-white font-bold tracking-wide truncate">{staff.fullName}</span>
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wider ${
                  staff.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                  : staff.role === 'MANAGER' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {staff.role}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10 flex flex-col justify-between">
              <div>
                <div className="text-sm text-zinc-400">Tài khoản: <span className="text-zinc-200 font-medium">{staff.username}</span></div>
                <div className="text-sm text-zinc-400 mt-2 flex items-center gap-2">
                  Trạng thái: 
                  <span className={`flex items-center gap-1.5 font-medium text-emerald-400`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Hoạt động
                  </span>
                </div>
              </div>
              {session?.user?.role === "ADMIN" && (
                <div className="mt-4 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    onClick={() => handleDelete(staff.id, staff.username)}
                    variant="destructive" 
                    size="sm" 
                    className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-0"
                  >
                    <Trash className="w-4 h-4 mr-2" /> Xóa
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

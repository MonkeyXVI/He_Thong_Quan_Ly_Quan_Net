"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UserCheck, UserPlus, Trash, Wallet, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { addMember, deleteMember, addBalance, resetMemberPassword } from "@/actions/member"

export default function MemberClient({ initialMembers }: { initialMembers: any[] }) {
  const [members, setMembers] = useState(initialMembers)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [formData, setFormData] = useState({ username: "", fullName: "", phoneNumber: "", passwordOrigin: "" })
  const [depositData, setDepositData] = useState({ id: "", amount: 50000 })
  const [isDepositOpen, setIsDepositOpen] = useState(false)
  const [resetData, setResetData] = useState({ id: "", newPassword: "" })
  const [isResetOpen, setIsResetOpen] = useState(false)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (members.some(m => m.username === formData.username)) {
        alert("Tên tài khoản hội viên đã tồn tại!")
        return
      }
      const newMember = await addMember(formData)
      setMembers([newMember, ...members])
      setIsAddOpen(false)
      setFormData({ username: "", fullName: "", phoneNumber: "", passwordOrigin: "" })
    } catch (err) {
      alert("Có lỗi xảy ra khi thêm hội viên")
      console.error(err)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Bạn có chắc muốn xóa hội viên ${name}?`)) {
      await deleteMember(id)
      setMembers(members.filter(m => m.id !== id))
    }
  }

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const updated = await addBalance(depositData.id, depositData.amount)
      setMembers(members.map(m => m.id === depositData.id ? updated : m))
      setIsDepositOpen(false)
    } catch (err) {
      alert("Có lỗi xảy ra khi nạp tiền")
      console.error(err)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await resetMemberPassword(resetData.id, resetData.newPassword)
      setIsResetOpen(false)
      alert("Cấp lại mật khẩu mới thành công!")
    } catch (err) {
      alert("Có lỗi xảy ra khi đổi mật khẩu")
      console.error(err)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <UserCheck className="w-8 h-8 text-blue-400" />
          Quản lý Hội viên
        </h1>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={<Button className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold shadow-[0_0_15px_rgba(16,185,129,0.3)]" />}>
            <UserPlus className="w-4 h-4 mr-2" /> Đăng ký hội viên
          </DialogTrigger>
          <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl">Đăng ký Hội viên mới</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Tên tài khoản</Label>
                <Input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-blue-500 text-white" placeholder="hoivien01" />
              </div>
              <div className="space-y-2">
                <Label>Họ và tên</Label>
                <Input required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-blue-500 text-white" placeholder="Khách quen" />
              </div>
              <div className="space-y-2">
                <Label>Mật khẩu đăng nhập</Label>
                <Input type="password" required minLength={6} value={formData.passwordOrigin} onChange={e => setFormData({...formData, passwordOrigin: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-blue-500 text-white" />
              </div>
              <div className="space-y-2">
                <Label>Số điện thoại</Label>
                <Input value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-blue-500 text-white" placeholder="09xxxx" />
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold mt-4">
                Tạo tài khoản
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {members.map(member => (
          <Card key={member.id} className="bg-zinc-900/50 border-zinc-800 hover:border-blue-500/30 transition-colors relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-xl -mr-12 -mt-12 pointer-events-none bg-blue-500/10`}></div>
            <CardHeader className="pb-2 relative z-10">
              <CardTitle className="flex justify-between items-center">
                <span className="text-lg text-white font-bold tracking-wide truncate">{member.fullName}</span>
                <span className="text-[10px] px-2.5 py-1 rounded-full font-bold tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  HỘI VIÊN
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="text-sm text-zinc-400">Tài khoản: <span className="text-zinc-200 font-medium">{member.username}</span></div>
                <div className="text-sm text-zinc-400">SĐT: <span className="text-zinc-200 font-medium">{member.phoneNumber || "N/A"}</span></div>
                <div className="text-sm mt-3 pt-3 border-t border-zinc-800/50 flex justify-between items-center">
                  <span className="text-zinc-400">Số dư hiện tại:</span>
                  <span className="text-emerald-400 font-bold text-lg">{member.balance.toLocaleString()}đ</span>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Dialog open={isDepositOpen && depositData.id === member.id} onOpenChange={(open) => {
                  setIsDepositOpen(open)
                  if (!open) setDepositData({ id: "", amount: 50000 })
                }}>
                  <DialogTrigger render={<Button variant="outline" size="sm" onClick={() => setDepositData({ id: member.id, amount: 50000 })} className="flex-1 border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 bg-transparent" />}>
                     <Wallet className="w-4 h-4 mr-2" /> Nạp tiền
                  </DialogTrigger>
                  <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Nạp tiền vào tài khoản: {member.username}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleDeposit} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Số tiền nạp (VNĐ)</Label>
                        <Input type="number" step="1000" min="0" required value={depositData.amount} onChange={e => setDepositData({...depositData, amount: Number(e.target.value)})} className="bg-zinc-900 border-zinc-800 text-white" />
                      </div>
                      <div className="flex gap-2">
                        {[20000, 50000, 100000].map(amt => (
                          <Button key={amt} type="button" variant="outline" size="sm" onClick={() => setDepositData({...depositData, amount: amt})} className="flex-1 bg-zinc-900 border-zinc-800 text-zinc-300">
                            {amt / 1000}k
                          </Button>
                        ))}
                      </div>
                      <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold mt-4">
                        Xác nhận nạp
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isResetOpen && resetData.id === member.id} onOpenChange={(open) => {
                  setIsResetOpen(open)
                  if (!open) setResetData({ id: "", newPassword: "" })
                }}>
                  <DialogTrigger render={<Button variant="outline" size="sm" onClick={() => setResetData({ id: member.id, newPassword: "" })} className="flex-1 border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:text-purple-300 bg-transparent px-1" />}>
                     <KeyRound className="w-4 h-4 mr-1 sm:mr-2" /> Quên MK
                  </DialogTrigger>
                  <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Cấp lại mật khẩu: {member.username}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleResetPassword} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Mật khẩu mới</Label>
                        <Input type="password" required minLength={6} value={resetData.newPassword} onChange={e => setResetData({...resetData, newPassword: e.target.value})} className="bg-zinc-900 border-zinc-800 text-white focus-visible:ring-purple-500" placeholder="Nhập ít nhất 6 ký tự" />
                      </div>
                      <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold mt-4">
                        Đổi Mật Khẩu
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
                
                <Button 
                  onClick={() => handleDelete(member.id, member.username)}
                  variant="destructive" 
                  size="sm" 
                  className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-0 py-2 h-9 px-2"
                >
                  <Trash className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

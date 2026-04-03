"use client"

import { useState } from "react"
import { PackageSearch, Plus, Coffee, Pizza, Trash, Edit, Gamepad2, Headphones } from "lucide-react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addProduct, deleteProduct } from "@/actions/product"

export default function ProductClient({ initialProducts, userRole = "CASHIER" }: { initialProducts: any[], userRole?: string }) {
  const [products, setProducts] = useState(initialProducts)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [formData, setFormData] = useState({ name: "", category: "Nước uống", price: 0, stock: 0 })

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const p = await addProduct({ ...formData, price: Number(formData.price), stock: Number(formData.stock) })
      setProducts([...products, p])
      setIsAddOpen(false)
      setFormData({ name: "", category: "Nước uống", price: 0, stock: 0 })
    } catch (e) {
      console.error(e)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc muốn xóa dịch vụ này?")) {
      await deleteProduct(id)
      setProducts(products.filter(p => p.id !== id))
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Nước uống": return <Coffee className="w-6 h-6" />
      case "Đồ ăn nhanh": return <Pizza className="w-6 h-6" />
      case "Thẻ game": return <Gamepad2 className="w-6 h-6" />
      default: return <Headphones className="w-6 h-6" />
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <PackageSearch className="w-8 h-8 text-emerald-400" />
          Dịch vụ & Sản phẩm
        </h1>
        
        {userRole === "ADMIN" && (
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger render={<Button className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold h-10 shadow-[0_0_15px_rgba(16,185,129,0.3)]" />}>
            <Plus className="w-4 h-4 mr-2" /> Thêm sản phẩm
          </DialogTrigger>
          <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl">Thêm sản phẩm mới</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Tên dịch vụ/sản phẩm</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500" placeholder="VD: Sting Dâu" />
              </div>
              <div className="space-y-2">
                <Label>Danh mục</Label>
                <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v || "Nước uống"})}>
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500">
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    <SelectItem value="Nước uống">Nước uống</SelectItem>
                    <SelectItem value="Đồ ăn nhanh">Đồ ăn nhanh</SelectItem>
                    <SelectItem value="Thẻ game">Thẻ game</SelectItem>
                    <SelectItem value="Phụ kiện">Phụ kiện</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Giá bán (VNĐ)</Label>
                  <Input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500" />
                </div>
                <div className="space-y-2">
                  <Label>Số lượng (Kho)</Label>
                  <Input type="number" required value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500" />
                </div>
              </div>
              <Button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold mt-4">
                Lưu sản phẩm
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map(p => (
          <div key={p.id} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-emerald-500/50 transition-colors group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="w-12 h-12 rounded-lg bg-zinc-800 flex items-center justify-center text-emerald-400">
                {getCategoryIcon(p.category)}
              </div>
              {userRole === "ADMIN" && (
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)} className="h-8 w-8 text-red-400 hover:text-red-500 hover:bg-red-500/10">
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-bold text-white truncate">{p.name}</h3>
              <p className="text-sm flex items-center justify-between mt-1">
                <span className="text-zinc-500">{p.category}</span>
                <span className={`font-medium ${p.stock > 0 ? "text-emerald-400/80" : "text-red-400"}`}>
                  {p.stock > 0 ? `Tồn: ${p.stock}` : 'Hết hàng'}
                </span>
              </p>
              <div className="text-emerald-400 font-bold mt-4 text-xl">
                {p.price.toLocaleString()} <span className="text-sm font-normal text-zinc-500">vnđ</span>
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && (
          <div className="col-span-full py-16 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/20">
            <PackageSearch className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>Chưa có sản phẩm / dịch vụ nào.</p>
            <p className="text-sm mt-1">Hãy thêm mới để bắt đầu bán hàng.</p>
          </div>
        )}
      </div>
    </div>
  )
}

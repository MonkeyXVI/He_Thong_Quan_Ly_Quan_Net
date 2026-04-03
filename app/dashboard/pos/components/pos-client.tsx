"use client"

import { useState, useEffect } from "react"
import { Monitor, MonitorPlay, Clock, Play, Square, Coffee, Plus, Minus, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { startSession, stopSession } from "@/actions/session"
import { createOrder } from "@/actions/order"

export default function PosClient({ initialPcs, initialProducts = [] }: { initialPcs: any[], initialProducts?: any[] }) {
  const [pcs, setPcs] = useState(initialPcs)
  const [selectedPc, setSelectedPc] = useState<any>(null)
  
  const [currentTime, setCurrentTime] = useState(new Date())

  // Session Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [customerMode, setCustomerMode] = useState("guest")
  const [prepaidAmount, setPrepaidAmount] = useState("")
  const [memberUsername, setMemberUsername] = useState("")
  const [memberPassword, setMemberPassword] = useState("")

  // Service Modal State
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false)
  const [cart, setCart] = useState<any[]>([])

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000 * 60) // Update every minute to save render
    return () => clearInterval(timer)
  }, [])

  const handleStartSession = async (pcId: string, isMember: boolean) => {
    try {
      const prepaid = isMember ? 0 : Number(prepaidAmount) || 0;
      await startSession(pcId, isMember ? memberUsername : undefined, isMember ? memberPassword : undefined, prepaid)
      window.location.reload() // Tạm reload để fetch session object mới nhất chứa orders báo cáo về
    } catch (e: any) {
      alert(e.message || "Có lỗi xảy ra")
    }
  }

  const handleStopSession = async (pcId: string) => {
    if (confirm("Xác nhận ĐÓNG PHIÊN và tính tiền? Thao tác không thể hoàn tác.")) {
      try {
        await stopSession(pcId)
        window.location.reload()
      } catch (e) {
        console.error(e)
      }
    }
  }

  // --- SERVICE METHODS ---
  const handleOpenService = () => {
    if (!selectedPc) return;
    setIsServiceModalOpen(true);
    setCart([]);
  }

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Không đủ số lượng trong kho!");
          return prev;
        }
        return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      if (product.stock <= 0) {
        alert("Sản phẩm đã hết hàng!");
        return prev;
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1, stock: product.stock }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing?.quantity === 1) {
        return prev.filter(item => item.productId !== productId)
      }
      return prev.map(item => item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item)
    })
  }

  const getCartTotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmitOrder = async () => {
    if (cart.length === 0) return;
    try {
      await createOrder(selectedPc.id, cart);
      alert("Gọi dịch vụ thành công!");
      setIsServiceModalOpen(false);
      setCart([]);
      window.location.reload() // Reload to attach the order into activeSession
    } catch (e: any) {
      alert(e.message || "Có lỗi xảy ra khi gọi món");
    }
  }

  // CALCULATE ACTIVE SESSION DETAILS
  const activeSession = selectedPc?.sessions?.[0];
  const isMemberSession = !!activeSession?.customerId;
  let sessionMinutes = 0;
  let currentSessionCost = 0;
  let totalServiceCost = 0;
  let finalBill = 0;
  
  if (activeSession) {
    const diffMs = currentTime.getTime() - new Date(activeSession.startTime).getTime();
    sessionMinutes = Math.max(0, Math.floor(diffMs / 60000));
    
    const price = isMemberSession ? selectedPc.memberPricePerHour : selectedPc.pricePerHour;
    currentSessionCost = (price / 60) * sessionMinutes;
    
    // Tính tổng tất cả OrderItem UNPAID
    if (activeSession.orders) {
      activeSession.orders.forEach((order: any) => {
        if (order.status === "UNPAID") {
          totalServiceCost += order.totalAmount;
        }
      });
    }

    finalBill = currentSessionCost + totalServiceCost - (activeSession.prepaidAmount || 0);
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-white">Bán hàng (POS)</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {pcs.filter(pc => pc.status !== 'MAINTENANCE' && pc.status !== 'OFFLINE').map(pc => {
          const isIdle = pc.status === 'IDLE';
          return (
            <div 
              key={pc.id}
              onClick={() => {
                setSelectedPc(pc)
                setIsModalOpen(true)
              }}
              className={`cursor-pointer transition-all duration-300 rounded-xl border p-5 flex flex-col items-center justify-center gap-3 hover:-translate-y-1 ${
                isIdle 
                ? 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-500' 
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              }`}
            >
              {isIdle ? <Monitor className="w-8 h-8 opacity-50" /> : <MonitorPlay className="w-8 h-8 text-emerald-400" />}
              <div className="text-center w-full">
                <div className="font-bold text-lg tracking-wider truncate">{pc.name}</div>
                <div className="text-xs font-semibold uppercase tracking-wider mt-1 opacity-80">
                  {isIdle ? 'Trống' : 'Đang chơi'}
                </div>
                {!isIdle && pc.sessions?.[0] && (
                  <div className="text-[10px] mt-2 font-mono bg-black/30 px-2 py-1 rounded">
                    {(() => {
                      const mins = Math.max(0, Math.floor((currentTime.getTime() - new Date(pc.sessions[0].startTime).getTime()) / 60000));
                      const h = Math.floor(mins / 60);
                      const m = mins % 60;
                      return `${h}h ${m}m`;
                    })()}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Kiosk Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-white">
              <Monitor className="text-emerald-400 w-5 h-5" />
              Chi tiết {selectedPc?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedPc?.status === 'IDLE' ? (
            <Tabs defaultValue="guest" className="w-full mt-4" onValueChange={setCustomerMode}>
              <TabsList className="grid w-full grid-cols-2 bg-zinc-900 border border-zinc-800">
                <TabsTrigger value="guest" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Khách lẻ</TabsTrigger>
                <TabsTrigger value="member" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Hội viên</TabsTrigger>
              </TabsList>
              
              <TabsContent value="guest" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-zinc-400">Trả trước (VNĐ)</Label>
                  <Input 
                    type="number"
                    placeholder="Ví dụ: 20000" 
                    value={prepaidAmount}
                    onChange={(e) => setPrepaidAmount(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500 text-white"
                  />
                  <p className="text-xs text-zinc-500">Đơn giá: {selectedPc?.pricePerHour?.toLocaleString()} VNĐ/h</p>
                </div>
                <Button 
                  onClick={() => handleStartSession(selectedPc.id, false)}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold mt-4"
                >
                  <Play className="w-4 h-4 mr-2 border-transparent" /> Bắt đầu
                </Button>
              </TabsContent>

              <TabsContent value="member" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-zinc-400">Tên đăng nhập hội viên</Label>
                  <Input 
                    placeholder="Nhập username" 
                    value={memberUsername}
                    onChange={(e) => setMemberUsername(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400">Mật khẩu</Label>
                  <Input 
                    type="password"
                    placeholder="Mật khẩu của bạn" 
                    value={memberPassword}
                    onChange={(e) => setMemberPassword(e.target.value)}
                    className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500 text-white"
                  />
                  <p className="text-xs text-zinc-500 mt-2">Đơn giá ưu đãi Hội viên: {selectedPc?.memberPricePerHour?.toLocaleString()} VNĐ/h</p>
                </div>
                <Button 
                  onClick={() => handleStartSession(selectedPc.id, true)}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold mt-4"
                >
                  <Play className="w-4 h-4 mr-2" /> Mở bằng tài khoản hội viên
                </Button>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="py-2 flex flex-col gap-4">
              <div className="text-center tracking-tight">
                <p className="text-lg font-bold text-emerald-400">{isMemberSession ? "🌟 TÀI KHOẢN HỘI VIÊN" : "KHÁCH VÃNG LAI"}</p>
                <p className="text-sm text-zinc-400 mt-1">Bắt đầu lúc: {new Date(activeSession?.startTime || Date.now()).toLocaleTimeString('vi-VN')}</p>
              </div>

              {/* TICKING RECEIPT */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 space-y-3 font-mono text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Thời gian đã chơi:</span>
                  <span className="font-bold text-white">{sessionMinutes} phút</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Phí giờ chơi (tạm tính):</span>
                  <span className="font-bold text-white">{currentSessionCost.toLocaleString('vi-VN', {maximumFractionDigits:0})} đ</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Phí dịch vụ ăn uống:</span>
                  <span className="font-bold text-amber-500">{totalServiceCost.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="border-t border-zinc-800 my-2 pt-2 flex justify-between text-zinc-400">
                  <span>Trả trước/Cọc:</span>
                  <span className="text-emerald-400">-{(activeSession?.prepaidAmount || 0).toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="border-t border-zinc-700 my-2 pt-2 flex justify-between font-bold text-base">
                  <span className="text-zinc-100">CẦN THU / (DƯ):</span>
                  <span className={finalBill > 0 ? "text-red-400" : "text-emerald-400"}>
                    {finalBill.toLocaleString('vi-VN', {maximumFractionDigits:0})} đ
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 w-full mt-2">
                <Button 
                  onClick={handleOpenService}
                  variant="outline" 
                  className="border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors h-12"
                >
                  <Coffee className="w-4 h-4 mr-2 text-amber-500" />
                  Gọi dịch vụ
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={() => handleStopSession(selectedPc?.id)}
                  className="bg-red-500 hover:bg-red-600 text-white border-0 shadow-[0_4px_15px_rgba(239,68,68,0.25)] h-12"
                >
                  <Square className="w-4 h-4 mr-2 fill-current" />
                  Chốt & Tính Tiền
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Service Modal */}
      <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-white">
              <Coffee className="text-amber-500 w-5 h-5" />
              Menu Dịch Vụ - {selectedPc?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden flex-1 mt-4">
            {/* Danh sách món */}
            <div className="overflow-y-auto space-y-3 pr-2 scrollbar-thin">
              <h3 className="font-semibold text-zinc-400">Danh sách món ({initialProducts.length})</h3>
              {initialProducts.map(p => (
                <div key={p.id} className="flex justify-between items-center p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 hover:border-zinc-700">
                  <div>
                    <div className="font-medium text-zinc-200">{p.name}</div>
                    <div className="text-sm text-amber-500 font-semibold">{p.price.toLocaleString()}đ</div>
                    <div className="text-xs text-zinc-500 mt-1">Tồn kho: {p.stock}</div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black"
                    onClick={() => addToCart(p)}
                    disabled={p.stock <= 0}
                  >
                     Thêm
                  </Button>
                </div>
              ))}
            </div>

            {/* Giỏ hàng */}
            <div className="flex flex-col h-full border-l border-zinc-800 pl-6">
              <h3 className="font-semibold text-zinc-400 flex items-center gap-2 mb-3">
                <ShoppingCart className="w-4 h-4" /> Đang chọn
              </h3>
              
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {cart.length === 0 ? (
                  <p className="text-sm text-zinc-500 italic text-center mt-10">Giỏ hàng trống</p>
                ) : (
                  cart.map(item => (
                    <div key={item.productId} className="flex justify-between items-center bg-zinc-900 p-2 rounded-lg border border-zinc-800">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white truncate max-w-[120px]">{item.name}</div>
                        <div className="text-xs text-amber-500">{item.price.toLocaleString()}đ</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => removeFromCart(item.productId)} className="w-6 h-6 rounded bg-zinc-800 flex items-center justify-center hover:bg-zinc-700">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm w-4 text-center font-bold px-1">{item.quantity}</span>
                        <button onClick={() => addToCart({ id: item.productId, stock: item.stock })} className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center hover:bg-emerald-500 hover:text-black">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-4 mt-auto border-t border-zinc-800 bg-zinc-950">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-zinc-400 font-medium">Tổng tộng:</span>
                  <span className="text-xl font-bold text-amber-500">{getCartTotal().toLocaleString()} VNĐ</span>
                </div>
                <Button 
                  onClick={handleSubmitOrder} 
                  disabled={cart.length === 0}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold h-12 shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:shadow-none"
                >
                  Gửi Order ({cart.length} món)
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

"use client"

import { Receipt } from "lucide-react"

export default function HistoryClient({ data }: { data: any[] }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Receipt className="w-8 h-8 text-emerald-400" />
          Lịch sử Giao dịch
        </h1>
        <div className="text-sm text-zinc-400">
          Tổng số: <span className="font-bold text-white">{data.length}</span> giao dịch
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-zinc-300">
            <thead className="text-xs text-zinc-400 uppercase bg-zinc-950/50 border-b border-zinc-800">
              <tr>
                <th className="px-6 py-4 font-medium">Mã Phiên / Máy</th>
                <th className="px-6 py-4 font-medium">Khách Hàng</th>
                <th className="px-6 py-4 font-medium">Thời Gian Chơi</th>
                <th className="px-6 py-4 font-medium">Chi Tiết Giá</th>
                <th className="px-6 py-4 font-medium text-right">Tổng DOANH THU</th>
              </tr>
            </thead>
            <tbody>
              {data.map((session) => {
                const isMember = !!session.customerId;
                let serviceCost = 0;
                let ordersDetail = "";
                if (session.orders && session.orders.length > 0) {
                  session.orders.forEach((o: any) => {
                    serviceCost += o.totalAmount;
                    if (o.items && o.items.length > 0) {
                      const itemStr = o.items.map((i: any) => `${i.product.name} x${i.quantity}`).join(", ");
                      ordersDetail += `[${itemStr}] `;
                    }
                  });
                }
                const netCost = session.totalCost || 0;
                const prepaid = session.prepaidAmount || 0;
                const totalRevenue = netCost + serviceCost;

                return (
                  <tr key={session.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/20 transition-colors">
                    <td className="px-6 py-4 align-top">
                      <div className="font-medium text-emerald-400">{session.computer?.name || 'Máy đã xoá'}</div>
                      <div className="text-xs text-zinc-500 font-mono mt-1">ID: {session.id.slice(-6).toUpperCase()}</div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      {isMember ? (
                        <div className="text-blue-400 font-medium">Hội viên: {session.customer?.username || 'Ẩn'}</div>
                      ) : (
                        <div className="text-zinc-300">Khách vãng lai</div>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-zinc-200">{session.totalTime || 0} phút</div>
                      <div className="text-xs text-zinc-500 mt-1">
                        Từ: {new Date(session.startTime).toLocaleTimeString('vi-VN')}
                      </div>
                      <div className="text-xs text-zinc-500">
                        Đến: {new Date(session.endTime).toLocaleTimeString('vi-VN')}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between w-40">
                          <span className="text-zinc-500">Tiền máy:</span>
                          <span className="text-zinc-300">{netCost.toLocaleString()}đ</span>
                        </div>
                        {serviceCost > 0 && (
                          <div className="flex flex-col">
                            <div className="flex justify-between w-40">
                              <span className="text-zinc-500">Dịch vụ:</span>
                              <span className="text-amber-500">+{serviceCost.toLocaleString()}đ</span>
                            </div>
                            <div className="text-[10px] text-zinc-500 mt-1 line-clamp-2 max-w-[200px]" title={ordersDetail}>
                              {ordersDetail}
                            </div>
                          </div>
                        )}
                        {prepaid > 0 && (
                          <div className="flex justify-between w-40 border-t border-zinc-800 pt-1 mt-1">
                            <span className="text-zinc-500">Đã cọc:</span>
                            <span className="text-emerald-500">-{prepaid.toLocaleString()}đ</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 align-middle text-right">
                      <div className="text-xl font-bold text-white">
                        {totalRevenue.toLocaleString()} <span className="text-emerald-500 text-sm">VNĐ</span>
                      </div>
                      {prepaid > 0 && totalRevenue - prepaid > 0 && (
                        <div className="text-xs text-red-400 mt-1">
                          Thu thêm: {(totalRevenue - prepaid).toLocaleString()}đ
                        </div>
                      )}
                      {prepaid > 0 && totalRevenue - prepaid < 0 && (
                        <div className="text-xs text-emerald-400 mt-1">
                          Thối lại: {(prepaid - totalRevenue).toLocaleString()}đ
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
              
              {data.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-zinc-500">
                    Chưa có giao dịch nào được lưu trữ.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

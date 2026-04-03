import { getTransactionHistory } from "@/actions/transaction"
import HistoryClient from "./components/history-client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ShieldAlert } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function SessionsPage() {
  const session = await getServerSession(authOptions);
  
  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="bg-red-500/10 p-4 rounded-full mb-4">
          <ShieldAlert className="w-16 h-16 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Truy cập bị từ chối</h1>
        <p className="text-zinc-400 max-w-md">
          Chỉ có tài khoản quản trị viên (ADMIN) mới có quyền xem lịch sử giao dịch.
        </p>
      </div>
    );
  }

  const history = await getTransactionHistory();
  return <HistoryClient data={history} />
}

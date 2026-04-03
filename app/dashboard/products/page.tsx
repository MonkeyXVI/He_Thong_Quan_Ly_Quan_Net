import { getProducts } from "@/actions/product"
import ProductClient from "./components/product-client"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export const dynamic = "force-dynamic"

export default async function ProductsPage() {
  const session = await getServerSession(authOptions)
  const userRole = session?.user?.role || "CASHIER"
  const products = await getProducts()
  return <ProductClient initialProducts={products} userRole={userRole} />
}

import { getComputers } from "@/actions/pc"
import { getProducts } from "@/actions/product"
import PosClient from "./components/pos-client"

export const dynamic = "force-dynamic"

export default async function PosPage() {
  const pcs = await getComputers()
  const products = await getProducts()
  return <PosClient initialPcs={pcs} initialProducts={products} />
}

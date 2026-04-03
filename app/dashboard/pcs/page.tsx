import { getComputers } from "@/actions/pc"
import PcClient from "./components/pc-client"

export const dynamic = "force-dynamic"

export default async function PcsPage() {
  const pcs = await getComputers()
  return <PcClient initialPcs={pcs} />
}

import { getStaff } from "@/actions/staff"
import StaffClient from "./components/staff-client"

export const dynamic = "force-dynamic"

export default async function StaffPage() {
  const staff = await getStaff()
  return <StaffClient initialStaff={staff} />
}

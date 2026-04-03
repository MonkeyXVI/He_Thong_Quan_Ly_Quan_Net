import { getMembers } from "@/actions/member"
import MemberClient from "./components/member-client"

export const dynamic = "force-dynamic"

export default async function MembersPage() {
  const members = await getMembers()
  return <MemberClient initialMembers={members} />
}

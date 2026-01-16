import { getSTNKsWithFallback, getVehiclesForSTNKForm } from "@/lib/db"
import { STNKClient } from "@/components/stnk-client"

export default async function STNKPage() {
  const [stnks, vehicles] = await Promise.all([getSTNKsWithFallback(), getVehiclesForSTNKForm()])

  return <STNKClient initialSTNKs={stnks} vehicles={vehicles} />
}

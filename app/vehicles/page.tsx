import { getVehiclesWithSales, getCustomersWithFallback } from "@/lib/db"
import { VehiclesClient } from "@/components/vehicles-client"

export default async function VehiclesPage() {
  const [vehicles, customers] = await Promise.all([getVehiclesWithSales(), getCustomersWithFallback()])

  return <VehiclesClient initialVehicles={vehicles} customers={customers} />
}

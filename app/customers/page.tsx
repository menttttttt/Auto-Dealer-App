import { getCustomersWithFallback } from "@/lib/db"
import { CustomersClient } from "@/components/customers-client"

export default async function CustomersPage() {
  const customers = await getCustomersWithFallback()

  return <CustomersClient initialCustomers={customers} />
}

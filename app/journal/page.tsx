import { getJournalEntriesWithFallback } from "@/lib/db"
import { JournalClient } from "@/components/journal-client"

export default async function JournalPage() {
  const journalEntries = await getJournalEntriesWithFallback()

  return <JournalClient initialEntries={journalEntries} />
}

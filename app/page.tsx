import { EndpointBar } from '@/components/EndpointBar'
import { EntitySidebar } from '@/components/EntitySidebar'
import { QueryBuilder } from '@/components/QueryBuilder'
import { ResultsTable } from '@/components/ResultsTable'

export default function Home() {
  return (
    <div className="flex flex-col h-screen">
      <EndpointBar />
      <div className="flex flex-1 overflow-hidden">
        <EntitySidebar />
        <main className="flex flex-1 flex-col overflow-hidden">
          <QueryBuilder />
          <ResultsTable />
        </main>
      </div>
    </div>
  )
}

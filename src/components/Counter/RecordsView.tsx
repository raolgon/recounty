import { cn } from '../../lib/utils'
import { format } from 'date-fns'
import type { Event, SavedRecord } from '../../types/types'
import RecordsTable from './RecordsTable'
import RecordsCards from './RecordsCards'
import { Grid2X2, WalletCards } from 'lucide-react'

interface RecordsViewProps {
  event: Event
  viewMode: 'table' | 'cards'
  setViewMode: (mode: 'table' | 'cards') => void
  currentRecords: SavedRecord[]
  openEditModal: (record: SavedRecord) => void
  deleteRecord: (id: string) => void
  className?: string
}

export default function RecordsView({
  event,
  viewMode,
  setViewMode,
  currentRecords,
  openEditModal,
  deleteRecord,
  className
}: RecordsViewProps) {
  return (
    <section className={cn(
      'w-full mt-8 mb-8',
      className
    )}>
      <div className={cn(
        'flex flex-col gap-2 md:flex-row md:justify-between md:items-center md:gap-0 mb-4'
      )}>
        <h2 className={cn(
          'text-2xl font-bold'
        )}>
          Saved Records
        </h2>
        <div className={cn(
          'flex gap-2'
        )}>
          <button
            className={cn(
              'btn btn-sm',
              viewMode === 'table' ? 'btn-primary' : 'btn-outline'
            )}
            onClick={() => setViewMode('table')}
          >
            <Grid2X2 className={cn(
              'w-4 h-4'
            )} />
            Table View
          </button>
          <button
            className={cn(
              'btn btn-sm',
              viewMode === 'cards' ? 'btn-primary' : 'btn-outline'
            )}
            onClick={() => setViewMode('cards')}
          >
            <WalletCards className={cn(
              'w-4 h-4'
            )} />
            Cards View
          </button>
        </div>
      </div>

      {event.savedRecords.length === 0 ? (
        <p className={cn(
          'text-center text-gray-500'
        )}>
          No records yet. Save your first count!
        </p>
      ) : (
        <>
          {viewMode === 'table' ? (
            <RecordsTable
              currentRecords={currentRecords}
              event={event}
              openEditModal={openEditModal}
              deleteRecord={deleteRecord}
              format={format}
            />
          ) : (
            <RecordsCards
              currentRecords={currentRecords}
              event={event}
              openEditModal={openEditModal}
              deleteRecord={deleteRecord}
              format={format}
            />
          )}
        </>
      )}
    </section>
  )
}
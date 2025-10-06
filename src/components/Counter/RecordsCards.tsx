import { cn } from '../../lib/utils'
import { Edit3, Trash2 } from 'lucide-react'
import type { Event, SavedRecord } from '../../types/types'

interface RecordsCardsProps {
  currentRecords: SavedRecord[]
  event: Event
  openEditModal: (record: SavedRecord) => void
  deleteRecord: (id: string) => void
  format: (date: Date, format: string) => string
  className?: string
}

export default function RecordsCards({
  currentRecords,
  event,
  openEditModal,
  deleteRecord,
  format,
  className
}: RecordsCardsProps) {
  return (
    <div className={cn(
      'grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      className
    )}>
      {currentRecords.map((record) => (
        <div key={record.id} className={cn(
          'card bg-accent shadow-lg'
        )}>
          <div className={cn(
            'card-body'
          )}>
            <h3 className={cn(
              'card-title truncate'
            )}>
              {record.name || 'Unnamed Event'}
            </h3>
            <p className={cn(
              'text-4xl font-bold text-center'
            )}>
              {record.count.toLocaleString()}
            </p>
            <div className={cn(
              'card-actions justify-end mt-2'
            )}>
              <button
                className={cn(
                  'btn btn-sm btn-primary'
                )}
                onClick={() => openEditModal(record)}
              >
                <Edit3 size={16} className={cn(
                  'mr-1'
                )} />
                Edit
              </button>
              <button
                className={cn(
                  'btn btn-sm btn-error'
                )}
                onClick={() => deleteRecord(record.id)}
              >
                <Trash2 size={16} className={cn(
                  'mr-1'
                )} />
                Delete
              </button>
            </div>
            <p className={cn(
              'text-sm text-gray-600 text-end'
            )}>
              {format(new Date(record.timestamp), 'MMM dd, yyyy HH:mm:ss')}
            </p>
            <div className={cn(
              'text-xs text-gray-500 font-mono text-center mt-2 pt-2 border-t border-gray-200'
            )}>
              Event ID: {event.id.slice(0, 8)}...
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
import { cn } from '../../lib/utils'
import { Edit3, Trash2 } from 'lucide-react'
import type { Event, SavedRecord } from '../../types/types'

interface RecordsTableProps {
  currentRecords: SavedRecord[]
  event: Event
  openEditModal: (record: SavedRecord) => void
  deleteRecord: (id: string) => void
  format: (date: Date, format: string) => string
  className?: string
}

export default function RecordsTable({
  currentRecords,
  event,
  openEditModal,
  deleteRecord,
  format,
  className
}: RecordsTableProps) {
  return (
    <div className={cn(
      'overflow-x-auto',
      className
    )}>
      <table className={cn(
        'table table-zebra w-full'
      )}>
        <thead>
          <tr>
            <th className={cn(
              'w-1/4'
            )}>
              Event Name
            </th>
            <th className={cn(
              'w-1/6 text-center'
            )}>
              Count
            </th>
            <th className={cn(
              'w-1/5'
            )}>
              Date
            </th>
            <th className={cn(
              'w-1/4 text-center'
            )}>
              Actions
            </th>
            <th className={cn(
              'w-1/5 text-center'
            )}>
              Event ID
            </th>
          </tr>
        </thead>
        <tbody>
          {currentRecords.map((record) => (
            <tr key={record.id}>
              <td className={cn(
                'font-medium'
              )}>
                {record.name || 'Unnamed Event'}
              </td>
              <td className={cn(
                'text-center text-2xl font-bold'
              )}>
                {record.count.toLocaleString()}
              </td>
              <td className={cn(
                'text-sm text-gray-600'
              )}>
                {format(new Date(record.timestamp), 'MMM dd, yyyy HH:mm')}
              </td>
              <td className={cn(
                'text-center'
              )}>
                <div className={cn(
                  'flex gap-2 justify-center flex-col md:flex-row'
                )}>
                  <button
                    className={cn(
                      'btn btn-sm btn-primary'
                    )}
                    onClick={() => openEditModal(record)}
                  >
                    <Edit3 size={16} />
                    Edit
                  </button>
                  <button
                    className={cn(
                      'btn btn-sm btn-error'
                    )}
                    onClick={() => deleteRecord(record.id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </td>
              <td className={cn(
                'text-center text-xs text-gray-500 font-mono'
              )}>
                {event.id.slice(0, 8)}...
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
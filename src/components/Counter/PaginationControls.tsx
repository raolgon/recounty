import { cn } from '../../lib/utils'
import type { Event } from '../../types/types'

interface PaginationControlsProps {
  currentPage: number
  totalPages: number
  event: Event
  goToPrevPage: () => void
  goToNextPage: () => void
  className?: string
}

export default function PaginationControls({
  currentPage,
  totalPages,
  event,
  goToPrevPage,
  goToNextPage,
  className
}: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null
  }

  return (
    <div className={cn(
      'flex justify-between items-center mt-4',
      className
    )}>
      <button
        className={cn(
          'btn btn-sm',
          currentPage === 1 ? 'btn-disabled' : 'btn-primary'
        )}
        onClick={goToPrevPage}
        disabled={currentPage === 1}
      >
        Previous
      </button>

      <div className={cn(
        'flex items-center gap-2'
      )}>
        <span className={cn(
          'text-sm text-gray-600'
        )}>
          Page {currentPage} of {totalPages}
        </span>
        <span className={cn(
          'text-sm text-gray-500'
        )}>
          ({event.savedRecords.length} total records)
        </span>
      </div>

      <button
        className={cn(
          'btn btn-sm',
          currentPage === totalPages ? 'btn-disabled' : 'btn-primary'
        )}
        onClick={goToNextPage}
        disabled={currentPage === totalPages}
      >
        Next
      </button>
    </div>
  )
}
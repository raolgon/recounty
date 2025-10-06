import { cn } from '../../lib/utils'
import type { SavedRecord } from '../../types/types'

interface EditModalProps {
  isEditModalOpen: boolean
  editingRecord: SavedRecord | null
  nameInputRef: React.RefObject<HTMLInputElement | null>
  countInputRef: React.RefObject<HTMLInputElement | null>
  saveEditedRecord: () => void
  closeEditModal: () => void
  MAX_COUNT: number
  className?: string
}

export default function EditModal({
  isEditModalOpen,
  editingRecord,
  nameInputRef,
  countInputRef,
  saveEditedRecord,
  closeEditModal,
  MAX_COUNT,
  className
}: EditModalProps) {
  return (
    <div className={cn(
      'modal',
      isEditModalOpen ? 'modal-open' : '',
      className
    )}>
      <div className={cn(
        'modal-box'
      )}>
        <h3 className={cn(
          'font-bold text-lg'
        )}>
          Edit Record
        </h3>
        <div className={cn(
          'form-control w-full'
        )}>
          <label className={cn(
            'label'
          )}>
            <span className={cn(
              'label-text'
            )}>
              Event Name
            </span>
          </label>
          <input
            type="text"
            ref={nameInputRef}
            placeholder="Event name"
            className={cn(
              'input input-bordered w-full'
            )}
            maxLength={100}
          />
        </div>
        <div className={cn(
          'form-control w-full mt-4'
        )}>
          <label className={cn(
            'label'
          )}>
            <span className={cn(
              'label-text'
            )}>
              Attendance Count
            </span>
          </label>
          <input
            type="number"
            ref={countInputRef}
            placeholder="Count"
            className={cn(
              'input input-bordered w-full'
            )}
            min="0"
            max={MAX_COUNT}
          />
        </div>
        <div className={cn(
          'modal-action'
        )}>
          <button
            className={cn(
              'btn btn-primary'
            )}
            onClick={saveEditedRecord}
          >
            Save
          </button>
          <button
            className={cn(
              'btn'
            )}
            onClick={closeEditModal}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
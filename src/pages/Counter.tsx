import React, { useState, useEffect, useRef } from 'react'
import { useIndexedDB } from '../hooks/useIndexedDB'
import { useToastNotifications } from '../hooks/useToastNotifications'
import type { Event, SavedRecord } from '../types/types'
import { v4 as uuidv4 } from 'uuid'
import { cn } from '../lib/utils'
import Layout from '../components/Layout'
import CounterCard from '../components/Counter/CounterCard'
import RecordsView from '../components/Counter/RecordsView'
import EditModal from '../components/Counter/EditModal'
import PaginationControls from '../components/Counter/PaginationControls'

const Counter: React.FC = () => {
  // Get current event ID from URL or use default
  // Uses 'default-counter' to maintain data persistence across page refreshes
  // For new events, pass eventId as URL parameter (e.g., ?eventId=new-event-123)
  const urlParams = new URLSearchParams(window.location.search)
  const eventId = urlParams.get('eventId') || 'default-counter'

  const [event, setEvent] = useIndexedDB<Event>(`event-${eventId}`, {
    id: eventId,
    name: '',
    currentCount: 0,
    savedRecords: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }, {
    fallbackToLocalStorage: true,
    onMigration: (migratedKeys) => {
      if (migratedKeys.length > 0) {
        notifyInfo(
          'Data Migrated',
          `Successfully migrated ${migratedKeys.length} event records to more persistent storage.`
        )
      }
    },
    onError: (error) => {
      console.error('IndexedDB error:', error)
      notifyError('Storage Error', 'There was an issue with data storage. Please refresh the page.')
    }
  })

  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false)
  const [editingRecord, setEditingRecord] = useState<SavedRecord | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table')
  const nameInputRef = useRef<HTMLInputElement>(null)
  const countInputRef = useRef<HTMLInputElement>(null)

  // Toast notifications
  const {
    notifyAttendanceSubmitted,
    notifyError,
    notifySaveSuccess,
    notifySaveError,
    notifyDeleteSuccess,
    notifyDeleteError,
    notifyValidationError,
    notifyInfo
  } = useToastNotifications()

  const ITEMS_PER_PAGE_TABLE = 10
  const ITEMS_PER_PAGE_CARDS = 9

  // Pagination logic
  const itemsPerPage = viewMode === 'table' ? ITEMS_PER_PAGE_TABLE : ITEMS_PER_PAGE_CARDS
  const totalPages = Math.ceil(event.savedRecords.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentRecords = event.savedRecords.slice(startIndex, endIndex)

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1)
    }
  }

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1)
    }
  }

  // Reset to first page when records change
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages)
    } else if (event.savedRecords.length === 0) {
      setCurrentPage(1)
    }
  }, [event.savedRecords.length, totalPages, currentPage])

  const MAX_COUNT = 999999999
  const MAX_RECORDS = 50

  const countIncrement = event.currentCount < MAX_COUNT
  const countDecrement = event.currentCount > 0

  const increment = () => {
    if (countIncrement) {
      const newEvent = {
        ...event,
        currentCount: Math.min(event.currentCount + 1, MAX_COUNT),
        updatedAt: new Date().toISOString()
      };
      setEvent(newEvent);
    }
  }

  const decrement = () => {
    if (countDecrement) {
      const newEvent = {
        ...event,
        currentCount: Math.max(event.currentCount - 1, 0),
        updatedAt: new Date().toISOString()
      };
      setEvent(newEvent);
    }
  }

  const resetLiveCounter = () => {
    const newEvent = {
      ...event,
      currentCount: 0,
      updatedAt: new Date().toISOString()
    };
    setEvent(newEvent);
    notifyInfo('Counter Reset', 'Live counter has been reset to 0')
  }

  const updateEventName = (newName: string) => {
    const newEvent = {
      ...event,
      name: newName,
      updatedAt: new Date().toISOString()
    };
    setEvent(newEvent);
  }

  const countSave = event.currentCount > 0 || event.savedRecords.length === 0

  const saveRecord = () => {
    if (!countSave) {
      notifyError('Save Failed', 'No attendance count to save. Please increment the counter first.')
      return
    }

    // Check if we've reached the maximum number of records
    if (event.savedRecords.length >= MAX_RECORDS) {
      notifyError('Storage Limit Reached', `You can only store up to ${MAX_RECORDS} records. Please delete some old records to save new ones.`)
      return
    }

    try {
      const id = uuidv4()
      const timestamp = new Date().toISOString()
      const newRecord: SavedRecord = {
        id,
        name: event.name.trim() || `Event ${event.savedRecords.length + 1}`,
        count: event.currentCount,
        timestamp
      }

      const newEvent = {
        ...event,
        savedRecords: [...event.savedRecords, newRecord],
        currentCount: 0,
        name: '', // Clear the event name after saving
        updatedAt: new Date().toISOString()
      };

      setEvent(newEvent);

      // Show success toast
      notifyAttendanceSubmitted(event.currentCount)
    } catch (error) {
      notifyError('Save Failed', 'Failed to save attendance record. Please try again.')
    }
  }

  const openEditModal = (record: SavedRecord) => {
    setEditingRecord(record)
    setIsEditModalOpen(true)
  }

  const closeEditModal = () => {
    setIsEditModalOpen(false)
    setEditingRecord(null)
    if (nameInputRef.current) nameInputRef.current.value = ''
    if (countInputRef.current) countInputRef.current.value = ''
  }

  const saveEditedRecord = () => {
    if (!editingRecord || !nameInputRef.current || !countInputRef.current) return

    const newName = nameInputRef.current.value.trim()
    const newCountStr = countInputRef.current.value.trim()

    if (newCountStr === '') {
      notifyValidationError('Count', 'Count is required.')
      return
    }

    const newCount = parseInt(newCountStr, 10)
    if (isNaN(newCount) || newCount < 0 || newCount > MAX_COUNT) {
      notifyValidationError('Count', `Count must be a valid number between 0 and ${MAX_COUNT.toLocaleString()}.`)
      return
    }

    if (newName.length > 100) {
      notifyValidationError('Event name', 'Event name must be 100 characters or less.')
      return
    }

    try {
      const newEvent = {
        ...event,
        savedRecords: event.savedRecords.map(r =>
          r.id === editingRecord.id
            ? { ...r, name: newName, count: newCount }
            : r
        ),
        updatedAt: new Date().toISOString()
      };

      setEvent(newEvent);

      notifySaveSuccess('Record')
      closeEditModal()
    } catch (error) {
      notifySaveError('Record')
    }
  }

  const deleteRecord = (id: string) => {
    if (confirm(`Are you sure you want to delete this record? ID: ${id.slice(0, 8)}...`)) {
      try {
        const newEvent = {
          ...event,
          savedRecords: event.savedRecords.filter(r => r.id !== id),
          updatedAt: new Date().toISOString()
        };
        setEvent(newEvent);
        notifyDeleteSuccess('Record')
      } catch (error) {
        notifyDeleteError('Record')
      }
    }
  }

  useEffect(() => {
    if (isEditModalOpen && editingRecord) {
      if (nameInputRef.current) {
        nameInputRef.current.value = editingRecord.name || ''
      }
      if (countInputRef.current) {
        countInputRef.current.value = editingRecord.count.toString()
      }
    }
  }, [isEditModalOpen, editingRecord])

  return (
    <Layout>
      <div className="container mx-auto flex flex-col items-center min-h-screen py-4">
        <CounterCard
          event={event}
          setEvent={setEvent}
          increment={increment}
          decrement={decrement}
          saveRecord={saveRecord}
          resetLiveCounter={resetLiveCounter}
          countIncrement={countIncrement}
          countDecrement={countDecrement}
          countSave={countSave}
          updateEventName={updateEventName}
        />

        {/* Records Counter */}
        {event.savedRecords.length > 0 && (
          <div className="mb-4 text-center">
            <span className={cn(
              'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
              event.savedRecords.length >= MAX_RECORDS * 0.9
                ? 'bg-red-100 text-red-800'
                : event.savedRecords.length >= MAX_RECORDS * 0.8
                ? 'bg-orange-100 text-orange-800'
                : 'bg-blue-100 text-blue-800'
            )}>
              {event.savedRecords.length} / {MAX_RECORDS} records
            </span>
          </div>
        )}

        <RecordsView
          event={event}
          viewMode={viewMode}
          setViewMode={setViewMode}
          currentRecords={currentRecords}
          openEditModal={openEditModal}
          deleteRecord={deleteRecord}
        />

        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          event={event}
          goToPrevPage={goToPrevPage}
          goToNextPage={goToNextPage}
        />
      </div>

      <EditModal
        isEditModalOpen={isEditModalOpen}
        editingRecord={editingRecord}
        nameInputRef={nameInputRef}
        countInputRef={countInputRef}
        saveEditedRecord={saveEditedRecord}
        closeEditModal={closeEditModal}
        MAX_COUNT={MAX_COUNT}
      />
    </Layout>
  )
}

export default Counter
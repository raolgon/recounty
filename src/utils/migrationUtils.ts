import { useToastNotifications } from '../hooks/useToastNotifications'

export interface MigrationResult {
  success: boolean
  migratedKeys: string[]
  errors: string[]
}

export class DataMigrationManager {
  private static instance: DataMigrationManager
  private db: IDBDatabase | null = null

  private constructor() {}

  static getInstance(): DataMigrationManager {
    if (!DataMigrationManager.instance) {
      DataMigrationManager.instance = new DataMigrationManager()
    }
    return DataMigrationManager.instance
  }

  async initDB(): Promise<IDBDatabase> {
    if (this.db) return this.db

    return new Promise((resolve, reject) => {
      const request = indexedDB.open('EventTrackerDB', 1)

      request.onerror = () => reject(new Error('Failed to open IndexedDB'))

      request.onsuccess = () => {
        this.db = request.result
        resolve(request.result)
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        if (!db.objectStoreNames.contains('events')) {
          const eventsStore = db.createObjectStore('events', { keyPath: 'key' })
          eventsStore.createIndex('key', 'key', { unique: true })
        }
      }
    })
  }

  async migrateEventData(
    onProgress?: (current: number, total: number) => void
  ): Promise<MigrationResult> {
    const result: MigrationResult = {
      success: false,
      migratedKeys: [],
      errors: []
    }

    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        result.errors.push('Not in browser environment')
        return result
      }

      const db = await this.initDB()
      const eventKeys: string[] = []

      // Find all event-related keys in localStorage
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i)
        if (key && key.startsWith('event-')) {
          eventKeys.push(key)
        }
      }

      if (eventKeys.length === 0) {
        result.success = true
        return result
      }

      onProgress?.(0, eventKeys.length)

      // Migrate each key
      for (let i = 0; i < eventKeys.length; i++) {
        const key = eventKeys[i]

        try {
          const value = JSON.parse(window.localStorage.getItem(key) || 'null')

          if (value) {
            const transaction = db.transaction(['events'], 'readwrite')
            const store = transaction.objectStore('events')

            await new Promise<void>((resolve, reject) => {
              const request = store.put({ key, value, timestamp: Date.now() })
              request.onsuccess = () => resolve()
              request.onerror = () => reject(new Error(`Failed to store ${key}`))
            })

            result.migratedKeys.push(key)
          }

          onProgress?.(i + 1, eventKeys.length)
        } catch (error) {
          const errorMsg = `Failed to migrate ${key}: ${error instanceof Error ? error.message : 'Unknown error'}`
          result.errors.push(errorMsg)
          console.error(errorMsg, error)
        }
      }

      // Remove migrated data from localStorage if all migrations succeeded
      if (result.errors.length === 0 && result.migratedKeys.length > 0) {
        result.migratedKeys.forEach(key => {
          window.localStorage.removeItem(key)
        })
      }

      result.success = result.errors.length === 0
      return result

    } catch (error) {
      const errorMsg = `Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      result.errors.push(errorMsg)
      console.error(errorMsg, error)
      return result
    }
  }

  async clearOldData(): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      const keysToRemove: string[] = []

      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i)
        if (key && key.startsWith('event-')) {
          keysToRemove.push(key)
        }
      }

      keysToRemove.forEach(key => {
        window.localStorage.removeItem(key)
      })
    }
  }

  isIndexedDBAvailable(): boolean {
    return typeof window !== 'undefined' && 'indexedDB' in window
  }
}

// React hook for migration with notifications
export function useDataMigration() {
  const { showInfo, showSuccess, showError } = useToastNotifications()

  const migrateWithNotifications = async (): Promise<MigrationResult> => {
    const migrationManager = DataMigrationManager.getInstance()

    if (!migrationManager.isIndexedDBAvailable()) {
      showError(
        'Migration Not Available',
        'IndexedDB is not supported in this browser. Data will remain in local storage.'
      )
      return { success: false, migratedKeys: [], errors: ['IndexedDB not available'] }
    }

    showInfo(
      'Data Migration Starting',
      'Migrating your event data to more persistent storage...'
    )

    return new Promise((resolve) => {
      migrationManager.migrateEventData((current, total) => {
        if (current === total && total > 0) {
          // Migration completed
          setTimeout(async () => {
            const result = await migrationManager.migrateEventData()

            if (result.success) {
              showSuccess(
                'Migration Completed',
                `Successfully migrated ${result.migratedKeys.length} event records to IndexedDB.`
              )
            } else {
              showError(
                'Migration Failed',
                `Migrated ${result.migratedKeys.length} records but encountered ${result.errors.length} errors.`
              )
            }

            resolve(result)
          }, 100)
        }
      }).catch((error) => {
        showError(
          'Migration Failed',
          'Failed to migrate data. Your data is safe in local storage.'
        )
        resolve({ success: false, migratedKeys: [], errors: [error.message] })
      })
    })
  }

  return { migrateWithNotifications }
}
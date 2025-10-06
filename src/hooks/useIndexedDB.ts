import { useState, useRef, useCallback } from 'react'

interface UseIndexedDBOptions {
  fallbackToLocalStorage?: boolean
  onMigration?: (migratedKeys: string[]) => void
  onError?: (error: Error) => void
}

export function useIndexedDB<T>(
  key: string,
  initialValue: T,
  options: UseIndexedDBOptions = {}
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const dbRef = useRef<IDBDatabase | null>(null)
  const { fallbackToLocalStorage = true, onMigration: _onMigration, onError: _onError } = options

  // Initialize database
  const initDB = useCallback((): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      if (dbRef.current) {
        resolve(dbRef.current)
        return
      }

      const request = indexedDB.open('EventTrackerDB', 1)

      request.onerror = () => {
        const error = new Error('Failed to open IndexedDB')
        reject(error)
      }

      request.onsuccess = () => {
        dbRef.current = request.result
        resolve(request.result)
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        console.log('Creating/updating IndexedDB schema')

        if (!db.objectStoreNames.contains('events')) {
          const eventsStore = db.createObjectStore('events', { keyPath: 'key' })
          eventsStore.createIndex('key', 'key', { unique: true })
          console.log('Created events object store')
        }
      }
    })
  }, [])

  // Load data from storage
  const loadData = useCallback(async (storageKey: string) => {
    try {
      if (typeof window !== 'undefined' && 'indexedDB' in window) {
        try {
          const db = await initDB()
          const transaction = db.transaction(['events'], 'readonly')
          const store = transaction.objectStore('events')
          const request = store.get(storageKey)

          const data = await new Promise<T>((resolve, reject) => {
            request.onsuccess = () => {
              if (request.result) {
                resolve(request.result.value)
              } else {
                resolve(initialValue)
              }
            }
            request.onerror = () => reject(request.error)
          })

          return { data, usingIndexedDB: true }
        } catch (error) {
          console.warn('IndexedDB failed, falling back to localStorage:', error)
        }
      }

      // Fallback to localStorage
      if (fallbackToLocalStorage) {
        const item = window.localStorage.getItem(storageKey)
        const value = item ? JSON.parse(item) as T : initialValue
        return { data: value, usingIndexedDB: false }
      }

      return { data: initialValue, usingIndexedDB: false }
    } catch (error) {
      console.error('Error loading data:', error)
      return { data: initialValue, usingIndexedDB: false }
    }
  }, [initialValue, initDB, fallbackToLocalStorage])

  // Save data to storage
  const saveData = useCallback(async (storageKey: string, value: T, currentlyUsingIndexedDB: boolean) => {
    try {
      if (currentlyUsingIndexedDB && dbRef.current) {
        const transaction = dbRef.current.transaction(['events'], 'readwrite')
        const store = transaction.objectStore('events')

        await new Promise<void>((resolve, reject) => {
          const request = store.put({ key: storageKey, value, timestamp: Date.now() })
          request.onsuccess = () => resolve()
          request.onerror = () => reject(request.error)
        })
      } else if (fallbackToLocalStorage) {
        window.localStorage.setItem(storageKey, JSON.stringify(value))
      }
    } catch (error) {
      console.error(`Error saving data for key "${storageKey}":`, error)

      if (fallbackToLocalStorage && !currentlyUsingIndexedDB) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(value))
        } catch (localStorageError) {
          console.error(`Error saving to localStorage for key "${storageKey}":`, localStorageError)
        }
      }
    }
  }, [fallbackToLocalStorage])

  // State management with lazy initialization
  const [state, setState] = useState<{
    data: T
    isUsingIndexedDB: boolean
  }>(() => {
    // Synchronous initialization - we'll handle async loading differently
    return {
      data: initialValue,
      isUsingIndexedDB: false
    }
  })

  const initializedRef = useRef(false)

  // Manual async initialization
  if (!initializedRef.current) {
    initializedRef.current = true

    // Load data asynchronously
    loadData(key).then(({ data, usingIndexedDB }) => {
      console.log('Loaded data from storage:', { data, usingIndexedDB, key })
      setState({
        data,
        isUsingIndexedDB: usingIndexedDB
      })
    }).catch((error) => {
      console.error('Failed to initialize data:', error)
      setState(prev => ({
        ...prev,
        data: initialValue
      }))
    })
  }

  // Set value function
  const setValue = useCallback((value: React.SetStateAction<T>) => {
    const valueToStore = value instanceof Function ? value(state.data) : value

    setState(prevState => ({
      ...prevState,
      data: valueToStore
    }))

    // Save to storage asynchronously
    saveData(key, valueToStore, state.isUsingIndexedDB).then(() => {
      console.log('Data saved to storage:', { key, value: valueToStore, usingIndexedDB: state.isUsingIndexedDB })
    }).catch(error => {
      console.error('Failed to save data:', error)
    })
  }, [key, state.data, state.isUsingIndexedDB, saveData])

  return [state.data, setValue]
}
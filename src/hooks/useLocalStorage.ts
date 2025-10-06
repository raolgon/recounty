import { useState, useEffect, useRef } from 'react'

export function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) as T : initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  const prevKeyRef = useRef<string>(key)

  const setValue = (value: React.SetStateAction<T>) => {
    try {
      // Calculate new value
      const valueToStore = value instanceof Function ? value(storedValue) : value

      // Update state first
      setStoredValue(valueToStore)

      // Save to localStorage
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }

  // Only run effect when key changes, not on every value change
  useEffect(() => {
    if (prevKeyRef.current !== key) {
      try {
        window.localStorage.setItem(key, JSON.stringify(storedValue))
        prevKeyRef.current = key
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error)
      }
    }
  }, [key])

  // Separate effect to handle value changes
  useEffect(() => {
    if (prevKeyRef.current === key) {
      try {
        window.localStorage.setItem(key, JSON.stringify(storedValue))
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error)
      }
    }
  }, [storedValue, key])

  return [storedValue, setValue]
}
import { useEffect, useState } from 'react'

// Works like useState, but also saves the value in the browser.
export function useStoredState(key, firstValue) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? firstValue
    } catch {
      return firstValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Saving can fail in some private modes. The page still works.
    }
  }, [key, value])

  return [value, setValue]
}

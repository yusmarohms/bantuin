import { useCallback, useRef, useState } from 'react'

function readStoredValue(key, initialValue) {
  if (typeof window === 'undefined') {
    return { value: initialValue, readError: '' }
  }

  try {
    const storedValue = window.localStorage.getItem(key)
    if (storedValue === null) {
      return { value: initialValue, readError: '' }
    }

    const parsedValue = JSON.parse(storedValue)
    if (!Array.isArray(parsedValue)) {
      throw new TypeError('Stored demo data must be an array.')
    }

    return { value: parsedValue, readError: '' }
  } catch (error) {
    console.error(`Could not read demo data from localStorage key "${key}".`, error)
    return {
      value: initialValue,
      readError:
        'Data demo tersimpan tidak bisa dibaca. Perubahan berikutnya akan mencoba menyimpannya kembali.',
    }
  }
}

function usePersistentDemoState(key, initialValue) {
  const [storedState, setStoredState] = useState(() =>
    readStoredValue(key, initialValue),
  )
  const valueRef = useRef(storedState.value)
  const [storageError, setStorageError] = useState(storedState.readError)

  const setValue = useCallback((nextValue) => {
    const resolvedValue =
      typeof nextValue === 'function' ? nextValue(valueRef.current) : nextValue
    valueRef.current = resolvedValue
    setStoredState({ value: resolvedValue, readError: '' })
    setStorageError('')

    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(key, JSON.stringify(resolvedValue))
    } catch (error) {
      console.error(`Could not save demo data to localStorage key "${key}".`, error)
      setStorageError(
        'Perubahan demo tidak dapat disimpan di browser ini.',
      )
    }
  }, [key])

  return [storedState.value, setValue, storageError]
}

export default usePersistentDemoState

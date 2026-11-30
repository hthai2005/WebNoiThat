import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const CatalogContext = createContext({
  rooms: [],
  roomsStatus: 'loading',
  categories: [],
  categoriesStatus: 'loading',
  refreshRooms: () => {},
})

export function CatalogProvider({ children }) {
  const [rooms, setRooms] = useState([])
  const [roomsStatus, setRoomsStatus] = useState('loading')
  const [categories, setCategories] = useState([])
  const [categoriesStatus, setCategoriesStatus] = useState('loading')

  const refreshRooms = useCallback(() => {
    api
      .get('/api/v1/rooms/')
      .then((res) => {
        setRooms(Array.isArray(res.data) ? res.data : [])
        setRoomsStatus('ready')
      })
      .catch(() => {
        setRoomsStatus('error')
      })
  }, [])

  useEffect(() => {
    let active = true
    api
      .get('/api/v1/rooms/')
      .then((res) => {
        if (!active) return
        setRooms(Array.isArray(res.data) ? res.data : [])
        setRoomsStatus('ready')
      })
      .catch(() => {
        if (active) setRoomsStatus('error')
      })

    api
      .get('/api/v1/categories/')
      .then((res) => {
        if (!active) return
        setCategories(Array.isArray(res.data) ? res.data : [])
        setCategoriesStatus('ready')
      })
      .catch(() => {
        if (active) setCategoriesStatus('error')
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <CatalogContext.Provider value={{ rooms, roomsStatus, categories, categoriesStatus, refreshRooms }}>
      {children}
    </CatalogContext.Provider>
  )
}

export function useRooms() {
  const { rooms, roomsStatus } = useContext(CatalogContext)
  return { rooms, roomsStatus }
}

export function useCatalog() {
  return useContext(CatalogContext)
}

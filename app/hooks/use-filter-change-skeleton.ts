import { useEffect, useRef, useState } from 'react'

/**
 * True from the moment `filterKey` changes until the in-flight refetch that
 * change triggered settles. Lets a filter change render a full skeleton
 * instead of quietly revalidating stale data underneath a spinner — reserved
 * for user-initiated filter changes, not the background polling refetch every
 * health query already does on its own timer (that keeps the lighter
 * spinner+fade treatment).
 */
export function useFilterChangeSkeleton(filterKey: string, isFetching: boolean): boolean {
  const [changing, setChanging] = useState(false)
  const prevKey = useRef(filterKey)

  useEffect(() => {
    if (prevKey.current !== filterKey) {
      prevKey.current = filterKey
      setChanging(true)
    }
  }, [filterKey])

  useEffect(() => {
    if (changing && !isFetching) setChanging(false)
  }, [isFetching, changing])

  return changing
}

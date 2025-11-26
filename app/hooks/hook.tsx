"use client"
import { useState, useEffect, useCallback, useContext, createContext } from 'react'
import { throttle } from "lodash"

export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window === 'undefined' ? 0 : window.innerWidth,
    height: typeof window === 'undefined' ? 0 : window.innerHeight,
  })

  const handleResize = useCallback(throttle(() => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    })
  }, 300), [])

  useEffect(() => {
    window.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [handleResize])

  return windowSize
}

export const WindowSizeContext = createContext<{ width: number; height: number } | undefined>(undefined)

export function useWindowSizeContext() {
  const context = useContext(WindowSizeContext)
  if (context === undefined) {
    throw new Error('useWindowSizeContext 必须在 WindowSizeContext.Provider 中使用')
  }
  return context
}
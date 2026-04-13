"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const CARD_WIDTH = 220
/** Narrower effective width on small screens so ~3 vertical posters fit (<640px). */
const CARD_WIDTH_MOBILE = 100
const GAP = 16
/** Tres columnas en móvil: dos huecos de gap entre las tres tarjetas. */
const THREE_COL_GAPS_PX = 2 * GAP

/** Por debajo: scroll horizontal nativo (swipe + inercia). Por encima: paginación + flechas. */
export const CAROUSEL_SCROLL_MODE_BREAKPOINT = 768

export function computeItemsPerPage(containerWidth: number) {
  if (!containerWidth || containerWidth < 1) return 1

  // Mobile: vertical posters need more columns; 220px/card would cap at 1–2 items.
  if (containerWidth < 640) {
    const dynamic = Math.max(
      1,
      Math.floor((containerWidth + GAP) / (CARD_WIDTH_MOBILE + GAP))
    )
    return Math.min(dynamic, 3)
  }

  const dynamic = Math.max(1, Math.floor((containerWidth + GAP) / (CARD_WIDTH + GAP)))
  if (containerWidth < 1024) return Math.min(dynamic, 3)
  if (containerWidth < 1280) return Math.min(dynamic, 4)
  return Math.min(dynamic, 5)
}

function clampPage(page: number, totalPages: number) {
  if (totalPages <= 1) return 0
  return Math.max(0, Math.min(page, totalPages - 1))
}

interface MovieCarouselProps {
  children: React.ReactNode
  rowKey: string
}

export function MovieCarousel({ children, rowKey }: MovieCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const allItems = useMemo(() => React.Children.toArray(children), [children])
  const [itemsPerPage, setItemsPerPage] = useState(1)
  const [useNativeScroll, setUseNativeScroll] = useState(false)
  const [page, setPage] = useState(0)
  const [animDirection, setAnimDirection] = useState<"next" | "prev" | null>(null)
  const prevNativeScrollRef = useRef(useNativeScroll)
  const totalPages = Math.max(1, Math.ceil(allItems.length / itemsPerPage))

  const start = page * itemsPerPage
  const end = start + itemsPerPage
  const visibleItems = useNativeScroll ? allItems : allItems.slice(start, end)

  // Restore row position for this session (solo modo paginado).
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(`carousel:${rowKey}`)
      if (stored) setPage(Number(stored) || 0)
    } catch {
      // ignore session storage errors
    }
  }, [rowKey])

  useEffect(() => {
    if (useNativeScroll) return
    try {
      sessionStorage.setItem(`carousel:${rowKey}`, String(page))
    } catch {
      // ignore session storage errors
    }
  }, [page, rowKey, useNativeScroll])

  useEffect(() => {
    if (!containerRef.current) return

    const update = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      setItemsPerPage(computeItemsPerPage(w))
      setUseNativeScroll(w < CAROUSEL_SCROLL_MODE_BREAKPOINT)
    }

    const observer = new ResizeObserver(update)
    observer.observe(containerRef.current)
    update()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (useNativeScroll) return
    setPage((current) => clampPage(current, totalPages))
  }, [itemsPerPage, totalPages, useNativeScroll])

  useEffect(() => {
    if (prevNativeScrollRef.current !== useNativeScroll) {
      prevNativeScrollRef.current = useNativeScroll
      setPage(0)
    }
  }, [useNativeScroll])

  const goPrev = () => {
    if (page <= 0) return
    setAnimDirection("prev")
    setPage((p) => Math.max(0, p - 1))
  }

  const goNext = () => {
    if (page >= totalPages - 1) return
    setAnimDirection("next")
    setPage((p) => Math.min(totalPages - 1, p + 1))
  }

  const showArrows = !useNativeScroll
  const showLeftButton = showArrows && page > 0
  const showRightButton = showArrows && page < totalPages - 1

  return (
    <div className="group relative w-full" ref={containerRef}>
      {showLeftButton && (
        <button
          type="button"
          onClick={goPrev}
          className="absolute left-0 top-0 bottom-0 z-40 w-12 sm:w-16 flex items-center justify-center bg-gradient-to-r from-background to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          aria-label="Anterior"
        >
          <div className="h-full w-full flex items-center justify-center hover:bg-black/20 transition-colors">
            <ChevronLeft className="h-10 w-10 text-white" />
          </div>
        </button>
      )}

      <div className="px-4 sm:px-6 lg:px-[calc((100vw-80rem)/2+1.5rem)] pb-4">
        <div
          className={cn(
            "flex w-full min-h-[1px] gap-4 transition-all duration-300 ease-out",
            useNativeScroll
              ? cn(
                  "overflow-x-auto overflow-y-hidden scroll-smooth scrollbar-hide scroll-touch",
                  "snap-x snap-mandatory"
                )
              : "overflow-hidden",
            !useNativeScroll && animDirection === "next" && "animate-[slideinright_260ms_ease]",
            !useNativeScroll && animDirection === "prev" && "animate-[slideinleft_260ms_ease]"
          )}
          onAnimationEnd={() => setAnimDirection(null)}
        >
          {visibleItems.map((item, index) => (
            <div
              key={
                useNativeScroll
                  ? `${rowKey}-scroll-${index}`
                  : `${rowKey}-${start + index}`
              }
              className="shrink-0 snap-start min-w-[1px]"
              style={{
                width: useNativeScroll
                  ? `calc((100% - ${THREE_COL_GAPS_PX}px) / 3)`
                  : `calc((100% - ${(itemsPerPage - 1) * GAP}px) / ${itemsPerPage})`,
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      {showRightButton && (
        <button
          type="button"
          onClick={goNext}
          className="absolute right-0 top-0 bottom-0 z-40 w-12 sm:w-16 flex items-center justify-center bg-gradient-to-l from-background to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          aria-label="Siguiente"
        >
          <div className="h-full w-full flex items-center justify-center hover:bg-black/20 transition-colors">
            <ChevronRight className="h-10 w-10 text-white" />
          </div>
        </button>
      )}

      <style jsx>{`
        @keyframes slideinright {
          from {
            opacity: 0.5;
            transform: translateX(12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideinleft {
          from {
            opacity: 0.5;
            transform: translateX(-12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  )
}

"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { useUIStore } from "@/store/ui-store"
import { Icon } from "@/components/icon"
import { cn } from "@/lib/utils"

export function FloatingChatButton() {
  const setChatOpen = useUIStore((s) => s.setChatOpen)

  return (
    <motion.button
      type="button"
      aria-label="چت آنلاین"
      title="چت با کارشناس"
      onClick={() => setChatOpen(true)}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "fixed z-50 flex size-12 items-center justify-center rounded-full",
        "bg-gradient-to-l from-violet-600 to-purple-600 text-white",
        "shadow-lg shadow-violet-500/30 ring-2 ring-white",
        "bottom-36 left-1/2 -translate-x-1/2",
        "md:bottom-6 md:left-auto md:right-6 md:-translate-x-0",
      )}
    >
      <Icon name="MessageCircle" size={22} />
    </motion.button>
  )
}

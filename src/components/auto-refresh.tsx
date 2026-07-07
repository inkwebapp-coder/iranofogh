"use client"

import * as React from "react"

export function AutoRefresh() {
  React.useEffect(() => {
    const key = "__auto_refreshed"
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    window.location.reload()
  }, [])

  return null
}

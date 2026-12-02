"use client"

import { Component, type ReactNode } from "react"

/**
 * Keeps one section's failure (e.g. its code couldn't be downloaded on a bad connection)
 * from breaking the whole invitation: that section is left out, everything else still shows.
 */
export class SectionBoundary extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error(`Section "${this.props.name}" couldn't be shown:`, error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * import() that tries again when a code chunk fails to download (slow or flaky connection),
 * waiting a little longer each time.
 */
export function retryImport<T>(load: () => Promise<T>, retries = 3, delayMs = 1500): Promise<T> {
  return load().catch((error: unknown) => {
    if (retries <= 0) throw error
    return new Promise<T>((resolve, reject) => {
      window.setTimeout(() => retryImport(load, retries - 1, delayMs * 2).then(resolve, reject), delayMs)
    })
  })
}

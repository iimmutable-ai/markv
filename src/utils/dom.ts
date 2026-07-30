/**
 * Scroll to an element within a container, with smooth scrolling.
 */
export function scrollToElement(
  container: HTMLElement,
  element: HTMLElement,
  offset: number = 80
): void {
  const containerRect = container.getBoundingClientRect()
  const elementRect = element.getBoundingClientRect()
  const relativeTop = elementRect.top - containerRect.top + container.scrollTop

  container.scrollTo({
    top: relativeTop - offset,
    behavior: 'smooth',
  })
}

/**
 * Get all heading elements from a container.
 */
export function getHeadings(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]'))
}

/**
 * Determine which heading is currently in view (for scroll spy).
 */
export function getActiveHeading(
  container: HTMLElement,
  headings: HTMLElement[],
  offset: number = 100
): string | null {
  const scrollTop = container.scrollTop

  for (let i = headings.length - 1; i >= 0; i--) {
    const heading = headings[i]
    if (heading.offsetTop - container.offsetTop <= scrollTop + offset) {
      return heading.id
    }
  }

  return null
}

/**
 * Copy text to clipboard.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const result = document.execCommand('copy')
    document.body.removeChild(textarea)
    return result
  }
}

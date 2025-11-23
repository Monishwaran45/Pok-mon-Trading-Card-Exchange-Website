/**
 * Get optimized image URL from the backend
 * The backend will automatically detect device type and serve optimized images
 */
export function getOptimizedImageUrl(imageKey: string): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  return `${apiUrl}/api/images/optimized/${encodeURIComponent(imageKey)}`
}

/**
 * Generate srcset for responsive images
 */
export function generateSrcSet(imageKey: string, sizes: number[] = [320, 640, 1024, 1920]): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  return sizes
    .map(size => `${apiUrl}/api/images/optimized/${encodeURIComponent(imageKey)}?w=${size} ${size}w`)
    .join(', ')
}

/**
 * Detect if user is on mobile device
 */
export function isMobileDevice(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

/**
 * Get appropriate image sizes based on device
 */
export function getImageSizes(): string {
  if (isMobileDevice()) {
    return '(max-width: 640px) 100vw, 640px'
  }
  return '(max-width: 1024px) 50vw, (max-width: 1920px) 33vw, 25vw'
}

/**
 * Preload critical images with optimization
 */
export function preloadImage(imageKey: string): void {
  const link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'image'
  link.href = getOptimizedImageUrl(imageKey)
  document.head.appendChild(link)
}

/**
 * Lazy load image with intersection observer
 */
export function lazyLoadImage(
  img: HTMLImageElement,
  imageKey: string,
  options?: IntersectionObserverInit
): IntersectionObserver {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        img.src = getOptimizedImageUrl(imageKey)
        observer.unobserve(img)
      }
    })
  }, options || { rootMargin: '50px' })
  
  observer.observe(img)
  return observer
}

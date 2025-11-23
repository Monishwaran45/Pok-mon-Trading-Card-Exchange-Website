import sharp from 'sharp'

export interface ImageOptimizationOptions {
  width?: number
  height?: number
  quality?: number
  format?: 'jpeg' | 'png' | 'webp'
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside'
}

export interface DeviceProfile {
  name: string
  maxWidth: number
  quality: number
  format: 'jpeg' | 'webp'
}

// Device profiles for optimization
export const DEVICE_PROFILES: Record<string, DeviceProfile> = {
  mobile: {
    name: 'mobile',
    maxWidth: 640,
    quality: 75,
    format: 'webp',
  },
  tablet: {
    name: 'tablet',
    maxWidth: 1024,
    quality: 80,
    format: 'webp',
  },
  desktop: {
    name: 'desktop',
    maxWidth: 1920,
    quality: 85,
    format: 'jpeg',
  },
}

/**
 * Detect device type from user agent
 */
export function detectDeviceType(userAgent: string): 'mobile' | 'tablet' | 'desktop' {
  const ua = userAgent.toLowerCase()
  
  // Check for mobile devices
  if (/(android|webos|iphone|ipod|blackberry|iemobile|opera mini)/i.test(ua)) {
    return 'mobile'
  }
  
  // Check for tablets
  if (/(ipad|tablet|playbook|silk)/i.test(ua)) {
    return 'tablet'
  }
  
  return 'desktop'
}

/**
 * Get optimization profile based on device type
 */
export function getOptimizationProfile(userAgent: string): DeviceProfile {
  const deviceType = detectDeviceType(userAgent)
  return DEVICE_PROFILES[deviceType]
}

/**
 * Optimize image based on device profile
 */
export async function optimizeImage(
  imageBuffer: Buffer,
  profile: DeviceProfile,
  options?: Partial<ImageOptimizationOptions>
): Promise<Buffer> {
  const sharpInstance = sharp(imageBuffer)
  
  // Get image metadata
  const metadata = await sharpInstance.metadata()
  
  // Determine target width (don't upscale)
  const targetWidth = options?.width || Math.min(metadata.width || profile.maxWidth, profile.maxWidth)
  
  // Resize image
  sharpInstance.resize({
    width: targetWidth,
    height: options?.height,
    fit: options?.fit || 'inside',
    withoutEnlargement: true,
  })
  
  // Apply format and quality
  const format = options?.format || profile.format
  const quality = options?.quality || profile.quality
  
  switch (format) {
    case 'webp':
      sharpInstance.webp({ quality })
      break
    case 'jpeg':
      sharpInstance.jpeg({ quality, progressive: true })
      break
    case 'png':
      sharpInstance.png({ quality, progressive: true })
      break
  }
  
  return sharpInstance.toBuffer()
}

/**
 * Generate multiple image sizes for responsive images
 */
export async function generateResponsiveImages(
  imageBuffer: Buffer,
  sizes: number[] = [320, 640, 1024, 1920]
): Promise<Map<number, Buffer>> {
  const results = new Map<number, Buffer>()
  
  for (const size of sizes) {
    const optimized = await sharp(imageBuffer)
      .resize({
        width: size,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer()
    
    results.set(size, optimized)
  }
  
  return results
}

/**
 * Calculate file size reduction percentage
 */
export function calculateSizeReduction(originalSize: number, optimizedSize: number): number {
  return Math.round(((originalSize - optimizedSize) / originalSize) * 100)
}

/**
 * Check if image should be optimized based on size
 */
export function shouldOptimize(fileSize: number, threshold: number = 100 * 1024): boolean {
  return fileSize > threshold
}

import { Request, Response } from 'express'
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'
import { optimizeImage, DeviceProfile, shouldOptimize } from '../utils/image-optimization'

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
})

/**
 * Serve optimized image based on device type
 */
export async function serveOptimizedImage(req: Request, res: Response): Promise<void> {
  try {
    const { key } = req.params
    const deviceProfile: DeviceProfile = (req as any).deviceProfile
    
    if (!key) {
      res.status(400).json({ message: 'Image key is required' })
      return
    }
    
    // Get image from S3
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET || '',
      Key: key,
    })
    
    const response = await s3Client.send(command)
    
    if (!response.Body) {
      res.status(404).json({ message: 'Image not found' })
      return
    }
    
    // Convert stream to buffer
    const chunks: Uint8Array[] = []
    for await (const chunk of response.Body as any) {
      chunks.push(chunk)
    }
    const imageBuffer = Buffer.concat(chunks)
    
    // Check if optimization is needed
    const originalSize = imageBuffer.length
    
    if (shouldOptimize(originalSize)) {
      // Optimize image based on device profile
      const optimizedBuffer = await optimizeImage(imageBuffer, deviceProfile)
      
      // Set appropriate content type
      const contentType = deviceProfile.format === 'webp' 
        ? 'image/webp' 
        : `image/${deviceProfile.format}`
      
      res.setHeader('Content-Type', contentType)
      res.setHeader('X-Original-Size', originalSize.toString())
      res.setHeader('X-Optimized-Size', optimizedBuffer.length.toString())
      res.setHeader('X-Device-Profile', deviceProfile.name)
      
      res.send(optimizedBuffer)
    } else {
      // Serve original if already small enough
      res.setHeader('Content-Type', response.ContentType || 'image/jpeg')
      res.setHeader('X-Original-Size', originalSize.toString())
      res.setHeader('X-Optimized', 'false')
      
      res.send(imageBuffer)
    }
  } catch (error) {
    console.error('Error serving optimized image:', error)
    res.status(500).json({ message: 'Failed to serve image' })
  }
}

/**
 * Get image metadata including optimization info
 */
export async function getImageMetadata(req: Request, res: Response): Promise<void> {
  try {
    const { key } = req.params
    const deviceProfile: DeviceProfile = (req as any).deviceProfile
    
    if (!key) {
      res.status(400).json({ message: 'Image key is required' })
      return
    }
    
    // Get image from S3
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET || '',
      Key: key,
    })
    
    const response = await s3Client.send(command)
    
    res.json({
      key,
      contentType: response.ContentType,
      contentLength: response.ContentLength,
      lastModified: response.LastModified,
      deviceProfile: deviceProfile.name,
      optimizationSettings: {
        maxWidth: deviceProfile.maxWidth,
        quality: deviceProfile.quality,
        format: deviceProfile.format,
      },
    })
  } catch (error) {
    console.error('Error getting image metadata:', error)
    res.status(500).json({ message: 'Failed to get image metadata' })
  }
}

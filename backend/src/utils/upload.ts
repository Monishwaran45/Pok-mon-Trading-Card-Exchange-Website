import multer from 'multer'
import path from 'path'
import { Request } from 'express'

// Allowed image formats
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024

// Configure multer storage
const storage = multer.memoryStorage()

// File filter function
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Check file type
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'))
  }
}

// Create multer upload instance
export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter,
})

/**
 * Validate image file
 */
export function validateImageFile(file: Express.Multer.File): {
  valid: boolean
  error?: string
} {
  // Check if file exists
  if (!file) {
    return { valid: false, error: 'No file provided' }
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size exceeds 5MB limit' }
  }

  // Check file type
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.',
    }
  }

  // Check file extension
  const ext = path.extname(file.originalname).toLowerCase()
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp']
  if (!allowedExtensions.includes(ext)) {
    return { valid: false, error: 'Invalid file extension' }
  }

  return { valid: true }
}

/**
 * Generate a unique filename
 */
export function generateUniqueFilename(originalName: string, userId: string): string {
  const ext = path.extname(originalName)
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  return `profile-${userId}-${timestamp}-${random}${ext}`
}

/**
 * Simulate S3 upload (in production, this would upload to actual S3)
 * For now, we'll just return a mock URL
 */
export async function uploadToS3(
  file: Express.Multer.File,
  userId: string
): Promise<string> {
  // Validate file
  const validation = validateImageFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  // Generate unique filename
  const filename = generateUniqueFilename(file.originalname, userId)

  // In production, upload to S3 here
  // For now, return a mock URL
  const mockUrl = `https://pokemon-trading-cards.s3.amazonaws.com/profile-pictures/${filename}`

  return mockUrl
}

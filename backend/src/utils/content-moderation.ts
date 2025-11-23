/**
 * Content moderation utilities for validating user-generated content
 */

// List of inappropriate words/phrases to filter
// In a production app, this would be more comprehensive or use a third-party service
const INAPPROPRIATE_WORDS = [
  'spam',
  'scam',
  'fraud',
  'fake',
  'cheat',
  'hack',
  'steal',
  'idiot',
  'stupid',
  'dumb',
  'hate',
  'kill',
  'die',
  'racist',
  'sexist',
  // Add more as needed
]

/**
 * Check if text contains inappropriate language
 * @param text - The text to validate
 * @returns Object with isValid flag and reason if invalid
 */
export function validateContent(text: string): {
  isValid: boolean
  reason?: string
} {
  if (!text || typeof text !== 'string') {
    return { isValid: false, reason: 'Content is required' }
  }

  const normalizedText = text.toLowerCase().trim()

  // Check for empty content
  if (normalizedText.length === 0) {
    return { isValid: false, reason: 'Content cannot be empty' }
  }

  // Check for inappropriate words
  for (const word of INAPPROPRIATE_WORDS) {
    // Use word boundaries to avoid false positives
    const regex = new RegExp(`\\b${word}\\b`, 'i')
    if (regex.test(normalizedText)) {
      return {
        isValid: false,
        reason: 'Content contains inappropriate language',
      }
    }
  }

  // Check for excessive capitalization (potential spam/shouting)
  const uppercaseRatio = (text.match(/[A-Z]/g) || []).length / text.length
  if (text.length > 10 && uppercaseRatio > 0.7) {
    return {
      isValid: false,
      reason: 'Content contains excessive capitalization',
    }
  }

  // Check for excessive repetition (potential spam)
  const repeatedChars = /(.)\1{4,}/
  if (repeatedChars.test(text)) {
    return {
      isValid: false,
      reason: 'Content contains excessive character repetition',
    }
  }

  // Check for URLs (to prevent spam links)
  const urlPattern = /(https?:\/\/|www\.)/i
  if (urlPattern.test(text)) {
    return {
      isValid: false,
      reason: 'Content cannot contain URLs',
    }
  }

  return { isValid: true }
}

/**
 * Sanitize text by removing potentially harmful content
 * @param text - The text to sanitize
 * @returns Sanitized text
 */
export function sanitizeContent(text: string): string {
  if (!text || typeof text !== 'string') {
    return ''
  }

  // Remove HTML tags
  let sanitized = text.replace(/<[^>]*>/g, '')

  // Remove excessive whitespace
  sanitized = sanitized.replace(/\s+/g, ' ').trim()

  return sanitized
}

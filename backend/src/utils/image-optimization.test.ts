import { describe, it, expect, beforeAll } from 'vitest'
import {
  detectDeviceType,
  getOptimizationProfile,
  calculateSizeReduction,
  shouldOptimize,
  DEVICE_PROFILES,
} from './image-optimization'

// Skip database setup for these tests
beforeAll(() => {
  // No database needed for utility tests
})

describe('Image Optimization Utils', () => {
  describe('detectDeviceType', () => {
    it('should detect mobile devices', () => {
      const mobileUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)'
      expect(detectDeviceType(mobileUA)).toBe('mobile')
    })

    it('should detect Android devices', () => {
      const androidUA = 'Mozilla/5.0 (Linux; Android 10; SM-G973F)'
      expect(detectDeviceType(androidUA)).toBe('mobile')
    })

    it('should detect tablet devices', () => {
      const tabletUA = 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X)'
      expect(detectDeviceType(tabletUA)).toBe('tablet')
    })

    it('should detect desktop devices', () => {
      const desktopUA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      expect(detectDeviceType(desktopUA)).toBe('desktop')
    })
  })

  describe('getOptimizationProfile', () => {
    it('should return mobile profile for mobile devices', () => {
      const mobileUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)'
      const profile = getOptimizationProfile(mobileUA)
      
      expect(profile.name).toBe('mobile')
      expect(profile.maxWidth).toBe(640)
      expect(profile.quality).toBe(75)
      expect(profile.format).toBe('webp')
    })

    it('should return tablet profile for tablet devices', () => {
      const tabletUA = 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X)'
      const profile = getOptimizationProfile(tabletUA)
      
      expect(profile.name).toBe('tablet')
      expect(profile.maxWidth).toBe(1024)
      expect(profile.quality).toBe(80)
    })

    it('should return desktop profile for desktop devices', () => {
      const desktopUA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      const profile = getOptimizationProfile(desktopUA)
      
      expect(profile.name).toBe('desktop')
      expect(profile.maxWidth).toBe(1920)
      expect(profile.quality).toBe(85)
    })
  })

  describe('calculateSizeReduction', () => {
    it('should calculate correct reduction percentage', () => {
      const original = 1000
      const optimized = 500
      const reduction = calculateSizeReduction(original, optimized)
      
      expect(reduction).toBe(50)
    })

    it('should handle zero reduction', () => {
      const original = 1000
      const optimized = 1000
      const reduction = calculateSizeReduction(original, optimized)
      
      expect(reduction).toBe(0)
    })

    it('should handle 100% reduction', () => {
      const original = 1000
      const optimized = 0
      const reduction = calculateSizeReduction(original, optimized)
      
      expect(reduction).toBe(100)
    })
  })

  describe('shouldOptimize', () => {
    it('should return true for files larger than threshold', () => {
      const fileSize = 200 * 1024 // 200KB
      const threshold = 100 * 1024 // 100KB
      
      expect(shouldOptimize(fileSize, threshold)).toBe(true)
    })

    it('should return false for files smaller than threshold', () => {
      const fileSize = 50 * 1024 // 50KB
      const threshold = 100 * 1024 // 100KB
      
      expect(shouldOptimize(fileSize, threshold)).toBe(false)
    })

    it('should use default threshold of 100KB', () => {
      const smallFile = 50 * 1024 // 50KB
      const largeFile = 150 * 1024 // 150KB
      
      expect(shouldOptimize(smallFile)).toBe(false)
      expect(shouldOptimize(largeFile)).toBe(true)
    })
  })

  describe('DEVICE_PROFILES', () => {
    it('should have mobile profile with correct settings', () => {
      expect(DEVICE_PROFILES.mobile).toEqual({
        name: 'mobile',
        maxWidth: 640,
        quality: 75,
        format: 'webp',
      })
    })

    it('should have tablet profile with correct settings', () => {
      expect(DEVICE_PROFILES.tablet).toEqual({
        name: 'tablet',
        maxWidth: 1024,
        quality: 80,
        format: 'webp',
      })
    })

    it('should have desktop profile with correct settings', () => {
      expect(DEVICE_PROFILES.desktop).toEqual({
        name: 'desktop',
        maxWidth: 1920,
        quality: 85,
        format: 'jpeg',
      })
    })
  })
})

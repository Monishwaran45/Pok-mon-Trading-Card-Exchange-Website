import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../controllers/notification.controller'

const router = Router()

// All notification routes require authentication
router.use(authenticate)

// Get all notifications
router.get('/', getNotifications)

// Get unread count
router.get('/unread-count', getUnreadCount)

// Mark all as read
router.put('/mark-all-read', markAllNotificationsAsRead)

// Mark specific notification as read
router.put('/:id/read', markNotificationAsRead)

// Delete notification
router.delete('/:id', deleteNotification)

export default router

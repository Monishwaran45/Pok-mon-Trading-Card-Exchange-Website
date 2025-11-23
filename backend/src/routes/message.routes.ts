import { Router } from 'express'
import {
  getConversations,
  getConversationMessages,
  sendMessage,
  markMessageAsRead,
} from '../controllers/message.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

/**
 * @route   GET /api/messages/conversations
 * @desc    Get user's conversations
 * @access  Private
 */
router.get('/conversations', authenticate, getConversations)

/**
 * @route   GET /api/messages/conversations/:id
 * @desc    Get messages in a conversation
 * @access  Private
 */
router.get('/conversations/:id', authenticate, getConversationMessages)

/**
 * @route   POST /api/messages
 * @desc    Send a message
 * @access  Private
 */
router.post('/', authenticate, sendMessage)

/**
 * @route   PUT /api/messages/:id/read
 * @desc    Mark message as read
 * @access  Private
 */
router.put('/:id/read', authenticate, markMessageAsRead)

export default router

/**
 * @module userRoutes
 * Public user profile and directory routes.
 */

import express from 'express';
import { getPublicUserProfile, listPublicUsers } from '../controllers/userController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Public user profile endpoints
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List public seller directory
 *     tags: [Users]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search by name or username
 *     responses:
 *       200:
 *         description: Paginated list of sellers
 */
router.get('/', listPublicUsers);

/**
 * @swagger
 * /users/{identifier}:
 *   get:
 *     summary: Get public user profile by ID or username
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: identifier
 *         required: true
 *         schema: { type: string }
 *         description: MongoDB ObjectId or username
 *     responses:
 *       200:
 *         description: User profile with recent auctions and reviews
 *       404:
 *         description: User not found
 *       403:
 *         description: Account suspended
 */
router.get('/:identifier', getPublicUserProfile);

export default router;

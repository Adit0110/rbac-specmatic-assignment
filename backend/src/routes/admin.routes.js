const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");


/**
 * @swagger
 * /api/admin/stats:
 *   get:
 *     summary: Get admin dashboard statistics
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 admin:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalUsers:
 *                       type: integer
 *                       example: 150
 *                     totalPosts:
 *                       type: integer
 *                       example: 42
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Unauthorized
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Access denied
 */


router.get("/stats", auth, role(["admin"]), async (req, res) => {
  const pool = require("../db");

  try {
    const usersResult = await pool.query("SELECT COUNT(*) FROM users");
    const postsResult = await pool.query("SELECT COUNT(*) FROM posts");

    res.json({
      admin: {
        id: req.user.id,
      },
      stats: {
        totalUsers: parseInt(usersResult.rows[0].count),
        totalPosts: parseInt(postsResult.rows[0].count),
      },
    });
  } catch (error) {
    console.error("ADMIN STATS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

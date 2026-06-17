const pool = require("../db");

/* ========================= CREATE POST ========================= */
exports.createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.user.id;

    // Validations
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    // Title must have minimum 5 characters
    if (title.length < 5) {
      return res.status(400).json({ message: "Title must be at least 5 characters long" });
    }

    const result = await pool.query(
      `INSERT INTO posts (title, content, user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title, content, userId]
    );

    res.status(201).json({
      message: "Post created successfully",
      post: result.rows[0]
    });

  } catch (error) {
    console.error("CREATE POST ERROR:", error);
    res.status(500).json({ message: "Failed to create post" });
  }
};

/* ========================= GET POSTS (with Author Name) ========================= */
exports.getPosts = async (req, res) => {
  try {
    const userId = req.user.id;

    // JOIN with users table to get author name
    const result = await pool.query(
      `SELECT 
        p.id,
        p.title,
        p.content,
        p.created_at,
        p.updated_at,
        u.first_name || ' ' || u.last_name AS author_name,
        u.email AS author_email
       FROM posts p
       INNER JOIN users u ON p.user_id = u.id
       WHERE p.user_id = $1
       ORDER BY p.created_at DESC`,
      [userId]
    );

    res.json(result.rows);

  } catch (error) {
    console.error("GET POSTS ERROR:", error);
    res.status(500).json({ message: "Failed to get posts" });
  }
};

/* ========================= UPDATE POST ========================= */
exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = req.user.id;

    // Validations
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    if (title.length < 5) {
      return res.status(400).json({ message: "Title must be at least 5 characters long" });
    }

    // Check if post belongs to user
    const checkResult = await pool.query(
      "SELECT * FROM posts WHERE id = $1 AND user_id = $2",
      [id, userId]  // ✅ CORRECT ORDER: id first, userId second
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: "Post not found or unauthorized" });
    }

    const result = await pool.query(
      `UPDATE posts
       SET title = $1, content = $2, updated_at = NOW()
       WHERE id = $3 AND user_id = $4
       RETURNING *`,
      [title, content, id, userId]  // ✅ CORRECT ORDER
    );

    res.json({
      message: "Post updated successfully",
      post: result.rows[0]
    });

  } catch (error) {
    console.error("UPDATE POST ERROR:", error);
    res.status(500).json({ message: "Update failed" });
  }
};

/* ========================= DELETE POST ========================= */
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if post exists and belongs to user
    const checkResult = await pool.query(
      "SELECT * FROM posts WHERE id = $1 AND user_id = $2",
      [id, userId]  // ✅ CORRECT ORDER: id first, userId second
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: "Post not found or unauthorized" });
    }

    await pool.query(
      "DELETE FROM posts WHERE id = $1 AND user_id = $2",
      [id, userId]  // ✅ CORRECT ORDER
    );

    res.json({ message: "Post deleted successfully" });

  } catch (error) {
    console.error("DELETE POST ERROR:", error);
    res.status(500).json({ message: "Delete failed" });
  }
};
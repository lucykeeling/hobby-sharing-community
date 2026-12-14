const getPopularPosts = async (req, res) => {
  try {
    const posts = await Post.aggregate([
      {
        $addFields: {
          likesCount: { $size: { $ifNull: ["$likes", []] } }
        }
      },
      {
        $sort: {
          likesCount: -1
        }
      },
      {
        $limit: 10
      }
    ]);

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve popular posts",
      error: error.message
    });
  }
};

module.exports = {
  getPopularPosts
};


const Post = require("../models/Post");

const getRecentPosts = async (req, res) => {
    try {
        // Calculate the date 48 hours ago
        const fortyEightHoursAgo = new Date(
            Date.now() - 48 * 60 * 60 * 1000
        );

        const posts = await Post.find({
            createdAt: {
                $gte: fortyEightHoursAgo,
                $lte: new Date()
            }
        })
        .sort({ createdAt: -1 })
        .populate("user", "name profilePicture");

        res.status(200).json({
            success: true,
            count: posts.length,
            posts: posts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error retrieving recent posts",
            error: error.message
        });
    }
};

module.exports = {
    getRecentPosts
};

const Post = require('../models/post');

const getRecentPosts = async (req, res) => {
    try {
        const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

        const posts = await Post.find({
            postStatus: 'approved',
            createdAt: {
                $gte: fortyEightHoursAgo,
                $lte: new Date(),
            },
        })
            .sort({ createdAt: -1 })
            .select('-image')
            .populate('creator', 'name')
            .populate('category', 'Category_name');

        res.status(200).json({
            success: true,
            count: posts.length,
            posts,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving recent posts',
            error: error.message,
        });
    }
};

module.exports = { getRecentPosts };

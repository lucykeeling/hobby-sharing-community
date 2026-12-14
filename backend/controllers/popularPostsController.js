const Post = require('../models/post');

const getPopularPosts = async (req, res) => {
    try {
        const posts = await Post.aggregate([
            {
                $match: {
                    postStatus: 'approved',
                },
            },
            {
                $addFields: {
                    likesCount: { $size: { $ifNull: ['$likes', []] } },
                },
            },
            {
                $sort: {
                    likesCount: -1,
                },
            },
            {
                $limit: 10,
            },
        ]);

        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve popular posts',
            error: error.message,
        });
    }
};

module.exports = { getPopularPosts };

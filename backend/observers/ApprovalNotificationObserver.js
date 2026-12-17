const Notification = require('../models/Notification');

class ApprovalNotificationObserver {
    async update(post) {
        return Notification.create({
            recipient: post.creator,
            post: post._id,
            type: 'POST_APPROVED',
            message: `Your post "${post.title}" was approved.`,
        });
    }
}

module.exports = ApprovalNotificationObserver;

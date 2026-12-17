const PostApprovalSubject = require('./PostApprovalSubject');
const ApprovalNotificationObserver = require('./ApprovalNotificationObserver');

const approvalSubject = new PostApprovalSubject();
approvalSubject.subscribe(new ApprovalNotificationObserver());

module.exports = approvalSubject;

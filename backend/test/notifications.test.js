const { expect } = require('chai');
const mongoose = require('mongoose');
const sinon = require('sinon');

const Notification = require('../models/Notification');
const Post = require('../models/post');
const ApprovalNotificationObserver = require('../observers/ApprovalNotificationObserver');
const approvalSubject = require('../observers/approvalSubject');
const { getNotifications, markNotificationRead } = require('../controllers/notificationController');
const { moderatePost } = require('../controllers/postController');

const makeResponse = () => ({
    status: sinon.stub().returnsThis(),
    json: sinon.spy(),
});

describe('HSC notifications - approval observer', () => {
    afterEach(() => sinon.restore());

    it('creates a persistent notification for the post author', async () => {
        const post = {
            _id: new mongoose.Types.ObjectId(),
            creator: new mongoose.Types.ObjectId(),
            title: 'Watercolour basics',
        };
        const createStub = sinon.stub(Notification, 'create').resolves({});

        await new ApprovalNotificationObserver().update(post);

        expect(createStub.calledOnceWith({
            recipient: post.creator,
            post: post._id,
            type: 'POST_APPROVED',
            message: 'Your post "Watercolour basics" was approved.',
        })).to.be.true;
    });
});

describe('HSC notifications - moderation transition', () => {
    afterEach(() => sinon.restore());

    const makePost = (postStatus) => {
        const post = {
            _id: new mongoose.Types.ObjectId(),
            creator: new mongoose.Types.ObjectId(),
            title: 'Watercolour basics',
            postStatus,
            rejectionReason: '',
        };
        post.save = sinon.stub().resolves(post);
        post.toObject = sinon.stub().returns({ ...post });
        return post;
    };

    it('notifies once when a pending post becomes approved', async () => {
        const post = makePost('pending');
        sinon.stub(Post, 'findById').resolves(post);
        const notifyStub = sinon.stub(approvalSubject, 'notify').resolves();
        const res = makeResponse();

        await moderatePost({
            params: { id: post._id.toString() },
            body: { postStatus: 'approved' },
            user: { role: 'Admin' },
        }, res);

        expect(notifyStub.calledOnceWith(post)).to.be.true;
        expect(res.status.calledWith(200)).to.be.true;
    });

    it('does not notify when an approved post is approved again', async () => {
        const post = makePost('approved');
        sinon.stub(Post, 'findById').resolves(post);
        const notifyStub = sinon.stub(approvalSubject, 'notify').resolves();
        const res = makeResponse();

        await moderatePost({
            params: { id: post._id.toString() },
            body: { postStatus: 'approved' },
            user: { role: 'Admin' },
        }, res);

        expect(notifyStub.called).to.be.false;
        expect(res.status.calledWith(200)).to.be.true;
    });
});

describe('HSC notifications - authenticated API', () => {
    afterEach(() => sinon.restore());

    it('returns only the signed-in user notifications newest first', async () => {
        const userId = new mongoose.Types.ObjectId();
        const expected = [{ message: 'Approved' }];
        const query = {
            sort: sinon.stub().returnsThis(),
            populate: sinon.stub().resolves(expected),
        };
        const findStub = sinon.stub(Notification, 'find').returns(query);
        const res = makeResponse();

        await getNotifications({ user: { id: userId } }, res);

        expect(findStub.calledOnceWith({ recipient: userId })).to.be.true;
        expect(query.sort.calledWith({ createdAt: -1 })).to.be.true;
        expect(res.status.calledWith(200)).to.be.true;
        expect(res.json.calledWith(expected)).to.be.true;
    });

    it('cannot mark another user notification as read', async () => {
        const userId = new mongoose.Types.ObjectId();
        const notificationId = new mongoose.Types.ObjectId();
        const updateStub = sinon.stub(Notification, 'findOneAndUpdate').resolves(null);
        const res = makeResponse();

        await markNotificationRead({
            params: { id: notificationId.toString() },
            user: { id: userId },
        }, res);

        expect(updateStub.firstCall.args[0]).to.deep.equal({
            _id: notificationId.toString(),
            recipient: userId,
        });
        expect(res.status.calledWith(404)).to.be.true;
    });
});

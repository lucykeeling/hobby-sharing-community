const { expect } = require('chai');
const sinon = require('sinon');
const Post = require('../models/post');
const { getRecentPosts } = require('../controllers/recentPostsController');

describe('HSC-184: recent posts', () => {
    let res, query, execute;

    beforeEach(() => {
        res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
        sinon.useFakeTimers({ now: Date.UTC(2026, 0, 2, 12), toFake: ['Date'] });
        // Build the real Mongoose query and stub only database execution.
        const original = Post.find;
        sinon.stub(Post, 'find').callsFake((...args) => {
            query = original.apply(Post, args);
            sinon.stub(query, 'exec').callsFake(execute);
            return query;
        });
        execute = sinon.stub();
    });

    afterEach(() => sinon.restore());

    it('requests approved posts within the inclusive 48-hour window, newest first', async () => {
        const posts = [{ title: 'Pottery' }];
        execute.resolves(posts);
        await getRecentPosts({}, res);
        sinon.assert.calledOnceWithExactly(res.status, 200);
        expect(query.getFilter()).to.deep.equal({
            postStatus: 'approved',
            createdAt: {
                $gte: new Date('2025-12-31T12:00:00Z'),
                $lte: new Date('2026-01-02T12:00:00Z'),
            },
        });
        expect(query.getOptions().sort).to.deep.equal({ createdAt: -1 });
        expect(query.getPopulatedPaths()).to.have.members(['creator', 'category']);
        sinon.assert.calledOnceWithExactly(res.json, { success: true, count: 1, posts });
    });

    it('returns an empty result when no posts match', async () => {
        execute.resolves([]);
        await getRecentPosts({}, res);
        sinon.assert.calledOnceWithExactly(res.status, 200);
        sinon.assert.calledOnceWithExactly(res.json, { success: true, count: 0, posts: [] });
    });

    it('returns 500 on database failure', async () => {
        execute.rejects(new Error('Database unavailable'));
        await getRecentPosts({}, res);
        sinon.assert.calledOnceWithExactly(res.status, 500);
        sinon.assert.calledOnceWithMatch(res.json, { message: 'Error retrieving recent posts' });
    });
});

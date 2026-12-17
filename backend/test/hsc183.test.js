const { expect } = require('chai');
const sinon = require('sinon');
const Post = require('../models/post');
const { getPopularPosts } = require('../controllers/popularPostsController');

describe('HSC-183: popular posts', () => {
    let res, query, execute;

    beforeEach(() => {
        res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
        // Build the real Mongoose pipeline and stub only database execution.
        const original = Post.aggregate;
        sinon.stub(Post, 'aggregate').callsFake((...args) => {
            query = original.apply(Post, args);
            sinon.stub(query, 'exec').callsFake(execute);
            return query;
        });
        execute = sinon.stub();
    });

    afterEach(() => sinon.restore());

    it('counts missing likes as zero and requests the ten most liked approved posts', async () => {
        const posts = [{ title: 'Pottery' }];
        execute.resolves(posts);
        await getPopularPosts({}, res);
        sinon.assert.calledOnceWithExactly(res.status, 200);
        expect(query.pipeline()).to.deep.equal([
            { $match: { postStatus: 'approved' } },
            { $addFields: { likesCount: { $size: { $ifNull: ['$likes', []] } } } },
            { $sort: { likesCount: -1 } },
            { $limit: 10 },
        ]);
        sinon.assert.calledOnceWithExactly(res.json, posts);
    });

    it('returns an empty result when no posts match', async () => {
        execute.resolves([]);
        await getPopularPosts({}, res);
        sinon.assert.calledOnceWithExactly(res.status, 200);
        sinon.assert.calledOnceWithExactly(res.json, []);
    });

    it('returns 500 on database failure', async () => {
        execute.rejects(new Error('Database unavailable'));
        await getPopularPosts({}, res);
        sinon.assert.calledOnceWithExactly(res.status, 500);
        sinon.assert.calledOnceWithMatch(res.json, { message: 'Failed to retrieve popular posts' });
    });
});

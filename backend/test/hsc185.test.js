const { expect } = require('chai');
const Tag = require('../models/Tag');

describe('HSC-185: skill level tags', () => {
    for (const category of ['Beginner', 'Intermediate', 'Advanced']) {
        it('accepts ' + category + ' and normalises the hobby name', () => {
            const tag = new Tag({ name: '  Pottery ', category });
            expect(tag.validateSync()).to.be.undefined;
            expect(tag.name).to.equal('pottery');
            expect(tag.category).to.equal(category);
        });
    }

    it('rejects unsupported skill levels', () => {
        const tag = new Tag({ name: 'pottery', category: 'Expert' });
        expect(tag.validateSync().errors.category.kind).to.equal('enum');
    });

    it('rejects a blank hobby name after trimming', () => {
        const tag = new Tag({ name: '  ', category: 'Beginner' });
        expect(tag.validateSync().errors.name.kind).to.equal('required');
    });

    it('currently defaults an omitted level to Beginner', () => {
        expect(new Tag({ name: 'pottery' }).category).to.equal('Beginner');
    });
});

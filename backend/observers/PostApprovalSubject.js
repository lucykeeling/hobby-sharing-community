class PostApprovalSubject {
    constructor() {
        this.observers = [];
    }

    subscribe(observer) {
        this.observers.push(observer);
    }

    async notify(post) {
        await Promise.all(this.observers.map((observer) => observer.update(post)));
    }
}

module.exports = PostApprovalSubject;

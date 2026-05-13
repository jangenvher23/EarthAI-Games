let game;
const self = this;

const PATTERNS = {
    jump: {
        difficulty: 1,
        layout: [
            { type: "platform", x: 0, y: 0, width: 20 },
            { type: "platform", x: 24, y: 0, width: 20 },
            { type: "coin", x: 18, y: 1.5 },
            { type: "coin", x: 20, y: 1.5 },
            { type: "coin", x: 22, y: 1.5 },
            { type: "coin", x: 24, y: 1.5 },
            { type: "coin", x: 26, y: 1.5 },
            { type: "coin", x: 28, y: 1.5 },
            { type: "coin", x: 30, y: 1.5 },
        ],
        tags: [ "jump" ]
    },
    long: {
        difficulty: 1,
        layout: [
            { type: "platform", x: 0, y: 0, width: 50 },
            { type: "coin", x: 0, y: 1.5 },
            { type: "coin", x: 2, y: 1.5 },
            { type: "coin", x: 4, y: 1.5 },
            { type: "coin", x: 6, y: 1.5 },
            { type: "coin", x: 8, y: 2.5 },
            { type: "coin", x: 10, y: 3.5 },
            { type: "coin", x: 12, y: 4.5 },
            { type: "coin", x: 14, y: 3.5 },
            { type: "coin", x: 16, y: 2.5 },
            { type: "coin", x: 18, y: 1.5 },
            { type: "coin", x: 20, y: 1.5 },
            { type: "coin", x: 22, y: 1.5 },
            { type: "coin", x: 24, y: 1.5 },
        ],
        tags: [ "run" ],
    },
    doubleJump: {
        difficulty: 1,
        layout: [
            { type: "platform", x: 0, y: 0, width: 20 },
            { type: "platform", x: 17, y: 0, width: 10 },
            { type: "coin", x: 12, y: 1.5 },
            { type: "coin", x: 14, y: 1.5 },
            { type: "coin", x: 16, y: 1.5 },
            { type: "coin", x: 18, y: 1.5 },
            { type: "coin", x: 20, y: 1.5 },
            { type: "platform", x: 30, y: 0, width: 10 },
        ],
        tags: [ "run" ],
    },
    hill: {
        difficulty: 2,
        layout: [
            { type: "platform", x: 0, y: 0, width: 10 },
            { type: "coin", x: 0, y: 1.5 },
            { type: "coin", x: 2, y: 1.5 },
            { type: "coin", x: 4, y: 2.5 },
            { type: "coin", x: 6, y: 3.5 },
            { type: "platform", x: 10.5, y: 3, width: 5 },
            { type: "coin", x: 8, y: 4.5 },
            { type: "coin", x: 10, y: 4.5 },
            { type: "coin", x: 12, y: 4.5 },
            { type: "platform", x: 20, y: 0, width: 10 },
            { type: "coin", x: 14, y: 3.5 },
            { type: "coin", x: 16, y: 2.5 },
            { type: "coin", x: 18, y: 1.5 },
            { type: "coin", x: 20, y: 1.5 },
        ],
        tags: [ "jump" ],
    },
    ladder: {
        difficulty: 2,
        layout: [
            { type: "platform", x: 0, y: 0, width: 5 },
            { type: "coin", x: -1.5, y: 1.5 },
            { type: "coin", x: 1.5, y: 1.5 },
            { type: "platform", x: 8, y: 1, width: 5 },
            { type: "coin", x: 6.5, y: 2.5 },
            { type: "coin", x: 9.5, y: 2.5 },
            { type: "platform", x: 16, y: 2, width: 5 },
            { type: "coin", x: 14.5, y: 3.5 },
            { type: "coin", x: 17.5, y: 3.5 },
            { type: "platform", x: 24, y: 3, width: 5 },
            { type: "coin", x: 22.5, y: 4.5 },
            { type: "coin", x: 25.5, y: 4.5 },
        ],
        tags: [ "jump" ],
    },
    tripleJump: {
        difficulty: 2,
        layout: [
            { type: "platform", x: 0, y: 0, width: 10 },
            { type: "coin", x: -2, y: 1.5 },
            { type: "coin", x: 0, y: 2.5 },
            { type: "platform", x: 15, y: 0, width: 10 },
            { type: "coin", x: 13, y: 1.5 },
            { type: "coin", x: 15, y: 2.5 },
            { type: "platform", x: 30, y: 0, width: 10 },
            { type: "coin", x: 28, y: 1.5 },
            { type: "coin", x: 30, y: 2.5 },
            { type: "platform", x: 45, y: 0, width: 10 },
            { type: "coin", x: 43, y: 1.5 },
            { type: "coin", x: 45, y: 2.5 },
        ],
        tags: [ "jump" ]
    },
};

this.init = function(_game) {
    game = _game;
    self.erth.store.set("patterns", PATTERNS);
};
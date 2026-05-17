const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 450,
    scene: { preload, create, update },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } }
};
const game = new Phaser.Game(config);
let cueBall, balls = [], cursors, socket, playerTurn = false;

function preload() {
    this.load.image('table', 'assets/table.png');
    this.load.image('ball', 'assets/ball.png');
    this.load.image('cue', 'assets/cue.png');
}

function create() {
    // Table setup
    this.add.image(400, 225, 'table');
    cueBall = this.physics.add.image(400, 225, 'ball').setName('cueBall');

    // Multiplayer sync
    socket = io();
    socket.on('gameState', (state) => {
        balls.forEach(ball => ball.destroy());
        state.balls.forEach(ball => {
            balls.push(this.physics.add.image(ball.x, ball.y, 'ball').setName(ball.name));
        });
    });

    // Controls
    cursors = this.input.keyboard.createCursorKeys();
}

function update() {
    if (playerTurn && cursors.space.isDown) {
        const power = 100;
        this.physics.velocityFromAngle(0, power, cueBall.body.velocity);
        socket.emit('shot', { vx: cueBall.body.velocity.x, vy: cueBall.body.velocity.y });
        playerTurn = false;
    }
}
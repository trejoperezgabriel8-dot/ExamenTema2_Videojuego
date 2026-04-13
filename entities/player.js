export class Player {
    constructor(x, y, walls) {
        this.x = x;
        this.y = y;

        this.walls = walls;

        this.speed = 1;

        this.sprite = new Image();
        this.sprite.src = "assets/player/MIA_WALKspritesheet-jukebox-bg-removed.png";

        this.FRAME_WIDTH = 0;
        this.FRAME_HEIGHT = 0;

        this.width = 0;
        this.height = 0;

        this.frameX = 0;
        this.frameY = 0;
        this.frameCount = 4;
        this.frameSpeed = 12;
        this.frameTimer = 0;

        this.direction = "down";
        this.moving = false;

        this.isHidden = false;

        this.hitbox = {
            offsetX: 0,
            offsetY: 0,
            width: 0,
            height: 0
        };

        this.canMove = true;

        this.keys = {};



        window.addEventListener("keydown", e => {
            this.keys[e.key.toLowerCase()] = true;
        });

        window.addEventListener("keyup", e => {
            this.keys[e.key.toLowerCase()] = false;
        });

        this.sprite.onload = () => {
            this.FRAME_WIDTH = this.sprite.width / 5;
            this.FRAME_HEIGHT = this.sprite.height / 4;

            const scale = 0.2;
            this.width = this.FRAME_WIDTH * scale;
            this.height = this.FRAME_HEIGHT * scale;

            this.hitbox.width = this.width * 0.3;
            this.hitbox.height = this.height * 0.1;
            this.hitbox.offsetX = this.width * 0.1;
            this.hitbox.offsetY = this.height * 0.8;
        };
    }

    getHitbox(x = this.x, y = this.y) {
        return {
            x: x + this.hitbox.offsetX,
            y: y + this.hitbox.offsetY,
            width: this.hitbox.width,
            height: this.hitbox.height
        };
    }

    isColliding(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    move() {
        let nextX = this.x;
        let nextY = this.y;

        this.moving = false;

        if (this.keys["w"]) { nextY -= this.speed; this.direction = "up"; this.moving = true; }
        if (this.keys["s"]) { nextY += this.speed; this.direction = "down"; this.moving = true; }
        if (this.keys["a"]) { nextX -= this.speed; this.direction = "left"; this.moving = true; }
        if (this.keys["d"]) { nextX += this.speed; this.direction = "right"; this.moving = true; }

        let futureX = this.getHitbox(nextX, this.y);
        if (!this.walls.some(w => this.isColliding(futureX, w))) this.x = nextX;

        let futureY = this.getHitbox(this.x, nextY);
        if (!this.walls.some(w => this.isColliding(futureY, w))) this.y = nextY;
    }

    animate() {
        const map = { up:0, down:1, left:2, right:3 };
        this.frameY = map[this.direction];

        if (this.moving) {
            this.frameTimer++;
            if (this.frameTimer >= this.frameSpeed) {
                this.frameX = (this.frameX + 1) % this.frameCount;
                this.frameTimer = 0;
            }
        } else {
            this.frameX = 0;
        }
    }

    update() {

        if (!this.canMove) {
    this.isMoving = false;
    return;
}
        this.move();
        this.animate();

        this.isMoving = false;

if (this.keys["w"] || this.keys["a"] || this.keys["s"] || this.keys["d"]) {
    this.isMoving = true;
}
    }

    draw(ctx) {
        if (!this.width) return;

        if (this.isHidden) ctx.globalAlpha = 0.5;

        ctx.drawImage(
            this.sprite,
            this.frameX * this.FRAME_WIDTH,
            this.frameY * this.FRAME_HEIGHT,
            this.FRAME_WIDTH,
            this.FRAME_HEIGHT,
            this.x,
            this.y,
            this.width,
            this.height
        );

        ctx.globalAlpha = 1;
    }
}
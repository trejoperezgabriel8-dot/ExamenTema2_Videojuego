export class Guard {
    constructor(x, y, walls, canvasWidth, canvasHeight, player) {
        this.x = x;
        this.y = y;

        this.width = 90;
        this.height = 90;

        this.speed = 0.6;
        this.chaseSpeed = 1.2;

        this.walls = walls;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.player = player;

        this.state = "patrol";
        this.target = this.getRandomPoint();

        this.visionRange = 200;
        this.visionAngle = Math.PI / 3;
        this.directionAngle = 0;

        // ======================
        // 🎮 SPRITESHEET
        // ======================
        this.sprite = new Image();
        this.sprite.src = "assets/guards/Fantasma_spriteee.png";

        // 🔥 tamaño REAL del frame
        this.frameWidth = 236;
        this.frameHeight = 236;

        // 🔥 CORRECCIÓN DE RECORTE
        this.cropOffsetY = 5;   // 🔥 ajusta si ves líneas arriba
        this.cropHeight = 186;   // 🔥 elimina basura del sprite

        this.frameX = 0;
        this.frameY = 0;

        this.frameCount = 6;
        this.frameTimer = 0;
        this.frameSpeed = 8;

        this.currentDirection = "down";

        // 👻 transparencia animada
        this.alphaPulse = 0;

        // 🔥 anti-atasco
        this.stuckTimer = 0;

        // 🔥 hitbox
        this.hitbox = {
            offsetX: 25,
            offsetY: 25,
            width: 40,
            height: 40
        };
    }

    // ======================
    getRandomPoint() {
        return {
            x: Math.random() * this.canvasWidth,
            y: Math.random() * this.canvasHeight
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

    // ======================
    // 🔥 LINE OF SIGHT
    // ======================
    hasLineOfSight() {
        const steps = 25;

        const startX = this.x + this.width / 2;
        const startY = this.y + this.height / 2;

        const endX = this.player.x + this.player.width / 2;
        const endY = this.player.y + this.player.height / 2;

        const dx = (endX - startX) / steps;
        const dy = (endY - startY) / steps;

        let testX = startX;
        let testY = startY;

        for (let i = 0; i < steps; i++) {
            const point = { x: testX, y: testY, width: 2, height: 2 };

            if (this.walls.some(w => this.isColliding(point, w))) {
                return false;
            }

            testX += dx;
            testY += dy;
        }

        return true;
    }

    // ======================
    canSeePlayer() {
        if (this.player.isHidden) return false;

        const dx = this.player.x - this.x;
        const dy = this.player.y - this.y;

        const dist = Math.hypot(dx, dy);
        if (dist > this.visionRange) return false;

        const angle = Math.atan2(dy, dx);
        let diff = Math.abs(angle - this.directionAngle);
        if (diff > Math.PI) diff = 2 * Math.PI - diff;

        return diff < this.visionAngle / 2 && this.hasLineOfSight();
    }

    // ======================
    moveTowards(tx, ty, speed) {

        let dx = tx - this.x;
        let dy = ty - this.y;

        let dist = Math.hypot(dx, dy);
        if (dist < 5) return;

        let dirX = dx / dist;
        let dirY = dy / dist;

        this.directionAngle = Math.atan2(dy, dx);

        // 🎮 DIRECCIÓN SPRITE
        if (Math.abs(dx) > Math.abs(dy)) {
            this.currentDirection = dx > 0 ? "right" : "left";
        } else {
            this.currentDirection = dy > 0 ? "down" : "up";
        }

        let nextX = this.x + dirX * speed;
        let nextY = this.y + dirY * speed;

        let collided = false;

        let futureX = this.getHitbox(nextX, this.y);
        if (!this.walls.some(w => this.isColliding(futureX, w))) {
            this.x = nextX;
        } else collided = true;

        let futureY = this.getHitbox(this.x, nextY);
        if (!this.walls.some(w => this.isColliding(futureY, w))) {
            this.y = nextY;
        } else collided = true;

        if (collided) {
            this.stuckTimer++;
            this.directionAngle += Math.PI / 2;

            if (this.stuckTimer > 10) {
                this.target = this.getRandomPoint();
                this.stuckTimer = 0;
            }
        } else {
            this.stuckTimer = 0;
        }
    }

    // ======================
    updateAnimation() {
        this.frameTimer++;

        if (this.frameTimer >= this.frameSpeed) {
            this.frameX = (this.frameX + 1) % this.frameCount;
            this.frameTimer = 0;
        }

        switch (this.currentDirection) {
            case "right": this.frameY = 0; break;
            case "left": this.frameY = 1; break;
            case "down": this.frameY = 2; break;
            case "up": this.frameY = 3; break;
        }
    }

    // ======================
    update() {

        this.alphaPulse += 0.05;

        if (this.canSeePlayer()) {
            this.state = "chase";
        }

        if (this.state === "patrol") {

            let dx = this.target.x - this.x;
            let dy = this.target.y - this.y;

            if (Math.hypot(dx, dy) < 5) {
                this.target = this.getRandomPoint();
            }

            this.moveTowards(this.target.x, this.target.y, this.speed);

        } else {

            this.moveTowards(this.player.x, this.player.y, this.chaseSpeed);

            const dist = Math.hypot(this.player.x - this.x, this.player.y - this.y);
            if (dist > this.visionRange * 1.5) {
                this.state = "patrol";
                this.target = this.getRandomPoint();
            }
        }

        this.updateAnimation();
    }

    // ======================
    draw(ctx) {

        // 👁️ CONO DE VISIÓN
        ctx.fillStyle = "rgba(134,134,134,0.2)";
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + this.height / 2);
        ctx.arc(
            this.x + this.width / 2,
            this.y + this.height / 2,
            this.visionRange,
            this.directionAngle - this.visionAngle / 2,
            this.directionAngle + this.visionAngle / 2
        );
        ctx.fill();

        // 👻 TRANSPARENCIA
        let baseAlpha = this.state === "chase" ? 0.85 : 0.55;
        let pulse = Math.sin(this.alphaPulse) * 0.1;

        ctx.globalAlpha = baseAlpha + pulse;

        // 🎮 SPRITE CON RECORTE PERFECTO
        ctx.drawImage(
            this.sprite,
            this.frameX * this.frameWidth,
            this.frameY * this.frameHeight + this.cropOffsetY,
            this.frameWidth,
            this.cropHeight,
            this.x,
            this.y,
            this.width,
            this.height
        );

        ctx.globalAlpha = 1;
    }
}
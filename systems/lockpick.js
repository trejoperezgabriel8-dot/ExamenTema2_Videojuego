export class Lockpick {
    constructor() {
        this.active = false;
        this.barX = 0;

        this.barSpeed = 5;

        this.successZones = [];
        this.currentZoneIndex = 0; // 🔥 progreso

        this.result = null;
    }

    // ======================
    // INICIAR MINIJUEGO
    // ======================
    start() {
        this.active = true;
        this.barX = 0;
        this.result = null;

        this.generateDifficulty();
    }

    // ======================
    // GENERAR DIFICULTAD
    // ======================
    generateDifficulty() {

        this.successZones = [];
        this.currentZoneIndex = 0;

        const zoneCount = Math.floor(Math.random() * 3) + 1;

        for (let i = 0; i < zoneCount; i++) {

            const width = Math.random() * 60 + 40;
            const x = Math.random() * (400 - width);

            this.successZones.push({ x, width });
        }

        this.barSpeed = Math.random() * 3 + 4;
    }

    // ======================
    // UPDATE
    // ======================
    update() {
        if (!this.active) return;

        this.barX += this.barSpeed;

        if (this.barX > 400) {
            this.barX = 0;
        }
    }

    // ======================
    // CLICK
    // ======================
    click() {
        if (!this.active) return;

        const zone = this.successZones[this.currentZoneIndex];

        // 🎯 SI ACERTA LA ZONA ACTUAL
        if (
            this.barX > zone.x &&
            this.barX < zone.x + zone.width
        ) {

            this.currentZoneIndex++;

            // 🔥 COMPLETÓ TODAS
            if (this.currentZoneIndex >= this.successZones.length) {
                this.result = "success";
                this.active = false;
            }

        } else {
            // ❌ FALLÓ → pierde todo
            this.result = "fail";
            this.active = false;
        }
    }

    // ======================
    // DIBUJO
    // ======================
    draw(ctx) {
        if (!this.active) return;

        // FONDO
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(100, 200, 600, 200);

        // 🔥 DIBUJAR TODAS LAS ZONAS
        this.successZones.forEach((zone, index) => {

            // ✅ completadas
            if (index < this.currentZoneIndex) {
                ctx.fillStyle = "gray";
            }
            // 🎯 actual
            else if (index === this.currentZoneIndex) {
                ctx.fillStyle = "lime";
            }
            // ⏳ pendientes
            else {
                ctx.fillStyle = "green";
            }

            ctx.fillRect(100 + zone.x, 280, zone.width, 40);
        });

        // BARRA
        ctx.fillStyle = "white";
        ctx.fillRect(100 + this.barX, 260, 10, 80);

        // TEXTO PROGRESO
        ctx.fillStyle = "white";
        ctx.font = "20px Arial";
        ctx.fillText(
            `Progreso: ${this.currentZoneIndex}/${this.successZones.length}`,
            300,
            250
        );
    }
}
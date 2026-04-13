import { Player } from "./entities/player.js";
import { Guard } from "./entities/guard.js";
import { Lockpick } from "./systems/lockpick.js";

// ======================
// RESOLUCIÓN BASE
// ======================
const GAME_WIDTH = 1200;
const GAME_HEIGHT = 700;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// ======================
// AUDIO 🎵
// ======================
const bgMusic = new Audio("assets/audio/bg.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.4;

const sfx = new Audio("assets/audio/sfx.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.6;



const stepsSound = new Audio("assets/audio/steps.wav");
stepsSound.loop = true;
stepsSound.volume = 0.5;

const bgVideo = document.createElement("video");
bgVideo.src = "assets/video/FONDO_JUEGO2D.mp4";
bgVideo.loop = true;
bgVideo.muted = true;
bgVideo.play();

window.addEventListener("click", () => {
    bgMusic.play();
}, { once: true });

//Camara


// ======================
// ESTADOS
// ======================
let gameOver = false;
let victory = false;
// SCORE 🧮
// ======================
let score = 0;

// ======================
// IMÁGENES 🖼️
// ======================
const gameOverImage = new Image();
gameOverImage.src = "assets/ui/gameover.jpeg";

const victoryImage = new Image();
victoryImage.src = "assets/ui/victory.jpeg";

// ======================
// COLISIONES (MAPA)
// ======================
const walls = [
    { x: 630, y: 20, width: 500, height: 7 }, //Pared acostada barda de enfrente 1 SE DIBUJAN PAREDES ACOSTADA
    { x: 346, y: 20, width: 268, height: 35 },
    { x: 0, y: 20, width: 200, height: 35 },
    { x: 645, y: 170, width: 200, height: 35 }, //PARED ACOSTADA CUARTO 1 MIRANDO HACÍA ARRIBA
    { x: 645, y: 260, width: 200, height: 50 },
    { x: 645, y: 323, width: 200, height: 10 }, //PARED ACOSTADA DIVIDE CUARTO 1 Y 2 MIRANDO HACÍA ARRIBA cuarto INACCESIBLE
    { x: 638, y: 435, width: 210, height: 40 }, //PARED ALAMCEN ACOSTADA MIRANDO AL PASILLO
    { x: 498, y: 535, width: 350, height: 10 }, //PARED ACOSTADA PASILLO MIRANDO AL PATIO TRASERO 
    { x: 928, y: 535, width: 195, height: 10 },
    { x: 921, y: 325, width: 200, height: 10 }, //PARED DE ARRIBA LAVANDERIA MIRANDO AL LA FUENTE
    { x: 221, y: 535, width: 207, height: 70 }, //PARED ACOSTADA PASILLO SALA MIRANDO AL PATIO TRASERO listaaaaaaa
    { x: 485, y: 535, width: 375, height: 70 }, //listaaaaa
    { x: 917, y: 535, width: 205, height: 70 },
    { x: 917, y: 325, width: 205, height: 85 },
    { x: 0, y: 405, width: 90, height: 80 }, //MEDIA PARED ACOSTADA DE ARRIBA COCHERA MIRANDO A LA COCINA LISTAAAAAAAAA
    { x: 200, y: 405, width: 90, height: 70 }, //PARED BAÑO LISYTAAAAAAAAAAAAA
    { x: 0, y:190, width: 295, height: 120 }, //PARED DE ARRIBA DE LA COCINA MIRANDO A FUERA SALIDA listaaaaaaaa
    { x: 360, y:205, width: 255, height: 100 },
    { x: 378, y:305, width: 57, height: 100 }, //SALA
    { x: 478, y:305, width: 57, height: 100 }, //SALA 2
    { x: 596, y:315, width: 50, height: 90 }, //ÑONRERO
    { x: 48, y:325, width: 147, height: 60 }, //MESA
    { x: 0, y:310, width: 41, height: 96 }, //,UEBLE MESA
    { x: 140, y:494, width: 66, height: 176 }, //CARRO
    { x: 956, y:134, width: 96, height: 106 }, //FUENTE
    { x: 636, y:30, width: 496, height: 66 },
    { x: 0, y: 17, width: 200, height: 10 },
    { x: 0, y: 0, width: 10, height: 900 },
    { x: 0, y: 695, width: 1200, height: 10 },
    { x: 1120, y: 0, width: 10, height: 130 },
    { x: 1120, y: 250, width: 10, height: 500 },
    { x: 1000, y: 330, width: 10, height: 120 },
    { x: 918, y: 330, width: 10, height: 100 }, //Paredes hacía arriba se empiezan a dibujar
    { x: 918, y: 520, width: 10, height: 60 },
    { x: 828, y: 520, width: 10, height: 60 },
    { x: 828, y: 330, width: 10, height: 110 }, //Pared de frente Alamcen Barriles etc
    { x: 625, y: 80, width: 10, height: 360 }, //Pared trasera a la sala
    { x: 615, y: 77, width: 10, height: 380 }, //PARED DE SALA
    { x: 239, y: 347, width: 10, height: 60 },
    { x: 239, y: 192, width: 10, height: 95 },
    { x: 256, y: 192, width: 10, height: 95 }, // Paredes Cocina mirando a sala
    { x: 60, y: 407, width: 10, height: 110 },  //Cochera
    { x: 60, y: 567, width: 10, height: 140 },
    { x: 209, y: 410, width: 26, height: 290 },
    { x: 818, y: 10, width: 10, height: 70 }, //Pared Cuarto 1
    { x: 838, y: 135, width: 10, height: 65 }, //Pared media mirando a la fuente cuarto 1 y 2
    { x: 838, y: 250, width: 10, height: 55 },
    


    { x: 380, y: 210, width: 280, height: 10 }, //PARED DE SALA ARRIBA DIVIDE SALA Y PATIO DE ENFRENMTE LIBREROS
    
];

// ======================
// SOMBRAS
// ======================
const shadows = [
        { x: 361, y: 30, width: 280, height: 80 }, //Pared acostada barda de enfrente 1 SE DIBUJAN PAREDES ACOSTADA LISTA
    
    { x: 665, y: 260, width: 200, height: 90 }, // PASILLO DEL 2 CUARTO LISTO
    { x: 665, y: 323, width: 200, height: 10 }, //PARED ACOSTADA DIVIDE CUARTO 1 Y 2 MIRANDO HACÍA ARRIBA LISTO
    { x: 658, y: 445, width: 210, height: 90 }, //PARED ALAMCEN ACOSTADA MIRANDO AL PASILLO LISTO
    { x: 518, y: 547, width: 350, height: 95 }, //PARED ACOSTADA PASILLO MIRANDO AL PATIO TRASERO LISTA 
    { x: 948, y: 545, width: 195, height: 90 }, //LISTA
    { x: 941, y: 335, width: 200, height: 90 }, //PARED DE ARRIBA LAVANDERIA MIRANDO AL LA FUENTE LOSTOOOO
    { x: 241, y: 545, width: 207, height: 90 }, //PARED ACOSTADA PASILLO SALA MIRANDO AL PATIO TRASERO LOSTPOPP
    { x: 5, y: 415, width: 90, height: 90 }, //MEDIA PARED ACOSTADA DE ARRIBA COCHERA MIRANDO A LA COCINA LISTOOOOOOOO
    { x: 220, y: 415, width: 100, height: 130 }, //SOMBRA BAÑO LISTOOOOOOOOOOO
    { x: 5, y:148, width: 300, height: 50 }, //PARED DE ARRIBA DE LA COCINA MIRANDO A FUERA SALIDA LISTOOOOOO
    { x: 5, y: 20, width: 200, height: 90 }, //BARDA SALIDA LISTOOOOOOOOOOOO
    { x: 0, y: 0, width: 10, height: 900 },
    { x: 0, y: 695, width: 1200, height: 10 },
    { x: 1140, y: 0, width: 10, height: 130 },
    { x: 1140, y: 250, width: 10, height: 500 },
    { x: 1020, y: 330, width: 10, height: 120 },
    { x: 938, y: 330, width: 10, height: 100 }, //Paredes hacía arriba se empiezan a dibujar
    { x: 938, y: 520, width: 10, height: 60 },
    { x: 858, y: 520, width: 10, height: 60 },
    { x: 858, y: 330, width: 10, height: 110 }, //Pared de frente Alamcen Barriles etc
    { x: 655, y: 80, width: 10, height: 360 }, //Pared trasera a la sala
    { x: 635, y: 77, width: 10, height: 380 }, //PARED DE SALA
    { x: 259, y: 347, width: 10, height: 60 },
    { x: 259, y: 192, width: 10, height: 95 },
    { x: 276, y: 192, width: 10, height: 95 }, // Paredes Cocina mirando a sala
    { x: 90, y: 407, width: 10, height: 110 },  //Cochera
    { x: 90, y: 567, width: 10, height: 140 },
    { x: 229, y: 410, width: 26, height: 290 },
    { x: 858, y: 10, width: 10, height: 70 }, //Pared Cuarto 1
    { x: 858, y: 135, width: 10, height: 65 }, //Pared media mirando a la fuente cuarto 1 y 2
    { x: 858, y: 250, width: 10, height: 55 },
];

// ======================
// PUERTAS
// ======================
const doors = [
    { x: 500, y: 300, width: 60, height: 80, open: false, scored: false }, 
    { x: 838, y: 80, width: 50, height: 40, open: false, scored: false }, // Puerta Cuarto 1 SPAWN
    { x: 838, y: 185, width: 50, height: 40, open: false, scored: false }, //Puerta cuarto 2
    { x: 838, y: 364, width: 50, height: 40, open: false, scored: false }, //PUERTA ALAMCEN
    { x: 838, y: 472, width: 50, height: 40, open: false, scored: false }, //PUERTA PASILLO TRAMPA
    { x: 915, y: 472, width: 50, height: 40, open: false, scored: false }, //PUERTA LAVANDERIA
    { x: 634, y: 472, width: 50, height: 40, open: false, scored: false }, //PUERTA CUARTO TRAMPA SALIDA A SALA
    { x: 286, y: 472, width: 50, height: 40, open: false, scored: false }, //PUERTA BAÑO
    { x: 249, y: 288, width: 50, height: 71, open: false, scored: false }, //PUERTA COCINA 
    { x: 99, y: 388, width: 130, height: 71, open: false, scored: false }, //PUERTA GARAGE
    { x: 313, y: 203, width: 70, height: 95, open: false, scored: false }, //PUERTA PRINCIPAL PARA SALIR AL PATIO DELANTERO
    { x: 874, y: 311, width: 47, height: 95, open: false, scored: false }, //PUERTA PASILLO ENTRE ALAMCEN Y LAVANDERIA ENTRADA 
    { x: 881, y: 526, width: 47, height: 65, open: false, scored: false }, //PUERTA PASILLO ENTRE ALMACEN Y LAVANDERIA SALIDA A PATIO 
    { x: 210, y: 3, width: 150, height: 45, open: false, scored: false },
];

// ======================
// SALIDA 
// ======================
const exitZone = { x: 10, y: 550, width: 80, height: 80 };

// ======================
// 🎥 CÁMARA
// ======================
const camera = {
    x: 0,
    y: 0,
    width: canvas.width,
    height: canvas.height,
    zoom: 1.5 // 🔥 MÁS GRANDE = MÁS CERCA (prueba 1.2, 1.5, 2)
};

// ======================
// ENTIDADES
// ======================
const player = new Player(710, 60, walls);

const guards = [
    new Guard(300, 300, walls, GAME_WIDTH, GAME_HEIGHT, player),
    //new Guard(990, 220, walls, GAME_WIDTH, GAME_HEIGHT, player),
    
    new Guard(590, 600, walls, GAME_WIDTH, GAME_HEIGHT, player),
    new Guard(500, 100, walls, GAME_WIDTH, GAME_HEIGHT, player),
];

const lockpick = new Lockpick();

// ======================
// FUNCIONES
// ======================
function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function isNearDoor(player, door) {
    return (
        player.x < door.x + door.width + 20 &&
        player.x + player.width > door.x - 20 &&
        player.y < door.y + door.height + 20 &&
        player.y + player.height > door.y - 20
    );
}

function isInsideShadow(player) {
    return shadows.some(s =>
        player.x < s.x + s.width &&
        player.x + player.width > s.x &&
        player.y < s.y + s.height &&
        player.y + player.height > s.y
    );
}

function checkVictory(player) {
    return isColliding(player, exitZone);
}

// ======================
// DIBUJO
// ======================
function drawWalls() {
    ctx.fillStyle = "#57575700";
    walls.forEach(w => ctx.fillRect(w.x, w.y, w.width, w.height));
}

function drawShadows() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.57)";
    shadows.forEach(s => ctx.fillRect(s.x, s.y, s.width, s.height));
}

function drawDoors() {
    doors.forEach(d => {
        ctx.fillStyle = d.open ? "rgba(0, 255, 0, 0.41)" : "rgba(255, 0, 55, 0.41)";
        ctx.fillRect(d.x, d.y, d.width, d.height);
    });
}

function getColliders() {
    const doorColliders = doors
        .filter(d => !d.open)
        .map(d => ({
            x: d.x,
            y: d.y,
            width: d.width,
            height: d.height
        }));

    return [...walls, ...doorColliders];
}

function drawExit() {
    ctx.fillStyle = "rgba(0, 255, 0, 0.41)";
    ctx.fillRect(exitZone.x, exitZone.y, exitZone.width, exitZone.height);
}

function drawGameOver() {
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.drawImage(
        gameOverImage,
        GAME_WIDTH / 2 - 200,
        GAME_HEIGHT / 2 - 200,
        400,
        300
    );

    ctx.fillStyle = "red";
    ctx.font = "50px Arial";
    ctx.textAlign = "center";
    ctx.fillText("HAS SIDO ATRAPADA", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 150);

    ctx.font = "20px Arial";
    ctx.fillText("Presiona R para reiniciar", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 200);
}

function drawVictory() {
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.drawImage(
        victoryImage,
        GAME_WIDTH / 2 - 200,
        GAME_HEIGHT / 2 - 200,
        400,
        300
    );

    ctx.fillStyle = "white";
    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("¡ESCAPASTE!", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 150);

    ctx.font = "20px Arial";
    ctx.fillText("Presiona R para reiniciar", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 200);
}

function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Score: " + score, 20, 30);
}

// ======================
// INPUT
// ======================
window.addEventListener("keydown", (e) => {

    if ((gameOver || victory) && e.key.toLowerCase() === "r") {
        location.reload();
    }

    if (e.key.toLowerCase() === "e") {
        doors.forEach(d => {
            if (!d.open && isNearDoor(player, d)) {
                lockpick.start();
            }
        });
    }
});

window.addEventListener("click", () => {
    lockpick.click();
});


window.addEventListener("keydown", (e) => {

    if (e.code === "Space") {

        // 🔊 sonido (opcional)
        const bell = new Audio("assets/audio/Rubber Duck Sound Effect.mp3");
        bell.volume = 0.7;
        bell.play();

        // 🔥 ALERTAR A LOS GUARDIAS
        guards.forEach(g => {
            g.hearSound(player.x, player.y);
        });
    }
});
// ======================
// ⏱️ CONTROL DE FPS
// ======================
let lastTime = 0;
const FPS = 60; // puedes cambiarlo a 30, 45, 60
const frameTime = 1000 / FPS;
// ======================
// ======================
// LOOP PRINCIPAL
// ======================
function update(currentTime = 0) {
    const deltaTime = currentTime - lastTime;

if (deltaTime < frameTime) {
    requestAnimationFrame(update);
    return;
}

lastTime = currentTime;
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 💀 GAME OVER
    if (gameOver) {
        stepsSound.pause();
        drawGameOver();
        requestAnimationFrame(update);
        return;
    }

    // 🏁 VICTORIA
    if (victory) {
        stepsSound.pause();
        drawVictory();
        requestAnimationFrame(update);
        return;
    }


    // ======================
    // 🔥 PLAYER (SIEMPRE ACTIVO)
    // ======================
    player.isHidden = isInsideShadow(player);

    // 🔥 bloquear movimiento SOLO en lockpick
    player.canMove = !lockpick.active;

    // 🔥 actualizar colisiones dinámicas
    player.walls = getColliders();

    player.update();
    

    // ======================
    // 👣 PASOS
    // ======================
    if (player.isMoving && !lockpick.active) {
        if (stepsSound.paused) stepsSound.play();
    } else {
        stepsSound.pause();
        stepsSound.currentTime = 0;
    }

    // ======================
    // 🔥 GUARDIAS (NUNCA SE DETIENEN)
    // ======================
    for (let g of guards) {

        // 🔥 colisiones dinámicas (paredes + puertas)
        g.walls = getColliders();

        g.update();
        

        if (isColliding(player.getHitbox(), g)) {
            gameOver = true;
        }
    }

    // ======================
    // LOCKPICK (SOLO UI)
    // ======================
    if (lockpick.active) {
        lockpick.update();
        lockpick.draw(ctx);
    }

    // ======================
    // RESULTADO LOCKPICK
    // ======================
if (lockpick.result === "success") {
    doors.forEach(d => {
        if (isNearDoor(player, d) && !d.open) {
            d.open = true;

            // 🔥 SUMAR SCORE
            if (!d.scored) {
                score += 100; // puedes ajustar el valor
                d.scored = true;
            }
        }
    });
    lockpick.result = null;
}

    if (lockpick.result === "fail") {
        lockpick.result = null;
    }

    // ======================
    // VICTORIA
    // ======================
    if (checkVictory(player)) {
        if (doors.some(d => d.open)) {
            victory = true;
        }
    }

    // ======================
    // 🎥 CÁMARA
    // ======================
    camera.x = player.x + player.width / 2;
    camera.y = player.y + player.height / 2;

    // ======================
    // 🔥 MUNDO (SOLO UNA VEZ)
    // ======================
    
  ctx.save();

// 🔥 aplicar zoom
ctx.scale(camera.zoom, camera.zoom);

// 🔥 mover cámara considerando el zoom
ctx.translate(
    -camera.x + canvas.width / (2 * camera.zoom),
    -camera.y + canvas.height / (2 * camera.zoom)
);
    // 🎥 VIDEO (PRIMERO)
    ctx.drawImage(bgVideo, 0, 0, GAME_WIDTH, GAME_HEIGHT);

    

    drawWalls();
    drawShadows();
    drawDoors();
    drawExit();

    // PLAYER
    player.walls = getColliders();
    player.canMove = !lockpick.active;
    player.isHidden = isInsideShadow(player);
    player.update();
    player.draw(ctx);

    // GUARDS
    for (let g of guards) {
        g.walls = getColliders();
        g.update();
        g.draw(ctx);

        if (isColliding(player.getHitbox(), g)) {
            gameOver = true;
        }
    }

    ctx.restore();
    drawScore();

    // ======================
    // UI (FUERA DE CÁMARA)
    // ======================
    if (lockpick.active) {
        lockpick.update();
        lockpick.draw(ctx);
    }

    requestAnimationFrame(update);
}

update();
const gameWidth = 1200; // фиксированная ширина сцены
const gameHeight = 500; // фиксированная высота

const config = {
  type: Phaser.AUTO,
  width: gameWidth,
  height: gameHeight,
  parent: 'game-container',
  transparent: true,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let player, cursors;
let portals = [];
let inPortal = null;
let hintText;

function preload() {
  // персонаж
  this.load.spritesheet("dude", "https://labs.phaser.io/assets/sprites/dude.png", { frameWidth: 32, frameHeight: 48 });
}

function create() {
  // Игрок в центре сцены
  player = this.physics.add.sprite(gameWidth / 2, gameHeight - 80, "dude");
  player.setScale(3);
  player.setCollideWorldBounds(true);

  // Анимации игрока
  this.anims.create({ key: "left", frames: this.anims.generateFrameNumbers("dude", { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
  this.anims.create({ key: "turn", frames: [{ key: "dude", frame: 4 }], frameRate: 20 });
  this.anims.create({ key: "right", frames: this.anims.generateFrameNumbers("dude", { start: 5, end: 8 }), frameRate: 10, repeat: -1 });
  player.play("turn");


  // Управление
  cursors = this.input.keyboard.createCursorKeys();

  // Левая стрелка
  const arrowLeft = this.add.triangle(0, 0, 50, 0, 0, 25, 50, 50, 0xffffff).setOrigin(0.5);
  arrowLeft.x = 100;
  arrowLeft.y = gameHeight - 80;
  arrowLeft.setInteractive({ cursor: 'pointer' });
  arrowLeft.on('pointerover', () => arrowLeft.setScale(1.5));
  arrowLeft.on('pointerout', () => arrowLeft.setScale(1));
  portals.push({ zone: arrowLeft, url: "psy.html" });


  // Правая стрелка
  const arrowRight = this.add.triangle(0, 0, 0, 0, 50, 25, 0, 50, 0xffffff).setOrigin(0.5);
  arrowRight.x = gameWidth - 100;
  arrowRight.y = gameHeight - 80;
  arrowRight.setInteractive({ cursor: 'pointer' });
  arrowRight.on('pointerover', () => arrowRight.setScale(1.5));
  arrowRight.on('pointerout', () => arrowRight.setScale(1));
  portals.push({ zone: arrowRight, url: "sigma.html" });


  // Подсказка
  hintText = this.add.text(0, 0, "Нажми E", { fontSize: "32px", fill: "#fff", backgroundColor: "rgba(0,0,0,0.5)", padding: { x: 15, y: 8 } })
    .setOrigin(0.5).setVisible(false);

  this.input.keyboard.on("keydown-E", () => {
    if (inPortal) window.location.href = inPortal.url;
  });
}

function update() {
  inPortal = null;
  portals.forEach(p => {
    if (Phaser.Geom.Intersects.RectangleToRectangle(player.getBounds(), p.zone.getBounds())) {
      inPortal = p;
    }
  });

  // игрок всегда внизу
  player.y = gameHeight - 80;

  player.setVelocityX(0);
  if (cursors.left.isDown) {
    player.setVelocityX(-250);
    player.anims.play("left", true);
  } else if (cursors.right.isDown) {
    player.setVelocityX(250);
    player.anims.play("right", true);
  } else {
    player.anims.play("turn");
  }

  if (inPortal) {
    hintText.setVisible(true);
    hintText.setPosition(player.x, player.y - 100);
  } else {
    hintText.setVisible(false);
  }
}

let circles = [];
let popSound;
let explosions = [];

const colors = [
  "#9370db", // 主紫色
  "#b19cd9",
  "#c8a2c8",
  "#d8bfd8",
  "#e6e6fa"
];

// p5.js 預載入函式，確保音效在 setup 前載入
function preload() {
  popSound = loadSound('bubble-pop-06-351337.mp3');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  for (let i = 0; i < 10; i++) {
    let c = {
      x: random(width),
      y: random(height),
      r: random(50, 200),
      color: color(random(colors)),
      alpha: random(100, 255),
      speed: random(1, 3)
    };
    c.color.setAlpha(c.alpha);
    circles.push(c);
  }
}

function draw() {
  background("#d2b48c"); // 淡咖啡色背景
  noStroke();
  for (let c of circles) {
    c.y -= c.speed;
    if (c.y + c.r / 2 < 0) {
      c.y = height + c.r / 2;
    }
    fill(c.color);
    ellipse(c.x, c.y, c.r, c.r);

    // 右上方白色透明方形
    let squareSize = c.r / 6;
    fill(255, 255, 255, 120);
    let angle = -PI / 4;
    let dx = (c.r / 2) * cos(angle) / 2;
    let dy = (c.r / 2) * sin(angle) / 2;
    rectMode(CENTER);
    rect(c.x + dx, c.y + dy, squareSize, squareSize);
    rectMode(CORNER);
  }

  // 更新並顯示所有爆破特效
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].update();
    explosions[i].display();
    if (explosions[i].isFinished()) {
      explosions.splice(i, 1);
    }
  }
}

// 新增滑鼠點擊事件，每次點擊播放音效
function mousePressed() {
  // 檢查是否點擊到泡泡
  for (let i = circles.length - 1; i >= 0; i--) {
    let d = dist(mouseX, mouseY, circles[i].x, circles[i].y);
    if (d < circles[i].r / 2) {
      // 產生爆破特效
      explosions.push(new Explosion(circles[i].x, circles[i].y, 30, color(255, 200, 0)));
      circles.splice(i, 1); // 移除泡泡
      if (popSound && popSound.isLoaded()) popSound.play(); // 播放音效
      break;
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// --- 爆破特效相關的類別定義 ---
class Particle {
  constructor(x, y, particleColor) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D();
    this.vel.mult(random(2, 8));
    this.acc = createVector(0, 0.1);
    this.lifespan = 255;
    this.size = random(2, 8);
    this.color = particleColor;
  }
  update() {
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.lifespan -= random(3, 8);
  }
  display() {
    noStroke();
    let displayColor = this.color;
    displayColor.setAlpha(this.lifespan);
    fill(displayColor);
    ellipse(this.pos.x, this.pos.y, this.size, this.size);
  }
  isFinished() {
    return this.lifespan < 0;
  }
}

class Explosion {
  constructor(x, y, numParticles, explosionColor) {
    this.particles = [];
    for (let i = 0; i < numParticles; i++) {
      this.particles.push(new Particle(x, y, explosionColor));
    }
  }
  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].isFinished()) {
        this.particles.splice(i, 1);
      }
    }
  }
  display() {
    for (let particle of this.particles) {
      particle.display();
    }
  }
  isFinished() {
    return this.particles.length === 0;
  }
}
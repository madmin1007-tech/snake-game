// ===== 贪吃蛇逻辑 =====
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

const GRID = 20;              // 格子大小
const COLS = canvas.width / GRID;
const ROWS = canvas.height / GRID;
const SPEED = 120;            // 毫秒/步

let snake, dir, nextDir, food, score, gameOver, running, timerId;
let best = Number(localStorage.getItem("snake-best")) || 0;
bestEl.textContent = best;

function reset() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  score = 0;
  gameOver = false;
  running = false;
  scoreEl.textContent = "0";
  spawnFood();
  draw();
}

function spawnFood() {
  do {
    food = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

function step() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // 撞墙 / 咬自己 → 结束
  const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
  const hitSelf = snake.some(s => s.x === head.x && s.y === head.y);
  if (hitWall || hitSelf) {
    running = false;
    gameOver = true;
    clearInterval(timerId);
    if (score > best) {
      best = score;
      localStorage.setItem("snake-best", best);
      bestEl.textContent = best;
    }
    drawGameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 食物
  ctx.fillStyle = "#ff6b81";
  ctx.beginPath();
  ctx.arc(food.x * GRID + GRID / 2, food.y * GRID + GRID / 2, GRID / 2 - 3, 0, Math.PI * 2);
  ctx.fill();

  // 蛇身
  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? "#00d9a5" : "#00b894";
    ctx.fillRect(s.x * GRID + 1, s.y * GRID + 1, GRID - 2, GRID - 2);
  });
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 32px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("游戏结束", canvas.width / 2, canvas.height / 2 - 10);
  ctx.font = "16px sans-serif";
  ctx.fillText(`得分 ${score}，按空格或点击按钮重来`, canvas.width / 2, canvas.height / 2 + 24);
}

function start() {
  if (gameOver) reset();
  if (running) return;
  running = true;
  timerId = setInterval(step, SPEED);
}

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  const opposites = (a, b) => a.x + b.x === 0 && a.y + b.y === 0;

  if ((key === "arrowup" || key === "w") && !opposites(dir, { x: 0, y: -1 })) nextDir = { x: 0, y: -1 };
  if ((key === "arrowdown" || key === "s") && !opposites(dir, { x: 0, y: 1 })) nextDir = { x: 0, y: 1 };
  if ((key === "arrowleft" || key === "a") && !opposites(dir, { x: -1, y: 0 })) nextDir = { x: -1, y: 0 };
  if ((key === "arrowright" || key === "d") && !opposites(dir, { x: 1, y: 0 })) nextDir = { x: 1, y: 0 };

  if (e.code === "Space") {
    e.preventDefault();
    if (running) {
      running = false;
      clearInterval(timerId);
    } else {
      start();
    }
  }
});

document.getElementById("restartBtn").addEventListener("click", () => {
  reset();
  start();
});

reset();

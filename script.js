const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");
const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const BLOCK_SIZE = 30; // in pixels

let highScore = localStorage.getItem("highScore") || 0;
highScoreElement.textContent = highScore;
let score = 0;
let time = `00:00`;
const FOOD_POINTS = 10; // Points awarded for eating each food item

const GAME_SPEED = 100; // in milliseconds → 10FPS

const cols = Math.floor(board.clientWidth / BLOCK_SIZE);
const rows = Math.floor(board.clientHeight / BLOCK_SIZE);

let intervalId = null;
let timerIntervalId = null;

// Food object to store the position of the food
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

// Array to store the blocks of the board
const blocks = [];

// Initial position of the snake
const INITIAL_SNAKE_POSITION = [{ x: 1, y: 1 }];
let snake = [...INITIAL_SNAKE_POSITION];

let direction = "right";

// Create the blocks of the board
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

// ============================================================================================================================================
// This function is the main game loop that updates the position of the snake and food, checks for collisions, and updates the score and time. 
// ============================================================================================================================================
function render() {
  let head = null;

  blocks[`${food.x}-${food.y}`].classList.add("food");

  // Update the position of the snake's head based on the current direction
  if (direction === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (direction === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (direction === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  } else if (direction === "up") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  }

  // Check for wall collisions or self-collisions
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    return gameOver();
  }
  if (snake.some((segment) => segment.x === head.x && segment.y === head.y)) {
    return gameOver();
  }

  const ateFood = head.x === food.x && head.y === food.y;

  // If the snake ate food, generate a new food position and update the score
  if (ateFood) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");

    do {
      food = {
        x: Math.floor(Math.random() * rows),
        y: Math.floor(Math.random() * cols),
      };
    } while (
      snake.some((segment) => segment.x === food.x && segment.y === food.y)
    );

    blocks[`${food.x}-${food.y}`].classList.add("food");

    score += FOOD_POINTS;
    scoreElement.textContent = score;

    if (score > highScore) {
      highScore = score;
      highScoreElement.textContent = highScore;
      localStorage.setItem("highScore", highScore);
    }
  }

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });

  
  snake.unshift(head);
  if (!ateFood) {
    snake.pop();
  }

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
}

// Stops game loop when the snake collides with the wall or itself, and displays the game over modal with the final score.
function gameOver() {
    clearInterval(intervalId);
    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
    gameOverModal.querySelector("#final-score").textContent = score;
}

// Start the game & the timer
startButton.addEventListener("click", () => {
  modal.style.display = "none";
  intervalId = setInterval(() => {
    render();
  }, GAME_SPEED);

  timerIntervalId = setInterval(() => {
    let [minutes, seconds] = time.split(":").map(Number);

    if (seconds === 59) {
      minutes++;
      seconds = 0;
    } else {
      seconds++;
    }

    time = `${minutes < 10 ? "0" : ""}${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    timeElement.textContent = time;
  }, 1000);
});

// Restart the game 
restartButton.addEventListener("click", restartGame);

// Restart the game by resetting the snake, food, score, and time, and starting the game loop again
function restartGame() {
  blocks[`${food.x}-${food.y}`].classList.remove("food");
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });
  score = 0;
  time = `00:00`;

  scoreElement.textContent = score;
  timeElement.textContent = time;
  highScoreElement.textContent = highScore;

  modal.style.display = "none";
  direction = "right";
  snake = [...INITIAL_SNAKE_POSITION];
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };
  intervalId = setInterval(() => {
    render();
  }, GAME_SPEED);
}

// Handle keyboard input (Arrow Keys / WASD).
addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();

  if (
    (key === "arrowleft" || key === "a") &&
    (snake.length === 1 || direction !== "right")
  ) {
    direction = "left";
  } else if (
    (key === "arrowright" || key === "d") &&
    (snake.length === 1 || direction !== "left")
  ) {
    direction = "right";
  } else if (
    (key === "arrowup" || key === "w") &&
    (snake.length === 1 || direction !== "down")
  ) {
    direction = "up";
  } else if (
    (key === "arrowdown" || key === "s") &&
    (snake.length === 1 || direction !== "up")
  ) {
    direction = "down";
  }
});
// internal imports
import { SHAPES, clone, rndBag } from './pieces.js';
import { createMatrix, collide, merge, clearLines } from './arena.js';
import { drawMain, drawMini } from './draw.js';

// Get references
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next').getContext('2d');
const holdCanvas = document.getElementById('hold').getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const restartBtn = document.getElementById('restart');

// constants
const COLS = 10;
const ROWS = 20;
const SCALE = 28;

// canvas sizes
canvas.width = COLS * SCALE;
canvas.height = ROWS * SCALE;
nextCanvas.canvas.width = 120;
nextCanvas.canvas.height = 120;
holdCanvas.canvas.width = 120;
holdCanvas.canvas.height = 120;

// state variables
let arena = createMatrix(COLS, ROWS);
let score = 0,
	lines = 0,
	level = 1;
let dropCounter = 0,
	dropInterval = 1000,
	lastTime = 0;
let paused = false,
	gameOver = false;

let nextQueue = [],
	current = null,
	hold = null,
	canHold = true;

// checks for game over
function spawnPiece() {
	if (nextQueue.length < 7) nextQueue = nextQueue.concat(rndBag());
	const type = nextQueue.shift();
	const shape = clone(SHAPES[type]);
	current = { type, shape, x: Math.floor((COLS - shape[0].length) / 2), y: -(shape.length - 1) };
	canHold = true;

	if (collide(arena, current, COLS, ROWS)) gameOver = true;
}

// handle soft drop logic
function playerDrop() {
	if (!current) return;
	current.y++;

	if (collide(arena, current, COLS, ROWS)) {
		current.y--;
		merge(arena, current);
		const cleared = clearLines(arena, COLS);
		if (cleared) {
			const points = [0, 40, 100, 300, 1200];
			score += (points[cleared] || cleared * 100) * level;
			lines += cleared;
			level = Math.floor(lines / 10) + 1;
			dropInterval = Math.max(100, 1000 - (level - 1) * 80);
			scoreEl.textContent = score;
			linesEl.textContent = lines;
			levelEl.textContent = level;
		}
		spawnPiece();
	}

	dropCounter = 0;
}

// handle hard drop (spacebar) logic
function playerHardDrop() {
	if (!current) return;

	while (!collide(arena, current, COLS, ROWS)) current.y++;
	current.y--;
	merge(arena, current);
	const cleared = clearLines(arena, COLS);

	if (cleared) {
		const points = [0, 40, 100, 300, 1200];
		score += (points[cleared] || cleared * 100) * level;
		lines += cleared;
		level = Math.floor(lines / 10) + 1;
		dropInterval = Math.max(100, 1000 - (level - 1) * 80);
		scoreEl.textContent = score;
		linesEl.textContent = lines;
		levelEl.textContent = level;
	}

	spawnPiece();
	dropCounter = 0;
}

// handle left/right movement
function playerMove(dir) {
	if (!current) return;
	current.x += dir;

	if (collide(arena, current, COLS, ROWS)) current.x -= dir;
}

// rotates a matrix 90 degrees clockwise
function rotateMatrix(matrix) {
	const N = matrix.length;
	const res = [];

	for (let i = 0; i < N; i++) res.push(new Array(N).fill(0));
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) res[x][N - 1 - y] = matrix[y][x];

	return res;
}

// handle piece rotation with wall kicks
function playerRotate(dir) {
	if (!current) return;

	const old = clone(current.shape);
	current.shape = rotateMatrix(current.shape);

	if (dir === -1) {
		current.shape = rotateMatrix(current.shape);
		current.shape = rotateMatrix(current.shape);
	}

	const kicks = [0, -1, 1, -2, 2];
	let moved = false;

	for (let i = 0; i < kicks.length; i++) {
		current.x += kicks[i];
		if (!collide(arena, current, COLS, ROWS)) {
			moved = true;
			break;
		}
		current.x -= kicks[i];
	}

	if (!moved) current.shape = old;
}

// handle swapping the current piece
function holdPiece() {
	if (!current || !canHold) return;

	if (!hold) {
		hold = { type: current.type, shape: clone(current.shape) };
		spawnPiece();
	} else {
		const tmp = hold;
		hold = { type: current.type, shape: clone(current.shape) };
		current = {
			type: tmp.type,
			shape: clone(tmp.shape),
			x: Math.floor((COLS - tmp.shape[0].length) / 2),
			y: -(tmp.shape.length - 1),
		};
	}

	canHold = false;
}

// draw main arena, next piece and hold pece
function draw() {
	drawMain(ctx, arena, current, COLS, ROWS, SCALE);
	drawMini(nextCanvas, nextQueue[0] ? SHAPES[nextQueue[0]] : null, 20);
	drawMini(holdCanvas, hold ? SHAPES[hold.type] : null, 20);
}

//  for pause or game over UI
function overlay(text, sub) {
	ctx.fillStyle = 'rgba(0,0,0,0.6)';
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = '#fff';
	ctx.font = 'bold 32px sans-serif';
	ctx.textAlign = 'center';
	ctx.fillText(text, canvas.width / 2, canvas.height / 2);
	ctx.font = '16px sans-serif';
	ctx.fillText(sub, canvas.width / 2, canvas.height / 2 + 30);
}

// game overlays
function update(time = 0) {
	const delta = time - lastTime;
	lastTime = time;

	if (!gameOver && !paused) {
		dropCounter += delta;
		if (dropCounter > dropInterval) playerDrop();
	}

	draw();

	if (gameOver) {
		overlay('GAME OVER', 'Press R or Restart');
		return;
	}

	if (paused) {
		overlay('PAUSED', 'Press P to Resume');
	}

	requestAnimationFrame(update);
}

// reset game state & starts a new game
function reset() {
	arena = createMatrix(COLS, ROWS);
	score = 0;
	lines = 0;
	level = 1;
	dropInterval = 1000;
	gameOver = false;
	paused = false;
	nextQueue = rndBag().concat(rndBag());
	current = null;
	hold = null;
	canHold = true;
	scoreEl.textContent = score;
	linesEl.textContent = lines;
	levelEl.textContent = level;
	spawnPiece();
	lastTime = performance.now();
	requestAnimationFrame(update);
}

// game controls
document.addEventListener('keydown', (e) => {
	if (gameOver) return;
	switch (e.code) {
		case 'ArrowLeft':
			playerMove(-1);
			break;
		case 'ArrowRight':
			playerMove(1);
			break;
		case 'ArrowUp':
			playerRotate(1);
			break;
		case 'KeyZ':
			playerRotate(-1);
			break;
		case 'ArrowDown':
			playerDrop();
			break;
		case 'Space':
			e.preventDefault();
			playerHardDrop();
			break;
		case 'KeyC':
			holdPiece();
			break;
		case 'KeyP':
			paused = !paused;
			break;
		case 'KeyR':
			reset();
			break;
	}
	draw();
});

// restart event handler
restartBtn.addEventListener('click', reset);

reset();

const CELL_FILL = '#d3d3d3';
const CELL_BG = 'rgba(255,255,255,0.03)';

// Draws the main Tetris arena, including the arena grid and the current falling piece.
export function drawMain(ctx, arena, current, COLS, ROWS, SCALE) {
	ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

	// Draw filled cells in the arena
	for (let y = 0; y < ROWS; y++) {
		for (let x = 0; x < COLS; x++) {
			if (arena[y][x]) drawCell(ctx, x, y, SCALE, CELL_FILL);
		}
	}

	// Draw the current falling piece
	if (current) {
		for (let y = 0; y < current.shape.length; y++) {
			for (let x = 0; x < current.shape[y].length; x++) {
				if (current.shape[y][x]) {
					const px = current.x + x;
					const py = current.y + y;
					if (py >= 0) drawCell(ctx, px, py, SCALE, CELL_FILL);
				}
			}
		}
	}

	// Draw subtle grid lines for better visual separation
	ctx.strokeStyle = 'rgba(255,255,255,0.02)';
	for (let x = 0; x <= COLS; x++) {
		ctx.beginPath();
		ctx.moveTo(x * SCALE, 0);
		ctx.lineTo(x * SCALE, ROWS * SCALE);
		ctx.stroke();
	}
	for (let y = 0; y <= ROWS; y++) {
		ctx.beginPath();
		ctx.moveTo(0, y * SCALE);
		ctx.lineTo(COLS * SCALE, y * SCALE);
		ctx.stroke();
	}
}

// Draws a single cell at (x, y) with the given scale and color.
function drawCell(ctx, x, y, SCALE, color) {
	ctx.fillStyle = color;
	ctx.fillRect(x * SCALE + 1, y * SCALE + 1, SCALE - 2, SCALE - 2);
	ctx.strokeStyle = 'rgba(255,255,255,0.06)';
	ctx.strokeRect(x * SCALE + 1, y * SCALE + 1, SCALE - 2, SCALE - 2);
}

// Draws a small preview of a Tetris piece (e.g., for the "next" piece display).
export function drawMini(ctx, shape, SCALE_SMALL) {
	ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	ctx.save();
	ctx.translate(10, 10);

	// If no shape is provided, fill with background and exit
	if (!shape) {
		ctx.fillStyle = CELL_BG;
		ctx.fillRect(0, 0, 100, 100);
		ctx.restore();
		return;
	}

	// Draw each filled cell of the mini piece
	for (let y = 0; y < shape.length; y++) {
		for (let x = 0; x < shape[y].length; x++) {
			if (shape[y][x]) {
				ctx.fillStyle = CELL_FILL;
				ctx.fillRect(x * SCALE_SMALL, y * SCALE_SMALL, SCALE_SMALL - 2, SCALE_SMALL - 2);
				ctx.strokeStyle = 'rgba(255,255,255,0.06)';
				ctx.strokeRect(x * SCALE_SMALL, y * SCALE_SMALL, SCALE_SMALL - 2, SCALE_SMALL - 2);
			}
		}
	}

	ctx.restore();
}

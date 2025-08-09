// 2D tetris arena grid
export function createMatrix(w, h) {
	const m = [];
	for (let y = 0; y < h; y++) m.push(new Array(w).fill(0));

	return m;
}

// collision logic
export function collide(arena, piece, COLS, ROWS) {
	const m = piece.shape;

	for (let y = 0; y < m.length; y++) {
		for (let x = 0; x < m[y].length; x++) {
			if (m[y][x]) {
				const px = piece.x + x;
				const py = piece.y + y;
				if (py < 0) continue;
				if (px < 0 || px >= COLS || py >= ROWS) return true;
				if (arena[py][px]) return true;
			}
		}
	}

	return false;
}

// merge piecess
export function merge(arena, piece) {
	const m = piece.shape;

	for (let y = 0; y < m.length; y++) {
		for (let x = 0; x < m[y].length; x++) {
			if (m[y][x]) {
				const py = piece.y + y;
				const px = piece.x + x;
				if (py >= 0) arena[py][px] = 1;
			}
		}
	}
}

// rows cleered
export function clearLines(arena, COLS) {
	let rowCount = 0;

	for (let y = arena.length - 1; y >= 0; y--) {
		if (arena[y].every((c) => c !== 0)) {
			arena.splice(y, 1);
			arena.unshift(new Array(COLS).fill(0));
			rowCount++;
			y++;
		}
	}

	return rowCount;
}

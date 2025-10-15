// Game constants
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const TOTAL_DOTS = 150;

// Game state
let score = 0;
let lives = 3;
let gameBoard = [];
let pacmanPosition = { x: 1, y: 1 };
let ghosts = [
    { x: 18, y: 18, type: 'red', behavior: 'chase' },      // Red ghost - direct chase
    { x: 18, y: 1, type: 'pink', behavior: 'intercept' },  // Pink ghost - tries to get ahead
    { x: 1, y: 18, type: 'cyan', behavior: 'random' }      // Cyan ghost - semi-random movement
];
let isGameOver = false;

// Initialize the game board
function initializeBoard() {
    const board = document.getElementById('game-board');
    board.style.width = `${GRID_SIZE * CELL_SIZE}px`;
    board.style.height = `${GRID_SIZE * CELL_SIZE}px`;

    // Create the maze layout
    for (let y = 0; y < GRID_SIZE; y++) {
        gameBoard[y] = [];
        for (let x = 0; x < GRID_SIZE; x++) {
            const cell = document.createElement('div');
            // Create walls around the edges and some random walls inside
            if (x === 0 || x === GRID_SIZE - 1 || y === 0 || y === GRID_SIZE - 1 ||
                (Math.random() < 0.2 && x !== 1 && y !== 1 && x !== 18 && y !== 18)) {
                cell.className = 'wall';
                gameBoard[y][x] = 'wall';
            } else {
                cell.className = 'dot';
                gameBoard[y][x] = 'dot';
            }
            board.appendChild(cell);
        }
    }

    // Clear starting position and ghost positions
    gameBoard[pacmanPosition.y][pacmanPosition.x] = 'pacman';
    ghosts.forEach(ghost => {
        gameBoard[ghost.y][ghost.x] = `ghost ${ghost.type}`;
    });
    updateBoard();
}

// Update the game board display
function updateBoard() {
    const cells = document.getElementById('game-board').children;
    let index = 0;
    
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            cells[index].className = gameBoard[y][x];
            index++;
        }
    }

    // Update score and lives
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
}

// Move Pac-Man
function movePacman(dx, dy) {
    if (isGameOver) return;

    const newX = pacmanPosition.x + dx;
    const newY = pacmanPosition.y + dy;

    if (gameBoard[newY][newX] !== 'wall') {
        // If there's a dot, increase score
        if (gameBoard[newY][newX] === 'dot') {
            score += 10;
        }

        // Update old position
        gameBoard[pacmanPosition.y][pacmanPosition.x] = 'empty';
        
        // Update new position
        pacmanPosition = { x: newX, y: newY };
        gameBoard[newY][newX] = 'pacman';

        // Check for collision with ghost
        if (newX === ghostPosition.x && newY === ghostPosition.y) {
            handleGhostCollision();
        }

        updateBoard();
        checkWinCondition();
    }
}

// Move ghosts based on their behavior
function moveGhosts() {
    if (isGameOver) return;

    ghosts.forEach(ghost => {
        // Clear current ghost position
        gameBoard[ghost.y][ghost.x] = 'empty';

        let dx = 0;
        let dy = 0;

        switch (ghost.behavior) {
            case 'chase':
                // Direct chase - moves directly towards Pacman
                dx = Math.sign(pacmanPosition.x - ghost.x);
                dy = Math.sign(pacmanPosition.y - ghost.y);
                break;
            
            case 'intercept':
                // Tries to get ahead of Pacman by targeting 4 spaces in front
                const ahead = predictPacmanPosition(4);
                dx = Math.sign(ahead.x - ghost.x);
                dy = Math.sign(ahead.y - ghost.y);
                break;
            
            case 'random':
                // Semi-random movement with slight bias towards Pacman
                if (Math.random() < 0.75) {
                    dx = Math.sign(pacmanPosition.x - ghost.x);
                    dy = Math.sign(pacmanPosition.y - ghost.y);
                } else {
                    dx = Math.floor(Math.random() * 3) - 1;
                    dy = Math.floor(Math.random() * 3) - 1;
                }
                break;
        }

        // Try horizontal movement first
        if (dx !== 0 && gameBoard[ghost.y][ghost.x + dx] !== 'wall') {
            ghost.x += dx;
        }
        // Try vertical movement if horizontal isn't possible
        else if (dy !== 0 && gameBoard[ghost.y + dy][ghost.x] !== 'wall') {
            ghost.y += dy;
        }

        // Update ghost position and check for collision
        gameBoard[ghost.y][ghost.x] = `ghost ${ghost.type}`;
        if (ghost.x === pacmanPosition.x && ghost.y === pacmanPosition.y) {
            handleGhostCollision();
        }
    });

    updateBoard();
}

// Predict Pacman's future position (used by pink ghost)
function predictPacmanPosition(steps) {
    // Get the last pressed key direction
    const lastKey = document.querySelector('[data-last-key]')?.dataset.lastKey;
    let predictedX = pacmanPosition.x;
    let predictedY = pacmanPosition.y;

    switch (lastKey) {
        case 'ArrowUp':
            predictedY -= steps;
            break;
        case 'ArrowDown':
            predictedY += steps;
            break;
        case 'ArrowLeft':
            predictedX -= steps;
            break;
        case 'ArrowRight':
            predictedX += steps;
            break;
    }

    // Ensure predicted position is within bounds
    predictedX = Math.max(1, Math.min(GRID_SIZE - 2, predictedX));
    predictedY = Math.max(1, Math.min(GRID_SIZE - 2, predictedY));

    return { x: predictedX, y: predictedY };
}

// Handle ghost collision
function handleGhostCollision() {
    lives--;
    if (lives <= 0) {
        gameOver();
    } else {
        // Reset positions
        gameBoard[pacmanPosition.y][pacmanPosition.x] = 'empty';
        ghosts.forEach(ghost => {
            gameBoard[ghost.y][ghost.x] = 'empty';
        });
        
        // Reset Pacman position
        pacmanPosition = { x: 1, y: 1 };
        
        // Reset ghost positions
        ghosts[0] = { ...ghosts[0], x: 18, y: 18 }; // Red ghost
        ghosts[1] = { ...ghosts[1], x: 18, y: 1 };  // Pink ghost
        ghosts[2] = { ...ghosts[2], x: 1, y: 18 };  // Cyan ghost
        
        // Update board with new positions
        gameBoard[pacmanPosition.y][pacmanPosition.x] = 'pacman';
        ghosts.forEach(ghost => {
            gameBoard[ghost.y][ghost.x] = `ghost ${ghost.type}`;
        });
        
        updateBoard();
    }
}

// Check win condition
function checkWinCondition() {
    let remainingDots = 0;
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (gameBoard[y][x] === 'dot') {
                remainingDots++;
            }
        }
    }
    
    if (remainingDots === 0) {
        alert('Congratulations! You won!');
        isGameOver = true;
    }
}

// Game over function
function gameOver() {
    alert('Game Over!');
    isGameOver = true;
}

// Handle keyboard controls
document.addEventListener('keydown', (event) => {
    switch (event.key) {
        case 'ArrowUp':
            movePacman(0, -1);
            break;
        case 'ArrowDown':
            movePacman(0, 1);
            break;
        case 'ArrowLeft':
            movePacman(-1, 0);
            break;
        case 'ArrowRight':
            movePacman(1, 0);
            break;
    }
});

// Start ghost movement
setInterval(moveGhosts, 500);

// Initialize the game
initializeBoard();
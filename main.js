class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.gameMode = 'medium';
        this.scores = { X: 0, O: 0, draws: 0 };
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];
        
        this.initializeGame();
        this.createParticles();
    }

    initializeGame() {
        this.cells = document.querySelectorAll('.cell');
        this.statusMessage = document.getElementById('status-message');
        this.currentTurnDisplay = document.getElementById('current-turn');
        this.difficultySelect = document.getElementById('difficulty');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.resetScoresBtn = document.getElementById('reset-scores-btn');
        this.winningLine = document.getElementById('winning-line');
        
        this.attachEventListeners();
        this.updateDisplay();
    }

    attachEventListeners() {
        this.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });

        this.difficultySelect.addEventListener('change', (e) => {
            this.gameMode = e.target.value;
            this.resetGame();
        });

        this.newGameBtn.addEventListener('click', () => this.resetGame());
        this.resetScoresBtn.addEventListener('click', () => this.resetScores());
    }

    handleCellClick(index) {
        if (this.board[index] !== '' || !this.gameActive) return;

        this.makeMove(index, this.currentPlayer);
        
        if (this.checkGameEnd()) return;

        this.switchPlayer();
        this.updateDisplay();

        // AI move
        if (this.gameMode !== 'human' && this.currentPlayer === 'O' && this.gameActive) {
            setTimeout(() => this.makeAIMove(), 500);
        }
    }

    makeMove(index, player) {
        this.board[index] = player;
        const cell = this.cells[index];
        cell.textContent = player;
        cell.classList.add('filled', player.toLowerCase());
        
        // Add ripple effect
        this.createRipple(cell);
    }

    createRipple(element) {
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.3)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.left = '50%';
        ripple.style.top = '50%';
        ripple.style.width = '100px';
        ripple.style.height = '100px';
        ripple.style.marginLeft = '-50px';
        ripple.style.marginTop = '-50px';
        
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    makeAIMove() {
        if (!this.gameActive) return;

        let move;
        switch (this.gameMode) {
            case 'easy':
                move = this.getRandomMove();
                break;
            case 'medium':
                move = this.getMediumMove();
                break;
            case 'hard':
                move = this.getBestMove();
                break;
        }

        if (move !== -1) {
            this.makeMove(move, 'O');
            if (this.checkGameEnd()) return;
            this.switchPlayer();
            this.updateDisplay();
        }
    }

    getRandomMove() {
        const availableMoves = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(val => val !== null);
        
        return availableMoves.length > 0 
            ? availableMoves[Math.floor(Math.random() * availableMoves.length)]
            : -1;
    }

    getMediumMove() {
        // 70% chance for optimal move, 30% for random
        return Math.random() < 0.7 ? this.getBestMove() : this.getRandomMove();
    }

    getBestMove() {
        let bestScore = -Infinity;
        let bestMove = -1;

        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'O';
                let score = this.minimax(this.board, 0, false);
                this.board[i] = '';
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        return bestMove;
    }

    minimax(board, depth, isMaximizing) {
        const winner = this.checkWinnerOnBoard(board);
        
        if (winner === 'O') return 10 - depth;
        if (winner === 'X') return depth - 10;
        if (!board.includes('')) return 0;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    let score = this.minimax(board, depth + 1, false);
                    board[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    let score = this.minimax(board, depth + 1, true);
                    board[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    checkGameEnd() {
        const winner = this.checkWinner();
        
        if (winner) {
            this.gameActive = false;
            this.highlightWinningCombination(winner.combination);
            
            if (winner.player === 'draw') {
                this.statusMessage.textContent = "It's a Draw!";
                this.statusMessage.className = 'status-message draw';
                this.scores.draws++;
            } else {
                this.statusMessage.textContent = `Player ${winner.player} Wins!`;
                this.statusMessage.className = `status-message winner-${winner.player.toLowerCase()}`;
                this.scores[winner.player]++;
                this.createWinParticles();
            }
            
            this.updateScoreDisplay();
            return true;
        }
        return false;
    }

    checkWinner() {
        for (let combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                return { player: this.board[a], combination };
            }
        }
        
        if (!this.board.includes('')) {
            return { player: 'draw', combination: null };
        }
        
        return null;
    }

    checkWinnerOnBoard(board) {
        for (let combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    }

    highlightWinningCombination(combination) {
        if (!combination) return;
        
        combination.forEach(index => {
            this.cells[index].classList.add('winning');
        });

        this.drawWinningLine(combination);
    }

    drawWinningLine(combination) {
        const [a, b, c] = combination;
        const cellA = this.cells[a].getBoundingClientRect();
        const cellC = this.cells[c].getBoundingClientRect();
        const boardRect = document.getElementById('game-board').getBoundingClientRect();
        
        const startX = cellA.left + cellA.width / 2 - boardRect.left;
        const startY = cellA.top + cellA.height / 2 - boardRect.top;
        const endX = cellC.left + cellC.width / 2 - boardRect.left;
        const endY = cellC.top + cellC.height / 2 - boardRect.top;
        
        const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
        const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;
        
        this.winningLine.style.width = `${length}px`;
        this.winningLine.style.height = '4px';
        this.winningLine.style.left = `${startX}px`;
        this.winningLine.style.top = `${startY}px`;
        this.winningLine.style.transform = `rotate(${angle}deg)`;
        this.winningLine.style.transformOrigin = '0 50%';
        this.winningLine.classList.add('show');
    }

    createWinParticles() {
        const colors = ['#00d4ff', '#ff6b6b', '#4ecdc4'];
        
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.style.position = 'fixed';
                particle.style.width = '6px';
                particle.style.height = '6px';
                particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                particle.style.borderRadius = '50%';
                particle.style.left = Math.random() * window.innerWidth + 'px';
                particle.style.top = Math.random() * window.innerHeight + 'px';
                particle.style.pointerEvents = 'none';
                particle.style.zIndex = '1000';
                particle.style.animation = 'winParticle 2s ease-out forwards';
                
                document.body.appendChild(particle);
                
                setTimeout(() => particle.remove(), 2000);
            }, i * 100);
        }
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    }

    updateDisplay() {
        this.currentTurnDisplay.textContent = `Player ${this.currentPlayer}'s Turn`;
        this.currentTurnDisplay.style.color = this.currentPlayer === 'X' ? '#00d4ff' : '#ff6b6b';
        this.currentTurnDisplay.style.borderColor = this.currentPlayer === 'X' ? '#00d4ff' : '#ff6b6b';
    }

    updateScoreDisplay() {
        document.getElementById('x-score').textContent = this.scores.X;
        document.getElementById('o-score').textContent = this.scores.O;
        document.getElementById('draw-score').textContent = this.scores.draws;
    }

    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });
        
        this.statusMessage.textContent = '';
        this.statusMessage.className = 'status-message';
        this.winningLine.classList.remove('show');
        
        this.updateDisplay();
    }

    resetScores() {
        this.scores = { X: 0, O: 0, draws: 0 };
        this.updateScoreDisplay();
    }

    createParticles() {
        const particlesContainer = document.getElementById('particles-container');
        
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
            
            particlesContainer.appendChild(particle);
        }
    }
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes winParticle {
        0% {
            transform: translateY(0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translateY(-200px) scale(0);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});
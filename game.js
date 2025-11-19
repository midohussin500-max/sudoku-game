// Advanced Sudoku game logic with user support
class AdvancedSudokuGame {
    constructor(user) {
        this.user = user;
        this.board = [];
        this.solution = [];
        this.initialBoard = [];
        this.notes = Array(9).fill().map(() => Array(9).fill().map(() => []));
        this.selectedCell = null;
        this.timer = null;
        this.seconds = 0;
        this.mistakes = 0;
        this.maxMistakes = 3;
        this.hints = 3;
        this.isGameActive = false;
        this.isNotesMode = false;
        this.currentLevel = 1;
        this.moveHistory = [];
        this.redoHistory = [];
        this.lastMove = null;
        this.storage = new GameStorage(user.id);
        this.isPlaying = false;
    }
    
    init() {
        console.log('Initializing Sudoku game for user:', this.user.name);
        this.createBoard();
        this.startTimer();
        this.setupNotesPanel();
        this.loadLevelProgress();
        console.log('Sudoku game initialized');
    }
    
    loadLevelProgress() {
        const stats = this.storage.getStatistics();
        this.currentLevel = stats.currentLevel || 1;
        this.updateLevelDisplay();
    }
    
    selectLevel(level) {
        if (!this.canPlayLevel(level)) {
            this.showMessage(`You must complete level ${level - 1} first!`, 'error');
            return;
        }
        
        this.currentLevel = level;
        this.updateLevelDisplay();
        this.showMessage(`Level ${level} selected. Click "Start Level" to begin.`, 'info');
    }
    
    navigateLevel(direction) {
        const stats = this.storage.getStatistics();
        const highestUnlockedLevel = stats.highestUnlockedLevel || 1;
        let newLevel = this.currentLevel + direction;
        
        newLevel = Math.max(1, Math.min(newLevel, highestUnlockedLevel));
        
        if (newLevel !== this.currentLevel) {
            this.currentLevel = newLevel;
            this.updateLevelDisplay();
        }
    }
    
    startCurrentLevel() {
        if (!this.canPlayLevel(this.currentLevel)) {
            this.showMessage(`You must complete level ${this.currentLevel - 1} first!`, 'error');
            return;
        }
        
        this.startLevel(this.currentLevel);
    }
    
    startLevel(level) {
        if (!this.canPlayLevel(level)) {
            this.showMessage(`You must complete level ${level - 1} first!`, 'error');
            return;
        }
        
        // Reset game state
        this.seconds = 0;
        this.mistakes = 0;
        this.hints = 3;
        this.isGameActive = true;
        this.isPlaying = true;
        this.isNotesMode = false;
        this.moveHistory = [];
        this.redoHistory = [];
        this.currentLevel = level;
        
        // Update UI
        this.updateTimer();
        this.updateMistakes();
        this.updateHints();
        this.showGameBoard();
        
        // Reset notes
        this.notes = Array(9).fill().map(() => Array(9).fill().map(() => []));
        
        // Generate new puzzle based on level
        try {
            const solver = new AdvancedSudokuSolver();
            const puzzle = solver.generatePuzzleByLevel(level);
            
            this.board = JSON.parse(JSON.stringify(puzzle.board));
            this.solution = JSON.parse(JSON.stringify(puzzle.solution));
            this.initialBoard = JSON.parse(JSON.stringify(puzzle.board));
            
            // Render board
            this.renderBoard();
            
            // Update notes button
            const notesBtn = document.getElementById('notes-btn');
            if (notesBtn) notesBtn.classList.remove('active');
            
            this.showMessage(`Level ${level} started! Good luck, ${this.user.name}!`, 'success');
        } catch (error) {
            console.error('Error generating puzzle:', error);
            this.showMessage('Error starting level. Please try again.', 'error');
        }
    }
    
    showGameBoard() {
        const welcomeScreen = document.getElementById('welcome-screen');
        const gameBoardContainer = document.getElementById('game-board-container');
        const notesPanel = document.getElementById('notes-panel');
        
        if (welcomeScreen) welcomeScreen.style.display = 'none';
        if (gameBoardContainer) gameBoardContainer.style.display = 'flex';
        if (notesPanel) notesPanel.style.display = 'block';
    }
    
    showLevelSelection() {
        this.isPlaying = false;
        this.isGameActive = false;
        
        const welcomeScreen = document.getElementById('welcome-screen');
        const gameBoardContainer = document.getElementById('game-board-container');
        const notesPanel = document.getElementById('notes-panel');
        
        if (welcomeScreen) welcomeScreen.style.display = 'flex';
        if (gameBoardContainer) gameBoardContainer.style.display = 'none';
        if (notesPanel) notesPanel.style.display = 'none';
        
        this.updateLevelDisplay();
        this.showMessage("Returned to level selection", 'info');
    }
    
    restartLevel() {
        if (this.isPlaying) {
            this.startLevel(this.currentLevel);
        }
    }
    
    canPlayLevel(level) {
        const stats = this.storage.getStatistics();
        const highestUnlockedLevel = stats.highestUnlockedLevel || 1;
        return level <= highestUnlockedLevel;
    }
    
    updateLevelDisplay() {
        if (typeof window.updateLevelDisplay === 'function') {
            window.updateLevelDisplay(this.storage);
        }
    }
    
    createBoard() {
        const boardElement = document.getElementById('sudoku-board');
        if (!boardElement) {
            console.error('Sudoku board element not found!');
            return;
        }
        
        boardElement.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            
            cell.addEventListener('click', () => {
                this.selectCell(i);
            });
            
            boardElement.appendChild(cell);
        }
    }
    
    setupNotesPanel() {
        const notesGrid = document.getElementById('notes-grid');
        if (!notesGrid) return;
        
        notesGrid.innerHTML = '';
        
        for (let i = 1; i <= 9; i++) {
            const noteCell = document.createElement('div');
            noteCell.className = 'note-cell';
            noteCell.textContent = i;
            noteCell.dataset.number = i;
            
            noteCell.addEventListener('click', () => {
                this.toggleNote(i);
            });
            
            notesGrid.appendChild(noteCell);
        }
    }
    
    // ... باقي الدوال تبقى كما هي من الإصدار السابق
    // (selectCell, highlightRelatedCells, inputNumber, makeMove, addToHistory, undo, redo, 
    // toggleNotesMode, toggleNote, toggleNoteInCell, updateCellNotesUI, updateNotesDisplay,
    // clearCell, updateCellUI, renderBoard, checkSolution, solvePuzzle, getHint, handleMistake,
    // updateMistakes, updateHints, isBoardComplete, isBoardValid, isValidMove, gameWon,
    // showCompletionModal, showLevelUpModal, showMessage, startTimer, updateTimer, formatTime)
    
    // جميع الدوال الأخرى تبقى كما هي من الكود السابق
    // فقط تأكد من أن this.storage يتم استخدامه بدلاً من new GameStorage()
    
    selectCell(index) {
        if (!this.isGameActive) return;
        
        // Deselect previous cell
        if (this.selectedCell !== null) {
            const prevCell = document.querySelector(`.cell[data-index="${this.selectedCell}"]`);
            if (prevCell) prevCell.classList.remove('selected');
        }
        
        // Select new cell
        this.selectedCell = index;
        const cell = document.querySelector(`.cell[data-index="${index}"]`);
        if (cell) {
            cell.classList.add('selected');
            this.highlightRelatedCells(index);
            this.updateNotesDisplay();
        }
    }
    
    highlightRelatedCells(index) {
        // Remove previous highlights
        document.querySelectorAll('.cell.highlighted').forEach(cell => {
            cell.classList.remove('highlighted');
        });
        
        const row = Math.floor(index / 9);
        const col = index % 9;
        
        // Highlight row, column, and box
        for (let i = 0; i < 9; i++) {
            // Same row
            const rowCell = document.querySelector(`.cell[data-index="${row * 9 + i}"]`);
            if (rowCell) rowCell.classList.add('highlighted');
            
            // Same column
            const colCell = document.querySelector(`.cell[data-index="${i * 9 + col}"]`);
            if (colCell) colCell.classList.add('highlighted');
        }
        
        // Same 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                const boxCell = document.querySelector(`.cell[data-index="${i * 9 + j}"]`);
                if (boxCell) boxCell.classList.add('highlighted');
            }
        }
        
        // Keep selected cell distinct
        const selectedCell = document.querySelector(`.cell[data-index="${index}"]`);
        if (selectedCell) {
            selectedCell.classList.remove('highlighted');
            selectedCell.classList.add('selected');
        }
    }
    
    inputNumber(number) {
        if (!this.isGameActive || this.selectedCell === null) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        // Check if the cell is fixed
        if (this.initialBoard[row][col] !== 0) {
            this.showMessage("You can't change the initial numbers!", 'error');
            return;
        }
        
        if (this.isNotesMode) {
            this.toggleNoteInCell(row, col, number);
        } else {
            this.makeMove(row, col, number);
        }
    }
    
    makeMove(row, col, number) {
        // Save current state for undo
        const previousValue = this.board[row][col];
        this.addToHistory(row, col, previousValue, number);
        
        // Update the board
        this.board[row][col] = number;
        
        // Clear notes for this cell
        this.notes[row][col] = [];
        
        // Update UI
        this.updateCellUI(row, col, number, 'user-input');
        
        // Check if the move is valid
        if (number !== 0 && !this.isValidMove(row, col, number)) {
            this.handleMistake();
        } else {
            const cell = document.querySelector(`.cell[data-index="${row * 9 + col}"]`);
            if (cell) cell.classList.remove('error');
        }
        
        // Check if the puzzle is complete
        if (this.isBoardComplete() && this.isBoardValid()) {
            this.gameWon();
        }
    }
    
    addToHistory(row, col, previousValue, newValue) {
        this.moveHistory.push({
            row,
            col,
            previousValue,
            newValue,
            notes: JSON.parse(JSON.stringify(this.notes[row][col]))
        });
        this.redoHistory = [];
    }
    
    undo() {
        if (!this.isGameActive || this.moveHistory.length === 0) return;
        
        const move = this.moveHistory.pop();
        this.redoHistory.push({
            row: move.row,
            col: move.col,
            previousValue: this.board[move.row][move.col],
            newValue: move.previousValue,
            notes: JSON.parse(JSON.stringify(this.notes[move.row][move.col]))
        });
        
        this.board[move.row][move.col] = move.previousValue;
        this.notes[move.row][move.col] = move.notes;
        
        this.updateCellUI(move.row, move.col, move.previousValue, 
                         move.previousValue === 0 ? '' : 'user-input');
        
        // Update notes display if this cell is selected
        if (this.selectedCell === move.row * 9 + move.col) {
            this.updateNotesDisplay();
        }
    }
    
    redo() {
        if (!this.isGameActive || this.redoHistory.length === 0) return;
        
        const move = this.redoHistory.pop();
        this.moveHistory.push({
            row: move.row,
            col: move.col,
            previousValue: this.board[move.row][move.col],
            newValue: move.newValue,
            notes: JSON.parse(JSON.stringify(this.notes[move.row][move.col]))
        });
        
        this.board[move.row][move.col] = move.newValue;
        this.notes[move.row][move.col] = move.notes;
        
        this.updateCellUI(move.row, move.col, move.newValue, 'user-input');
        
        if (this.selectedCell === move.row * 9 + move.col) {
            this.updateNotesDisplay();
        }
    }
    
    toggleNotesMode() {
        if (!this.isGameActive) return;
        
        this.isNotesMode = !this.isNotesMode;
        const notesBtn = document.getElementById('notes-btn');
        
        if (notesBtn) {
            if (this.isNotesMode) {
                notesBtn.classList.add('active');
                this.showMessage("Notes mode activated", 'info');
            } else {
                notesBtn.classList.remove('active');
                this.showMessage("Notes mode deactivated", 'info');
            }
        }
    }
    
    toggleNote(number) {
        if (!this.isGameActive || this.selectedCell === null) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        this.toggleNoteInCell(row, col, number);
    }
    
    toggleNoteInCell(row, col, number) {
        if (this.initialBoard[row][col] !== 0) return;
        
        const noteIndex = this.notes[row][col].indexOf(number);
        
        if (noteIndex === -1) {
            this.notes[row][col].push(number);
        } else {
            this.notes[row][col].splice(noteIndex, 1);
        }
        
        this.updateCellNotesUI(row, col);
        this.updateNotesDisplay();
    }
    
    updateCellNotesUI(row, col) {
        const index = row * 9 + col;
        const cell = document.querySelector(`.cell[data-index="${index}"]`);
        
        if (cell) {
            if (this.notes[row][col].length > 0) {
                cell.textContent = this.notes[row][col].sort((a, b) => a - b).join('');
                cell.classList.add('candidate');
            } else if (this.board[row][col] === 0) {
                cell.textContent = '';
                cell.classList.remove('candidate');
            }
        }
    }
    
    updateNotesDisplay() {
        if (this.selectedCell === null) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        const currentNotes = this.notes[row][col];
        
        document.querySelectorAll('.note-cell').forEach(noteCell => {
            const number = parseInt(noteCell.dataset.number);
            noteCell.classList.toggle('active', currentNotes.includes(number));
        });
    }
    
    clearCell() {
        if (!this.isGameActive || this.selectedCell === null) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        if (this.initialBoard[row][col] !== 0) {
            this.showMessage("You can't clear the initial numbers!", 'error');
            return;
        }
        
        this.makeMove(row, col, 0);
    }
    
    updateCellUI(row, col, value, className) {
        const index = row * 9 + col;
        const cell = document.querySelector(`.cell[data-index="${index}"]`);
        
        if (!cell) return;
        
        cell.textContent = value === 0 ? '' : value;
        cell.className = 'cell';
        
        if (this.initialBoard[row][col] !== 0) {
            cell.classList.add('fixed');
        } else if (className) {
            cell.classList.add(className);
        }
        
        if (this.selectedCell === index) {
            cell.classList.add('selected');
            this.highlightRelatedCells(index);
        }
        
        // Remove candidate class if we're setting a value
        if (value !== 0) {
            cell.classList.remove('candidate');
        }
    }
    
    renderBoard() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const value = this.board[row][col];
                const className = this.initialBoard[row][col] !== 0 ? 'fixed' : 'user-input';
                this.updateCellUI(row, col, value, className);
                
                // Update notes display if needed
                if (this.notes[row][col].length > 0) {
                    this.updateCellNotesUI(row, col);
                }
            }
        }
        
        // Reset selected cell
        if (this.selectedCell !== null) {
            const cell = document.querySelector(`.cell[data-index="${this.selectedCell}"]`);
            if (cell) cell.classList.remove('selected');
            this.selectedCell = null;
        }
        
        // Clear highlights
        document.querySelectorAll('.cell.highlighted').forEach(cell => {
            cell.classList.remove('highlighted');
        });
    }
    
    checkSolution() {
        if (!this.isGameActive) return;
        
        if (!this.isBoardComplete()) {
            this.showMessage("The puzzle isn't complete yet!", 'error');
            return;
        }
        
        if (this.isBoardValid()) {
            this.showMessage("Congratulations! Your solution is correct!", 'success');
        } else {
            this.showMessage("There are errors in your solution.", 'error');
        }
    }
    
    solvePuzzle() {
        if (!this.isGameActive) return;
        
        this.board = JSON.parse(JSON.stringify(this.solution));
        this.renderBoard();
        this.showMessage("Puzzle solved!", 'info');
        this.isGameActive = false;
    }
    
    getHint() {
        if (!this.isGameActive || this.hints <= 0) return;
        
        // Find an empty cell
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] === 0) {
                    // Fill in the correct value
                    this.makeMove(row, col, this.solution[row][col]);
                    this.hints--;
                    this.updateHints();
                    
                    this.showMessage("Hint provided!", 'info');
                    return;
                }
            }
        }
        
        this.showMessage("No empty cells left!", 'info');
    }
    
    handleMistake() {
        this.mistakes++;
        this.updateMistakes();
        
        const cell = document.querySelector(`.cell[data-index="${this.selectedCell}"]`);
        if (cell) cell.classList.add('error');
        
        if (this.mistakes >= this.maxMistakes) {
            this.showMessage("Too many mistakes! Game over.", 'error');
            this.isGameActive = false;
        } else {
            this.showMessage(`Mistake! ${this.maxMistakes - this.mistakes} attempts remaining`, 'error');
        }
    }
    
    updateMistakes() {
        const mistakesElement = document.getElementById('mistakes');
        if (mistakesElement) {
            mistakesElement.textContent = `${this.mistakes}/${this.maxMistakes}`;
        }
    }
    
    updateHints() {
        const hintsElement = document.getElementById('hints');
        if (hintsElement) {
            hintsElement.textContent = this.hints;
        }
    }
    
    isBoardComplete() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] === 0) {
                    return false;
                }
            }
        }
        return true;
    }
    
    isBoardValid() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const value = this.board[row][col];
                if (value !== 0 && !this.isValidMove(row, col, value)) {
                    return false;
                }
            }
        }
        return true;
    }
    
    isValidMove(row, col, value) {
        // Check row
        for (let i = 0; i < 9; i++) {
            if (i !== col && this.board[row][i] === value) {
                return false;
            }
        }
        
        // Check column
        for (let i = 0; i < 9; i++) {
            if (i !== row && this.board[i][col] === value) {
                return false;
            }
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (i !== row && j !== col && this.board[i][j] === value) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    gameWon() {
        this.isGameActive = false;
        
        // Update statistics
        this.storage.recordGameResult(this.currentLevel, this.seconds, this.mistakes);
        
        // Unlock next level
        const nextLevel = this.currentLevel + 1;
        if (nextLevel <= 100) {
            this.storage.unlockLevel(nextLevel);
        }
        
        // Update display
        if (typeof window.updateStatistics === 'function') {
            window.updateStatistics(this.storage);
        }
        
        // Show completion modal
        this.showCompletionModal();
        
        // Trigger confetti animation
        if (typeof GameAnimations !== 'undefined' && window.sudokuAnimations) {
            window.sudokuAnimations.triggerConfetti();
        }
        
        // Show level up modal if applicable
        if (nextLevel <= 100) {
            setTimeout(() => {
                this.showLevelUpModal(nextLevel);
            }, 1500);
        }
    }
    
    showCompletionModal() {
        const modal = document.getElementById('completion-modal');
        if (!modal) return;
        
        const completionTime = document.getElementById('completion-time');
        const completionMistakes = document.getElementById('completion-mistakes');
        const completionHints = document.getElementById('completion-hints');
        const completionLevel = document.getElementById('completion-level');
        
        if (completionTime) completionTime.textContent = this.formatTime(this.seconds);
        if (completionMistakes) completionMistakes.textContent = this.mistakes;
        if (completionHints) completionHints.textContent = 3 - this.hints;
        if (completionLevel) completionLevel.textContent = this.currentLevel;
        
        modal.classList.add('show');
    }
    
    showLevelUpModal(nextLevel) {
        const modal = document.getElementById('level-up-modal');
        if (!modal) return;
        
        const newLevel = document.getElementById('new-level');
        const levelNumber = document.getElementById('level-number');
        
        if (newLevel) newLevel.textContent = nextLevel;
        if (levelNumber) levelNumber.textContent = nextLevel;
        
        modal.classList.add('show');
    }
    
    showMessage(text, type) {
        const messageElement = document.getElementById('message');
        if (!messageElement) return;
        
        messageElement.textContent = text;
        messageElement.className = `message ${type}`;
        messageElement.classList.add('show');
        
        // Auto-hide message after 3 seconds
        setTimeout(() => {
            messageElement.classList.remove('show');
        }, 3000);
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            if (this.isGameActive) {
                this.seconds++;
                this.updateTimer();
            }
        }, 1000);
    }
    
    updateTimer() {
        const timeElement = document.getElementById('time');
        if (timeElement) {
            timeElement.textContent = this.formatTime(this.seconds);
        }
    }
    
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}
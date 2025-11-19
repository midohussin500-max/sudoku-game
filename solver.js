// Advanced Sudoku solver with level-based difficulty
class AdvancedSudokuSolver {
    constructor() {
        this.emptyBoard = Array(9).fill().map(() => Array(9).fill(0));
    }
    
    generatePuzzleByLevel(level) {
        // Calculate difficulty parameters based on level (1-100)
        const difficultyParams = this.calculateDifficultyByLevel(level);
        
        // Create a solved puzzle
        let solved;
        let attempts = 0;
        
        do {
            solved = this.generateCompletePuzzle();
            attempts++;
        } while (!solved && attempts < 10);
        
        if (!solved) {
            // Fallback to a known valid puzzle
            solved = this.getFallbackPuzzle();
        }
        
        // Create a puzzle with the desired difficulty
        const puzzle = JSON.parse(JSON.stringify(solved));
        this.removeNumbers(puzzle, difficultyParams.cellsToRemove, difficultyParams.uniqueSolution);
        
        return {
            board: puzzle,
            solution: solved,
            level: level,
            clues: this.countClues(puzzle),
            difficulty: difficultyParams.difficulty
        };
    }
    
    calculateDifficultyByLevel(level) {
        let minClues, maxClues, uniqueSolution, difficulty;
        
        if (level <= 20) {
            // Levels 1-20: Beginner
            minClues = 45 - Math.floor((level - 1) / 4);
            maxClues = 45;
            uniqueSolution = false;
            difficulty = 'Beginner';
        } else if (level <= 40) {
            // Levels 21-40: Easy
            minClues = 35 - Math.floor((level - 21) / 5);
            maxClues = 35;
            uniqueSolution = level > 30;
            difficulty = 'Easy';
        } else if (level <= 60) {
            // Levels 41-60: Medium
            minClues = 31 - Math.floor((level - 41) / 5);
            maxClues = 31;
            uniqueSolution = true;
            difficulty = 'Medium';
        } else if (level <= 80) {
            // Levels 61-80: Hard
            minClues = 27 - Math.floor((level - 61) / 5);
            maxClues = 27;
            uniqueSolution = true;
            difficulty = 'Hard';
        } else if (level <= 95) {
            // Levels 81-95: Expert
            minClues = 24 - Math.floor((level - 81) / 5);
            maxClues = 24;
            uniqueSolution = true;
            difficulty = 'Expert';
        } else {
            // Levels 96-100: Master
            minClues = 22 - Math.floor((level - 96) / 2);
            maxClues = 22;
            uniqueSolution = true;
            difficulty = 'Master';
        }
        
        // Ensure minClues doesn't go below 17 (very hard)
        minClues = Math.max(minClues, 17);
        
        const clues = Math.floor(Math.random() * (maxClues - minClues + 1)) + minClues;
        const cellsToRemove = 81 - clues;
        
        return {
            cellsToRemove,
            uniqueSolution,
            minClues,
            maxClues,
            difficulty
        };
    }
    
    generateCompletePuzzle() {
        const board = JSON.parse(JSON.stringify(this.emptyBoard));
        
        // Fill diagonal boxes (they are independent)
        for (let box = 0; box < 3; box++) {
            const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    const row = box * 3 + i;
                    const col = box * 3 + j;
                    board[row][col] = numbers[i * 3 + j];
                }
            }
        }
        
        // Solve the rest of the puzzle
        return this.solveSudoku(board);
    }
    
    solveSudoku(board) {
        const emptyCell = this.findEmptyCell(board);
        
        if (!emptyCell) {
            return board;
        }
        
        const [row, col] = emptyCell;
        const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        
        for (let num of numbers) {
            if (this.isValid(board, row, col, num)) {
                board[row][col] = num;
                
                if (this.solveSudoku(board)) {
                    return board;
                }
                
                board[row][col] = 0;
            }
        }
        
        return false;
    }
    
    removeNumbers(board, count, requireUniqueSolution) {
        let removed = 0;
        const positions = this.shuffleArray(Array.from({length: 81}, (_, i) => i));
        
        for (let pos of positions) {
            if (removed >= count) break;
            
            const row = Math.floor(pos / 9);
            const col = pos % 9;
            
            if (board[row][col] !== 0) {
                const backup = board[row][col];
                board[row][col] = 0;
                
                // For higher levels, ensure unique solution
                if (requireUniqueSolution) {
                    const tempBoard = JSON.parse(JSON.stringify(board));
                    if (this.countSolutions(tempBoard) !== 1) {
                        board[row][col] = backup;
                    } else {
                        removed++;
                    }
                } else {
                    removed++;
                }
            }
        }
    }
    
    countSolutions(board, limit = 2) {
        const emptyCell = this.findEmptyCell(board);
        
        if (!emptyCell) {
            return 1;
        }
        
        const [row, col] = emptyCell;
        let count = 0;
        
        for (let num = 1; num <= 9 && count < limit; num++) {
            if (this.isValid(board, row, col, num)) {
                board[row][col] = num;
                count += this.countSolutions(board, limit - count);
                board[row][col] = 0;
            }
        }
        
        return count;
    }
    
    findEmptyCell(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    return [row, col];
                }
            }
        }
        return null;
    }
    
    isValid(board, row, col, num) {
        // Check row
        for (let i = 0; i < 9; i++) {
            if (board[row][i] === num) {
                return false;
            }
        }
        
        // Check column
        for (let i = 0; i < 9; i++) {
            if (board[i][col] === num) {
                return false;
            }
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (board[i][j] === num) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    countClues(board) {
        let count = 0;
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] !== 0) {
                    count++;
                }
            }
        }
        return count;
    }
    
    getFallbackPuzzle() {
        // Return a known valid complete puzzle
        return [
            [5, 3, 4, 6, 7, 8, 9, 1, 2],
            [6, 7, 2, 1, 9, 5, 3, 4, 8],
            [1, 9, 8, 3, 4, 2, 5, 6, 7],
            [8, 5, 9, 7, 6, 1, 4, 2, 3],
            [4, 2, 6, 8, 5, 3, 7, 9, 1],
            [7, 1, 3, 9, 2, 4, 8, 5, 6],
            [9, 6, 1, 5, 3, 7, 2, 8, 4],
            [2, 8, 7, 4, 1, 9, 6, 3, 5],
            [3, 4, 5, 2, 8, 6, 1, 7, 9]
        ];
    }
}
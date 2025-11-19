// Main script with login system
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded - Initializing game...');
    
    // Check if user is already logged in
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        showGameScreen(currentUser);
    } else {
        showLoginScreen();
    }
    
    function showLoginScreen() {
        const loginScreen = document.getElementById('login-screen');
        const gameScreen = document.getElementById('game-screen');
        
        loginScreen.style.display = 'flex';
        gameScreen.style.display = 'none';
        
        setupLoginEventListeners();
    }
    
    function showGameScreen(user) {
        const loginScreen = document.getElementById('login-screen');
        const gameScreen = document.getElementById('game-screen');
        
        loginScreen.style.display = 'none';
        gameScreen.style.display = 'block';
        
        // Update user interface
        updateUserInterface(user);
        
        // Initialize game components
        initializeGame(user);
    }
    
    function setupLoginEventListeners() {
        const loginForm = document.getElementById('login-form');
        const playerNameInput = document.getElementById('player-name');
        const avatarOptions = document.querySelectorAll('.avatar-option');
        
        // Avatar selection
        avatarOptions.forEach(option => {
            option.addEventListener('click', function() {
                avatarOptions.forEach(opt => opt.classList.remove('selected'));
                this.classList.add('selected');
            });
        });
        
        // Form submission
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const playerName = playerNameInput.value.trim();
            const selectedAvatar = document.querySelector('.avatar-option.selected').dataset.avatar;
            
            if (!playerName) {
                showLoginMessage('Please enter your name', 'error');
                return;
            }
            
            if (playerName.length > 20) {
                showLoginMessage('Name must be 20 characters or less', 'error');
                return;
            }
            
            const user = {
                name: playerName,
                avatar: selectedAvatar,
                loginTime: new Date().toISOString()
            };
            
            // Save user data
            saveUserData(user);
            
            // Show game screen
            showGameScreen(user);
            
            showLoginMessage(`Welcome, ${playerName}!`, 'success');
        });
        
        // Focus on input
        playerNameInput.focus();
    }
    
    function updateUserInterface(user) {
        const userNameElement = document.getElementById('user-name');
        const userAvatarElement = document.getElementById('user-avatar');
        
        if (userNameElement) userNameElement.textContent = user.name;
        if (userAvatarElement) {
            userAvatarElement.innerHTML = `<i class="fas fa-${user.avatar}"></i>`;
        }
    }
    
    function initializeGame(user) {
        // Initialize all components with user-specific data
        const game = new AdvancedSudokuGame(user);
        const storage = new GameStorage(user.id);
        const animations = new GameAnimations();
        
        // Store references globally for debugging
        window.sudokuGame = game;
        window.sudokuStorage = storage;
        window.sudokuAnimations = animations;
        
        // Initialize components with error handling
        try {
            game.init();
            console.log('Game initialized successfully');
        } catch (e) {
            console.error('Error initializing game:', e);
        }
        
        try {
            storage.init();
            console.log('Storage initialized successfully');
        } catch (e) {
            console.error('Error initializing storage:', e);
        }
        
        try {
            animations.init();
            console.log('Animations initialized successfully');
        } catch (e) {
            console.error('Error initializing animations:', e);
        }
        
        // Set up event listeners
        setupGameEventListeners(game, storage, animations);
        
        // Initialize theme
        initTheme();
        
        // Initialize level system
        initLevelSystem(storage);
    }
    
    function setupGameEventListeners(game, storage, animations) {
        console.log('Setting up game event listeners...');
        
        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                if (confirm('Are you sure you want to logout?')) {
                    logout();
                }
            });
        }
        
        // Level navigation buttons
        const prevLevelBtn = document.getElementById('prev-level-btn');
        const nextLevelBtn = document.getElementById('next-level-btn');
        const startLevelBtn = document.getElementById('start-level-btn');
        const welcomeStartBtn = document.getElementById('welcome-start-btn');
        
        if (prevLevelBtn) {
            prevLevelBtn.addEventListener('click', function() {
                game.navigateLevel(-1);
                safeAnimateButton(animations, this);
            });
        }
        
        if (nextLevelBtn) {
            nextLevelBtn.addEventListener('click', function() {
                game.navigateLevel(1);
                safeAnimateButton(animations, this);
            });
        }
        
        if (startLevelBtn) {
            startLevelBtn.addEventListener('click', function() {
                game.startCurrentLevel();
                safeAnimateButton(animations, this);
            });
        }
        
        if (welcomeStartBtn) {
            welcomeStartBtn.addEventListener('click', function() {
                game.startCurrentLevel();
                safeAnimateButton(animations, this);
            });
        }
        
        // Game control buttons
        const gameControlButtons = [
            'new-game-btn', 'check-btn', 'solve-btn', 'hint-btn', 
            'undo-btn', 'redo-btn', 'back-to-levels-btn'
        ];
        
        gameControlButtons.forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                button.addEventListener('click', function() {
                    safeAnimateButton(animations, this);
                    
                    switch(buttonId) {
                        case 'new-game-btn':
                            game.restartLevel();
                            break;
                        case 'check-btn':
                            game.checkSolution();
                            break;
                        case 'solve-btn':
                            game.solvePuzzle();
                            break;
                        case 'hint-btn':
                            game.getHint();
                            break;
                        case 'undo-btn':
                            game.undo();
                            break;
                        case 'redo-btn':
                            game.redo();
                            break;
                        case 'back-to-levels-btn':
                            game.showLevelSelection();
                            break;
                    }
                });
            }
        });
        
        // Number pad
        document.querySelectorAll('.number-btn').forEach(button => {
            if (button.id !== 'clear-btn' && button.id !== 'notes-btn') {
                button.addEventListener('click', function() {
                    const number = parseInt(this.getAttribute('data-number'));
                    game.inputNumber(number);
                    safeAnimateButton(animations, this);
                });
            }
        });
        
        const clearBtn = document.getElementById('clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                game.clearCell();
                safeAnimateButton(animations, this);
            });
        }
        
        const notesBtn = document.getElementById('notes-btn');
        if (notesBtn) {
            notesBtn.addEventListener('click', function() {
                game.toggleNotesMode();
                safeAnimateButton(animations, this);
            });
        }
        
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', function() {
                toggleTheme();
                safeAnimateButton(animations, this);
            });
        }
        
        // Modal buttons
        setupModalButtons(game);
        
        // Quick level buttons (delegated event handling)
        const levelGrid = document.getElementById('level-grid');
        if (levelGrid) {
            levelGrid.addEventListener('click', function(e) {
                if (e.target.classList.contains('level-btn') && !e.target.classList.contains('locked')) {
                    const level = parseInt(e.target.dataset.level);
                    game.selectLevel(level);
                    safeAnimateButton(animations, e.target);
                }
            });
        }
        
        console.log('Game event listeners setup completed');
    }
    
    function setupModalButtons(game) {
        const modalButtons = [
            { id: 'play-again-btn', action: () => { game.restartLevel(); hideModal('completion-modal'); } },
            { id: 'next-level-btn', action: () => { game.navigateLevel(1); game.startCurrentLevel(); hideModal('completion-modal'); } },
            { id: 'back-to-levels-modal-btn', action: () => { game.showLevelSelection(); hideModal('completion-modal'); } },
            { id: 'continue-btn', action: () => { hideModal('level-up-modal'); } }
        ];
        
        modalButtons.forEach(({ id, action }) => {
            const button = document.getElementById(id);
            if (button) {
                button.addEventListener('click', action);
            }
        });
        
        // Close modal buttons
        document.querySelectorAll('.close-modal').forEach(closeBtn => {
            closeBtn.addEventListener('click', function() {
                this.closest('.modal').classList.remove('show');
            });
        });
        
        // Close modal when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.classList.remove('show');
                }
            });
        });
    }
    
    function hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('show');
    }
    
    function safeAnimateButton(animations, button) {
        if (animations && typeof animations.animateButton === 'function') {
            animations.animateButton(button);
        }
    }
    
    function initTheme() {
        console.log('Initializing theme...');
        const savedTheme = localStorage.getItem('sudoku-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    }
    
    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('sudoku-theme', newTheme);
        updateThemeIcon(newTheme);
        
        document.documentElement.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.documentElement.style.transition = '';
        }, 300);
    }
    
    function updateThemeIcon(theme) {
        const icon = document.querySelector('#theme-toggle i');
        if (icon) {
            icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }
    
    function initLevelSystem(storage) {
        console.log('Initializing level system...');
        updateLevelGrid(storage);
        updateLevelDisplay(storage);
    }
    
    function updateLevelGrid(storage) {
        const levelGrid = document.getElementById('level-grid');
        if (!levelGrid) return;
        
        levelGrid.innerHTML = '';
        
        const stats = storage.getStatistics();
        const highestUnlockedLevel = stats.highestUnlockedLevel || 1;
        const currentLevel = stats.currentLevel || 1;
        
        // Create 100 level buttons in a scrollable grid
        for (let i = 1; i <= 100; i++) {
            const levelBtn = document.createElement('button');
            levelBtn.className = 'level-btn';
            levelBtn.textContent = i;
            levelBtn.dataset.level = i;
            levelBtn.title = `Level ${i}`;
            
            if (i === currentLevel) {
                levelBtn.classList.add('current');
            } else if (i < currentLevel) {
                levelBtn.classList.add('completed');
            } else if (i > highestUnlockedLevel) {
                levelBtn.classList.add('locked');
            }
            
            levelGrid.appendChild(levelBtn);
        }
    }
    
    function updateLevelDisplay(storage) {
        const stats = storage.getStatistics();
        const currentLevel = stats.currentLevel || 1;
        const highestUnlockedLevel = stats.highestUnlockedLevel || 1;
        
        // Update level displays
        const elementsToUpdate = {
            'current-level-big': currentLevel,
            'start-level-number': currentLevel,
            'welcome-level': currentLevel,
            'current-level-display': `Level ${currentLevel}`
        };
        
        Object.entries(elementsToUpdate).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
        
        // Update progress
        const progressPercent = (currentLevel / 100) * 100;
        const progressFill = document.getElementById('level-progress-fill');
        const progressText = document.getElementById('level-progress-text');
        
        if (progressFill) progressFill.style.width = `${progressPercent}%`;
        if (progressText) progressText.textContent = `${currentLevel}/100`;
        
        // Update level status
        const levelStatus = document.getElementById('level-status');
        if (levelStatus) {
            if (currentLevel === 1) {
                levelStatus.textContent = 'Ready to Start';
            } else if (currentLevel > highestUnlockedLevel) {
                levelStatus.textContent = 'Locked - Complete previous levels';
            } else {
                levelStatus.textContent = 'Ready to Play';
            }
        }
        
        // Update navigation buttons
        const prevBtn = document.getElementById('prev-level-btn');
        const nextBtn = document.getElementById('next-level-btn');
        
        if (prevBtn) prevBtn.disabled = currentLevel <= 1;
        if (nextBtn) nextBtn.disabled = currentLevel >= highestUnlockedLevel;
        
        // Update level grid
        updateLevelGrid(storage);
    }
    
    function updateStatistics(storage) {
        const stats = storage.getStatistics();
        
        const gamesPlayed = document.getElementById('games-played');
        const bestTime = document.getElementById('best-time');
        const winRate = document.getElementById('win-rate');
        
        if (gamesPlayed) gamesPlayed.textContent = stats.gamesPlayed;
        if (bestTime) bestTime.textContent = stats.bestTime ? formatTime(stats.bestTime) : '--:--';
        if (winRate) {
            winRate.textContent = stats.gamesPlayed > 0 ? 
                Math.round((stats.gamesWon / stats.gamesPlayed) * 100) + '%' : '0%';
        }
        
        updateLevelDisplay(storage);
    }
    
    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    // User management functions
    function getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem('sudoku-current-user'));
        } catch (e) {
            return null;
        }
    }
    
    function saveUserData(user) {
        // Generate unique user ID if not exists
        if (!user.id) {
            user.id = 'user_' + Date.now();
        }
        
        // Save current user
        localStorage.setItem('sudoku-current-user', JSON.stringify(user));
        
        // Initialize user data if not exists
        const userKey = `sudoku-user-${user.id}`;
        if (!localStorage.getItem(userKey)) {
            const initialUserData = {
                user: user,
                statistics: {
                    gamesPlayed: 0,
                    gamesWon: 0,
                    bestTime: null,
                    totalTime: 0,
                    currentLevel: 1,
                    highestLevel: 1,
                    highestUnlockedLevel: 1,
                    byLevel: {}
                },
                settings: {
                    theme: 'light',
                    sound: true,
                    animations: true
                }
            };
            localStorage.setItem(userKey, JSON.stringify(initialUserData));
        }
    }
    
    function logout() {
        localStorage.removeItem('sudoku-current-user');
        showLoginScreen();
        showLoginMessage('You have been logged out', 'info');
    }
    
    function showLoginMessage(text, type) {
        // Create temporary message for login screen
        const message = document.createElement('div');
        message.className = `message ${type} show`;
        message.textContent = text;
        message.style.position = 'fixed';
        message.style.top = '20px';
        message.style.right = '20px';
        message.style.zIndex = '1000';
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.remove();
        }, 3000);
    }
    
    // Expose functions to global scope
    window.updateLevelDisplay = (storage) => updateLevelDisplay(storage);
    window.updateStatistics = (storage) => updateStatistics(storage);
    
    console.log('Game initialization completed successfully');
});
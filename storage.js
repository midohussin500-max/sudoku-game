// Game data storage and statistics with user support
class GameStorage {
    constructor(userId) {
        this.userId = userId;
        this.storageKey = `sudoku-user-${userId}`;
        this.defaultData = {
            user: {
                id: userId,
                name: 'Player',
                avatar: 'user',
                loginTime: new Date().toISOString()
            },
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
            achievements: [
                {
                    id: 'first_win',
                    name: 'First Victory',
                    description: 'Complete your first puzzle',
                    icon: 'fa-trophy',
                    unlocked: false
                },
                {
                    id: 'speed_demon',
                    name: 'Speed Demon',
                    description: 'Complete a puzzle in under 5 minutes',
                    icon: 'fa-bolt',
                    unlocked: false
                },
                {
                    id: 'perfectionist',
                    name: 'Perfectionist',
                    description: 'Complete a puzzle with no mistakes',
                    icon: 'fa-star',
                    unlocked: false
                },
                {
                    id: 'level_10',
                    name: 'Novice Solver',
                    description: 'Reach level 10',
                    icon: 'fa-puzzle-piece',
                    unlocked: false
                },
                {
                    id: 'level_25',
                    name: 'Skilled Solver',
                    description: 'Reach level 25',
                    icon: 'fa-chess',
                    unlocked: false
                },
                {
                    id: 'level_50',
                    name: 'Expert Solver',
                    description: 'Reach level 50',
                    icon: 'fa-chess-queen',
                    unlocked: false
                },
                {
                    id: 'level_75',
                    name: 'Master Solver',
                    description: 'Reach level 75',
                    icon: 'fa-crown',
                    unlocked: false
                },
                {
                    id: 'level_100',
                    name: 'Grand Master',
                    description: 'Reach level 100',
                    icon: 'fa-chess-king',
                    unlocked: false
                },
                {
                    id: 'dedicated_player',
                    name: 'Dedicated Player',
                    description: 'Play 50 games',
                    icon: 'fa-gamepad',
                    unlocked: false
                },
                {
                    id: 'marathon_runner',
                    name: 'Marathon Runner',
                    description: 'Play 100 games',
                    icon: 'fa-running',
                    unlocked: false
                }
            ],
            settings: {
                theme: 'light',
                sound: true,
                animations: true
            }
        };
    }
    
    init() {
        if (!this.getData()) {
            this.setData(this.defaultData);
        }
        this.updateAchievements();
    }
    
    getData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from storage:', error);
            return null;
        }
    }
    
    setData(data) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to storage:', error);
        }
    }
    
    recordGameResult(level, time, mistakes) {
        const data = this.getData() || this.defaultData;
        
        // Update general statistics
        data.statistics.gamesPlayed++;
        data.statistics.totalTime += time;
        
        if (mistakes === 0) {
            data.statistics.gamesWon++;
        }
        
        // Update best time
        if (mistakes === 0 && (!data.statistics.bestTime || time < data.statistics.bestTime)) {
            data.statistics.bestTime = time;
        }
        
        // Update level statistics
        if (!data.statistics.byLevel[level]) {
            data.statistics.byLevel[level] = { played: 0, won: 0, bestTime: null, completed: false };
        }
        
        data.statistics.byLevel[level].played++;
        if (mistakes === 0) {
            data.statistics.byLevel[level].won++;
            data.statistics.byLevel[level].completed = true;
            if (!data.statistics.byLevel[level].bestTime || time < data.statistics.byLevel[level].bestTime) {
                data.statistics.byLevel[level].bestTime = time;
            }
        }
        
        // Update current level
        data.statistics.currentLevel = level;
        data.statistics.highestLevel = Math.max(data.statistics.highestLevel, level);
        
        this.setData(data);
        this.updateAchievements();
        
        return data;
    }
    
    unlockLevel(level) {
        const data = this.getData();
        if (!data) return;
        
        data.statistics.highestUnlockedLevel = Math.max(
            data.statistics.highestUnlockedLevel || 1, 
            level
        );
        
        this.setData(data);
    }
    
    updateAchievements() {
        const data = this.getData();
        if (!data) return;
        
        const stats = data.statistics;
        
        // First Victory
        if (stats.gamesWon > 0) {
            this.unlockAchievement('first_win', data);
        }
        
        // Speed Demon
        if (stats.bestTime && stats.bestTime < 300) { // 5 minutes
            this.unlockAchievement('speed_demon', data);
        }
        
        // Perfectionist
        if (stats.gamesWon > 0) {
            this.unlockAchievement('perfectionist', data);
        }
        
        // Level-based achievements
        if (stats.highestLevel >= 10) {
            this.unlockAchievement('level_10', data);
        }
        if (stats.highestLevel >= 25) {
            this.unlockAchievement('level_25', data);
        }
        if (stats.highestLevel >= 50) {
            this.unlockAchievement('level_50', data);
        }
        if (stats.highestLevel >= 75) {
            this.unlockAchievement('level_75', data);
        }
        if (stats.highestLevel >= 100) {
            this.unlockAchievement('level_100', data);
        }
        
        // Dedicated Player
        if (stats.gamesPlayed >= 50) {
            this.unlockAchievement('dedicated_player', data);
        }
        
        // Marathon Runner
        if (stats.gamesPlayed >= 100) {
            this.unlockAchievement('marathon_runner', data);
        }
        
        this.setData(data);
    }
    
    unlockAchievement(achievementId, data) {
        const achievement = data.achievements.find(a => a.id === achievementId);
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            console.log(`Achievement unlocked: ${achievement.name}`);
        }
    }
    
    getStatistics() {
        const data = this.getData();
        if (!data) return this.defaultData.statistics;
        
        return {
            ...data.statistics,
            achievements: data.achievements
        };
    }
    
    getAchievements() {
        const data = this.getData();
        return data ? data.achievements : this.defaultData.achievements;
    }
    
    getUser() {
        const data = this.getData();
        return data ? data.user : this.defaultData.user;
    }
    
    resetData() {
        this.setData(this.defaultData);
    }
    
    exportData() {
        return JSON.stringify(this.getData());
    }
    
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            this.setData(data);
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}
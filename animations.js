// Advanced animations and effects

class GameAnimations {
    constructor() {
        this.animationEnabled = true;
    }
    
    init() {
        this.checkAnimationPreference();
    }
    
    checkAnimationPreference() {
        const data = localStorage.getItem('sudokuMasterData');
        if (data) {
            try {
                const settings = JSON.parse(data).settings;
                this.animationEnabled = settings.animations !== false;
            } catch (e) {
                this.animationEnabled = true;
            }
        }
    }
    
    animateButton(button) {
        if (!this.animationEnabled) return;
        
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }
    
    animateCell(cell, type = 'pop') {
        if (!this.animationEnabled) return;
        
        switch (type) {
            case 'pop':
                cell.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    cell.style.transform = '';
                }, 200);
                break;
                
            case 'pulse':
                cell.style.animation = 'pulse 0.5s ease-in-out';
                setTimeout(() => {
                    cell.style.animation = '';
                }, 500);
                break;
                
            case 'bounce':
                cell.style.animation = 'bounce 0.5s ease-in-out';
                setTimeout(() => {
                    cell.style.animation = '';
                }, 500);
                break;
        }
    }
    
    triggerConfetti() {
        if (!this.animationEnabled) return;
        
        const confettiCount = 200;
        const colors = ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6'];
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                this.createConfettiPiece(colors);
            }, i * 10);
        }
    }
    
    createConfettiPiece(colors) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            top: -20px;
            left: ${Math.random() * 100}vw;
            opacity: 0.8;
            border-radius: 2px;
            z-index: 1000;
            pointer-events: none;
        `;
        
        document.body.appendChild(confetti);
        
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(100vh) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: 2000 + Math.random() * 3000,
            easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
        });
        
        animation.onfinish = () => {
            confetti.remove();
        };
    }
    
    animateBoardCompletion() {
        if (!this.animationEnabled) return;
        
        const cells = document.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            setTimeout(() => {
                this.animateCell(cell, 'pulse');
            }, index * 30);
        });
    }
    
    showFloatingText(text, x, y, color = '#3498db') {
        if (!this.animationEnabled) return;
        
        const floatingText = document.createElement('div');
        floatingText.textContent = text;
        floatingText.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            color: ${color};
            font-weight: bold;
            font-size: 1.2rem;
            pointer-events: none;
            z-index: 1000;
            transform: translate(-50%, -50%);
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        `;
        
        document.body.appendChild(floatingText);
        
        const animation = floatingText.animate([
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: 'translate(-50%, -100px) scale(1.5)', opacity: 0 }
        ], {
            duration: 1000,
            easing: 'ease-out'
        });
        
        animation.onfinish = () => {
            floatingText.remove();
        };
    }
    
    toggleAnimations() {
        this.animationEnabled = !this.animationEnabled;
        
        // Save preference
        const storage = new GameStorage();
        const data = storage.getData() || storage.defaultData;
        data.settings.animations = this.animationEnabled;
        storage.setData(data);
        
        return this.animationEnabled;
    }
}
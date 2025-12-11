// 针对iPhone的优化配置
const isiPhone = /iPhone/.test(navigator.userAgent);
const BLOCK_SIZE = isiPhone ? 25 : 30; // iPhone上稍小一些

// 触摸控制增强
class iPhoneControls {
    constructor() {
        this.initTouchControls();
        this.initGestureControls();
        this.setupHapticFeedback();
    }
    
    initTouchControls() {
        // 为所有控制按钮添加事件
        document.querySelectorAll('.control-btn').forEach(btn => {
            const action = btn.getAttribute('data-action');
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleControl(action);
                
                // 按钮按下效果
                btn.classList.add('active');
                
                // 震动反馈
                if (settings.vibration) {
                    this.vibrate(10);
                }
            });
            
            btn.addEventListener('touchend', () => {
                btn.classList.remove('active');
            });
        });
    }
    
    initGestureControls() {
        const canvas = document.getElementById('game-board');
        let startX, startY, startTime;
        
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
        }, { passive: false });
        
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });
        
        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const deltaTime = Date.now() - startTime;
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            
            // 判断手势类型
            if (deltaTime < 300) { // 短时间手势
                const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
                
                if (distance > 20) { // 有效滑动
                    if (Math.abs(deltaX) > Math.abs(deltaY)) {
                        // 水平滑动
                        if (deltaX > 0) {
                            this.handleControl('right');
                        } else {
                            this.handleControl('left');
                        }
                    } else {
                        // 垂直滑动
                        if (deltaY > 0) {
                            this.handleControl('down');
                        } else {
                            this.handleControl('rotate');
                        }
                    }
                } else {
                    // 轻点 - 直接落下
                    this.handleControl('drop');
                }
            }
            
            startX = startY = null;
        }, { passive: false });
    }
    
    handleControl(action) {
        if (gameOver || isPaused) return;
        
        switch(action) {
            case 'rotate':
                playerRotate(1);
                break;
            case 'left':
                playerMove(-1);
                break;
            case 'right':
                playerMove(1);
                break;
            case 'down':
                playerDrop();
                score += 1;
                updateScore();
                break;
            case 'drop':
                playerHardDrop();
                score += 2;
                updateScore();
                break;
        }
    }
    
    setupHapticFeedback() {
        // 尝试使用Taptic Engine (iPhone)
        if (window.navigator.vibrate) {
            this.vibrate = (duration) => {
                if (settings.vibration) {
                    window.navigator.vibrate(duration);
                }
            };
        } else {
            this.vibrate = () => {}; // 无震动支持
        }
    }
}

// 游戏设置
const settings = {
    vibration: true,
    sound: true,
    difficulty: 2,
    colorTheme: 'classic'
};

// 保存到LocalStorage
function saveSettings() {
    localStorage.setItem('tetris-settings', JSON.stringify(settings));
    localStorage.setItem('tetris-highscore', highScore);
}

// 加载设置
function loadSettings() {
    const saved = localStorage.getItem('tetris-settings');
    if (saved) {
        Object.assign(settings, JSON.parse(saved));
    }
    
    // 更新UI
    document.getElementById('vibration').checked = settings.vibration;
    document.getElementById('sound').checked = settings.sound;
    document.getElementById('difficulty').value = settings.difficulty;
    document.getElementById('color-theme').value = settings.colorTheme;
    
    // 加载最高分
    const savedHighScore = localStorage.getItem('tetris-highscore');
    if (savedHighScore) {
        highScore = parseInt(savedHighScore);
        document.getElementById('high-score').textContent = highScore;
    }
}

// 初始化
function init() {
    // 设置Canvas尺寸 (考虑安全区域)
    const canvas = document.getElementById('game-board');
    const container = canvas.parentElement;
    const containerWidth = container.clientWidth;
    
    // 计算合适的尺寸
    const maxWidth = Math.min(300, containerWidth - 40);
    canvas.width = COLS * BLOCK_SIZE;
    canvas.height = ROWS * BLOCK_SIZE;
    canvas.style.width = maxWidth + 'px';
    canvas.style.height = (maxWidth * 2) + 'px';
    
    // 初始化游戏
    board = createMatrix(COLS, ROWS);
    nextPiece = createPiece();
    resetPlayer();
    
    // 加载设置
    loadSettings();
    
    // 初始化触摸控制
    new iPhoneControls();
    
    // 开始游戏循环
    update();
    
    // 监听设置变化
    document.getElementById('save-settings').addEventListener('click', () => {
        settings.vibration = document.getElementById('vibration').checked;
        settings.sound = document.getElementById('sound').checked;
        settings.difficulty = parseInt(document.getElementById('difficulty').value);
        settings.colorTheme = document.getElementById('color-theme').value;
        saveSettings();
        
        // 更新游戏难度
        dropInterval = Math.max(50, 1000 - (level - 1) * 100 - (settings.difficulty - 1) * 200);
        
        // 关闭设置面板
        document.getElementById('settings-panel').classList.remove('show');
        document.querySelector('.tab-btn[data-tab="game"]').click();
    });
}

// 设备旋转处理
window.addEventListener('resize', function() {
    const canvas = document.getElementById('game-board');
    const container = canvas.parentElement;
    const containerWidth = container.clientWidth;
    
    const maxWidth = Math.min(300, containerWidth - 40);
    canvas.style.width = maxWidth + 'px';
    canvas.style.height = (maxWidth * 2) + 'px';
});

// 防止滚动
document.addEventListener('touchmove', function(e) {
    if (e.target.tagName !== 'CANVAS') {
        e.preventDefault();
    }
}, { passive: false });

// 页面加载完成后初始化
window.addEventListener('load', init);
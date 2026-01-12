// Основные переменные игры
let canvas, ctx;
let gameRunning = false;
let gamePaused = false;
let gameLoop;
let soundEnabled = true;
let score = 0;
let health = 100;
let timeLeft = 60;
let power = 0;
let level = 1;
let totalCleaned = 0;
let bestScore = 0;

// Игровые объекты
let player = {
    x: 400,
    y: 250,
    width: 40,
    height: 40,
    speed: 5,
    color: '#00ccff',
    isBoosting: false,
    magnetActive: false,
    shieldActive: false,
    shieldTime: 0
};

let debris = [];
let enemies = [];
let powerups = [];
let keys = {};

// Цвета и настройки
const colors = {
    space: '#050510',
    player: '#00ccff',
    debris: '#00ff88',
    enemy: '#ff3366',
    powerupSpeed: '#ffaa00',
    powerupMagnet: '#00ccff',
    powerupShield: '#ff00ff',
    text: '#ffffff'
};

// Константы игры
const GAME_SETTINGS = {
    DEBRIS_COUNT: 25,
    ENEMY_COUNT: 5,
    POWERUP_COUNT: 3,
    DEBRIS_TO_WIN: 100,
    MAX_HEALTH: 100,
    INITIAL_TIME: 60,
    PLAYER_SPEED: 5,
    BOOST_SPEED: 8,
    MAGNET_RADIUS: 100,
    SHIELD_DURATION: 10, // секунд
    ENEMY_SPEED: 2,
    POWERUP_DURATION: 15 // секунд
};

// Инициализация игры
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Загрузка сохраненных данных
    loadGameData();
    
    // Инициализация игровых объектов
    initializeGameObjects();
    
    // Настройка обработчиков событий
    setupEventListeners();
    
    // Обновление отображения лучшего результата
    document.getElementById('bestScoreDisplay').textContent = bestScore;
    document.getElementById('totalCleanedDisplay').textContent = totalCleaned;
    
    // Запуск фоновой музыки
    playBackgroundMusic();
}

// Загрузка данных игры из localStorage
function loadGameData() {
    const savedBestScore = localStorage.getItem('cosmicCleanerBestScore');
    const savedTotalCleaned = localStorage.getItem('cosmicCleanerTotalCleaned');
    
    if (savedBestScore) bestScore = parseInt(savedBestScore);
    if (savedTotalCleaned) totalCleaned = parseInt(savedTotalCleaned);
}

// Сохранение данных игры в localStorage
function saveGameData() {
    localStorage.setItem('cosmicCleanerBestScore', bestScore.toString());
    localStorage.setItem('cosmicCleanerTotalCleaned', totalCleaned.toString());
}

// Инициализация игровых объектов
function initializeGameObjects() {
    // Очистка массивов
    debris = [];
    enemies = [];
    powerups = [];
    
    // Создание космического мусора
    for (let i = 0; i < GAME_SETTINGS.DEBRIS_COUNT; i++) {
        debris.push({
            x: Math.random() * (canvas.width - 20) + 10,
            y: Math.random() * (canvas.height - 20) + 10,
            width: 12,
            height: 12,
            color: colors.debris,
            collected: false,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.1
        });
    }
    
    // Создание врагов
    for (let i = 0; i < GAME_SETTINGS.ENEMY_COUNT; i++) {
        const side = Math.floor(Math.random() * 4);
        let x, y, vx, vy;
        
        switch(side) {
            case 0: // верх
                x = Math.random() * canvas.width;
                y = -20;
                vx = (Math.random() - 0.5) * GAME_SETTINGS.ENEMY_SPEED;
                vy = GAME_SETTINGS.ENEMY_SPEED * 0.5 + Math.random() * GAME_SETTINGS.ENEMY_SPEED;
                break;
            case 1: // право
                x = canvas.width + 20;
                y = Math.random() * canvas.height;
                vx = -GAME_SETTINGS.ENEMY_SPEED * 0.5 - Math.random() * GAME_SETTINGS.ENEMY_SPEED;
                vy = (Math.random() - 0.5) * GAME_SETTINGS.ENEMY_SPEED;
                break;
            case 2: // низ
                x = Math.random() * canvas.width;
                y = canvas.height + 20;
                vx = (Math.random() - 0.5) * GAME_SETTINGS.ENEMY_SPEED;
                vy = -GAME_SETTINGS.ENEMY_SPEED * 0.5 - Math.random() * GAME_SETTINGS.ENEMY_SPEED;
                break;
            case 3: // лево
                x = -20;
                y = Math.random() * canvas.height;
                vx = GAME_SETTINGS.ENEMY_SPEED * 0.5 + Math.random() * GAME_SETTINGS.ENEMY_SPEED;
                vy = (Math.random() - 0.5) * GAME_SETTINGS.ENEMY_SPEED;
                break;
        }
        
        enemies.push({
            x: x,
            y: y,
            width: 30,
            height: 30,
            color: colors.enemy,
            vx: vx,
            vy: vy,
            type: Math.floor(Math.random() * 3) // 0: обычный, 1: быстрый, 2: следящий
        });
    }
    
    // Создание улучшений
    const powerupTypes = [
        { id: 'speed', color: colors.powerupSpeed, icon: 'fas fa-tachometer-alt' },
        { id: 'magnet', color: colors.powerupMagnet, icon: 'fas fa-magnet' },
        { id: 'shield', color: colors.powerupShield, icon: 'fas fa-shield-alt' }
    ];
    
    for (let i = 0; i < GAME_SETTINGS.POWERUP_COUNT; i++) {
        powerups.push({
            x: Math.random() * (canvas.width - 30) + 15,
            y: Math.random() * (canvas.height - 30) + 15,
            width: 25,
            height: 25,
            type: powerupTypes[i],
            active: true
        });
    }
    
    // Сброс игрока
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    player.speed = GAME_SETTINGS.PLAYER_SPEED;
    player.isBoosting = false;
    player.magnetActive = false;
    player.shieldActive = false;
    player.shieldTime = 0;
    
    // Сброс игровых показателей
    score = 0;
    health = GAME_SETTINGS.MAX_HEALTH;
    timeLeft = GAME_SETTINGS.INITIAL_TIME;
    power = 0;
    
    // Обновление UI
    updateUI();
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Обработчики клавиш
    document.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        
        // Пауза по P или Escape
        if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
            togglePause();
        }
        
        // Активация магнита по пробелу
        if (e.key === ' ' && gameRunning && !gamePaused) {
            activateMagnet();
        }
    });
    
    document.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
        
        // Деактивация ускорения при отпускании Shift
        if (e.key === 'Shift') {
            player.isBoosting = false;
        }
    });
    
    // Обработчики кнопок меню
    document.getElementById('startGame').addEventListener('click', startGame);
    document.getElementById('howToPlay').addEventListener('click', showHowToPlay);
    document.getElementById('toggleSound').addEventListener('click', toggleSound);
    document.getElementById('highScoresBtn').addEventListener('click', showHighScores);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('resumeGame').addEventListener('click', togglePause);
    document.getElementById('restartGame').addEventListener('click', restartGame);
    document.getElementById('quitToMenu').addEventListener('click', quitToMenu);
    document.getElementById('restartAfterGameOver').addEventListener('click', restartGame);
    document.getElementById('menuAfterGameOver').addEventListener('click', quitToMenu);
    document.getElementById('nextLevel').addEventListener('click', nextLevel);
    document.getElementById('menuAfterVictory').addEventListener('click', quitToMenu);
    document.getElementById('backFromInstructions').addEventListener('click', backToMenu);
    document.getElementById('backFromScores').addEventListener('click', backToMenu);
    document.getElementById('shareLink').addEventListener('click', shareGame);
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
    
    // Обработчики для улучшений
    document.getElementById('speedBoost').addEventListener('click', () => activatePowerup('speed'));
    document.getElementById('magnetBoost').addEventListener('click', () => activatePowerup('magnet'));
    document.getElementById('shieldBoost').addEventListener('click', () => activatePowerup('shield'));
}

// Запуск игры
function startGame() {
    hideAllScreens();
    document.getElementById('gameScreen').classList.remove('hidden');
    gameRunning = true;
    gamePaused = false;
    
    initializeGameObjects();
    
    // Запуск игрового цикла
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(updateGame, 1000 / 60); // 60 FPS
    
    // Запуск таймера
    startTimer();
}

// Пауза игры
function togglePause() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        hideAllScreens();
        document.getElementById('pauseScreen').classList.remove('hidden');
        clearInterval(gameLoop);
    } else {
        hideAllScreens();
        document.getElementById('gameScreen').classList.remove('hidden');
        gameLoop = setInterval(updateGame, 1000 / 60);
    }
}

// Перезапуск игры
function restartGame() {
    hideAllScreens();
    startGame();
}

// Выход в главное меню
function quitToMenu() {
    hideAllScreens();
    document.getElementById('mainMenu').classList.remove('hidden');
    gameRunning = false;
    gamePaused = false;
    
    if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
    }
    
    // Обновление лучшего результата в меню
    document.getElementById('bestScoreDisplay').textContent = bestScore;
    document.getElementById('totalCleanedDisplay').textContent = totalCleaned;
}

// Следующий уровень
function nextLevel() {
    level++;
    GAME_SETTINGS.DEBRIS_COUNT += 5;
    GAME_SETTINGS.ENEMY_COUNT += 2;
    GAME_SETTINGS.INITIAL_TIME += 10;
    
    startGame();
}

// Показать инструкции
function showHowToPlay() {
    hideAllScreens();
    document.getElementById('howToPlayScreen').classList.remove('hidden');
}

// Показать таблицу рекордов
function showHighScores() {
    hideAllScreens();
    document.getElementById('highScoresScreen').classList.remove('hidden');
    
    // Загрузка рекордов (в данной версии - демо данные)
    const scoresBody = document.getElementById('highScoresBody');
    scoresBody.innerHTML = '';
    
    const demoHighScores = [
        { player: "Космонавт", score: 150, date: "2023-10-15" },
        { player: "Звездный охотник", score: 120, date: "2023-10-14" },
        { player: "Галактический уборщик", score: 95, date: "2023-10-13" },
        { player: "Новичок", score: 75, date: "2023-10-12" },
        { player: "Испытатель", score: 60, date: "2023-10-11" }
    ];
    
    // Добавление текущего лучшего результата, если он есть
    if (bestScore > 0) {
        demoHighScores.push({ player: "Вы", score: bestScore, date: "Сегодня" });
        demoHighScores.sort((a, b) => b.score - a.score);
    }
    
    // Отображение первых 5 записей
    demoHighScores.slice(0, 5).forEach((scoreData, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${scoreData.player}</td>
            <td>${scoreData.score}</td>
            <td>${scoreData.date}</td>
        `;
        scoresBody.appendChild(row);
    });
}

// Вернуться в главное меню
function backToMenu() {
    hideAllScreens();
    document.getElementById('mainMenu').classList.remove('hidden');
}

// Скрыть все экраны
function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.add('hidden');
    });
}

// Включение/выключение звука
function toggleSound() {
    soundEnabled = !soundEnabled;
    const soundBtn = document.getElementById('toggleSound');
    const icon = soundBtn.querySelector('i');
    
    if (soundEnabled) {
        soundBtn.innerHTML = '<i class="fas fa-volume-up"></i> Звук: Вкл';
        playBackgroundMusic();
    } else {
        soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i> Звук: Выкл';
        pauseBackgroundMusic();
    }
}

// Воспроизведение фоновой музыки
function playBackgroundMusic() {
    if (!soundEnabled) return;
    
    const bgMusic = document.getElementById('backgroundMusic');
    bgMusic.volume = 0.3;
    bgMusic.play().catch(e => console.log("Автовоспроизведение музыки заблокировано браузером"));
}

// Пауза фоновой музыки
function pauseBackgroundMusic() {
    const bgMusic = document.getElementById('backgroundMusic');
    bgMusic.pause();
}

// Воспроизведение звуковых эффектов
function playSound(soundId) {
    if (!soundEnabled) return;
    
    const sound = document.getElementById(soundId);
    sound.currentTime = 0;
    sound.play().catch(e => console.log("Не удалось воспроизвести звук"));
}

// Обновление игрового процесса
function updateGame() {
    if (gamePaused || !gameRunning) return;
    
    // Обновление игрока
    updatePlayer();
    
    // Обновление врагов
    updateEnemies();
    
    // Обновление мусора
    updateDebris();
    
    // Обновление улучшений
    updatePowerups();
    
    // Обновление щита
    updateShield();
    
    // Проверка столкновений
    checkCollisions();
    
    // Отрисовка игры
    drawGame();
    
    // Обновление UI
    updateUI();
    
    // Проверка условий окончания игры
    checkGameEnd();
}

// Обновление позиции игрока
function updatePlayer() {
    // Определение скорости
    let speed = player.speed;
    if (keys['shift'] || keys['shiftright']) {
        speed = GAME_SETTINGS.BOOST_SPEED;
        player.isBoosting = true;
    } else {
        player.isBoosting = false;
    }
    
    // Движение вверх
    if (keys['w'] || keys['arrowup']) {
        player.y -= speed;
    }
    
    // Движение вниз
    if (keys['s'] || keys['arrowdown']) {
        player.y += speed;
    }
    
    // Движение влево
    if (keys['a'] || keys['arrowleft']) {
        player.x -= speed;
    }
    
    // Движение вправо
    if (keys['d'] || keys['arrowright']) {
        player.x += speed;
    }
    
    // Ограничение движения в пределах игрового поля
    player.x = Math.max(player.width/2, Math.min(canvas.width - player.width/2, player.x));
    player.y = Math.max(player.height/2, Math.min(canvas.height - player.height/2, player.y));
    
    // Активация магнита
    if (keys[' '] && power > 0) {
        activateMagnet();
    }
}

// Активация магнита
function activateMagnet() {
    if (power <= 0 || !gameRunning || gamePaused) return;
    
    player.magnetActive = true;
    power -= 0.5;
    
    // Деактивация магнита через короткое время
    setTimeout(() => {
        player.magnetActive = false;
    }, 300);
}

// Обновление врагов
function updateEnemies() {
    enemies.forEach(enemy => {
        // Обновление позиции
        enemy.x += enemy.vx;
        enemy.y += enemy.vy;
        
        // Следящее поведение для типа 2
        if (enemy.type === 2) {
            const dx = player.x - enemy.x;
            const dy = player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                enemy.vx = (dx / distance) * GAME_SETTINGS.ENEMY_SPEED * 1.5;
                enemy.vy = (dy / distance) * GAME_SETTINGS.ENEMY_SPEED * 1.5;
            }
        }
        
        // Возвращение врагов на экран, если они вышли за пределы
        if (enemy.x < -50 || enemy.x > canvas.width + 50 || 
            enemy.y < -50 || enemy.y > canvas.height + 50) {
            // Перемещение врага на случайную сторону
            const side = Math.floor(Math.random() * 4);
            switch(side) {
                case 0: // верх
                    enemy.x = Math.random() * canvas.width;
                    enemy.y = -20;
                    break;
                case 1: // право
                    enemy.x = canvas.width + 20;
                    enemy.y = Math.random() * canvas.height;
                    break;
                case 2: // низ
                    enemy.x = Math.random() * canvas.width;
                    enemy.y = canvas.height + 20;
                    break;
                case 3: // лево
                    enemy.x = -20;
                    enemy.y = Math.random() * canvas.height;
                    break;
            }
        }
    });
}

// Обновление мусора
function updateDebris() {
    debris.forEach(deb => {
        if (deb.collected) return;
        
        // Вращение мусора
        deb.rotation += deb.rotationSpeed;
        
        // Притяжение мусора магнитом
        if (player.magnetActive) {
            const dx = player.x - deb.x;
            const dy = player.y - deb.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < GAME_SETTINGS.MAGNET_RADIUS) {
                deb.x += dx / distance * 8;
                deb.y += dy / distance * 8;
            }
        }
        
        // Сбор мусора, если игрок рядом
        const dx = player.x - deb.x;
        const dy = player.y - deb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.width/2 + deb.width/2) {
            deb.collected = true;
            score++;
            totalCleaned++;
            power += 2;
            playSound('collectSound');
            
            // Обновление лучшего результата
            if (score > bestScore) {
                bestScore = score;
                saveGameData();
            }
            
            // Добавление нового мусора
            if (debris.filter(d => !d.collected).length < GAME_SETTINGS.DEBRIS_COUNT) {
                debris.push({
                    x: Math.random() * (canvas.width - 20) + 10,
                    y: Math.random() * (canvas.height - 20) + 10,
                    width: 12,
                    height: 12,
                    color: colors.debris,
                    collected: false,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 0.1
                });
            }
        }
    });
}

// Обновление улучшений
function updatePowerups() {
    powerups.forEach(powerup => {
        if (!powerup.active) return;
        
        // Проверка сбора улучшения
        const dx = player.x - powerup.x;
        const dy = player.y - powerup.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.width/2 + powerup.width/2) {
            powerup.active = false;
            activatePowerup(powerup.type.id);
            playSound('powerupSound');
        }
    });
}

// Обновление щита
function updateShield() {
    if (player.shieldActive) {
        player.shieldTime -= 1/60; // Уменьшаем время на 1/60 секунды за кадр
        
        if (player.shieldTime <= 0) {
            player.shieldActive = false;
            player.shieldTime = 0;
        }
    }
}

// Активация улучшения
function activatePowerup(type) {
    switch(type) {
        case 'speed':
            player.speed = GAME_SETTINGS.PLAYER_SPEED * 1.5;
            document.getElementById('speedBoost').classList.add('active');
            setTimeout(() => {
                player.speed = GAME_SETTINGS.PLAYER_SPEED;
                document.getElementById('speedBoost').classList.remove('active');
            }, GAME_SETTINGS.POWERUP_DURATION * 1000);
            break;
            
        case 'magnet':
            player.magnetActive = true;
            document.getElementById('magnetBoost').classList.add('active');
            setTimeout(() => {
                player.magnetActive = false;
                document.getElementById('magnetBoost').classList.remove('active');
            }, GAME_SETTINGS.POWERUP_DURATION * 1000);
            break;
            
        case 'shield':
            player.shieldActive = true;
            player.shieldTime = GAME_SETTINGS.SHIELD_DURATION;
            document.getElementById('shieldBoost').classList.add('active');
            setTimeout(() => {
                player.shieldActive = false;
                document.getElementById('shieldBoost').classList.remove('active');
            }, GAME_SETTINGS.POWERUP_DURATION * 1000);
            break;
    }
}

// Проверка столкновений
function checkCollisions() {
    // Проверка столкновений с врагами
    enemies.forEach(enemy => {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < player.width/2 + enemy.width/2) {
            if (!player.shieldActive) {
                health -= 20;
                playSound('hitSound');
                
                // Отталкивание игрока при столкновении
                player.x += dx / distance * 30;
                player.y += dy / distance * 30;
            }
            
            // Отталкивание врага
            enemy.x -= dx / distance * 50;
            enemy.y -= dy / distance * 50;
        }
    });
}

// Отрисовка игры
function drawGame() {
    // Очистка холста
    ctx.fillStyle = colors.space;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Отрисовка фоновых звезд
    drawStars();
    
    // Отрисовка мусора
    debris.forEach(deb => {
        if (deb.collected) return;
        
        ctx.save();
        ctx.translate(deb.x, deb.y);
        ctx.rotate(deb.rotation);
        
        // Форма мусора (космический обломок)
        ctx.fillStyle = deb.color;
        ctx.beginPath();
        ctx.moveTo(0, -deb.height/2);
        ctx.lineTo(deb.width/2, 0);
        ctx.lineTo(0, deb.height/2);
        ctx.lineTo(-deb.width/2, 0);
        ctx.closePath();
        ctx.fill();
        
        // Детали мусора
        ctx.fillStyle = '#00cc44';
        ctx.fillRect(-deb.width/4, -deb.height/4, deb.width/2, deb.height/2);
        
        ctx.restore();
    });
    
    // Отрисовка улучшений
    powerups.forEach(powerup => {
        if (!powerup.active) return;
        
        ctx.fillStyle = powerup.type.color;
        ctx.beginPath();
        ctx.arc(powerup.x, powerup.y, powerup.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Внутренний круг
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(powerup.x, powerup.y, powerup.width/4, 0, Math.PI * 2);
        ctx.fill();
        
        // Символ улучшения
        ctx.fillStyle = powerup.type.color;
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        let symbol = '';
        switch(powerup.type.id) {
            case 'speed': symbol = '⚡'; break;
            case 'magnet': symbol = '🧲'; break;
            case 'shield': symbol = '🛡️'; break;
        }
        
        ctx.fillText(symbol, powerup.x, powerup.y);
    });
    
    // Отрисовка врагов
    enemies.forEach(enemy => {
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        
        // Форма врага (дрон)
        ctx.moveTo(enemy.x, enemy.y - enemy.height/2);
        ctx.lineTo(enemy.x + enemy.width/2, enemy.y);
        ctx.lineTo(enemy.x, enemy.y + enemy.height/2);
        ctx.lineTo(enemy.x - enemy.width/2, enemy.y);
        ctx.closePath();
        ctx.fill();
        
        // Детали врага
        ctx.fillStyle = '#ff6699';
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.width/4, 0, Math.PI * 2);
        ctx.fill();
        
        // Глаза врага
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(enemy.x - enemy.width/6, enemy.y - enemy.height/6, 3, 0, Math.PI * 2);
        ctx.arc(enemy.x + enemy.width/6, enemy.y - enemy.height/6, 3, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Отрисовка игрока
    ctx.save();
    ctx.translate(player.x, player.y);
    
    // Корпус робота
    ctx.fillStyle = player.color;
    ctx.fillRect(-player.width/2, -player.height/2, player.width, player.height);
    
    // Детали робота
    ctx.fillStyle = '#0088cc';
    ctx.fillRect(-player.width/4, -player.height/4, player.width/2, player.height/2);
    
    // Окно кабины
    ctx.fillStyle = '#aaddff';
    ctx.beginPath();
    ctx.arc(0, 0, player.width/4, 0, Math.PI * 2);
    ctx.fill();
    
    // Эффект ускорения
    if (player.isBoosting) {
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(-player.width/2 - 10, -player.height/4, 10, player.height/2);
    }
    
    // Эффект магнита
    if (player.magnetActive) {
        ctx.strokeStyle = '#00ccff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, GAME_SETTINGS.MAGNET_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // Щит
    if (player.shieldActive) {
        ctx.strokeStyle = '#ff00ff';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, player.width/2 + 10, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    ctx.restore();
    
    // Отрисовка радиуса магнита (только при активном магните)
    if (player.magnetActive) {
        ctx.strokeStyle = 'rgba(0, 200, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(player.x, player.y, GAME_SETTINGS.MAGNET_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

// Отрисовка фоновых звезд
function drawStars() {
    // Статичные звезды
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 100; i++) {
        const x = (i * 13) % canvas.width;
        const y = (i * 7) % canvas.height;
        const size = (i % 3) + 1;
        
        ctx.fillRect(x, y, size, size);
    }
    
    // Мерцающие звезды
    const time = Date.now() / 1000;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + 0.5 * Math.sin(time * 2)})`;
    for (let i = 0; i < 20; i++) {
        const x = (i * 31) % canvas.width;
        const y = (i * 17) % canvas.height;
        
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Обновление интерфейса
function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('health').textContent = health;
    document.getElementById('time').textContent = Math.max(0, Math.ceil(timeLeft));
    document.getElementById('power').textContent = Math.floor(power);
    
    // Обновление шкалы здоровья
    const healthBar = document.querySelector('.stat:nth-child(2)');
    if (health > 50) {
        healthBar.style.color = '#00ff88';
    } else if (health > 20) {
        healthBar.style.color = '#ffaa00';
    } else {
        healthBar.style.color = '#ff3366';
    }
}

// Таймер игры
function startTimer() {
    const timer = setInterval(() => {
        if (!gamePaused && gameRunning) {
            timeLeft -= 1;
            
            if (timeLeft <= 0) {
                clearInterval(timer);
                gameOver();
            }
        }
        
        if (!gameRunning) {
            clearInterval(timer);
        }
    }, 1000);
}

// Проверка условий окончания игры
function checkGameEnd() {
    // Проигрыш при нулевом здоровье
    if (health <= 0) {
        gameOver();
        return;
    }
    
    // Победа при сборе достаточного количества мусора
    if (score >= GAME_SETTINGS.DEBRIS_TO_WIN) {
        victory();
        return;
    }
}

// Окончание игры (проигрыш)
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    // Обновление экрана Game Over
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalBestScore').textContent = bestScore;
    
    hideAllScreens();
    document.getElementById('gameOverScreen').classList.remove('hidden');
    
    // Сохранение данных
    saveGameData();
}

// Победа
function victory() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    // Обновление экрана победы
    document.getElementById('victoryScore').textContent = score;
    document.getElementById('victoryHealth').textContent = health;
    document.getElementById('victoryTime').textContent = GAME_SETTINGS.INITIAL_TIME - timeLeft;
    
    hideAllScreens();
    document.getElementById('victoryScreen').classList.remove('hidden');
    
    // Сохранение данных
    saveGameData();
}

// Поделиться игрой
function shareGame() {
    const gameUrl = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: 'Cosmic Cleaner',
            text: 'Попробуй эту крутую космическую игру!',
            url: gameUrl
        }).then(() => {
            console.log('Спасибо за распространение игры!');
        }).catch(console.error);
    } else {
        // Копирование ссылки в буфер обмена
        navigator.clipboard.writeText(gameUrl).then(() => {
            alert('Ссылка на игру скопирована в буфер обмена! Поделитесь ею с друзьями.');
        }).catch(err => {
            console.error('Ошибка копирования: ', err);
            prompt('Скопируйте эту ссылку вручную:', gameUrl);
        });
    }
}

// Полноэкранный режим
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Ошибка при включении полноэкранного режима: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// Инициализация игры при загрузке страницы
window.addEventListener('DOMContentLoaded', initGame);
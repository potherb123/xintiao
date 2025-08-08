class SalaryTracker {
  constructor() {
    this.startTime = null;
    this.hourlyRate = 0;
    this.isRunning = false;
    this.currentAmount = 0;
    this.updateInterval = null;
    this.isBossMode = false;
    this.achievedMilestones = new Set(); // 记录已达成的里程碑
    this.celebrationInterval = null; // 每分钟庆祝定时器
    this.lastCelebrationMinute = 0; // 上次庆祝的分钟数
    
    this.init();
  }

  init() {
    this.loadSettings();
    this.setupEventListeners();
    this.start();
    this.createSettingsPanel();
  }

  loadSettings() {
    const settings = localStorage.getItem('salarySettings');
    if (settings) {
      const parsed = JSON.parse(settings);
      this.hourlyRate = parsed.hourlyRate || 0;
    } else {
      // 默认设置：月薪8000，每月22个工作日，每天8小时
      this.hourlyRate = 8000 / (22 * 8);
      this.saveSettings();
    }
  }

  saveSettings() {
    const settings = {
      hourlyRate: this.hourlyRate,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem('salarySettings', JSON.stringify(settings));
  }

  setupEventListeners() {
    // 老板键
    const bossBtn = document.getElementById('bossKey');
    bossBtn.addEventListener('click', () => this.toggleBossMode());
    
    // 快捷键支持
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        this.toggleBossMode();
      }
    });
    
    // 设置按钮
    const settingsBtn = document.querySelector('.settings-btn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => this.showSettings());
    }
  }

  start() {
    if (this.isRunning) return;
    
    this.startTime = new Date();
    this.isRunning = true;
    this.currentAmount = 0;
    this.lastCelebrationMinute = 0;
    
    this.updateInterval = setInterval(() => {
      this.updateAmount();
    }, 100); // 每100ms更新一次，确保流畅
    
    // 启动每分钟庆祝检查
    this.celebrationInterval = setInterval(() => {
      this.checkMinuteCelebration();
    }, 1000); // 每秒检查一次
  }

  stop() {
    this.isRunning = false;
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    if (this.celebrationInterval) {
      clearInterval(this.celebrationInterval);
      this.celebrationInterval = null;
    }
  }

  updateAmount() {
    if (!this.isRunning || !this.startTime) return;
    
    const now = new Date();
    const elapsedHours = (now - this.startTime) / (1000 * 60 * 60);
    const newAmount = this.hourlyRate * elapsedHours;
    
    // 如果金额有显著变化，触发动画
    if (Math.abs(newAmount - this.currentAmount) > 0.01) {
      this.animateAmountChange(this.currentAmount, newAmount);
      this.currentAmount = newAmount;
    }
    
    // 更新统计信息
    this.updateStats(elapsedHours);
  }
  
  updateStats(elapsedHours) {
    // 更新工作时长
    const hours = Math.floor(elapsedHours);
    const minutes = Math.floor((elapsedHours - hours) * 60);
    document.getElementById('workTime').textContent = `${hours}小时${minutes}分钟`;
    
    // 更新今日目标（8小时工作日的收入）
    const dailyTarget = this.hourlyRate * 8;
    document.getElementById('dailyTarget').textContent = `￥${dailyTarget.toFixed(2)}`;
    
    // 更新效率（当前工作时长/8小时 * 100%）
    const efficiency = Math.min((elapsedHours / 8) * 100, 100);
    const efficiencyElement = document.getElementById('efficiency');
    efficiencyElement.textContent = `${efficiency.toFixed(1)}%`;
    
    // 更新进度条
    const progressFill = document.getElementById('progressFill');
    progressFill.style.width = `${efficiency}%`;
    
    // 根据效率改变颜色
    if (efficiency >= 80) {
      efficiencyElement.style.color = '#27ae60'; // 绿色
    } else if (efficiency >= 50) {
      efficiencyElement.style.color = '#f39c12'; // 橙色
    } else {
      efficiencyElement.style.color = '#e74c3c'; // 红色
    }
    
    // 检查里程碑
    this.checkMilestones(elapsedHours, this.currentAmount);
  }
  
  checkMinuteCelebration() {
    if (!this.isRunning || !this.startTime || this.isBossMode) return;
    
    const now = new Date();
    const elapsedMinutes = Math.floor((now - this.startTime) / (1000 * 60));
    
    // 每分钟庆祝一次
    if (elapsedMinutes > this.lastCelebrationMinute && elapsedMinutes > 0) {
      this.lastCelebrationMinute = elapsedMinutes;
      this.triggerMinuteCelebration(elapsedMinutes);
    }
  }
  
  triggerMinuteCelebration(minutes) {
    // 计算这一分钟赚到的钱
    const minuteEarnings = this.hourlyRate / 60;
    
    // 显示庆祝通知
    this.showCelebrationNotification(minutes, minuteEarnings);
    
    // 触发撒花动画
    this.createConfettiExplosion();
    
    // 播放音效
    if (window.soundManager) {
      window.soundManager.playCoinSound();
    }
    
    // 创建金钱爆炸效果
    if (window.animationEngine) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      window.animationEngine.createMoneyBurst(centerX, centerY, 15);
    }
  }
  
  showCelebrationNotification(minutes, earnings) {
    const messages = [
      `🎉 第${minutes}分钟！又赚了￥${earnings.toFixed(2)}！`,
      `💰 时间就是金钱！第${minutes}分钟到账￥${earnings.toFixed(2)}！`,
      `⭐ 坚持就是胜利！第${minutes}分钟收入￥${earnings.toFixed(2)}！`,
      `🚀 摸鱼进行中！第${minutes}分钟进账￥${earnings.toFixed(2)}！`,
      `🎊 又过一分钟！轻松赚取￥${earnings.toFixed(2)}！`
    ];
    
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    // 创建庆祝通知元素
    const notification = document.createElement('div');
    notification.className = 'celebration-notification';
    notification.innerHTML = `
      <div class="celebration-content">
        <div class="celebration-emoji">🎉</div>
        <div class="celebration-text">${message}</div>
        <div class="celebration-sparkles">✨✨✨</div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    // 4秒后移除
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 500);
    }, 4000);
  }
  
  createConfettiExplosion() {
    // 创建多个彩色纸屑
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd', '#98d8c8'];
    const confettiCount = 30;
    
    for (let i = 0; i < confettiCount; i++) {
      setTimeout(() => {
        this.createConfettiPiece(colors[Math.floor(Math.random() * colors.length)]);
      }, i * 50); // 错开时间创建
    }
  }
  
  createConfettiPiece(color) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-piece';
    confetti.style.backgroundColor = color;
    confetti.style.left = Math.random() * window.innerWidth + 'px';
    confetti.style.top = '-10px';
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    
    document.body.appendChild(confetti);
    
    // 添加下落动画
    confetti.style.animation = `confettiFall ${2 + Math.random() * 2}s ease-out forwards`;
    
    // 4秒后移除
    setTimeout(() => {
      if (confetti.parentNode) {
        confetti.parentNode.removeChild(confetti);
      }
    }, 4000);
  }
  
  checkMilestones(hours, amount) {
    const milestones = [
      { type: 'time', value: 1, message: '🎉 恭喜！已工作1小时！' },
      { type: 'time', value: 2, message: '💪 坚持！已工作2小时！' },
      { type: 'time', value: 4, message: '⭐ 半天过去了！已工作4小时！' },
      { type: 'time', value: 6, message: '🚀 快下班了！已工作6小时！' },
      { type: 'time', value: 8, message: '🎊 完美！完成8小时工作日！' },
      { type: 'amount', value: 50, message: '💰 赚到50元了！' },
      { type: 'amount', value: 100, message: '💎 突破100元大关！' },
      { type: 'amount', value: 200, message: '🏆 今日收入达到200元！' }
    ];
    
    milestones.forEach(milestone => {
      const key = `${milestone.type}_${milestone.value}`;
      const currentValue = milestone.type === 'time' ? hours : amount;
      
      if (currentValue >= milestone.value && !this.achievedMilestones.has(key)) {
        this.achievedMilestones.add(key);
        this.showMilestoneNotification(milestone.message);
      }
    });
  }
  
  showMilestoneNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = 'milestone-notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
      notification.classList.add('show');
    }, 100);
    
    // 3秒后移除
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }

  animateAmountChange(oldAmount, newAmount) {
    const amountElement = document.getElementById('amount');
    const increment = newAmount - oldAmount;
    
    // 添加滚动动画类
    amountElement.classList.add('rolling');
    
    // 更新显示的数字
    amountElement.textContent = newAmount.toFixed(2);
    
    // 如果增量较大，创建金币动画
    if (increment > 0.1) {
      this.createCoinAnimation();
    }
    
    // 移除动画类
    setTimeout(() => {
      amountElement.classList.remove('rolling');
    }, 500);
  }

  createCoinAnimation() {
    const coin = document.createElement('div');
    coin.className = 'coin falling';
    coin.textContent = '￥';
    
    // 随机位置
    coin.style.left = Math.random() * (window.innerWidth - 30) + 'px';
    coin.style.top = '-30px';
    
    document.body.appendChild(coin);
    
    // 3秒后移除
    setTimeout(() => {
      if (coin.parentNode) {
        coin.parentNode.removeChild(coin);
      }
    }, 3000);
  }

  toggleBossMode() {
    const mainDisplay = document.getElementById('mainDisplay');
    const workDisplay = document.getElementById('workDisplay');
    
    this.isBossMode = !this.isBossMode;
    
    if (this.isBossMode) {
      mainDisplay.classList.add('hidden');
      workDisplay.classList.remove('hidden');
    } else {
      mainDisplay.classList.remove('hidden');
      workDisplay.classList.add('hidden');
    }
  }

  createSettingsPanel() {
    // 创建设置按钮
    const settingsBtn = document.createElement('button');
    settingsBtn.className = 'settings-btn';
    settingsBtn.innerHTML = '⚙️';
    settingsBtn.title = '设置';
    document.body.appendChild(settingsBtn);
    
    settingsBtn.addEventListener('click', () => this.showSettings());
  }

  showSettings() {
    const currentSalary = (this.hourlyRate * 8 * 22).toFixed(0); // 估算月薪
    
    const newSalary = prompt(
      `当前月薪设置: ${currentSalary}元\n\n请输入您的月薪（元）:`,
      currentSalary
    );
    
    if (newSalary && !isNaN(newSalary) && newSalary > 0) {
      // 重新计算时薪（假设每月22个工作日，每天8小时）
      this.hourlyRate = parseFloat(newSalary) / (22 * 8);
      this.saveSettings();
      
      // 重启计时器
      this.stop();
      this.start();
      
      alert(`设置已保存！\n月薪: ${newSalary}元\n时薪: ${this.hourlyRate.toFixed(2)}元`);
    }
  }

  // 获取今日预计收入
  getTodayEstimate() {
    return this.hourlyRate * 8; // 8小时工作日
  }

  // 获取当前工作时长（小时）
  getCurrentWorkHours() {
    if (!this.startTime) return 0;
    return (new Date() - this.startTime) / (1000 * 60 * 60);
  }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  window.salaryTracker = new SalaryTracker();
  
  // 添加页面可见性检测，防止后台运行时计算错误
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.salaryTracker.stop();
    } else {
      window.salaryTracker.start();
    }
  });
  
  // 页面关闭前保存数据
  window.addEventListener('beforeunload', () => {
    window.salaryTracker.saveSettings();
  });
});

// 防止右键菜单（增加隐蔽性）
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

// 防止选择文本
document.addEventListener('selectstart', (e) => {
  e.preventDefault();
});
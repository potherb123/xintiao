class AnimationEngine {
  constructor() {
    this.particles = [];
    this.canvas = null;
    this.ctx = null;
    this.animationId = null;
    this.isRunning = false;
    
    this.init();
  }

  init() {
    this.createCanvas();
    this.setupParticleSystem();
    this.start();
  }

  createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.style.position = 'fixed';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.pointerEvents = 'none';
    this.canvas.style.zIndex = '1';
    
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
    
    document.body.appendChild(this.canvas);
    
    // 监听窗口大小变化
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setupParticleSystem() {
    // 创建初始粒子
    for (let i = 0; i < 20; i++) {
      this.createParticle();
    }
  }

  createParticle() {
    const particle = {
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.1,
      type: Math.random() > 0.5 ? '￥' : '💰',
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02
    };
    
    this.particles.push(particle);
  }

  updateParticles() {
    this.particles.forEach(particle => {
      // 更新位置
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.rotationSpeed;
      
      // 边界检测
      if (particle.x < 0 || particle.x > this.canvas.width) {
        particle.vx *= -1;
      }
      if (particle.y < 0 || particle.y > this.canvas.height) {
        particle.vy *= -1;
      }
      
      // 保持在画布内
      particle.x = Math.max(0, Math.min(this.canvas.width, particle.x));
      particle.y = Math.max(0, Math.min(this.canvas.height, particle.y));
    });
  }

  drawParticles() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.particles.forEach(particle => {
      this.ctx.save();
      
      this.ctx.globalAlpha = particle.opacity;
      this.ctx.translate(particle.x, particle.y);
      this.ctx.rotate(particle.rotation);
      
      if (particle.type === '￥') {
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = `${particle.size * 8}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText('￥', 0, 0);
      } else {
        this.ctx.font = `${particle.size * 6}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText('💰', 0, 0);
      }
      
      this.ctx.restore();
    });
  }

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.animate();
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  animate() {
    if (!this.isRunning) return;
    
    this.updateParticles();
    this.drawParticles();
    
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  // 创建金钱爆炸效果
  createMoneyBurst(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = Math.random() * 3 + 2;
      
      const particle = {
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 2 + 1,
        opacity: 1,
        type: Math.random() > 0.5 ? '￥' : '💰',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.1,
        life: 60, // 帧数
        maxLife: 60
      };
      
      this.particles.push(particle);
    }
  }

  // 隐藏/显示粒子效果
  toggle(visible) {
    this.canvas.style.display = visible ? 'block' : 'none';
    if (visible) {
      this.start();
    } else {
      this.stop();
    }
  }
}

// 数字滚动动画类
class NumberAnimation {
  static animateNumber(element, from, to, duration = 1000) {
    const startTime = performance.now();
    const difference = to - from;
    
    function updateNumber(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // 使用缓动函数
      const easeProgress = NumberAnimation.easeOutCubic(progress);
      const currentValue = from + (difference * easeProgress);
      
      element.textContent = currentValue.toFixed(2);
      
      if (progress < 1) {
        requestAnimationFrame(updateNumber);
      }
    }
    
    requestAnimationFrame(updateNumber);
  }
  
  static easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  
  // 数字跳动效果
  static bounceNumber(element) {
    element.style.transform = 'scale(1.1)';
    element.style.transition = 'transform 0.2s ease';
    
    setTimeout(() => {
      element.style.transform = 'scale(1)';
    }, 200);
  }
}

// 主题管理器
class ThemeManager {
  constructor() {
    this.themes = {
      default: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        primaryColor: '#27ae60',
        accentColor: '#ffd700'
      },
      dark: {
        background: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
        primaryColor: '#2ecc71',
        accentColor: '#f39c12'
      },
      ocean: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        primaryColor: '#3498db',
        accentColor: '#1abc9c'
      },
      sunset: {
        background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
        primaryColor: '#e74c3c',
        accentColor: '#f39c12'
      }
    };
    
    this.currentTheme = 'default';
    this.loadTheme();
  }
  
  loadTheme() {
    const saved = localStorage.getItem('selectedTheme');
    if (saved && this.themes[saved]) {
      this.currentTheme = saved;
    }
    this.applyTheme(this.currentTheme);
  }
  
  applyTheme(themeName) {
    if (!this.themes[themeName]) return;
    
    const theme = this.themes[themeName];
    document.body.style.background = theme.background;
    
    const amountElement = document.getElementById('amount');
    if (amountElement) {
      amountElement.style.color = theme.primaryColor;
    }
    
    this.currentTheme = themeName;
    localStorage.setItem('selectedTheme', themeName);
  }
  
  getAvailableThemes() {
    return Object.keys(this.themes);
  }
}

// 音效管理器
class SoundManager {
  constructor() {
    this.enabled = false;
    this.audioContext = null;
    this.loadSettings();
  }
  
  loadSettings() {
    const settings = localStorage.getItem('soundSettings');
    if (settings) {
      this.enabled = JSON.parse(settings).enabled || false;
    }
  }
  
  saveSettings() {
    localStorage.setItem('soundSettings', JSON.stringify({
      enabled: this.enabled
    }));
  }
  
  toggle() {
    this.enabled = !this.enabled;
    this.saveSettings();
    return this.enabled;
  }
  
  // 播放金币音效
  playCoinSound() {
    if (!this.enabled) return;
    
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.1);
    } catch (e) {
      console.warn('音效播放失败:', e);
    }
  }
}

// 初始化动画引擎
document.addEventListener('DOMContentLoaded', () => {
  window.animationEngine = new AnimationEngine();
  window.themeManager = new ThemeManager();
  window.soundManager = new SoundManager();
  
  // 监听老板键，同时控制动画
  const originalToggleBossMode = window.salaryTracker?.toggleBossMode;
  if (originalToggleBossMode) {
    window.salaryTracker.toggleBossMode = function() {
      originalToggleBossMode.call(this);
      window.animationEngine.toggle(!this.isBossMode);
    };
  }
});
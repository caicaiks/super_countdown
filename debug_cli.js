const CountdownManager = require('./miniprogram/utils/countdown.js');
const readline = require('readline');

// 清屏并打印状态
function render(timers) {
  readline.cursorTo(process.stdout, 0, 0);
  readline.clearScreenDown(process.stdout);
  
  console.log('=== 本地调试模式 (按 Ctrl+C 退出) ===\n');
  
  if (timers.length === 0) {
    console.log('当前没有进行中的倒计时...');
    console.log('正在添加新任务...');
    return;
  }

  console.log('进行中的倒计时:');
  console.log('----------------------------------------');
  timers.forEach(t => {
    const totalSeconds = Math.floor(t.remainingMs / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    const timeStr = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    
    // 简单的进度条
    const percent = t.remainingMs / t.totalMs;
    const barLength = 20;
    const filled = Math.floor(barLength * percent);
    const bar = '[' + '='.repeat(filled) + ' '.repeat(barLength - filled) + ']';
    
    console.log(`${t.label.padEnd(8)} | ${timeStr} ${bar}`);
  });
  console.log('----------------------------------------');
}

// 初始化管理器
const manager = new CountdownManager({
  onUpdate: (timers) => {
    render(timers);
  },
  onComplete: (t) => {
    // 稍微延迟打印，避免被立即刷新的 render 覆盖太快
    setTimeout(() => {
      console.log(`\n✅ 任务完成: ${t.label}`);
    }, 100);
  }
});

// 模拟用户操作：启动几个倒计时
console.log('启动本地模拟...');
manager.add(10 * 1000, '测试10秒');
manager.add(65 * 1000, '测试1分05'); // 1分05秒
manager.add(5 * 1000, '快跑5秒');

// 模拟中途动态添加
setTimeout(() => {
  manager.add(15 * 1000, '动态添加');
}, 3000);

// 保持进程运行
setInterval(() => {}, 1000);

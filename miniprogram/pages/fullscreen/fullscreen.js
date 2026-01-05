const CountdownManager = require('../../utils/countdown.js');

function formatTime(ms) {
  if (ms < 0) ms = 0;
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  const mm = m < 10 ? '0' + m : '' + m;
  const ss = s < 10 ? '0' + s : '' + s;
  return mm + ':' + ss;
}

Page({
  data: {
    displayTime: '00:00'
  },
  onLoad(options) {
    const seconds = parseInt(options.seconds, 10);
    if (seconds && seconds > 0) {
      this.startCountdown(seconds);
    }
  },
  onShow() {
    // 强制横屏
    wx.setPageOrientation({
      orientation: 'landscape'
    });
    // 保持屏幕常亮
    wx.setKeepScreenOn({
      keepScreenOn: true
    });
  },
  onUnload() {
    // 恢复竖屏
    wx.setPageOrientation({
      orientation: 'portrait'
    });
    if (this.manager) {
      this.manager.stopTick();
    }
  },
  startCountdown(seconds) {
    const self = this;
    this.manager = new CountdownManager({
      onUpdate: timers => {
        if (timers.length > 0) {
          const t = timers[0];
          self.setData({
            displayTime: formatTime(t.remainingMs)
          });
        }
      },
      onComplete: () => {
        self.setData({ displayTime: '00:00' });
        wx.vibrateLong();
        wx.showModal({
          title: '时间到',
          content: '倒计时结束',
          showCancel: false,
          success() {
            wx.navigateBack();
          }
        });
      }
    });
    this.manager.add(seconds * 1000, 'fullscreen');
  },
  exitFullscreen() {
    wx.navigateBack();
  }
})

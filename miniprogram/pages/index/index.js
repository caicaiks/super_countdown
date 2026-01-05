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
    presets: [],
    activeTimers: [],
    inputValue: '',
    inputUnit: 'minute', // 'minute' or 'second'
    isFullScreenMode: false
  },
  onLoad() {
    const saved = wx.getStorageSync('presets');
    const savedUnit = wx.getStorageSync('inputUnit');
    const savedFullScreen = wx.getStorageSync('isFullScreenMode');
    
    // 默认预设：30秒(30), 1分钟(60), 2分钟(120)
    const secondsList = Array.isArray(saved) && saved.length > 0 ? saved : [30, 60, 120];
    const presets = secondsList.map(s => ({ seconds: s, label: s >= 60 && s % 60 === 0 ? (s / 60) + '分钟' : s + '秒' }));
    this.secondsList = secondsList;
    this.setData({ 
      presets,
      inputUnit: savedUnit || 'minute',
      isFullScreenMode: savedFullScreen || false
    });
    const self = this;
    this.manager = new CountdownManager({
      onUpdate: timers => {
        const mapped = timers.map(t => ({
          id: t.id,
          label: t.label,
          totalMs: t.totalMs,
          remainingMs: t.remainingMs,
          display: formatTime(t.remainingMs)
        }));
        self.setData({ activeTimers: mapped });
      },
      onComplete: t => {
        const arr = self.data.activeTimers.filter(x => x.id !== t.id);
        self.setData({ activeTimers: arr });
        wx.vibrateLong(); // 震动提示
      }
    });
  },
  onUnload() {
    if (this.manager) this.manager.stopTick();
  },
  startFromPreset(e) {
    // 全屏模式跳转
    const seconds = e.currentTarget.dataset.seconds;
    if (this.data.isFullScreenMode) {
      // 停止当前可能的倒计时
      this.manager.clearAll();
      wx.navigateTo({
        url: `/pages/fullscreen/fullscreen?seconds=${seconds}`
      });
      return;
    }

    // 单任务模式：先清除当前倒计时
    this.manager.clearAll();
    
    const label = seconds >= 60 && seconds % 60 === 0 ? (seconds / 60) + '分钟' : seconds + '秒';
    this.manager.add(seconds * 1000, label);
  },
  toggleFullScreenMode(e) {
    const val = e.detail.value;
    this.setData({ isFullScreenMode: val });
    wx.setStorageSync('isFullScreenMode', val);
  },
  deletePreset(e) {
    const seconds = e.currentTarget.dataset.seconds;
    const self = this;
    wx.showModal({
      title: '删除预设',
      content: '确定要删除这个预设吗？',
      confirmColor: '#FF3B30',
      success(res) {
        if (res.confirm) {
          const newSecondsList = self.secondsList.filter(s => s !== seconds);
          self.secondsList = newSecondsList;
          const presets = newSecondsList.map(s => ({ seconds: s, label: s >= 60 && s % 60 === 0 ? (s / 60) + '分钟' : s + '秒' }));
          self.setData({ presets });
          wx.setStorageSync('presets', newSecondsList);
        }
      }
    });
  },
  removeTimer(e) {
    const id = e.currentTarget.dataset.id;
    this.manager.remove(id);
  },
  addPreset() {
    if (this.secondsList && this.secondsList.length >= 6) {
      wx.showToast({
        title: '最多只能添加6个预设',
        icon: 'none'
      });
      return;
    }
    const val = parseInt(this.data.inputValue, 10);
    if (!isNaN(val) && val > 0) {
      let seconds = val;
      if (this.data.inputUnit === 'minute') {
        seconds = val * 60;
      }
      
      const secondsList = (this.secondsList || []).concat([seconds]);
      this.secondsList = secondsList;
      const presets = secondsList.map(s => ({ seconds: s, label: s >= 60 && s % 60 === 0 ? (s / 60) + '分钟' : s + '秒' }));
      this.setData({ presets, inputValue: '' });
      wx.setStorageSync('presets', secondsList);
    }
  },
  inputValueChange(e) {
    this.setData({ inputValue: e.detail.value });
  },
  toggleUnit() {
    const nextUnit = this.data.inputUnit === 'minute' ? 'second' : 'minute';
    this.setData({
      inputUnit: nextUnit
    });
    wx.setStorageSync('inputUnit', nextUnit);
  }
})

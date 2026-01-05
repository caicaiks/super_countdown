const HOLIDAYS_2026 = [
  { name: '元旦', date: '2026-01-01' },
  { name: '春节', date: '2026-02-15' },
  { name: '清明节', date: '2026-04-04' },
  { name: '劳动节', date: '2026-05-01' },
  { name: '端午节', date: '2026-06-19' },
  { name: '中秋节', date: '2026-09-25' },
  { name: '国庆节', date: '2026-10-01' },
  { name: '2027元旦', date: '2027-01-01' }
];

Page({
  data: {
    offWorkTime: '18:00',
    remaining: '00:00:00',
    isOffWork: false,
    timer: null,
    nextHoliday: null,
    holidayDiff: { days: 0, hours: 0, minutes: 0, seconds: 0 }
  },
  onLoad() {
    const saved = wx.getStorageSync('offWorkTime');
    if (saved) {
      this.setData({ offWorkTime: saved });
    }
    this.startTimer();
  },
  onUnload() {
    this.stopTimer();
  },
  onShow() {
    this.updateTimer(); // 页面显示时立即刷新一次
  },
  startTimer() {
    this.stopTimer();
    this.updateTimer();
    this.data.timer = setInterval(() => {
      this.updateTimer();
    }, 1000);
  },
  stopTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  },
  updateTimer() {
    const now = new Date();
    
    // 1. 下班倒计时逻辑
    const [h, m] = this.data.offWorkTime.split(':').map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);

    const diff = target.getTime() - now.getTime();
    let isOffWork = false;
    let remaining = '00:00:00';

    if (diff <= 0) {
      isOffWork = true;
    } else {
      const hours = Math.floor(diff / 1000 / 60 / 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      
      const hh = hours.toString().padStart(2, '0');
      const mm = minutes.toString().padStart(2, '0');
      const ss = seconds.toString().padStart(2, '0');
      remaining = `${hh}:${mm}:${ss}`;
    }

    // 2. 节假日倒计时逻辑
    let nextHoliday = this.data.nextHoliday;
    
    // 只有第一次或者当前节假日过期时才重新查找
    if (!nextHoliday || new Date(nextHoliday.date).getTime() < now.getTime()) {
      nextHoliday = HOLIDAYS_2026.find(h => {
        // 比较日期字符串即可，因为格式固定 'YYYY-MM-DD'
        // 注意：这里需要精确到天，如果今天就是节假日，应该算“已到达”还是“下一年的”？
        // 通常逻辑是：如果今天是节假日当天，显示“正在过节”或者找下一个。
        // 为了简化，我们找 date > today 的
        const d = new Date(h.date);
        return d.getTime() > now.getTime();
      });
    }

    let holidayDiff = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    if (nextHoliday) {
      const holidayDate = new Date(nextHoliday.date + ' 00:00:00');
      const hDiff = holidayDate.getTime() - now.getTime();
      if (hDiff > 0) {
        holidayDiff = {
          days: Math.floor(hDiff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((hDiff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((hDiff / (1000 * 60)) % 60),
          seconds: Math.floor((hDiff / 1000) % 60)
        };
      }
    }

    this.setData({
      isOffWork,
      remaining,
      nextHoliday: nextHoliday || null,
      holidayDiff
    });
  },
  bindTimeChange(e) {
    const val = e.detail.value;
    this.setData({ offWorkTime: val });
    wx.setStorageSync('offWorkTime', val);
    this.updateTimer();
  }
})

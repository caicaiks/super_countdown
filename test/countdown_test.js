const CountdownManager = require('../miniprogram/utils/countdown.js');
const mgr = new CountdownManager({
  onUpdate: () => {},
  onComplete: t => {
    console.log('完成', t.label);
  }
});
mgr.add(2000, '2秒');
mgr.add(3000, '3秒');
mgr.add(5000, '5秒');
setTimeout(() => process.exit(0), 6000);

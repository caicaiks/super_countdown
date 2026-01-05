function CountdownManager(opts) {
  this.timers = [];
  this.intervalId = null;
  this.onUpdate = opts && opts.onUpdate ? opts.onUpdate : function () {};
  this.onComplete = opts && opts.onComplete ? opts.onComplete : function () {};
}

CountdownManager.prototype.add = function (durationMs, label) {
  var id = Date.now().toString(36) + Math.random().toString(16).slice(2);
  this.timers.push({ id: id, totalMs: durationMs, remainingMs: durationMs, label: label });
  this.ensureTick();
  this.onUpdate(this.getTimers());
  return id;
};

CountdownManager.prototype.remove = function (id) {
  this.timers = this.timers.filter(function (t) { return t.id !== id; });
  if (this.timers.length === 0) this.stopTick();
  this.onUpdate(this.getTimers());
};

CountdownManager.prototype.clearAll = function () {
  this.timers = [];
  this.stopTick();
  this.onUpdate(this.getTimers());
};

CountdownManager.prototype.ensureTick = function () {
  if (this.intervalId) return;
  var self = this;
  this.intervalId = setInterval(function () { self.tick(); }, 1000);
};

CountdownManager.prototype.stopTick = function () {
  if (this.intervalId) {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }
};

CountdownManager.prototype.tick = function () {
  if (this.timers.length === 0) {
    this.stopTick();
    return;
  }
  this.timers = this.timers.map(function (t) {
    return { id: t.id, totalMs: t.totalMs, remainingMs: t.remainingMs - 1000, label: t.label };
  });
  var completed = this.timers.filter(function (t) { return t.remainingMs <= 0; });
  if (completed.length > 0) {
    var self = this;
    completed.forEach(function (t) { self.onComplete(t); });
    this.timers = this.timers.filter(function (t) { return t.remainingMs > 0; });
  }
  this.onUpdate(this.getTimers());
  if (this.timers.length === 0) this.stopTick();
};

CountdownManager.prototype.getTimers = function () {
  return this.timers.slice();
};

module.exports = CountdownManager;

const Store = {
  state: Vue.reactive({
    config: { parentPinHash: null, currentRole: 'child', initialized: false },
    points: { balance: 0, history: [] },
    submissions: [],
    gifts: [],
    redemptions: []
  }),

  init() {
    this.load('reward_config', 'config');
    this.load('reward_points', 'points');
    this.load('reward_submissions', 'submissions');
    this.load('reward_gifts', 'gifts');
    this.load('reward_redemptions', 'redemptions');
  },

  load(key, field) {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(this.state[field])) {
          this.state[field].splice(0, this.state[field].length, ...parsed);
        } else {
          Object.assign(this.state[field], parsed);
        }
      }
    } catch (e) {
      console.warn(`Failed to load ${key}:`, e);
    }
  },

  save(key, field) {
    try {
      localStorage.setItem(key, JSON.stringify(this.state[field]));
    } catch (e) {
      console.error(`Storage save failed for ${key}:`, e);
      alert('Storage is full. Please go to Settings to clean up old data.');
    }
  },

  saveConfig() { this.save('reward_config', 'config'); },
  savePoints() { this.save('reward_points', 'points'); },
  saveSubmissions() { this.save('reward_submissions', 'submissions'); },
  saveGifts() { this.save('reward_gifts', 'gifts'); },
  saveRedemptions() { this.save('reward_redemptions', 'redemptions'); },

  // --- Config actions ---
  async setPin(pin) {
    const hash = await this.hashPin(pin);
    this.state.config.parentPinHash = hash;
    this.state.config.initialized = true;
    this.saveConfig();
  },

  async verifyPin(pin) {
    const hash = await this.hashPin(pin);
    return hash === this.state.config.parentPinHash;
  },

  async hashPin(pin) {
    const encoder = new TextEncoder();
    const data = encoder.encode(pin + '_reward_app_salt');
    const buffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  switchRole(role) {
    this.state.config.currentRole = role;
    this.saveConfig();
  },

  // --- Submission actions ---
  submitAnswer(imageData, thumbnailData) {
    const submission = {
      id: 'sub_' + Date.now(),
      imageData,
      thumbnailData,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewResult: null
    };
    this.state.submissions.unshift(submission);
    this.saveSubmissions();
    return submission;
  },

  reviewAnswer(submissionId, approved) {
    const sub = this.state.submissions.find(s => s.id === submissionId);
    if (!sub || sub.status !== 'pending') return false;

    sub.status = approved ? 'approved' : 'rejected';
    sub.reviewedAt = new Date().toISOString();
    sub.reviewResult = approved ? 'correct' : 'wrong';
    this.saveSubmissions();

    const delta = approved ? 1 : -1;
    const newBalance = Math.max(0, this.state.points.balance + delta);
    const actualDelta = newBalance - this.state.points.balance;
    this.state.points.balance = newBalance;
    this.state.points.history.unshift({
      id: 'evt_' + Date.now(),
      type: approved ? 'earn' : 'deduct',
      amount: actualDelta,
      reason: approved ? 'Answer approved' : 'Answer rejected',
      submissionId,
      timestamp: new Date().toISOString()
    });
    this.savePoints();
    return true;
  },

  // --- Gift actions ---
  addGift(name, pointsCost, imageData, addedBy) {
    const gift = {
      id: 'gift_' + Date.now(),
      name,
      pointsCost: Math.max(1, Math.round(pointsCost)),
      imageData: imageData || null,
      addedBy: addedBy || 'child',
      createdAt: new Date().toISOString(),
      active: true
    };
    this.state.gifts.unshift(gift);
    this.saveGifts();
    return gift;
  },

  toggleGift(giftId) {
    const gift = this.state.gifts.find(g => g.id === giftId);
    if (gift) {
      gift.active = !gift.active;
      this.saveGifts();
    }
  },

  removeGift(giftId) {
    const idx = this.state.gifts.findIndex(g => g.id === giftId);
    if (idx !== -1) {
      this.state.gifts.splice(idx, 1);
      this.saveGifts();
    }
  },

  // --- Redemption actions ---
  redeemGift(giftId) {
    const gift = this.state.gifts.find(g => g.id === giftId && g.active);
    if (!gift) return { success: false, reason: 'Gift not found' };
    if (this.state.points.balance < gift.pointsCost) {
      return { success: false, reason: 'Insufficient points' };
    }

    this.state.points.balance -= gift.pointsCost;
    this.state.points.history.unshift({
      id: 'evt_' + Date.now(),
      type: 'redeem',
      amount: -gift.pointsCost,
      reason: `Redeemed: ${gift.name}`,
      giftId,
      timestamp: new Date().toISOString()
    });
    this.savePoints();

    const redemption = {
      id: 'rdm_' + Date.now(),
      giftId,
      giftName: gift.name,
      giftImage: gift.imageData,
      pointsCost: gift.pointsCost,
      status: 'pending',
      redeemedAt: new Date().toISOString(),
      fulfilledAt: null
    };
    this.state.redemptions.unshift(redemption);
    this.saveRedemptions();
    return { success: true, redemption };
  },

  fulfillRedemption(redemptionId) {
    const r = this.state.redemptions.find(rd => rd.id === redemptionId);
    if (r) {
      r.status = 'fulfilled';
      r.fulfilledAt = new Date().toISOString();
      this.saveRedemptions();
    }
  },

  // --- Computed helpers ---
  get pendingSubmissions() {
    return this.state.submissions.filter(s => s.status === 'pending');
  },

  get pendingRedemptions() {
    return this.state.redemptions.filter(r => r.status === 'pending');
  },

  get activeGifts() {
    return this.state.gifts.filter(g => g.active);
  },

  // --- Storage management ---
  getStorageUsage() {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('reward_')) {
        total += localStorage.getItem(key).length * 2;
      }
    }
    return total;
  },

  archiveOldSubmissions(daysOld = 30) {
    const cutoff = Date.now() - daysOld * 24 * 60 * 60 * 1000;
    let archived = 0;
    this.state.submissions.forEach(s => {
      if (s.status !== 'pending' && new Date(s.submittedAt).getTime() < cutoff && s.imageData) {
        s.imageData = null;
        s.thumbnailData = null;
        archived++;
      }
    });
    if (archived > 0) this.saveSubmissions();
    return archived;
  },

  exportData() {
    return JSON.stringify({
      config: { ...this.state.config, parentPinHash: undefined },
      points: this.state.points,
      submissions: this.state.submissions.map(s => ({ ...s, imageData: undefined, thumbnailData: undefined })),
      gifts: this.state.gifts,
      redemptions: this.state.redemptions
    }, null, 2);
  },

  clearAllData() {
    localStorage.removeItem('reward_config');
    localStorage.removeItem('reward_points');
    localStorage.removeItem('reward_submissions');
    localStorage.removeItem('reward_gifts');
    localStorage.removeItem('reward_redemptions');
    location.reload();
  }
};

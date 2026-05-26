const Store = {
  state: Vue.reactive({
    config: { accounts: [], currentRole: null, currentUser: null, initialized: false },
    points: { balance: 0, history: [] },
    submissions: [],
    gifts: [],
    redemptions: [],
    papers: []
  }),

  init() {
    this.load('reward_config', 'config');
    this.load('reward_points', 'points');
    this.load('reward_submissions', 'submissions');
    this.load('reward_gifts', 'gifts');
    this.load('reward_redemptions', 'redemptions');
    this.load('reward_papers', 'papers');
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
      alert('存储空间已满，请前往设置清理旧数据。');
    }
  },

  saveConfig() { this.save('reward_config', 'config'); },
  savePoints() { this.save('reward_points', 'points'); },
  saveSubmissions() { this.save('reward_submissions', 'submissions'); },
  saveGifts() { this.save('reward_gifts', 'gifts'); },
  saveRedemptions() { this.save('reward_redemptions', 'redemptions'); },
  savePapers() { this.save('reward_papers', 'papers'); },

  // --- 账号系统 ---
  async hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + '_reward_app_salt');
    const buffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  async register(username, password, role) {
    const existing = this.state.config.accounts.find(a => a.username === username);
    if (existing) return { success: false, reason: '用户名已存在' };
    const passwordHash = await this.hashPassword(password);
    this.state.config.accounts.push({ username, passwordHash, role });
    const hasParent = this.state.config.accounts.some(a => a.role === 'parent');
    const hasChild = this.state.config.accounts.some(a => a.role === 'child');
    if (hasParent && hasChild) {
      this.state.config.initialized = true;
    }
    this.saveConfig();
    return { success: true };
  },

  async login(username, password) {
    const account = this.state.config.accounts.find(a => a.username === username);
    if (!account) return { success: false, reason: '用户名不存在' };
    const hash = await this.hashPassword(password);
    if (hash !== account.passwordHash) return { success: false, reason: '密码错误' };
    this.state.config.currentRole = account.role;
    this.state.config.currentUser = account.username;
    this.saveConfig();
    return { success: true, role: account.role };
  },

  logout() {
    this.state.config.currentRole = null;
    this.state.config.currentUser = null;
    this.saveConfig();
  },

  async changePassword(username, oldPassword, newPassword) {
    const account = this.state.config.accounts.find(a => a.username === username);
    if (!account) return { success: false, reason: '账号不存在' };
    const oldHash = await this.hashPassword(oldPassword);
    if (oldHash !== account.passwordHash) return { success: false, reason: '旧密码错误' };
    account.passwordHash = await this.hashPassword(newPassword);
    this.saveConfig();
    return { success: true };
  },

  switchRole(role) {
    this.state.config.currentRole = role;
    this.saveConfig();
  },

  // --- 答题提交 ---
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
      reason: approved ? '答题正确' : '答题错误',
      submissionId,
      timestamp: new Date().toISOString()
    });
    this.savePoints();
    return true;
  },

  // --- 礼物管理 ---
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

  // --- 兑换 ---
  redeemGift(giftId) {
    const gift = this.state.gifts.find(g => g.id === giftId && g.active);
    if (!gift) return { success: false, reason: '礼物不存在' };
    if (this.state.points.balance < gift.pointsCost) {
      return { success: false, reason: '积分不足' };
    }

    this.state.points.balance -= gift.pointsCost;
    this.state.points.history.unshift({
      id: 'evt_' + Date.now(),
      type: 'redeem',
      amount: -gift.pointsCost,
      reason: `兑换：${gift.name}`,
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

  // --- 试卷管理 ---
  addPaper(name, fileData, fileType, thumbnailData) {
    const paper = {
      id: 'paper_' + Date.now(),
      name,
      fileData,
      fileType,
      thumbnailData: thumbnailData || null,
      uploadedAt: new Date().toISOString()
    };
    this.state.papers.unshift(paper);
    this.savePapers();
    return paper;
  },

  removePaper(paperId) {
    const idx = this.state.papers.findIndex(p => p.id === paperId);
    if (idx !== -1) {
      this.state.papers.splice(idx, 1);
      this.savePapers();
    }
  },

  // --- 计算属性 ---
  get pendingSubmissions() {
    return this.state.submissions.filter(s => s.status === 'pending');
  },

  get pendingRedemptions() {
    return this.state.redemptions.filter(r => r.status === 'pending');
  },

  get activeGifts() {
    return this.state.gifts.filter(g => g.active);
  },

  // --- 存储管理 ---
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
      config: { ...this.state.config, accounts: this.state.config.accounts.map(a => ({ username: a.username, role: a.role })) },
      points: this.state.points,
      submissions: this.state.submissions.map(s => ({ ...s, imageData: undefined, thumbnailData: undefined })),
      gifts: this.state.gifts,
      redemptions: this.state.redemptions,
      papers: this.state.papers.map(p => ({ ...p, fileData: undefined, thumbnailData: undefined }))
    }, null, 2);
  },

  clearAllData() {
    localStorage.removeItem('reward_config');
    localStorage.removeItem('reward_points');
    localStorage.removeItem('reward_submissions');
    localStorage.removeItem('reward_gifts');
    localStorage.removeItem('reward_redemptions');
    localStorage.removeItem('reward_papers');
    location.reload();
  }
};

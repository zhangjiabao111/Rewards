const ParentSettings = {
  template: `
    <div class="parent-settings">
      <h2>设置</h2>
      <div class="settings-section">
        <h3>修改密码</h3>
        <div class="password-form">
          <input v-model="oldPwd" class="input" type="password" placeholder="当前密码" />
          <input v-model="newPwd" class="input" type="password" placeholder="新密码" />
          <input v-model="confirmPwd" class="input" type="password" placeholder="确认新密码" />
          <button class="btn btn-secondary" @click="changePassword">确认修改</button>
        </div>
      </div>
      <div class="settings-section">
        <h3>存储空间</h3>
        <div class="storage-info">
          <div class="storage-bar">
            <div class="storage-fill" :style="{ width: storagePercent + '%' }"></div>
          </div>
          <span>{{ storageMB }} MB / ~5 MB 已使用</span>
        </div>
        <button class="btn btn-secondary" @click="archive">清理旧图片（30天以上）</button>
      </div>
      <div class="settings-section">
        <h3>数据管理</h3>
        <button class="btn btn-secondary" @click="exportData">导出数据 (JSON)</button>
        <button class="btn btn-danger" @click="clearAll">清除所有数据</button>
      </div>
      <div v-if="msg" class="settings-msg" :class="msgType">{{ msg }}</div>
    </div>
  `,
  data() {
    return { msg: '', msgType: '', oldPwd: '', newPwd: '', confirmPwd: '' };
  },
  computed: {
    storageBytes() { return Store.getStorageUsage(); },
    storageMB() { return (this.storageBytes / 1024 / 1024).toFixed(2); },
    storagePercent() { return Math.min(100, (this.storageBytes / (5 * 1024 * 1024)) * 100); }
  },
  methods: {
    async changePassword() {
      if (!this.oldPwd || !this.newPwd || !this.confirmPwd) {
        this.showMsg('请填写所有密码字段', 'error');
        return;
      }
      if (this.newPwd !== this.confirmPwd) {
        this.showMsg('两次新密码输入不一致', 'error');
        return;
      }
      if (this.newPwd.length < 4) {
        this.showMsg('新密码至少4位', 'error');
        return;
      }
      const result = await Store.changePassword(Store.state.config.currentUser, this.oldPwd, this.newPwd);
      if (result.success) {
        this.showMsg('密码修改成功', 'success');
        this.oldPwd = '';
        this.newPwd = '';
        this.confirmPwd = '';
      } else {
        this.showMsg(result.reason, 'error');
      }
    },
    showMsg(text, type) {
      this.msg = text;
      this.msgType = type;
      setTimeout(() => { this.msg = ''; }, 3000);
    },
    archive() {
      const count = Store.archiveOldSubmissions();
      this.showMsg(count > 0 ? `已清理 ${count} 条旧记录。` : '没有需要清理的内容。', 'success');
    },
    exportData() {
      const data = Store.exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reward_export_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    clearAll() {
      if (confirm('这将删除所有数据，包括积分、提交记录和礼物。确定要继续吗？')) {
        if (confirm('真的确定吗？此操作不可撤销！')) {
          Store.clearAllData();
        }
      }
    }
  }
};

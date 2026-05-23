const ParentSettings = {
  template: `
    <div class="parent-settings">
      <h2>Settings</h2>
      <div class="settings-section">
        <h3>Change PIN</h3>
        <button class="btn btn-secondary" @click="changePin">Change Parent PIN</button>
      </div>
      <div class="settings-section">
        <h3>Storage</h3>
        <div class="storage-info">
          <div class="storage-bar">
            <div class="storage-fill" :style="{ width: storagePercent + '%' }"></div>
          </div>
          <span>{{ storageMB }} MB / ~5 MB used</span>
        </div>
        <button class="btn btn-secondary" @click="archive">Archive Old Images (30+ days)</button>
      </div>
      <div class="settings-section">
        <h3>Data Management</h3>
        <button class="btn btn-secondary" @click="exportData">Export Data (JSON)</button>
        <button class="btn btn-danger" @click="clearAll">Clear All Data</button>
      </div>
      <div v-if="msg" class="settings-msg">{{ msg }}</div>
    </div>
  `,
  emits: ['change-pin'],
  data() {
    return { msg: '' };
  },
  computed: {
    storageBytes() { return Store.getStorageUsage(); },
    storageMB() { return (this.storageBytes / 1024 / 1024).toFixed(2); },
    storagePercent() { return Math.min(100, (this.storageBytes / (5 * 1024 * 1024)) * 100); }
  },
  methods: {
    changePin() { this.$emit('change-pin'); },
    archive() {
      const count = Store.archiveOldSubmissions();
      this.msg = count > 0 ? `Archived ${count} old submission(s).` : 'Nothing to archive.';
      setTimeout(() => { this.msg = ''; }, 3000);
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
      if (confirm('This will delete ALL data including points, submissions, and gifts. Are you sure?')) {
        if (confirm('REALLY sure? This cannot be undone!')) {
          Store.clearAllData();
        }
      }
    }
  }
};

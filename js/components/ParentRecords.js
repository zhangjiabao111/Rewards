const ParentRecords = {
  template: `
    <div class="parent-records">
      <h2>积分记录</h2>
      <div class="record-summary">
        <div class="summary-item">
          <span class="summary-label">当前余额</span>
          <span class="summary-value">&#11088; {{ points.balance }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">累计获得</span>
          <span class="summary-value earned">+{{ totalEarned }}</span>
        </div>
        <div class="summary-item">
          <span class="summary-label">累计消费</span>
          <span class="summary-value spent">-{{ totalSpent }}</span>
        </div>
      </div>
      <div class="record-filter">
        <button v-for="f in filters" :key="f.key" class="filter-btn" :class="{ active: filter === f.key }" @click="filter=f.key">{{ f.label }}</button>
      </div>
      <div class="record-list">
        <div v-for="item in filteredHistory" :key="item.id" class="record-item">
          <span class="record-icon">{{ item.type === 'earn' ? '&#9989;' : item.type === 'deduct' ? '&#10060;' : '&#127873;' }}</span>
          <div class="record-info">
            <span class="record-reason">{{ item.reason }}</span>
            <span class="record-time">{{ formatDate(item.timestamp) }}</span>
          </div>
          <span class="record-amount" :class="item.type">{{ item.amount > 0 ? '+' : '' }}{{ item.amount }}</span>
        </div>
        <div v-if="!filteredHistory.length" class="empty-state">该分类暂无记录。</div>
      </div>
    </div>
  `,
  data() {
    return {
      filter: 'all',
      filters: [
        { key: 'all', label: '全部' },
        { key: 'earn', label: '获得' },
        { key: 'deduct', label: '扣除' },
        { key: 'redeem', label: '兑换' }
      ]
    };
  },
  computed: {
    points() { return Store.state.points; },
    totalEarned() { return this.points.history.filter(h => h.type === 'earn').reduce((s, h) => s + h.amount, 0); },
    totalSpent() { return Math.abs(this.points.history.filter(h => h.type === 'redeem').reduce((s, h) => s + h.amount, 0)); },
    filteredHistory() {
      if (this.filter === 'all') return this.points.history;
      return this.points.history.filter(h => h.type === this.filter);
    }
  },
  methods: {
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }
};

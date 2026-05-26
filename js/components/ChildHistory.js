const ChildHistory = {
  template: `
    <div class="child-history">
      <h2>兑换记录</h2>
      <div v-if="redemptions.length" class="history-list">
        <div v-for="r in redemptions" :key="r.id" class="history-item">
          <div class="history-icon">
            <img v-if="r.giftImage" :src="r.giftImage" class="history-thumb" />
            <span v-else>&#127873;</span>
          </div>
          <div class="history-info">
            <div class="history-name">{{ r.giftName }}</div>
            <div class="history-meta">&#11088; {{ r.pointsCost }} 积分 &middot; {{ formatDate(r.redeemedAt) }}</div>
          </div>
          <div class="history-status" :class="r.status">
            {{ r.status === 'pending' ? '&#9203; 等待中' : '&#9989; 已完成' }}
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>&#128221; 还没有兑换记录。努力答题赚积分兑换礼物吧！</p>
      </div>
    </div>
  `,
  computed: {
    redemptions() { return Store.state.redemptions; }
  },
  methods: {
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }
};

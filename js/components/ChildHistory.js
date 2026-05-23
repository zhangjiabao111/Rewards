const ChildHistory = {
  template: `
    <div class="child-history">
      <h2>Redemption History</h2>
      <div v-if="redemptions.length" class="history-list">
        <div v-for="r in redemptions" :key="r.id" class="history-item">
          <div class="history-icon">
            <img v-if="r.giftImage" :src="r.giftImage" class="history-thumb" />
            <span v-else>&#127873;</span>
          </div>
          <div class="history-info">
            <div class="history-name">{{ r.giftName }}</div>
            <div class="history-meta">&#11088; {{ r.pointsCost }} points &middot; {{ formatDate(r.redeemedAt) }}</div>
          </div>
          <div class="history-status" :class="r.status">
            {{ r.status === 'pending' ? '&#9203; Waiting' : '&#9989; Done' }}
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>&#128221; No redemptions yet. Earn points and redeem gifts!</p>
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

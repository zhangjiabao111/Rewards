const ChildHome = {
  template: `
    <div class="child-home">
      <div class="points-card">
        <div class="points-label">My Points</div>
        <div class="points-value">{{ points.balance }}</div>
        <div class="points-star">&#11088;</div>
      </div>
      <div class="quick-actions">
        <button class="action-btn action-answer" @click="$emit('navigate', 'answer')">
          <span class="action-icon">&#128248;</span>
          <span>Answer</span>
        </button>
        <button class="action-btn action-store" @click="$emit('navigate', 'store')">
          <span class="action-icon">&#127873;</span>
          <span>Gifts</span>
        </button>
        <button class="action-btn action-wish" @click="$emit('navigate', 'wishlist')">
          <span class="action-icon">&#11088;</span>
          <span>Wishlist</span>
        </button>
      </div>
      <div class="recent-section" v-if="recentHistory.length">
        <h3>Recent Activity</h3>
        <div class="recent-list">
          <div v-for="item in recentHistory" :key="item.id" class="recent-item" :class="item.type">
            <span class="recent-icon">{{ item.type === 'earn' ? '&#9989;' : item.type === 'deduct' ? '&#10060;' : '&#127873;' }}</span>
            <span class="recent-text">{{ item.reason }}</span>
            <span class="recent-amount" :class="item.type">{{ item.amount > 0 ? '+' : '' }}{{ item.amount }}</span>
          </div>
        </div>
      </div>
      <div v-if="pendingCount > 0" class="pending-notice">
        &#9203; {{ pendingCount }} answer(s) waiting for review
      </div>
    </div>
  `,
  emits: ['navigate'],
  computed: {
    points() { return Store.state.points; },
    recentHistory() { return Store.state.points.history.slice(0, 5); },
    pendingCount() { return Store.pendingSubmissions.length; }
  }
};

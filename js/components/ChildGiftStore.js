const ChildGiftStore = {
  template: `
    <div class="child-gift-store">
      <h2>Gift Store</h2>
      <div class="points-badge">&#11088; {{ points.balance }} points</div>
      <div class="gift-grid" v-if="activeGifts.length">
        <div v-for="gift in activeGifts" :key="gift.id" class="gift-card">
          <div class="gift-img-wrap">
            <img v-if="gift.imageData" :src="gift.imageData" class="gift-img" />
            <div v-else class="gift-img-placeholder">&#127873;</div>
          </div>
          <div class="gift-info">
            <div class="gift-name">{{ gift.name }}</div>
            <div class="gift-cost">&#11088; {{ gift.pointsCost }}</div>
          </div>
          <button class="btn btn-redeem" @click="redeem(gift)" :disabled="points.balance < gift.pointsCost">
            {{ points.balance >= gift.pointsCost ? 'Redeem' : 'Need ' + (gift.pointsCost - points.balance) + ' more' }}
          </button>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>&#127873; No gifts yet! Add some in the Wishlist tab.</p>
      </div>
      <div v-if="redeemMsg" class="redeem-msg" :class="redeemMsg.type">{{ redeemMsg.text }}</div>
    </div>
  `,
  data() {
    return { redeemMsg: null };
  },
  computed: {
    points() { return Store.state.points; },
    activeGifts() { return Store.activeGifts; }
  },
  methods: {
    redeem(gift) {
      if (!confirm(`Redeem "${gift.name}" for ${gift.pointsCost} points?`)) return;
      const result = Store.redeemGift(gift.id);
      if (result.success) {
        this.redeemMsg = { type: 'success', text: `&#127881; "${gift.name}" redeemed! Ask your parent to get it for you.` };
      } else {
        this.redeemMsg = { type: 'error', text: result.reason };
      }
      setTimeout(() => { this.redeemMsg = null; }, 3000);
    }
  }
};

const ParentHome = {
  template: `
    <div class="parent-home">
      <h2>Parent Dashboard</h2>
      <div class="dashboard-cards">
        <div class="dash-card" @click="$emit('navigate', 'review')">
          <div class="dash-icon">&#128203;</div>
          <div class="dash-label">Pending Review</div>
          <div class="dash-value">{{ pendingCount }}</div>
          <div v-if="pendingCount" class="dash-badge"></div>
        </div>
        <div class="dash-card">
          <div class="dash-icon">&#11088;</div>
          <div class="dash-label">Total Points</div>
          <div class="dash-value">{{ points.balance }}</div>
        </div>
        <div class="dash-card" @click="$emit('navigate', 'gifts')">
          <div class="dash-icon">&#127873;</div>
          <div class="dash-label">Redemptions</div>
          <div class="dash-value">{{ pendingRedemptions }}</div>
          <div v-if="pendingRedemptions" class="dash-badge"></div>
        </div>
        <div class="dash-card" @click="$emit('navigate', 'records')">
          <div class="dash-icon">&#128200;</div>
          <div class="dash-label">Total Answered</div>
          <div class="dash-value">{{ totalAnswered }}</div>
        </div>
      </div>
      <div v-if="pendingRedemptions" class="redemption-alert">
        &#128276; Child has {{ pendingRedemptions }} gift(s) waiting to be purchased!
      </div>
    </div>
  `,
  emits: ['navigate'],
  computed: {
    points() { return Store.state.points; },
    pendingCount() { return Store.pendingSubmissions.length; },
    pendingRedemptions() { return Store.pendingRedemptions.length; },
    totalAnswered() { return Store.state.submissions.filter(s => s.status !== 'pending').length; }
  }
};

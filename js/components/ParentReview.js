const ParentReview = {
  template: `
    <div class="parent-review">
      <h2>Review Answers</h2>
      <div v-if="pending.length" class="review-list">
        <div v-for="sub in pending" :key="sub.id" class="review-card">
          <div class="review-img-wrap">
            <img :src="sub.imageData || sub.thumbnailData" class="review-img" @click="viewFull(sub)" />
          </div>
          <div class="review-meta">
            Submitted: {{ formatDate(sub.submittedAt) }}
          </div>
          <div class="review-actions">
            <button class="btn btn-approve" @click="approve(sub.id)">&#9989; Correct (+1)</button>
            <button class="btn btn-reject" @click="reject(sub.id)">&#10060; Wrong (-1)</button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>&#9989; All caught up! No pending submissions.</p>
      </div>
      <div v-if="fullImage" class="image-modal" @click="fullImage=null">
        <img :src="fullImage" class="modal-img" />
      </div>
    </div>
  `,
  data() {
    return { fullImage: null };
  },
  computed: {
    pending() { return Store.pendingSubmissions; }
  },
  methods: {
    approve(id) { Store.reviewAnswer(id, true); },
    reject(id) {
      if (confirm('Mark as wrong? (-1 point)')) {
        Store.reviewAnswer(id, false);
      }
    },
    viewFull(sub) { this.fullImage = sub.imageData; },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }
};

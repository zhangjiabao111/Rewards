const ParentReview = {
  template: `
    <div class="parent-review">
      <h2>批改答题</h2>
      <div v-if="pending.length" class="review-list">
        <div v-for="sub in pending" :key="sub.id" class="review-card">
          <div class="review-img-wrap">
            <img :src="sub.imageData || sub.thumbnailData" class="review-img" @click="viewFull(sub)" />
          </div>
          <div class="review-meta">
            提交时间：{{ formatDate(sub.submittedAt) }}
          </div>
          <div class="review-actions">
            <button class="btn btn-approve" @click="approve(sub.id)">&#9989; 正确 (+1)</button>
            <button class="btn btn-reject" @click="reject(sub.id)">&#10060; 错误 (-1)</button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>&#9989; 全部批改完成！暂无待批改的答题。</p>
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
      if (confirm('确定标记为错误？（-1积分）')) {
        Store.reviewAnswer(id, false);
      }
    },
    viewFull(sub) { this.fullImage = sub.imageData; },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }
};

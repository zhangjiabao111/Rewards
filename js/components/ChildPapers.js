const ChildPapers = {
  template: `
    <div class="child-papers">
      <h2>试卷</h2>
      <div v-if="papers.length" class="paper-grid">
        <div v-for="paper in papers" :key="paper.id" class="paper-card" @click="previewPaper(paper)">
          <div class="paper-card-icon">
            <img v-if="paper.thumbnailData" :src="paper.thumbnailData" class="paper-card-thumb" />
            <span v-else class="paper-card-pdf">&#128196; PDF</span>
          </div>
          <div class="paper-card-info">
            <span class="paper-card-name">{{ paper.name }}</span>
            <span class="paper-card-date">{{ formatDate(paper.uploadedAt) }}</span>
          </div>
          <div class="paper-card-actions">
            <button class="btn btn-small btn-primary" @click.stop="downloadPaper(paper)">&#128229; 下载</button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>&#128196; 还没有试卷哦，等家长上传吧！</p>
      </div>

      <div v-if="previewData" class="image-modal" @click="closePreview">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <span class="modal-title">{{ previewTitle }}</span>
            <button class="modal-close" @click="closePreview">&#10005;</button>
          </div>
          <div class="modal-body">
            <img v-if="previewType.startsWith('image')" :src="previewData" class="modal-img" />
            <iframe v-else :src="previewData" class="modal-pdf"></iframe>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      previewData: null,
      previewTitle: '',
      previewType: ''
    };
  },
  computed: {
    papers() { return Store.state.papers; }
  },
  methods: {
    previewPaper(paper) {
      this.previewData = paper.fileData;
      this.previewTitle = paper.name;
      this.previewType = paper.fileType;
    },
    closePreview() {
      this.previewData = null;
    },
    downloadPaper(paper) {
      const link = document.createElement('a');
      link.href = paper.fileData;
      const ext = paper.fileType.startsWith('image') ? '.jpg' : '.pdf';
      link.download = paper.name + ext;
      link.click();
    },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  }
};

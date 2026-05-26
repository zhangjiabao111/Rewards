const ParentPapers = {
  template: `
    <div class="parent-papers">
      <h2>试卷管理</h2>
      <div class="paper-upload-section">
        <h3>上传试卷</h3>
        <input v-model="paperName" class="input" placeholder="试卷名称" maxlength="50" />
        <div class="upload-area" @click="$refs.fileInput.click()">
          <span class="upload-icon">&#128196;</span>
          <p v-if="!uploadPreview">点击上传试卷（支持图片或PDF）</p>
          <p v-else class="upload-filename">{{ uploadFileName }}</p>
        </div>
        <div v-if="uploadPreview && uploadFileType.startsWith('image')" class="preview-area">
          <img :src="uploadPreview" class="preview-img" />
        </div>
        <button class="btn btn-primary" @click="uploadPaper" :disabled="!paperName || !uploadFileData">
          上传试卷
        </button>
        <input type="file" ref="fileInput" accept="image/*,.pdf" @change="onFileSelected" style="display:none" />
      </div>

      <div class="section">
        <h3>已上传试卷（{{ papers.length }}）</h3>
        <div v-if="papers.length" class="paper-list">
          <div v-for="paper in papers" :key="paper.id" class="paper-item">
            <div class="paper-icon">
              <img v-if="paper.thumbnailData" :src="paper.thumbnailData" class="paper-thumb" />
              <span v-else>&#128196;</span>
            </div>
            <div class="paper-info">
              <span class="paper-name">{{ paper.name }}</span>
              <span class="paper-meta">{{ formatDate(paper.uploadedAt) }} · {{ paper.fileType.startsWith('image') ? '图片' : 'PDF' }}</span>
            </div>
            <div class="paper-actions">
              <button class="btn btn-small btn-danger" @click="removePaper(paper.id)">删除</button>
            </div>
          </div>
        </div>
        <div v-else class="empty-state">还没有上传试卷。</div>
      </div>

      <div v-if="msg" class="settings-msg" :class="msgType">{{ msg }}</div>
    </div>
  `,
  data() {
    return {
      paperName: '',
      uploadPreview: null,
      uploadFileData: null,
      uploadFileName: '',
      uploadFileType: '',
      msg: '',
      msgType: ''
    };
  },
  computed: {
    papers() { return Store.state.papers; }
  },
  methods: {
    async onFileSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      this.uploadFileName = file.name;
      this.uploadFileType = file.type;

      if (file.type.startsWith('image/')) {
        try {
          const result = await ImageUtils.processFile(file, 1200, 0.7);
          this.uploadFileData = result.imageData;
          this.uploadPreview = result.thumbnailData;
        } catch (err) {
          this.showMsg('图片处理失败：' + err.message, 'error');
        }
      } else if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = (evt) => {
          this.uploadFileData = evt.target.result;
          this.uploadPreview = 'pdf';
        };
        reader.readAsDataURL(file);
      } else {
        this.showMsg('不支持的文件格式，请上传图片或PDF', 'error');
      }
      e.target.value = '';
    },
    uploadPaper() {
      if (!this.paperName || !this.uploadFileData) return;
      const thumbnail = this.uploadFileType.startsWith('image/') ? this.uploadPreview : null;
      Store.addPaper(this.paperName, this.uploadFileData, this.uploadFileType, thumbnail);
      this.showMsg('试卷上传成功！', 'success');
      this.paperName = '';
      this.uploadPreview = null;
      this.uploadFileData = null;
      this.uploadFileName = '';
      this.uploadFileType = '';
    },
    removePaper(id) {
      if (confirm('确定删除这份试卷？')) {
        Store.removePaper(id);
      }
    },
    showMsg(text, type) {
      this.msg = text;
      this.msgType = type;
      setTimeout(() => { this.msg = ''; }, 3000);
    },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  }
};

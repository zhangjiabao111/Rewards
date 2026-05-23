const ChildAnswer = {
  template: `
    <div class="child-answer">
      <h2>Submit Answer</h2>
      <div class="upload-area" @click="triggerUpload" v-if="!preview">
        <span class="upload-icon">&#128247;</span>
        <p>Tap to take photo or upload</p>
      </div>
      <div v-if="preview" class="preview-area">
        <img :src="preview" class="preview-img" />
        <div class="preview-actions">
          <button class="btn btn-secondary" @click="reset">Retake</button>
          <button class="btn btn-primary" @click="submit" :disabled="submitting">
            {{ submitting ? 'Submitting...' : 'Submit' }}
          </button>
        </div>
      </div>
      <div v-if="success" class="success-msg">
        &#9989; Answer submitted! Waiting for review.
      </div>
      <input type="file" ref="fileInput" accept="image/*" capture="environment" @change="onFileSelected" style="display:none" />
    </div>
  `,
  data() {
    return { preview: null, imageData: null, thumbnailData: null, submitting: false, success: false };
  },
  methods: {
    triggerUpload() {
      this.$refs.fileInput.click();
    },
    async onFileSelected(e) {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const result = await ImageUtils.processFile(file);
        this.imageData = result.imageData;
        this.thumbnailData = result.thumbnailData;
        this.preview = result.imageData;
        this.success = false;
      } catch (err) {
        alert('Failed to process image: ' + err.message);
      }
      e.target.value = '';
    },
    submit() {
      this.submitting = true;
      Store.submitAnswer(this.imageData, this.thumbnailData);
      this.submitting = false;
      this.success = true;
      this.preview = null;
      this.imageData = null;
      this.thumbnailData = null;
    },
    reset() {
      this.preview = null;
      this.imageData = null;
      this.thumbnailData = null;
      this.success = false;
    }
  }
};

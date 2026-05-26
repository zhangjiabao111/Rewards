const ParentGifts = {
  template: `
    <div class="parent-gifts">
      <h2>管理礼物</h2>
      <div class="gift-form">
        <h3>添加礼物</h3>
        <input v-model="name" class="input" placeholder="礼物名称" maxlength="30" />
        <input v-model.number="cost" class="input" type="number" min="1" placeholder="所需积分" />
        <div class="upload-small" @click="$refs.fileInput.click()">
          <img v-if="imagePreview" :src="imagePreview" class="upload-thumb" />
          <span v-else>&#128247; 添加图片</span>
        </div>
        <button class="btn btn-primary" @click="add" :disabled="!name || !cost">添加礼物</button>
        <input type="file" ref="fileInput" accept="image/*" @change="onFile" style="display:none" />
      </div>

      <div v-if="pendingRedemptions.length" class="section">
        <h3>&#128276; 待购买</h3>
        <div v-for="r in pendingRedemptions" :key="r.id" class="redemption-item">
          <div class="redemption-info">
            <strong>{{ r.giftName }}</strong>
            <span>{{ formatDate(r.redeemedAt) }}</span>
          </div>
          <button class="btn btn-small btn-approve" @click="fulfill(r.id)">&#9989; 已购买</button>
        </div>
      </div>

      <div class="section">
        <h3>全部礼物</h3>
        <div v-for="gift in gifts" :key="gift.id" class="gift-manage-item">
          <div class="gift-manage-img">
            <img v-if="gift.imageData" :src="gift.imageData" />
            <span v-else>&#127873;</span>
          </div>
          <div class="gift-manage-info">
            <span class="gift-manage-name">{{ gift.name }}</span>
            <span class="gift-manage-cost">&#11088; {{ gift.pointsCost }}</span>
            <span class="gift-manage-from">来自：{{ gift.addedBy === 'parent' ? '家长' : '孩子' }}</span>
          </div>
          <div class="gift-manage-actions">
            <button class="btn btn-small" @click="toggle(gift.id)">{{ gift.active ? '下架' : '上架' }}</button>
            <button class="btn btn-small btn-danger" @click="remove(gift.id)">删除</button>
          </div>
        </div>
        <div v-if="!gifts.length" class="empty-state">还没有礼物。</div>
      </div>
    </div>
  `,
  data() {
    return { name: '', cost: null, imagePreview: null, imageData: null };
  },
  computed: {
    gifts() { return Store.state.gifts; },
    pendingRedemptions() { return Store.pendingRedemptions; }
  },
  methods: {
    async onFile(e) {
      const file = e.target.files[0];
      if (!file) return;
      const result = await ImageUtils.processFile(file, 400, 0.5);
      this.imagePreview = result.thumbnailData;
      this.imageData = result.imageData;
      e.target.value = '';
    },
    add() {
      if (!this.name || !this.cost) return;
      Store.addGift(this.name, this.cost, this.imageData, 'parent');
      this.name = '';
      this.cost = null;
      this.imagePreview = null;
      this.imageData = null;
    },
    toggle(id) { Store.toggleGift(id); },
    remove(id) {
      if (confirm('确定删除这个礼物？')) Store.removeGift(id);
    },
    fulfill(id) { Store.fulfillRedemption(id); },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  }
};

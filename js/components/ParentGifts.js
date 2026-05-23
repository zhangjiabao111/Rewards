const ParentGifts = {
  template: `
    <div class="parent-gifts">
      <h2>Manage Gifts</h2>
      <div class="gift-form">
        <h3>Add Gift</h3>
        <input v-model="name" class="input" placeholder="Gift name" maxlength="30" />
        <input v-model.number="cost" class="input" type="number" min="1" placeholder="Points cost" />
        <div class="upload-small" @click="$refs.fileInput.click()">
          <img v-if="imagePreview" :src="imagePreview" class="upload-thumb" />
          <span v-else>&#128247; Add Photo</span>
        </div>
        <button class="btn btn-primary" @click="add" :disabled="!name || !cost">Add Gift</button>
        <input type="file" ref="fileInput" accept="image/*" @change="onFile" style="display:none" />
      </div>

      <div v-if="pendingRedemptions.length" class="section">
        <h3>&#128276; Pending Purchases</h3>
        <div v-for="r in pendingRedemptions" :key="r.id" class="redemption-item">
          <div class="redemption-info">
            <strong>{{ r.giftName }}</strong>
            <span>{{ formatDate(r.redeemedAt) }}</span>
          </div>
          <button class="btn btn-small btn-approve" @click="fulfill(r.id)">&#9989; Purchased</button>
        </div>
      </div>

      <div class="section">
        <h3>All Gifts</h3>
        <div v-for="gift in gifts" :key="gift.id" class="gift-manage-item">
          <div class="gift-manage-img">
            <img v-if="gift.imageData" :src="gift.imageData" />
            <span v-else>&#127873;</span>
          </div>
          <div class="gift-manage-info">
            <span class="gift-manage-name">{{ gift.name }}</span>
            <span class="gift-manage-cost">&#11088; {{ gift.pointsCost }}</span>
            <span class="gift-manage-from">By: {{ gift.addedBy }}</span>
          </div>
          <div class="gift-manage-actions">
            <button class="btn btn-small" @click="toggle(gift.id)">{{ gift.active ? 'Disable' : 'Enable' }}</button>
            <button class="btn btn-small btn-danger" @click="remove(gift.id)">Delete</button>
          </div>
        </div>
        <div v-if="!gifts.length" class="empty-state">No gifts yet.</div>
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
      if (confirm('Delete this gift?')) Store.removeGift(id);
    },
    fulfill(id) { Store.fulfillRedemption(id); },
    formatDate(iso) {
      return new Date(iso).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  }
};

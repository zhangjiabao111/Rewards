const ChildWishlist = {
  template: `
    <div class="child-wishlist">
      <h2>My Wishlist</h2>
      <div class="wishlist-form">
        <input v-model="name" class="input" placeholder="Gift name" maxlength="30" />
        <input v-model.number="cost" class="input" type="number" min="1" placeholder="Points needed" />
        <div class="upload-small" @click="triggerUpload">
          <img v-if="imagePreview" :src="imagePreview" class="upload-thumb" />
          <span v-else>&#128247; Add Photo (optional)</span>
        </div>
        <button class="btn btn-primary" @click="addGift" :disabled="!name || !cost">Add to Wishlist</button>
        <input type="file" ref="fileInput" accept="image/*" @change="onFile" style="display:none" />
      </div>
      <div class="wishlist-list" v-if="childGifts.length">
        <h3>My Wishes</h3>
        <div v-for="gift in childGifts" :key="gift.id" class="wishlist-item">
          <div class="wishlist-img">
            <img v-if="gift.imageData" :src="gift.imageData" />
            <span v-else>&#127873;</span>
          </div>
          <div class="wishlist-info">
            <span class="wishlist-name">{{ gift.name }}</span>
            <span class="wishlist-cost">&#11088; {{ gift.pointsCost }}</span>
          </div>
          <span class="wishlist-status" :class="gift.active ? 'active' : 'inactive'">
            {{ gift.active ? 'Available' : 'Pending Approval' }}
          </span>
        </div>
      </div>
    </div>
  `,
  data() {
    return { name: '', cost: null, imagePreview: null, imageData: null };
  },
  computed: {
    childGifts() { return Store.state.gifts.filter(g => g.addedBy === 'child'); }
  },
  methods: {
    triggerUpload() { this.$refs.fileInput.click(); },
    async onFile(e) {
      const file = e.target.files[0];
      if (!file) return;
      const result = await ImageUtils.processFile(file, 400, 0.5);
      this.imagePreview = result.thumbnailData;
      this.imageData = result.imageData;
      e.target.value = '';
    },
    addGift() {
      if (!this.name || !this.cost) return;
      Store.addGift(this.name, this.cost, this.imageData, 'child');
      this.name = '';
      this.cost = null;
      this.imagePreview = null;
      this.imageData = null;
    }
  }
};

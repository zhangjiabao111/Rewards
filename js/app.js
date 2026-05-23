const App = {
  template: `
    <div class="app" :class="'role-' + role">
      <header class="app-header">
        <h1 class="app-title">{{ role === 'child' ? '&#127775; Study Rewards' : '&#128274; Parent Mode' }}</h1>
        <button class="role-switch-btn" @click="handleRoleSwitch">
          {{ role === 'child' ? '&#128274;' : '&#128118;' }}
        </button>
      </header>

      <main class="app-main">
        <component :is="currentComponent" @navigate="navigateTo" @change-pin="showPinSetup" />
      </main>

      <nav class="app-nav">
        <button v-for="tab in currentTabs" :key="tab.key" class="nav-tab" :class="{ active: currentView === tab.key }" @click="currentView = tab.key">
          <span class="nav-icon" v-html="tab.icon"></span>
          <span class="nav-label">{{ tab.label }}</span>
          <span v-if="tab.badge && tab.badge() > 0" class="nav-badge">{{ tab.badge() }}</span>
        </button>
      </nav>

      <pin-switch :show="showPin" :is-setup="pinIsSetup" @success="onPinSuccess" @cancel="showPin=false" />
    </div>
  `,
  components: {
    PinSwitch, ChildHome, ChildAnswer, ChildGiftStore, ChildWishlist, ChildHistory,
    ParentHome, ParentReview, ParentGifts, ParentRecords, ParentSettings
  },
  data() {
    return {
      currentView: 'home',
      showPin: false,
      pinIsSetup: false,
      switchingToParent: false
    };
  },
  computed: {
    role() { return Store.state.config.currentRole; },
    childTabs() {
      return [
        { key: 'home', label: 'Home', icon: '&#127968;' },
        { key: 'answer', label: 'Answer', icon: '&#128248;' },
        { key: 'store', label: 'Gifts', icon: '&#127873;' },
        { key: 'wishlist', label: 'Wish', icon: '&#11088;' },
        { key: 'history', label: 'History', icon: '&#128221;' }
      ];
    },
    parentTabs() {
      return [
        { key: 'home', label: 'Dashboard', icon: '&#128202;' },
        { key: 'review', label: 'Review', icon: '&#128203;', badge: () => Store.pendingSubmissions.length },
        { key: 'gifts', label: 'Gifts', icon: '&#127873;', badge: () => Store.pendingRedemptions.length },
        { key: 'records', label: 'Records', icon: '&#128200;' },
        { key: 'settings', label: 'Settings', icon: '&#9881;' }
      ];
    },
    currentTabs() { return this.role === 'child' ? this.childTabs : this.parentTabs; },
    currentComponent() {
      const map = {
        child: { home: 'ChildHome', answer: 'ChildAnswer', store: 'ChildGiftStore', wishlist: 'ChildWishlist', history: 'ChildHistory' },
        parent: { home: 'ParentHome', review: 'ParentReview', gifts: 'ParentGifts', records: 'ParentRecords', settings: 'ParentSettings' }
      };
      return map[this.role][this.currentView] || map[this.role]['home'];
    }
  },
  methods: {
    handleRoleSwitch() {
      if (this.role === 'child') {
        if (!Store.state.config.initialized) {
          this.pinIsSetup = true;
          this.showPin = true;
        } else {
          this.pinIsSetup = false;
          this.showPin = true;
        }
        this.switchingToParent = true;
      } else {
        Store.switchRole('child');
        this.currentView = 'home';
      }
    },
    onPinSuccess() {
      this.showPin = false;
      if (this.switchingToParent) {
        Store.switchRole('parent');
        this.currentView = 'home';
        this.switchingToParent = false;
      }
    },
    showPinSetup() {
      this.pinIsSetup = true;
      this.showPin = true;
      this.switchingToParent = false;
    },
    navigateTo(view) { this.currentView = view; }
  },
  created() {
    Store.init();
  }
};

Vue.createApp(App).mount('#app');

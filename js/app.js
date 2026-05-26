const App = {
  template: `
    <div class="app" :class="role ? 'role-' + role : ''">
      <template v-if="role">
        <header class="app-header">
          <h1 class="app-title">{{ role === 'child' ? '&#127775; 学习奖励' : '&#128274; 家长模式' }}</h1>
          <button class="role-switch-btn" @click="handleLogout" title="退出登录">
            &#128682;
          </button>
        </header>

        <main class="app-main">
          <component :is="currentComponent" @navigate="navigateTo" @change-password="showChangePassword = true" />
        </main>

        <nav class="app-nav">
          <button v-for="tab in currentTabs" :key="tab.key" class="nav-tab" :class="{ active: currentView === tab.key }" @click="currentView = tab.key">
            <span class="nav-icon" v-html="tab.icon"></span>
            <span class="nav-label">{{ tab.label }}</span>
            <span v-if="tab.badge && tab.badge() > 0" class="nav-badge">{{ tab.badge() }}</span>
          </button>
        </nav>
      </template>

      <login-page :show="!role" @success="onLoginSuccess" />
    </div>
  `,
  components: {
    LoginPage, ChildHome, ChildAnswer, ChildGiftStore, ChildWishlist, ChildHistory, ChildPapers,
    ParentHome, ParentReview, ParentGifts, ParentRecords, ParentSettings, ParentPapers
  },
  data() {
    return {
      currentView: 'home'
    };
  },
  computed: {
    role() { return Store.state.config.currentRole; },
    childTabs() {
      return [
        { key: 'home', label: '首页', icon: '&#127968;' },
        { key: 'answer', label: '答题', icon: '&#128248;' },
        { key: 'papers', label: '试卷', icon: '&#128196;' },
        { key: 'store', label: '礼物', icon: '&#127873;' },
        { key: 'wishlist', label: '心愿', icon: '&#11088;' },
        { key: 'history', label: '记录', icon: '&#128221;' }
      ];
    },
    parentTabs() {
      return [
        { key: 'home', label: '概览', icon: '&#128202;' },
        { key: 'review', label: '批改', icon: '&#128203;', badge: () => Store.pendingSubmissions.length },
        { key: 'papers', label: '试卷', icon: '&#128196;' },
        { key: 'gifts', label: '礼物', icon: '&#127873;', badge: () => Store.pendingRedemptions.length },
        { key: 'settings', label: '设置', icon: '&#9881;' }
      ];
    },
    currentTabs() { return this.role === 'child' ? this.childTabs : this.parentTabs; },
    currentComponent() {
      const map = {
        child: { home: 'ChildHome', answer: 'ChildAnswer', store: 'ChildGiftStore', wishlist: 'ChildWishlist', history: 'ChildHistory', papers: 'ChildPapers' },
        parent: { home: 'ParentHome', review: 'ParentReview', gifts: 'ParentGifts', records: 'ParentRecords', settings: 'ParentSettings', papers: 'ParentPapers' }
      };
      if (!this.role) return null;
      return map[this.role][this.currentView] || map[this.role]['home'];
    }
  },
  methods: {
    handleLogout() {
      Store.logout();
      this.currentView = 'home';
    },
    onLoginSuccess(role) {
      this.currentView = 'home';
    },
    navigateTo(view) { this.currentView = view; }
  },
  created() {
    Store.init();
  }
};

Vue.createApp(App).mount('#app');

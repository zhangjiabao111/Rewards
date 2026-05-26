const LoginPage = {
  template: `
    <div class="login-overlay" v-if="show">
      <div class="login-dialog">
        <h2 class="login-title">&#127775; 学习奖励</h2>

        <div v-if="!isRegistered" class="login-form">
          <h3>{{ registerStep === 1 ? '设置家长账号' : '设置孩子账号' }}</h3>
          <p class="login-hint">{{ registerStep === 1 ? '第一步：创建家长账号' : '第二步：创建孩子账号' }}</p>
          <input v-model="regUsername" class="login-input" placeholder="用户名" maxlength="20" @keyup.enter="focusPassword" />
          <input v-model="regPassword" class="login-input" type="password" placeholder="密码" ref="regPwdInput" @keyup.enter="focusConfirm" />
          <input v-model="regConfirm" class="login-input" type="password" placeholder="确认密码" ref="regConfirmInput" @keyup.enter="doRegister" />
          <p v-if="error" class="login-error">{{ error }}</p>
          <button class="btn btn-primary login-btn" @click="doRegister" :disabled="!regUsername || !regPassword || !regConfirm">
            {{ registerStep === 1 ? '下一步' : '完成注册' }}
          </button>
        </div>

        <div v-else class="login-form">
          <h3>登录</h3>
          <input v-model="username" class="login-input" placeholder="用户名" @keyup.enter="focusLoginPwd" />
          <input v-model="password" class="login-input" type="password" placeholder="密码" ref="loginPwdInput" @keyup.enter="doLogin" />
          <p v-if="error" class="login-error">{{ error }}</p>
          <button class="btn btn-primary login-btn" @click="doLogin" :disabled="!username || !password">登录</button>
        </div>
      </div>
    </div>
  `,
  props: {
    show: Boolean
  },
  emits: ['success'],
  data() {
    return {
      username: '',
      password: '',
      regUsername: '',
      regPassword: '',
      regConfirm: '',
      registerStep: 1,
      error: ''
    };
  },
  computed: {
    isRegistered() {
      return Store.state.config.initialized;
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.username = '';
        this.password = '';
        this.regUsername = '';
        this.regPassword = '';
        this.regConfirm = '';
        this.error = '';
        if (!Store.state.config.initialized) {
          this.registerStep = 1;
        }
      }
    }
  },
  methods: {
    focusPassword() {
      this.$refs.regPwdInput && this.$refs.regPwdInput.focus();
    },
    focusConfirm() {
      this.$refs.regConfirmInput && this.$refs.regConfirmInput.focus();
    },
    focusLoginPwd() {
      this.$refs.loginPwdInput && this.$refs.loginPwdInput.focus();
    },
    async doRegister() {
      if (!this.regUsername || !this.regPassword || !this.regConfirm) return;
      if (this.regPassword !== this.regConfirm) {
        this.error = '两次密码输入不一致';
        return;
      }
      if (this.regPassword.length < 4) {
        this.error = '密码至少4位';
        return;
      }
      const role = this.registerStep === 1 ? 'parent' : 'child';
      const result = await Store.register(this.regUsername, this.regPassword, role);
      if (!result.success) {
        this.error = result.reason;
        return;
      }
      if (this.registerStep === 1) {
        this.registerStep = 2;
        this.regUsername = '';
        this.regPassword = '';
        this.regConfirm = '';
        this.error = '';
      } else {
        this.error = '';
        this.regUsername = '';
        this.regPassword = '';
        this.regConfirm = '';
      }
    },
    async doLogin() {
      if (!this.username || !this.password) return;
      const result = await Store.login(this.username, this.password);
      if (!result.success) {
        this.error = result.reason;
        return;
      }
      this.error = '';
      this.$emit('success', result.role);
    }
  }
};

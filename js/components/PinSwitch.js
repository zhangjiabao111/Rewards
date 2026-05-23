const PinSwitch = {
  template: `
    <div class="pin-overlay" v-if="show">
      <div class="pin-dialog">
        <h3>{{ isSetup ? 'Set Parent PIN' : 'Enter Parent PIN' }}</h3>
        <p v-if="isSetup" class="pin-hint">Set a 4-digit PIN to protect parent mode</p>
        <div class="pin-dots">
          <span v-for="i in 4" :key="i" :class="['dot', { filled: pin.length >= i }]"></span>
        </div>
        <p v-if="error" class="pin-error">{{ error }}</p>
        <div class="pin-pad">
          <button v-for="n in 9" :key="n" class="pin-btn" @click="addDigit(n)">{{ n }}</button>
          <button class="pin-btn pin-cancel" @click="cancel">Cancel</button>
          <button class="pin-btn" @click="addDigit(0)">0</button>
          <button class="pin-btn pin-delete" @click="deleteDigit">Del</button>
        </div>
        <div v-if="isSetup && confirmStep" class="pin-hint">Confirm your PIN</div>
      </div>
    </div>
  `,
  props: {
    show: Boolean,
    isSetup: Boolean
  },
  emits: ['success', 'cancel'],
  data() {
    return {
      pin: '',
      firstPin: '',
      confirmStep: false,
      error: ''
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.pin = '';
        this.firstPin = '';
        this.confirmStep = false;
        this.error = '';
      }
    }
  },
  methods: {
    addDigit(n) {
      if (this.pin.length >= 4) return;
      this.pin += n;
      this.error = '';
      if (this.pin.length === 4) {
        this.handleComplete();
      }
    },
    deleteDigit() {
      this.pin = this.pin.slice(0, -1);
    },
    async handleComplete() {
      if (this.isSetup) {
        if (!this.confirmStep) {
          this.firstPin = this.pin;
          this.pin = '';
          this.confirmStep = true;
        } else {
          if (this.pin === this.firstPin) {
            await Store.setPin(this.pin);
            this.$emit('success');
          } else {
            this.error = 'PINs do not match. Try again.';
            this.pin = '';
            this.firstPin = '';
            this.confirmStep = false;
          }
        }
      } else {
        const valid = await Store.verifyPin(this.pin);
        if (valid) {
          this.$emit('success');
        } else {
          this.error = 'Wrong PIN';
          this.pin = '';
        }
      }
    },
    cancel() {
      this.$emit('cancel');
    }
  }
};

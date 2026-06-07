Vue.component('app-modal', {
  template: '#tpl-modal',
  data() {
    return {
      isOpen: false,
      title: '',
      confirmText: 'Konfirmasi',
      cancelText: 'Batal',
      onConfirmCallback: null,
      onCancelCallback: null
    };
  },
  methods: {
    /**
     * Open the modal with custom options.
     * @param {Object} options 
     */
    open(options = {}) {
      this.title = options.title || 'Modal';
      this.confirmText = options.confirmText || 'Konfirmasi';
      this.cancelText = options.cancelText || 'Batal';
      this.onConfirmCallback = options.onConfirm || null;
      this.onCancelCallback = options.onCancel || null;
      this.isOpen = true;
    },
    close() {
      if (this.onCancelCallback) {
        this.onCancelCallback();
      }
      this.isOpen = false;
    },
    confirm() {
      if (this.onConfirmCallback) {
        this.onConfirmCallback();
      }
      this.isOpen = false;
    }
  }
});

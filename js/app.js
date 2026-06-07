// Global Vue Filters
Vue.filter('currency', function (value) {
  if (value === undefined || value === null) return '';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
});

Vue.filter('satuan', function (value) {
  if (value === undefined || value === null) return '';
  return `${value} buah`;
});

// Root Vue Instance
new Vue({
  el: '#app',
  data() {
    return {
      currentTab: 'stok', // 'stok' | 'tracking' | 'order'
      state: {
        upbjjList: [],
        kategoriList: [],
        pengirimanList: [],
        paket: [],
        stok: [],
        tracking: []
      },
      // Delete Confirmation State
      selectedDeleteItem: null
    };
  },
  async mounted() {
    // Load initial data from the API Service
    const data = await ApiService.fetchData();
    this.state.upbjjList = data.upbjjList || [];
    this.state.kategoriList = data.kategoriList || [];
    this.state.pengirimanList = data.pengirimanList || [];
    this.state.paket = data.paket || [];
    this.state.stok = data.stok || [];
    this.state.tracking = data.tracking || [];
  },
  methods: {
    /**
     * Switch tab view
     */
    switchTab(tab) {
      this.currentTab = tab;
    },

    /**
     * Handle adding a new stock item.
     */
    handleAddItem(newItem) {
      this.state.stok.push(newItem);
    },

    /**
     * Handle updating an existing stock item.
     */
    handleUpdateItem(updatedItem) {
      const idx = this.state.stok.findIndex(item => item.kode.toLowerCase() === updatedItem.kode.toLowerCase());
      if (idx !== -1) {
        // Use Vue.set to maintain reactivity
        Vue.set(this.state.stok, idx, updatedItem);
      }
    },

    /**
     * Trigger modal confirmation for item deletion.
     */
    handleRequestDelete(item) {
      this.selectedDeleteItem = item;
      this.$refs.deleteModal.open({
        title: 'Konfirmasi Penghapusan Stok',
        confirmText: 'Ya, Hapus',
        cancelText: 'Batal',
        onConfirm: this.executeDelete,
        onCancel: () => { this.selectedDeleteItem = null; }
      });
    },

    /**
     * Delete item from stock array.
     */
    executeDelete() {
      if (!this.selectedDeleteItem) return;
      const targetKode = this.selectedDeleteItem.kode;
      this.state.stok = this.state.stok.filter(item => item.kode !== targetKode);
      this.selectedDeleteItem = null;
    },

    /**
     * Create a new Delivery Order (DO) with auto-generated ID.
     */
    handleNewDO(newDO) {
      // Generate DO Number: DO[Year]-[Sequence]
      const currentYear = new Date().getFullYear();
      const prefix = `DO${currentYear}-`;
      
      // Find highest sequence number for the current year prefix
      let maxSeq = 0;
      this.state.tracking.forEach(item => {
        if (item.id.startsWith(prefix)) {
          const seqPart = item.id.replace(prefix, '');
          const seqNum = parseInt(seqPart);
          if (!isNaN(seqNum) && seqNum > maxSeq) {
            maxSeq = seqNum;
          }
        }
      });

      // Increment sequence and format with 4-digit padding (matching initial DO2025-0001)
      const nextSeq = maxSeq + 1;
      const paddedSeq = String(nextSeq).padStart(4, '0');
      const generatedDoId = `${prefix}${paddedSeq}`;

      // Complete DO object
      const finalizedDO = {
        id: generatedDoId,
        ...newDO
      };

      // Add to state
      this.state.tracking.push(finalizedDO);

      // Redirect user to tracking tab and select the newly created order
      this.currentTab = 'tracking';
      
      // We use setTimeout/nextTick to wait for the child component to mount
      setTimeout(() => {
        const trackingComponent = this.$refs.trackingTab;
        if (trackingComponent) {
          trackingComponent.searchQuery = generatedDoId;
          trackingComponent.selectDo(finalizedDO);
        }
      }, 100);
    },

    /**
     * Handle updates in the DO tracking timeline.
     */
    handleUpdateTracking(updatedDo) {
      const idx = this.state.tracking.findIndex(item => item.id === updatedDo.id);
      if (idx !== -1) {
        Vue.set(this.state.tracking, idx, updatedDo);
      }
    }
  }
});

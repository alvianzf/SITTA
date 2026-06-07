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

new Vue({
  el: '#app',
  data() {
    return {
      currentTab: 'stok',
      state: {
        upbjjList: [],
        kategoriList: [],
        pengirimanList: [],
        paket: [],
        stok: [],
        tracking: []
      },
      selectedDeleteItem: null
    };
  },
  async mounted() {
    const data = await ApiService.fetchData();
    this.state.upbjjList = data.upbjjList || [];
    this.state.kategoriList = data.kategoriList || [];
    this.state.pengirimanList = data.pengirimanList || [];
    this.state.paket = data.paket || [];
    this.state.stok = data.stok || [];
    this.state.tracking = data.tracking || [];
  },
  methods: {
    switchTab(tab) {
      this.currentTab = tab;
    },

    handleAddItem(newItem) {
      this.state.stok.push(newItem);
    },

    handleUpdateItem(updatedItem) {
      const idx = this.state.stok.findIndex(item => item.kode.toLowerCase() === updatedItem.kode.toLowerCase());
      if (idx !== -1) {
        Vue.set(this.state.stok, idx, updatedItem);
      }
    },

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

    executeDelete() {
      if (!this.selectedDeleteItem) return;
      const targetKode = this.selectedDeleteItem.kode;
      this.state.stok = this.state.stok.filter(item => item.kode !== targetKode);
      this.selectedDeleteItem = null;
    },

    handleNewDO(newDO) {
      const currentYear = new Date().getFullYear();
      const prefix = `DO${currentYear}-`;
      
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

      const nextSeq = maxSeq + 1;
      const paddedSeq = String(nextSeq).padStart(4, '0');
      const generatedDoId = `${prefix}${paddedSeq}`;

      const finalizedDO = {
        id: generatedDoId,
        ...newDO
      };

      this.state.tracking.push(finalizedDO);
      this.currentTab = 'tracking';
      
      setTimeout(() => {
        const trackingComponent = this.$refs.trackingTab;
        if (trackingComponent) {
          trackingComponent.searchQuery = generatedDoId;
          trackingComponent.selectDo(finalizedDO);
        }
      }, 100);
    },

    handleUpdateTracking(updatedDo) {
      const idx = this.state.tracking.findIndex(item => item.id === updatedDo.id);
      if (idx !== -1) {
        Vue.set(this.state.tracking, idx, updatedDo);
      }
    }
  }
});

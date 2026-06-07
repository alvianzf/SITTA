Vue.component('do-tracking', {
  template: '#tpl-tracking',
  props: {
    data: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      searchQuery: '',
      selectedDo: null,
      newProgressDesc: '',
      progressError: ''
    };
  },
  computed: {
    searchResults() {
      const q = this.searchQuery.trim().toLowerCase();
      if (!q) return [];
      return this.data.filter(item => 
        item.id.toLowerCase().includes(q) || 
        item.nim.toLowerCase().includes(q)
      );
    }
  },
  watch: {
    searchQuery(newVal) {
      if (!newVal.trim()) {
        this.selectedDo = null;
      }
    }
  },
  methods: {
    selectDo(item) {
      this.selectedDo = item;
      this.progressError = '';
    },

    submitSearch() {
      const results = this.searchResults;
      if (results.length === 1) {
        this.selectDo(results[0]);
      } else if (results.length > 1) {
        this.selectedDo = null;
      } else {
        this.selectedDo = null;
      }
    },

    clearSearch() {
      this.searchQuery = '';
      this.selectedDo = null;
      this.progressError = '';
    },

    formatIndoDate(dateStr) {
      if (!dateStr) return '';
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      
      const year = parts[0];
      const monthIndex = parseInt(parts[1]) - 1;
      const day = parseInt(parts[2]);
      
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      
      return `${day} ${months[monthIndex]} ${year}`;
    },

    addProgress() {
      this.progressError = '';
      if (!this.newProgressDesc.trim()) {
        this.progressError = 'Keterangan progress tidak boleh kosong!';
        return;
      }

      const now = new Date();
      const pad = (num) => String(num).padStart(2, '0');
      
      const year = now.getFullYear();
      const month = pad(now.getMonth() + 1);
      const date = pad(now.getDate());
      const hours = pad(now.getHours());
      const minutes = pad(now.getMinutes());
      const seconds = pad(now.getSeconds());

      const timeStamp = `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`;

      this.selectedDo.perjalanan.unshift({
        waktu: timeStamp,
        keterangan: this.newProgressDesc.trim()
      });

      if (this.newProgressDesc.toLowerCase().includes('diterima') || this.newProgressDesc.toLowerCase().includes('selesai')) {
        this.selectedDo.status = 'Diterima / Selesai';
      } else {
        this.selectedDo.status = 'Dalam Perjalanan';
      }

      this.$emit('update-tracking', this.selectedDo);
      this.newProgressDesc = '';
    }
  }
});

Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items: {
      type: Array,
      required: true
    },
    categories: {
      type: Array,
      required: true
    },
    upbjjs: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      form: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: '',
        qty: '',
        safety: '',
        catatanHTML: ''
      },
      isEditMode: false,
      formError: '',
      filterUpbjj: '',
      filterCategory: '',
      filterReorder: false,
      sortBy: 'judul',
      sortOrder: 'asc'
    };
  },
  computed: {
    filteredAndSortedItems() {
      let result = [...this.items];

      if (this.filterUpbjj) {
        result = result.filter(item => item.upbjj === this.filterUpbjj);
      }

      if (this.filterUpbjj && this.filterCategory) {
        result = result.filter(item => item.kategori === this.filterCategory);
      }

      if (this.filterReorder) {
        result = result.filter(item => item.qty < item.safety || item.qty === 0);
      }

      result.sort((a, b) => {
        let valA = a[this.sortBy];
        let valB = b[this.sortBy];

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
          return this.sortOrder === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
        } else {
          return this.sortOrder === 'asc' 
            ? valA - valB 
            : valB - valA;
        }
      });

      return result;
    }
  },
  watch: {
    // TODO HERE
    filterUpbjj(newVal) {
      if (!newVal) {
        this.filterCategory = '';
      }
    }
  },

  methods: {
    editItem(item) {
      this.isEditMode = true;
      this.formError = '';
      this.form = { ...item };
    },

    cancelEdit() {
      this.isEditMode = false;
      this.formError = '';
      this.resetForm();
    },

    deleteItem(item) {
      this.$emit('request-delete', item);
    },

    submitForm() {
      this.formError = '';

      if (!this.form.kode || !this.form.judul || !this.form.kategori || !this.form.upbjj || !this.form.lokasiRak) {
        this.formError = 'Semua field wajib diisi!';
        return;
      }

      const hargaNum = parseFloat(this.form.harga);
      const qtyNum = parseInt(this.form.qty);
      const safetyNum = parseInt(this.form.safety);

      if (isNaN(hargaNum) || hargaNum < 0) {
        this.formError = 'Harga harus berupa angka positif!';
        return;
      }
      if (isNaN(qtyNum) || qtyNum < 0) {
        this.formError = 'Jumlah stok harus berupa angka positif!';
        return;
      }
      if (isNaN(safetyNum) || safetyNum < 0) {
        this.formError = 'Stok safety harus berupa angka positif!';
        return;
      }

      const itemData = {
        ...this.form,
        harga: hargaNum,
        qty: qtyNum,
        safety: safetyNum
      };

      if (this.isEditMode) {
        this.$emit('update-item', itemData);
        this.isEditMode = false;
      } else {
        const isDuplicate = this.items.some(item => item.kode.toLowerCase() === itemData.kode.toLowerCase());
        if (isDuplicate) {
          this.formError = 'Kode mata kuliah sudah terdaftar!';
          return;
        }
        this.$emit('add-item', itemData);
      }

      this.resetForm();
    },

    resetForm() {
      this.form = {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: '',
        qty: '',
        safety: '',
        catatanHTML: ''
      };
      this.formError = '';
    },

    resetFilters() {
      this.filterUpbjj = '';
      this.filterCategory = '';
      this.filterReorder = false;
      this.sortBy = 'judul';
      this.sortOrder = 'asc';
    }
  }
});

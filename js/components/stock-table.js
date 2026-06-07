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
      // Small form data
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
      
      // Filters and Sorting
      filterUpbjj: '',
      filterCategory: '',
      filterReorder: false,
      sortBy: 'judul',
      sortOrder: 'asc'
    };
  },
  computed: {
    /**
     * Returns the filtered and sorted list of items.
     * Cached by Vue and only recomputed when dependencies change.
     */
    filteredAndSortedItems() {
      let result = [...this.items];

      // 1. Filter by UPBJJ / UT-Daerah
      if (this.filterUpbjj) {
        result = result.filter(item => item.upbjj === this.filterUpbjj);
      }

      // 2. Filter by Category (Only active if UPBJJ is selected)
      if (this.filterUpbjj && this.filterCategory) {
        result = result.filter(item => item.kategori === this.filterCategory);
      }

      // 3. Filter by Reorder Threshold (qty < safety OR qty === 0)
      if (this.filterReorder) {
        result = result.filter(item => item.qty < item.safety || item.qty === 0);
      }

      // 4. Sort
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
          // Numbers (qty, harga)
          return this.sortOrder === 'asc' 
            ? valA - valB 
            : valB - valA;
        }
      });

      return result;
    }
  },
  watch: {
    /**
     * Watch the selected region filter.
     * Reset category filter if region filter is cleared.
     */
    filterUpbjj(newVal) {
      if (!newVal) {
        this.filterCategory = '';
      }
    }
  },
  methods: {
    /**
     * Set up form for editing.
     */
    editItem(item) {
      this.isEditMode = true;
      this.formError = '';
      this.form = { ...item };
    },

    /**
     * Cancel edit mode and clear form.
     */
    cancelEdit() {
      this.isEditMode = false;
      this.formError = '';
      this.resetForm();
    },

    /**
     * Trigger delete flow to parent component.
     */
    deleteItem(item) {
      this.$emit('request-delete', item);
    },

    /**
     * Validate and submit the form (supports Enter key submission).
     */
    submitForm() {
      this.formError = '';

      // Simple validations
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

      // Prepare payload
      const itemData = {
        ...this.form,
        harga: hargaNum,
        qty: qtyNum,
        safety: safetyNum
      };

      if (this.isEditMode) {
        // Edit mode
        this.$emit('update-item', itemData);
        this.isEditMode = false;
      } else {
        // Add mode - check duplicate code
        const isDuplicate = this.items.some(item => item.kode.toLowerCase() === itemData.kode.toLowerCase());
        if (isDuplicate) {
          this.formError = 'Kode mata kuliah sudah terdaftar!';
          return;
        }
        this.$emit('add-item', itemData);
      }

      this.resetForm();
    },

    /**
     * Reset form fields.
     */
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

    /**
     * Clear all filters.
     */
    resetFilters() {
      this.filterUpbjj = '';
      this.filterCategory = '';
      this.filterReorder = false;
      this.sortBy = 'judul';
      this.sortOrder = 'asc';
    }
  }
});

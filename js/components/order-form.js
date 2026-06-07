Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    paket: {
      type: Array,
      required: true
    },
    ekspedisi: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      form: {
        nim: '',
        nama: '',
        selectedEkspedisi: '',
        selectedPaketCode: '',
        tanggalKirim: '' // If empty, will use today
      },
      formError: ''
    };
  },
  computed: {
    /**
     * Compute active package detail information.
     */
    selectedPaketDetails() {
      if (!this.form.selectedPaketCode) return null;
      return this.paket.find(p => p.kode === this.form.selectedPaketCode);
    },

    /**
     * Get price from active package.
     */
    totalHarga() {
      return this.selectedPaketDetails ? this.selectedPaketDetails.harga : 0;
    }
  },
  watch: {
    /**
     * Watch selected package code.
     * Log details or clear errors.
     */
    'form.selectedPaketCode'(newVal) {
      if (newVal) {
        this.formError = '';
      }
    }
  },
  methods: {
    /**
     * Submit order form and trigger creation.
     */
    submitForm() {
      this.formError = '';

      // Simple validations
      if (!this.form.nim.trim()) {
        this.formError = 'NIM wajib diisi!';
        return;
      }
      if (!this.form.nama.trim()) {
        this.formError = 'Nama wajib diisi!';
        return;
      }
      if (!this.form.selectedEkspedisi) {
        this.formError = 'Pilih metode ekspedisi!';
        return;
      }
      if (!this.form.selectedPaketCode) {
        this.formError = 'Pilih paket bahan ajar!';
        return;
      }

      // Generate date if not manual
      let dateVal = this.form.tanggalKirim.trim();
      const now = new Date();
      const pad = (num) => String(num).padStart(2, '0');

      if (!dateVal) {
        const year = now.getFullYear();
        const month = pad(now.getMonth() + 1);
        const date = pad(now.getDate());
        dateVal = `${year}-${month}-${date}`;
      }

      const hours = pad(now.getHours());
      const minutes = pad(now.getMinutes());
      const seconds = pad(now.getSeconds());
      const timeStamp = `${dateVal} ${hours}:${minutes}:${seconds}`;

      // Create DO object
      const newDO = {
        nim: this.form.nim.trim(),
        nama: this.form.nama.trim(),
        ekspedisi: this.form.selectedEkspedisi,
        paket: this.form.selectedPaketCode,
        tanggalKirim: dateVal,
        total: this.totalHarga,
        status: 'Dalam Perjalanan',
        perjalanan: [
          {
            waktu: timeStamp,
            keterangan: 'Penerimaan di Loket: UT Pusat'
          }
        ]
      };

      // Emit to root app
      this.$emit('created', newDO);

      // Reset
      this.resetForm();
    },

    resetForm() {
      this.form = {
        nim: '',
        nama: '',
        selectedEkspedisi: '',
        selectedPaketCode: '',
        tanggalKirim: ''
      };
      this.formError = '';
    }
  }
});

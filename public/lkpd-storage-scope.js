// Draf hanya dibuka sesudah server mengembalikan ID pengumpulan.
window.LabStore = {
  id: null,
  getItem() {return this.id ? localStorage.getItem(this.id) : null},
  setItem(_,value) {if(this.id)localStorage.setItem(this.id,value)}
};

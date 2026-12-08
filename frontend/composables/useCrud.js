// composables/useCrud.js
// Global API Function: เรียกใช้ได้ทุกหน้า .vue ทันที (ไม่ต้อง import)
import { ref } from 'vue'

export function useCrud(apiPath) {
  const { $api } = useNuxtApp()
  const list = ref([])
  const loading = ref(false)

  async function load(params = {}) {
    loading.value = true
    try {
      const res = await $api.get(apiPath, { params })
      list.value = res.data?.data || res.data?.items || []
    } catch (e) {
      console.error('โหลดไม่สำเร็จ:', e)
    } finally {
      loading.value = false
    }
  }

  async function create(payload) {
    try {
      const res = await $api.post(apiPath, payload)
      alert(res.data?.message || 'บันทึกสำเร็จ!')
      await load()
      return true
    } catch (e) {
      alert('บันทึกไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
      return false
    }
  }

  async function update(id, payload) {
    try {
      const res = await $api.put(`${apiPath}/${id}`, payload)
      alert(res.data?.message || 'แก้ไขสำเร็จ!')
      await load()
      return true
    } catch (e) {
      alert('แก้ไขไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
      return false
    }
  }

  async function remove(id) {
    if (!confirm('ยืนยันการลบข้อมูลนี้?')) return false
    try {
      const res = await $api.delete(`${apiPath}/${id}`)
      alert(res.data?.message || 'ลบสำเร็จ!')
      await load()
      return true
    } catch (e) {
      alert('ลบไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
      return false
    }
  }

  return { list, loading, load, create, update, remove }
}

<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
const { $api } = useNuxtApp()

const list = ref([])
const form = ref({ name_th: '', start_date: '', end_date: '', is_active: 1 })

async function load() {
  try {
    const res = await $api.get('/api/periods')
    list.value = res.data.data || []
  } catch (e) {
    console.error('โหลด periods ไม่สำเร็จ:', e)
  }
}
async function save() {
  try {
    await $api.post('/api/periods', form.value)
    alert('บันทึกช่วงเวลาสำเร็จ')
    await load()
  } catch (e) {
    alert('บันทึกไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
  }
}
onMounted(load)
</script>

<template>
  <div class="p-6 max-w-3xl mx-auto bg-white rounded shadow">
    <h1 class="text-xl font-bold mb-4">📅 กำหนดช่วงเวลาเปิด/ปิดการประเมิน (5.1.2)</h1>
    <div class="grid gap-3 mb-4">
      <input v-model="form.name_th" placeholder="ชื่อรอบ เช่น ประเมินปี 2569" class="border p-2 rounded" />
      <div class="flex gap-2">
        <input v-model="form.start_date" type="date" class="border p-2 rounded w-full" />
        <input v-model="form.end_date" type="date" class="border p-2 rounded w-full" />
      </div>
      <select v-model="form.is_active" class="border p-2 rounded">
        <option :value="1">เปิดระบบ (Active)</option>
        <option :value="0">ปิดระบบ (Closed)</option>
      </select>
      <button @click="save" class="bg-blue-600 text-white p-2 rounded font-bold">บันทึกช่วงเวลา</button>
    </div>

    <table class="w-full border">
      <tr class="bg-gray-100"><th class="border p-2">รอบ</th><th class="border p-2">เริ่ม - สิ้นสุด</th><th class="border p-2">สถานะ</th></tr>
      <tr v-for="p in list" :key="p.id" class="text-center">
        <td class="border p-2">{{ p.name_th }}</td>
        <td class="border p-2">{{ p.start_date?.slice(0,10) }} ถึง {{ p.end_date?.slice(0,10) }}</td>
        <td class="border p-2">{{ p.is_active ? 'เปิดใช้งาน' : 'ปิด' }}</td>
      </tr>
    </table>
  </div>
</template>

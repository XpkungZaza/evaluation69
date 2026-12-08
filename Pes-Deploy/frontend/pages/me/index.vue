<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'

const { $api } = useNuxtApp()
const stats = ref({ users: 0, indicators: 0, results: 0 })

onMounted(async () => {
  try {
    const res = await $api.get('/api/dashboard')
    stats.value = res.data?.data || stats.value
  } catch (e) {
    console.error(e)
  }
})
</script>

<template>
  <div class="p-6">
    <h1 class="text-2xl font-bold mb-4">📊 ภาพรวมระบบประเมินบุคลากร (Dashboard - ข้อ 8.1)</h1>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-4 bg-blue-100 rounded border border-blue-300">
        <div class="text-sm text-gray-600">ผู้ใช้งานทั้งหมด</div>
        <div class="text-3xl font-bold text-blue-700">{{ stats.users }} คน</div>
      </div>

      <div class="p-4 bg-green-100 rounded border border-green-300">
        <div class="text-sm text-gray-600">ตัวชี้วัดทั้งหมด</div>
        <div class="text-3xl font-bold text-green-700">{{ stats.indicators }} ข้อ</div>
      </div>

      <div class="p-4 bg-purple-100 rounded border border-purple-300">
        <div class="text-sm text-gray-600">รายการประเมินที่ส่งแล้ว</div>
        <div class="text-3xl font-bold text-purple-700">{{ stats.results }} รายการ</div>
      </div>
    </div>
  </div>
</template>

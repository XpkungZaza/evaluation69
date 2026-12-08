<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, computed, onMounted } from 'vue'
const { $api } = useNuxtApp()
const results = ref([])
onMounted(async () => {
  try {
    const res = await $api.get('/api/results')
    results.value = res.data?.data || []
  } catch (e) {
    console.error('โหลดไม่สำเร็จ')
  }
})
// คำนวณคะแนนเฉลี่ยอัตโนมัติ (เกณฑ์ 5.1.13 สรุปสถิติภาพรวม ค่าเฉลี่ย)
const avgScore = computed(() => {
  if (results.value.length === 0) return 0
  const sum = results.value.reduce((acc, curr) => acc + Number(curr.score || 0), 0)
  return (sum / results.value.length).toFixed(2)
})
</script>
<template>
  <div class="p-6 max-w-4xl mx-auto bg-white rounded shadow mt-4">
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold">📊 รายงานผลการประเมินบุคลากรรายบุคคล</h1>
        <p class="text-gray-500">สรุปคะแนนเฉลี่ย: <span class="text-green-600 font-bold text-xl">{{ avgScore }}</span> / 4.00</p>
      </div>
      <!-- ปุ่ม Export PDF (เกณฑ์ 5.2.7) -->
      <button onclick="window.print()" class="bg-green-600 text-white px-4 py-2 rounded font-bold">
        🖨️ Export เป็น PDF / สั่งพิมพ์
      </button>
    </div>
    <!-- ตารางสรุปผล (เกณฑ์ 5.3.6) -->
    <table class="w-full border-collapse border border-gray-300">
      <thead>
        <tr class="bg-gray-100">
          <th class="border p-2">ลำดับ</th>
          <th class="border p-2">รหัสตัวชี้วัด</th>
          <th class="border p-2">คะแนนที่ได้</th>
          <th class="border p-2">สถานะ</th>
          <th class="border p-2">หมายเหตุ/ความคิดเห็น</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, idx) in results" :key="row.id" class="text-center">
          <td class="border p-2">{{ idx + 1 }}</td>
          <td class="border p-2">ข้อที่ {{ row.indicator_id }}</td>
          <td class="border p-2 font-bold text-blue-600">{{ row.score }}</td>
          <td class="border p-2 text-green-600">{{ row.status }}</td>
          <td class="border p-2 text-left">{{ row.notes }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, computed, onMounted } from 'vue'
const { $api } = useNuxtApp()

const list = ref([])
const totalInd = ref(1)

onMounted(async () => {
  const res = await $api.get('/api/admin/monitor')
  list.value = res.data.data || []
  totalInd.value = res.data.totalIndicators || 1
})

const percent = computed(() => {
  return Math.min(100, Math.round((list.value.length / totalInd.value) * 100))
})

function printPage() {
  window.print()
}
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto bg-white rounded shadow space-y-4">
    <div class="flex justify-between items-center">
      <h1 class="text-xl font-bold">📈 ติดตามสถานะและสรุปผลประเมิน (5.1.10 - 5.1.13)</h1>
      <button @click="printPage" class="bg-green-600 text-white px-3 py-1 rounded cursor-pointer">พิมพ์รายงาน</button>
    </div>

    <div class="p-3 bg-blue-50 rounded border">
      ความคืบหน้าการบันทึกข้อมูลตามตัวชี้วัด: <b>{{ percent }}%</b>
      ({{ list.length }} / {{ totalInd }} ตัวชี้วัด)
    </div>

    <table class="w-full border">
      <tr class="bg-gray-100">
        <th class="border p-2">ผู้รับการประเมิน</th>
        <th class="border p-2">กรรมการ</th>
        <th class="border p-2">ตัวชี้วัด</th>
        <th class="border p-2">คะแนน</th>
        <th class="border p-2">สถานะกรรมการ (5.1.11)</th>
      </tr>
      <tr v-for="r in list" :key="r.id" class="text-center">
        <td class="border p-2">{{ r.evaluatee_name }}</td>
        <td class="border p-2">{{ r.evaluator_name }}</td>
        <td class="border p-2">{{ r.indicator_name }}</td>
        <td class="border p-2 font-bold text-blue-600">{{ r.score }}</td>
        <td class="border p-2">
          <span v-if="r.status === 'submitted'" class="text-green-600 font-bold">ยืนยันผลการประเมินแล้ว</span>
          <span v-else-if="r.status === 'draft'" class="text-amber-600">ประเมินและบันทึกร่างคะแนน</span>
          <span v-else class="text-gray-400">ยังไม่ได้ประเมิน</span>
        </td>
      </tr>
    </table>
  </div>
</template>

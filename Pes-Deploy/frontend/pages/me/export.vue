<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, computed, onMounted } from 'vue'

const { $api } = useNuxtApp()
const config = useRuntimeConfig()
const results = ref([])

async function load() {
  try {
    const res = await $api.get('/api/results')
    results.value = res.data?.data || []
  } catch (e) {
    console.error('โหลดไม่สำเร็จ')
  }
}

const avgScore = computed(() => {
  if (results.value.length === 0) return 0
  const sum = results.value.reduce((acc, curr) => acc + Number(curr.score || 0), 0)
  return (sum / results.value.length).toFixed(2)
})

function printPage() {
  window.print()
}

async function restoreFile(event) {
  const file = event.target.files[0]
  if (!file) return
  const text = await file.text()
  const jsonData = JSON.parse(text)
  try {
    const res = await $api.post('/api/restore', jsonData)
    alert(res.data.message)
    load()
  } catch (e) {
    alert('กู้คืนข้อมูลไม่สำเร็จ')
  }
}

onMounted(load)
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto bg-white rounded shadow mt-4">
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-2xl font-bold">📊 รายงานผลการประเมินบุคลากรรายบุคคล</h1>
        <p class="text-gray-500">สรุปคะแนนเฉลี่ย: <span class="text-green-600 font-bold text-xl">{{ avgScore }}</span> / 4.00</p>
      </div>
      <button @click="printPage" class="bg-green-600 text-white px-4 py-2 rounded font-bold cursor-pointer">
        🖨️ Export เป็น PDF / สั่งพิมพ์
      </button>
    </div>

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

    <!-- ข้อ 8.4 Backup & Restore -->
    <div class="mt-6 p-4 border rounded bg-gray-50 flex flex-wrap gap-4 items-center">
      <a :href="`${config.public.apiBase}/api/backup`" class="bg-amber-600 text-white px-4 py-2 rounded font-bold">
        💾 สำรองข้อมูล (Backup JSON)
      </a>
      <div>
        <label class="font-semibold mr-2">♻️ กู้คืนข้อมูล (Restore):</label>
        <input type="file" accept=".json" @change="restoreFile" class="border p-1 bg-white rounded" />
      </div>
    </div>
  </div>
</template>

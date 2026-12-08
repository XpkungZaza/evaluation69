<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, computed, onMounted } from 'vue'

const { $api } = useNuxtApp()
const config = useRuntimeConfig()
const { list: indicators, load: loadInd } = useCrud('/api/my-indicators')
const { list: results, load: loadRes, create: saveResult } = useCrud('/api/results')

const myScore = ref({})
const myDetail = ref({})

async function sendScore(id) {
  const scoreVal = myScore.value[id]
  if (!scoreVal) return alert('กรุณาเลือกคะแนนก่อนครับ')
  await saveResult({
    indicator_id: id,
    score: scoreVal,
    notes: `[ประเมินตนเอง]: ${myDetail.value[id] || 'ประเมินตนเองเรียบร้อย'}`,
    status: 'submitted'
  })
  await loadRes()
}

// คำนวณความคืบหน้า (%) และคะแนนเฉลี่ย
const progressPct = computed(() => {
  if (!indicators.value.length) return 0
  return Math.min(100, Math.round((results.value.length / indicators.value.length) * 100))
})

const avgScore = computed(() => {
  if (!results.value.length) return 0
  const sum = results.value.reduce((acc, curr) => acc + Number(curr.score || 0), 0)
  return (sum / results.value.length).toFixed(2)
})

function printPage() { window.print() }

async function restoreFile(event) {
  const file = event.target.files[0]
  if (!file) return
  const jsonData = JSON.parse(await file.text())
  try {
    const res = await $api.post('/api/restore', jsonData)
    alert(res.data.message)
    await loadRes()
  } catch (e) {
    alert('กู้คืนข้อมูลไม่สำเร็จ')
  }
}

onMounted(async () => {
  await loadInd()
  await loadRes()
})
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold">📝 ศูนย์ผู้รับการประเมิน (1 หน้าจบ: ประเมิน + คืบหน้า + Export PDF)</h1>

    <!-- กล่องที่ 1: ความคืบหน้า (ข้อ 5.2.7) -->
    <div class="p-4 bg-blue-50 border border-blue-200 rounded">
      <div class="flex justify-between items-center">
        <span>ความคืบหน้าการประเมิน: <b>{{ progressPct }}%</b></span>
        <span>คะแนนเฉลี่ยปัจจุบัน: <b class="text-green-700 text-lg">{{ avgScore }} / 4.00</b></span>
      </div>
    </div>

    <!-- กล่องที่ 2: แบบประเมินตนเองตามตัวชี้วัด (ข้อ 5.2.3 - 5.2.6) -->
    <div class="space-y-3">
      <h2 class="text-lg font-bold">1. กรอกคะแนนประเมินตนเอง & แนบหลักฐาน</h2>
      <div v-for="item in indicators" :key="item.id" class="border p-4 rounded bg-white shadow-sm space-y-2">
        <div class="font-bold text-blue-700">{{ item.code }} : {{ item.name_th }}</div>
        <div class="text-xs text-gray-500">รูปแบบ: {{ item.type }} | {{ item.description }}</div>

        <input v-model="myDetail[item.id]" placeholder="รายละเอียดประกอบการประเมิน..." class="border p-2 rounded w-full text-sm" />

        <div class="flex flex-wrap items-center gap-3">
          <select v-model="myScore[item.id]" class="border p-2 rounded bg-gray-50">
            <option value="">-- เลือกคะแนน 1-4 --</option>
            <option value="1">ระดับ 1 (ต่ำกว่าคาดหวังมาก)</option>
            <option value="2">ระดับ 2 (ต่ำกว่าคาดหวัง)</option>
            <option value="3">ระดับ 3 (ตามคาดหวัง)</option>
            <option value="4">ระดับ 4 (สูงกว่าคาดหวัง)</option>
          </select>
          <button @click="sendScore(item.id)" class="bg-blue-600 text-white px-4 py-2 rounded font-bold">บันทึกข้อนี้</button>
          <NuxtLink to="/upload" class="text-blue-600 underline text-sm">📎 แนบไฟล์หลักฐาน (PDF/รูปภาพ)</NuxtLink>
        </div>
      </div>
    </div>

    <!-- กล่องที่ 3: ดูความเห็นกรรมการ + Export PDF + Backup/Restore (ข้อ 5.2.8, 5.2.9, 8.4, 8.5) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-4">
      <div class="flex justify-between items-center">
        <h2 class="text-lg font-bold">2. ผลประเมิน ความคิดเห็นกรรมการ และส่งออก PDF</h2>
        <button @click="printPage" class="bg-green-600 text-white px-4 py-2 rounded font-bold">🖨️ Export เป็น PDF</button>
      </div>

      <table class="w-full border text-sm">
        <tr class="bg-gray-100">
          <th class="border p-2">ตัวชี้วัด ID</th><th class="border p-2">คะแนน</th><th class="border p-2">สถานะ</th><th class="border p-2">รายละเอียด / ความเห็นกรรมการ</th>
        </tr>
        <tr v-for="r in results" :key="r.id" class="text-center">
          <td class="border p-2">{{ r.indicator_id }}</td>
          <td class="border p-2 font-bold text-blue-600">{{ r.score }}</td>
          <td class="border p-2 text-green-600">{{ r.status }}</td>
          <td class="border p-2 text-left">{{ r.notes }}</td>
        </tr>
      </table>

      <div class="p-3 border rounded bg-gray-50 flex flex-wrap gap-4 items-center text-sm">
        <a :href="`${config.public.apiBase}/api/backup`" class="bg-amber-600 text-white px-3 py-1 rounded font-bold">💾 Backup JSON</a>
        <div>
          <label class="font-semibold mr-2">♻️ Restore:</label>
          <input type="file" accept=".json" @change="restoreFile" class="border p-1 bg-white rounded" />
        </div>
      </div>
    </div>
  </div>
</template>

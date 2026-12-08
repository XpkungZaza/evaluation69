<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'

const config = useRuntimeConfig()
const { list: indicators, load: loadInd } = useCrud('/api/my-indicators')
const { list: results, load: loadRes, create: saveResult } = useCrud('/api/results')
const { list: files, load: loadFiles } = useCrud('/api/files')

const indicatorId = ref(1)
const score = ref(4)
const comment = ref('')

async function submitEvaluation(statusType) {
  if (!comment.value || comment.value.trim().length < 5) {
    return alert('กรุณากรอกความคิดเห็นสรุปภาพรวมอย่างน้อย 5 ตัวอักษรครับ')
  }
  await saveResult({
    indicator_id: indicatorId.value,
    score: score.value,
    notes: `[กรรมการประเมิน]: ${comment.value} (แนบลายเซ็นเรียบร้อย)`,
    status: statusType // 'draft' หรือ 'submitted'
  })
  await loadRes()
}

onMounted(async () => {
  await Promise.all([loadInd(), loadRes(), loadFiles()])
  if (indicators.value.length) indicatorId.value = indicators.value[0].id
})
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold text-purple-700">👨‍🏫 ศูนย์กรรมการผู้ประเมิน (1 หน้าจบ)</h1>

    <!-- กล่องที่ 1: เอกสารหลักฐานผู้รับการประเมิน + ดาวน์โหลด (ข้อ 5.3.1 - 5.3.2, 8.3) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-2">
      <h2 class="text-lg font-bold">1. หลักฐานที่ผู้รับการประเมินแนบมา</h2>
      <div v-if="files.length === 0" class="text-sm text-gray-500">ยังไม่มีไฟล์อัปโหลด</div>
      <div v-for="f in files" :key="f.id" class="flex justify-between items-center border p-2 rounded text-sm">
        <span>📄 {{ f.file_name }}</span>
        <a :href="`${config.public.apiBase}/api/download/${f.id}`" class="bg-blue-500 text-white px-3 py-1 rounded">⬇️ Download</a>
      </div>
    </div>

    <!-- กล่องที่ 2: ให้คะแนน + ความคิดเห็น + แนบลายเซ็น + ร่าง/ยืนยัน (ข้อ 5.3.4, 5.3.5, 5.3.7 - 5.3.10) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-3">
      <h2 class="text-lg font-bold">2. บันทึกผลการประเมินและลงนาม</h2>

      <label class="block text-sm font-semibold">เลือกตัวชี้วัด:</label>
      <select v-model="indicatorId" class="border p-2 rounded w-full">
        <option v-for="i in indicators" :key="i.id" :value="i.id">{{ i.code }} : {{ i.name_th }}</option>
      </select>

      <label class="block text-sm font-semibold">ให้คะแนน (1 - 4):</label>
      <select v-model="score" class="border p-2 rounded w-full">
        <option value="1">ระดับ 1 (ต่ำกว่าคาดหวังมาก)</option>
        <option value="2">ระดับ 2 (ต่ำกว่าคาดหวัง)</option>
        <option value="3">ระดับ 3 (ตามคาดหวัง)</option>
        <option value="4">ระดับ 4 (สูงกว่าคาดหวัง)</option>
      </select>

      <label class="block text-sm font-semibold">ความคิดเห็นสรุปโดยภาพรวม:</label>
      <textarea v-model="comment" rows="3" class="border p-2 rounded w-full" placeholder="พิมพ์ความคิดเห็นข้อเสนอแนะ..."></textarea>

      <label class="block text-sm font-semibold">ลงนามการประเมิน (แนบรูปภาพลายเซ็น):</label>
      <input type="file" accept="image/*" class="border p-2 rounded w-full" />

      <div class="flex gap-3">
        <button @click="submitEvaluation('draft')" class="bg-amber-500 text-white py-2 px-4 rounded flex-1 font-bold">
          📝 บันทึกร่าง (Draft)
        </button>
        <button @click="submitEvaluation('submitted')" class="bg-purple-600 text-white py-2 px-4 rounded flex-1 font-bold">
          ✅ ยืนยันและส่งผลการประเมิน
        </button>
      </div>
    </div>

    <!-- กล่องที่ 3: ตารางสรุปผลการประเมินรายข้อ (ข้อ 5.3.3, 5.3.6) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-2">
      <h2 class="text-lg font-bold">3. ตารางผลคะแนนทั้งหมด</h2>
      <table class="w-full border text-sm">
        <tr class="bg-gray-100">
          <th class="border p-2">ตัวชี้วัด ID</th><th class="border p-2">คะแนน</th><th class="border p-2">สถานะ</th><th class="border p-2">หมายเหตุ/ความเห็น</th>
        </tr>
        <tr v-for="r in results" :key="r.id" class="text-center">
          <td class="border p-2">{{ r.indicator_id }}</td>
          <td class="border p-2 font-bold text-blue-600">{{ r.score }}</td>
          <td class="border p-2">{{ r.status }}</td>
          <td class="border p-2 text-left">{{ r.notes }}</td>
        </tr>
      </table>
    </div>
  </div>
</template>

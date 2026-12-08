<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
const { $api } = useNuxtApp()

const topics = ref([])
const indicators = ref([])
const topicForm = ref({ title_th: '', weight: 0.3 })
const indForm = ref({ topic_id: 1, name_th: '', description: '', weight: 1, type: 'score_1_4', evidence: 'PDF/URL' })

async function load() {
  try {
    topics.value = (await $api.get('/api/topics')).data.data || []
    if (topics.value.length && !topics.value.some(t => t.id === indForm.value.topic_id)) {
      indForm.value.topic_id = topics.value[0].id
    }
    indicators.value = (await $api.get('/api/my-indicators')).data.data || []
  } catch (e) {
    console.error('โหลดข้อมูลไม่สำเร็จ:', e)
  }
}
async function addTopic() {
  try {
    await $api.post('/api/topics', topicForm.value)
    topicForm.value.title_th = ''
    alert('เพิ่มหัวข้อสำเร็จ!')
    await load()
  } catch (e) {
    alert('เพิ่มหัวข้อไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
  }
}
async function addIndicator() {
  try {
    const desc = `${indForm.value.description} (หลักฐาน: ${indForm.value.evidence})`
    await $api.post('/api/my-indicators', { ...indForm.value, description: desc })
    indForm.value.name_th = ''
    alert('เพิ่มตัวชี้วัดสำเร็จ!')
    await load()
  } catch (e) {
    alert('เพิ่มตัวชี้วัดไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
  }
}
onMounted(load)
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto space-y-6">
    <div class="bg-white p-4 rounded shadow">
      <h2 class="text-lg font-bold mb-2">1. เพิ่มหัวข้อการประเมิน (5.1.1)</h2>
      <div class="flex gap-2">
        <input v-model="topicForm.title_th" placeholder="ชื่อหัวข้อ" class="border p-2 rounded flex-1" />
        <input v-model="topicForm.weight" type="number" step="0.1" placeholder="น้ำหนัก" class="border p-2 rounded w-24" />
        <button @click="addTopic" class="bg-blue-600 text-white px-4 rounded">เพิ่มหัวข้อ</button>
      </div>
    </div>

    <div class="bg-white p-4 rounded shadow space-y-3">
      <h2 class="text-lg font-bold">2. เพิ่มตัวชี้วัดและรูปแบบคะแนน (5.1.3 - 5.1.4)</h2>
      <select v-model="indForm.topic_id" class="border p-2 rounded w-full">
        <option v-for="t in topics" :key="t.id" :value="t.id">{{ t.title_th }}</option>
      </select>
      <input v-model="indForm.name_th" placeholder="ชื่อตัวชี้วัด" class="border p-2 rounded w-full" />
      <input v-model="indForm.description" placeholder="รายละเอียด" class="border p-2 rounded w-full" />
      <div class="flex gap-2">
        <input v-model="indForm.weight" type="number" placeholder="น้ำหนักคะแนน" class="border p-2 rounded w-32" />
        <input v-model="indForm.evidence" placeholder="หลักฐานที่แนบ (เช่น PDF หรือ URL)" class="border p-2 rounded flex-1" />
      </div>

      <select v-model="indForm.type" class="border p-2 rounded w-full">
        <option value="yes_no">รูปแบบ: ตัวเลือก "มี / ไม่มี"</option>
        <option value="score_1_4">รูปแบบ: สเกลคะแนน 1 - 4</option>
      </select>

      <div v-if="indForm.type === 'score_1_4'" class="text-xs bg-blue-50 p-3 rounded text-gray-700">
        <b>เกณฑ์ระดับคะแนน:</b><br>
        - ระดับ 1: ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวังมาก<br>
        - ระดับ 2: ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวัง<br>
        - ระดับ 3: ปฏิบัติได้ตามระดับการปฏิบัติที่คาดหวัง<br>
        - ระดับ 4: ปฏิบัติได้สูงกว่าระดับการปฏิบัติที่คาดหวัง
      </div>

      <button @click="addIndicator" class="bg-green-600 text-white px-4 py-2 rounded font-bold w-full">บันทึกตัวชี้วัด</button>
    </div>

    <table class="w-full bg-white border">
      <tr class="bg-gray-100"><th class="border p-2">ตัวชี้วัด</th><th class="border p-2">รายละเอียด/หลักฐาน</th><th class="border p-2">น้ำหนัก</th><th class="border p-2">รูปแบบ</th></tr>
      <tr v-for="i in indicators" :key="i.id">
        <td class="border p-2">{{ i.name_th }}</td>
        <td class="border p-2 text-sm">{{ i.description }}</td>
        <td class="border p-2 text-center">{{ i.weight }}</td>
        <td class="border p-2 text-center">{{ i.type }}</td>
      </tr>
    </table>
  </div>
</template>

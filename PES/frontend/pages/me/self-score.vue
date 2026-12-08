<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
const { $api } = useNuxtApp()
const indicators = ref([])    // รายการตัวชี้วัดจากฐานข้อมูล
const myScore = ref({})       // เก็บค่าคะแนนที่เลือก
// โหลดตัวชี้วัดตอนเปิดหน้าเว็บ
onMounted(async () => {
  try {
    const res = await $api.get('/api/my-indicators')
    indicators.value = res.data?.data || []
  } catch (e) {
    console.error('โหลดข้อมูลไม่สำเร็จ')
  }
})
// ฟังก์ชันกดบันทึกคะแนน
async function sendScore(id) {
  const scoreVal = myScore.value[id]
  if (!scoreVal) return alert('กรุณาเลือกคะแนนก่อนครับ')
  try {
    await $api.post('/api/results', {
      indicator_id: id,
      score: scoreVal,
      notes: 'ผู้รับการประเมินประเมินตนเอง'
    })
    alert('บันทึกคะแนนข้อนี้สำเร็จ!')
  } catch (e) {
    alert('บันทึกผิดพลาด')
  }
}
</script>
<template>
  <div class="p-6 max-w-4xl mx-auto">
    <h1 class="text-2xl font-bold mb-4">📝 แบบประเมินตนเอง (สำหรับครู/ผู้รับการประเมิน)</h1>
    <!-- วนลูปแสดงตัวชี้วัดแต่ละข้อ -->
    <div v-for="item in indicators" :key="item.id" class="border p-4 rounded mb-4 bg-white shadow-sm">
      <div class="font-bold text-lg text-blue-700">{{ item.code }} : {{ item.name_th }}</div>
      <div class="text-sm text-gray-500 mb-3">รูปแบบการให้คะแนน: {{ item.type }}</div>
      <!-- กล่องเลือกคะแนน 1 - 4 (เกณฑ์ 5.1.4) -->
      <div class="flex items-center gap-4 mb-3">
        <label class="font-semibold">ให้คะแนนตนเอง:</label>
        <select v-model="myScore[item.id]" class="border p-2 rounded bg-gray-50">
          <option value="">-- เลือกคะแนน --</option>
          <option value="1">ระดับ 1 (ต่ำกว่าระดับที่คาดหวังมาก)</option>
          <option value="2">ระดับ 2 (ต่ำกว่าระดับที่คาดหวัง)</option>
          <option value="3">ระดับ 3 (ปฏิบัติตามระดับที่คาดหวัง)</option>
          <option value="4">ระดับ 4 (สูงกว่าระดับที่คาดหวัง)</option>
        </select>
        
        <button @click="sendScore(item.id)" class="bg-blue-600 text-white px-4 py-2 rounded">
          บันทึกข้อนี้
        </button>
      </div>
      <!-- ลิงก์ไปแนบหลักฐาน (เกณฑ์ 5.1.5 แนบหลักฐาน PDF / URL) -->
      <NuxtLink to="/upload" class="text-blue-500 underline text-sm">
        📎 คลิกที่นี่เพื่อแนบไฟล์หลักฐาน (PDF หรือ รูปภาพ)
      </NuxtLink>
    </div>
  </div>
</template>
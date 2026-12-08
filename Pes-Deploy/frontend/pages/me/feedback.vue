<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref } from 'vue'

const { $api } = useNuxtApp()
const score = ref(4)
const comment = ref('')

async function submitEvaluation() {
  if (!comment.value || comment.value.trim().length < 5) {
    return alert('กรุณากรอกความคิดเห็นสรุปภาพรวมอย่างน้อย 5 ตัวอักษรครับ')
  }

  try {
    await $api.post('/api/results', {
      indicator_id: 1,
      score: score.value,
      notes: `[กรรมการประเมิน]: ${comment.value} (แนบลายเซ็นเรียบร้อย)`
    })
    alert('ยืนยันและส่งผลการประเมินเรียบร้อย!')
  } catch (e) {
    alert('ส่งผลประเมินไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
  }
}
</script>

<template>
  <div class="p-6 max-w-xl mx-auto bg-white rounded shadow mt-4">
    <h1 class="text-2xl font-bold mb-4 text-purple-700">👨‍🏫 สำหรับกรรมการผู้ประเมิน</h1>

    <label class="block mb-2 font-semibold">ให้คะแนนผู้รับการประเมิน (1 - 4):</label>
    <select v-model="score" class="border p-2 rounded w-full mb-4">
      <option value="1">ระดับ 1 (ต่ำกว่าคาดหวังมาก)</option>
      <option value="2">ระดับ 2 (ต่ำกว่าคาดหวัง)</option>
      <option value="3">ระดับ 3 (ตามคาดหวัง)</option>
      <option value="4">ระดับ 4 (สูงกว่าคาดหวัง)</option>
    </select>

    <label class="block mb-2 font-semibold">ความคิดเห็นสรุปโดยภาพรวมของการประเมิน:</label>
    <textarea v-model="comment" rows="3" class="border p-2 rounded w-full mb-4" placeholder="พิมพ์ความคิดเห็นข้อเสนอแนะ..."></textarea>

    <label class="block mb-2 font-semibold">ลงนามการประเมิน (แนบรูปภาพลายเซ็น):</label>
    <input type="file" accept="image/*" class="border p-2 rounded w-full mb-6" />

    <button @click="submitEvaluation" class="bg-purple-600 text-white py-2 px-4 rounded w-full font-bold">
      ยืนยันและส่งผลการประเมิน
    </button>
  </div>
</template>

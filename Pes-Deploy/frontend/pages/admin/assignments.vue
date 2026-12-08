<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, onMounted } from 'vue'
const { $api } = useNuxtApp()

const users = ref([])
const list = ref([])
const form = ref({ evaluator_id: '', evaluatee_id: '', evaluator_role: 'ประธาน' })

async function load() {
  try {
    const uRes = await $api.get('/api/users')
    users.value = uRes.data.items || []
    list.value = (await $api.get('/api/assignments')).data.data || []
  } catch (e) {
    console.error('โหลดข้อมูลไม่สำเร็จ:', e)
  }
}
async function save() {
  try {
    await $api.post('/api/assignments', form.value)
    alert('มอบหมายกรรมการสำเร็จ')
    await load()
  } catch (e) {
    alert('มอบหมายไม่สำเร็จ: ' + (e.response?.data?.message || e.message))
  }
}
onMounted(load)
</script>

<template>
  <div class="p-6 max-w-3xl mx-auto bg-white rounded shadow space-y-4">
    <h1 class="text-xl font-bold">🤝 มอบหมายกรรมการและบทบาท (5.1.8 - 5.1.9)</h1>
    <div class="grid gap-3">
      <select v-model="form.evaluator_id" class="border p-2 rounded">
        <option value="">-- เลือกกรรมการ (Evaluator) --</option>
        <option v-for="u in users.filter(x => x.role === 'evaluator')" :key="u.id" :value="u.id">{{ u.name_th }}</option>
      </select>

      <select v-model="form.evaluatee_id" class="border p-2 rounded">
        <option value="">-- เลือกผู้รับการประเมิน (Evaluatee) --</option>
        <option v-for="u in users.filter(x => x.role === 'evaluatee')" :key="u.id" :value="u.id">{{ u.name_th }}</option>
      </select>

      <select v-model="form.evaluator_role" class="border p-2 rounded">
        <option value="ประธาน">บทบาท: ประธาน</option>
        <option value="กรรมการร่วม">บทบาท: กรรมการร่วม</option>
      </select>

      <button @click="save" class="bg-purple-600 text-white p-2 rounded font-bold">บันทึกการมอบหมาย</button>
    </div>

    <table class="w-full border">
      <tr class="bg-gray-100"><th class="border p-2">กรรมการ</th><th class="border p-2">ผู้รับการประเมิน</th></tr>
      <tr v-for="a in list" :key="a.id" class="text-center">
        <td class="border p-2">{{ a.evaluator_name }}</td>
        <td class="border p-2">{{ a.evaluatee_name }}</td>
      </tr>
    </table>
  </div>
</template>

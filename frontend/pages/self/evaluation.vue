<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, onMounted } from 'vue'
const { $api } = useNuxtApp()

const periods = ref([])
const topics = ref([])
const indicators = ref([])

const period = ref({ name_th: '', start_date: '', end_date: '' })
const topic = ref({ title_th: '', weight: 25 })
const ind = ref({ topic_id: null, name_th: '', description: '', weight: 1, type: 'score_1_4' })

async function loadAll() {
  const [p, t, i] = await Promise.all([
    $api.get('/api/periods'),
    $api.get('/api/topics'),
    $api.get('/api/indicators')
  ])
  periods.value = p.data.items || []
  topics.value = t.data.items || []
  indicators.value = i.data.items || []
}

async function savePeriod() {
  await $api.post('/api/periods', period.value)
  period.value = { name_th: '', start_date: '', end_date: '' }
  await loadAll()
  alert('บันทึกช่วงเวลาสำเร็จ')
}

async function saveTopic() {
  await $api.post('/api/topics', topic.value)
  topic.value = { title_th: '', weight: 25 }
  await loadAll()
  alert('เพิ่มหัวข้อสำเร็จ')
}

async function saveIndicator() {
  await $api.post('/api/indicators', ind.value)
  ind.value.name_th = ''
  ind.value.description = ''
  await loadAll()
  alert('เพิ่มตัวชี้วัดสำเร็จ')
}

onMounted(loadAll)
</script>

<template>
  <v-container>
    <!-- 1. ช่วงเวลา (5.1.2) -->
    <v-card class="pa-4 mb-4">
      <v-card-title>1. กำหนดช่วงเวลาเปิด/ปิดการประเมิน (5.1.2)</v-card-title>
      <v-row>
        <v-col cols="12" md="4"><v-text-field v-model="period.name_th" label="ชื่อรอบประเมิน" /></v-col>
        <v-col cols="6" md="3"><v-text-field v-model="period.start_date" type="date" label="วันเริ่ม" /></v-col>
        <v-col cols="6" md="3"><v-text-field v-model="period.end_date" type="date" label="วันสิ้นสุด" /></v-col>
        <v-col cols="12" md="2"><v-btn color="primary" block @click="savePeriod">บันทึก</v-btn></v-col>
      </v-row>
    </v-card>

    <!-- 2. หัวข้อ (5.1.1) -->
    <v-card class="pa-4 mb-4">
      <v-card-title>2. เพิ่มหัวข้อการประเมิน (5.1.1)</v-card-title>
      <v-row>
        <v-col cols="12" md="7"><v-text-field v-model="topic.title_th" label="ชื่อหัวข้อการประเมิน" /></v-col>
        <v-col cols="6" md="3"><v-text-field v-model="topic.weight" type="number" label="น้ำหนักคะแนน" /></v-col>
        <v-col cols="6" md="2"><v-btn color="primary" block @click="saveTopic">เพิ่มหัวข้อ</v-btn></v-col>
      </v-row>
    </v-card>

    <!-- 3. ตัวชี้วัด (5.1.3 & 5.1.4) -->
    <v-card class="pa-4 mb-4">
      <v-card-title>3. เพิ่มตัวชี้วัดและรูปแบบ (5.1.3 - 5.1.4)</v-card-title>
      <v-select v-model="ind.topic_id" :items="topics" item-title="title_th" item-value="id" label="เลือกหัวข้อ" />
      <v-text-field v-model="ind.name_th" label="ชื่อตัวชี้วัด" />
      <v-text-field v-model="ind.description" label="รายละเอียด" />
      <v-row>
        <v-col cols="6"><v-text-field v-model="ind.weight" type="number" label="น้ำหนักคะแนน" /></v-col>
        <v-col cols="6">
          <v-select
            v-model="ind.type"
            :items="[{ title: 'มี / ไม่มี', value: 'yes_no' }, { title: 'สเกล 1 - 4', value: 'score_1_4' }]"
            label="รูปแบบการประเมิน"
          />
        </v-col>
      </v-row>
      <v-alert v-if="ind.type === 'score_1_4'" type="info" variant="tonal" class="mb-3">
        ระดับ 1: ต่ำกว่าระดับที่คาดหวังมาก | ระดับ 2: ต่ำกว่าระดับที่คาดหวัง | ระดับ 3: ตามระดับที่คาดหวัง | ระดับ 4: สูงกว่าระดับที่คาดหวัง
      </v-alert>
      <v-btn color="success" @click="saveIndicator">เพิ่มตัวชี้วัด</v-btn>
    </v-card>

    <!-- ตารางเช็กผลว่าลง DB แล้ว -->
    <v-card class="pa-4">
      <v-card-title>รายการตัวชี้วัดในระบบ ({{ indicators.length }})</v-card-title>
      <v-table density="compact">
        <thead><tr><th>ID</th><th>ชื่อตัวชี้วัด</th><th>รูปแบบ</th><th>น้ำหนัก</th></tr></thead>
        <tbody>
          <tr v-for="i in indicators" :key="i.id">
            <td>{{ i.id }}</td><td>{{ i.name_th }}</td><td>{{ i.type }}</td><td>{{ i.weight }}</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </v-container>
</template>
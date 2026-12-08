<script setup>
definePageMeta({ layout: 'dashboard' })
import { ref, computed, onMounted } from 'vue'

const { $api } = useNuxtApp()

// เรียกใช้ Global API Function (useCrud) ครบทุกส่วนในหน้าเดียว
const { list: periods, load: loadPeriods, create: createPeriod, remove: removePeriod } = useCrud('/api/periods')
const { list: topics, load: loadTopics, create: createTopic, remove: removeTopic } = useCrud('/api/topics')
const { list: indicators, load: loadInd, create: createInd, remove: removeInd } = useCrud('/api/my-indicators')
const { list: assignments, load: loadAsg, create: createAsg, remove: removeAsg } = useCrud('/api/assignments')
const { list: users, load: loadUsers } = useCrud('/api/users')

const stats = ref({ users: 0, indicators: 0, results: 0 })
const monitorList = ref([])
const totalInd = ref(1)

const periodForm = ref({ name_th: '', start_date: '', end_date: '', is_active: 1 })
const topicForm = ref({ title_th: '', weight: 0.3 })
const indForm = ref({ topic_id: 1, name_th: '', description: '', weight: 1, type: 'score_1_4', evidence: 'PDF/URL' })
const asgForm = ref({ evaluator_id: '', evaluatee_id: '', evaluator_role: 'ประธาน' })

async function loadAll() {
  await Promise.all([loadPeriods(), loadTopics(), loadInd(), loadAsg(), loadUsers()])
  if (topics.value.length && !topics.value.some(t => t.id === indForm.value.topic_id)) {
    indForm.value.topic_id = topics.value[0].id
  }
  try {
    stats.value = (await $api.get('/api/dashboard')).data?.data || stats.value
    const mon = (await $api.get('/api/admin/monitor')).data
    monitorList.value = mon?.data || []
    totalInd.value = mon?.totalIndicators || 1
  } catch (e) { console.error(e) }
}

async function addPeriod() {
  if (await createPeriod(periodForm.value)) periodForm.value.name_th = ''
}
async function addTopic() {
  if (await createTopic(topicForm.value)) {
    topicForm.value.title_th = ''
    await loadAll()
  }
}
async function addIndicator() {
  const desc = `${indForm.value.description} (หลักฐาน: ${indForm.value.evidence})`
  if (await createInd({ ...indForm.value, description: desc })) indForm.value.name_th = ''
}
async function addAssignment() {
  await createAsg(asgForm.value)
}

const percent = computed(() => Math.min(100, Math.round((monitorList.value.length / totalInd.value) * 100)))
function printPage() { window.print() }

onMounted(loadAll)
</script>

<template>
  <div class="p-6 max-w-5xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold">🏢 ศูนย์จัดการงานบุคลากร (Admin - 1 หน้าจบ)</h1>

    <!-- กล่องที่ 1: Dashboard สรุปตัวเลข (ข้อ 8.1) -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-4 bg-blue-100 rounded border border-blue-300">
        <div class="text-sm text-gray-600">ผู้ใช้งานทั้งหมด</div>
        <div class="text-2xl font-bold text-blue-700">{{ stats.users }} คน</div>
      </div>
      <div class="p-4 bg-green-100 rounded border border-green-300">
        <div class="text-sm text-gray-600">ตัวชี้วัดทั้งหมด</div>
        <div class="text-2xl font-bold text-green-700">{{ stats.indicators }} ข้อ</div>
      </div>
      <div class="p-4 bg-purple-100 rounded border border-purple-300">
        <div class="text-sm text-gray-600">รายการประเมินที่ส่งแล้ว</div>
        <div class="text-2xl font-bold text-purple-700">{{ stats.results }} รายการ</div>
      </div>
    </div>

    <!-- กล่องที่ 2: กำหนดช่วงเวลา เปิด/ปิด การประเมิน (ข้อ 5.1.2) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-3">
      <h2 class="text-lg font-bold">1. กำหนดช่วงเวลาเปิด/ปิดการประเมิน (5.1.2)</h2>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-2">
        <input v-model="periodForm.name_th" placeholder="ชื่อรอบ เช่น ประเมินปี 2569" class="border p-2 rounded" />
        <input v-model="periodForm.start_date" type="date" class="border p-2 rounded" />
        <input v-model="periodForm.end_date" type="date" class="border p-2 rounded" />
        <select v-model="periodForm.is_active" class="border p-2 rounded">
          <option :value="1">เปิดระบบ (Active)</option>
          <option :value="0">ปิดระบบ (Closed)</option>
        </select>
      </div>
      <button @click="addPeriod" class="bg-blue-600 text-white px-4 py-2 rounded font-bold">บันทึกช่วงเวลา</button>

      <table class="w-full border text-sm">
        <tr class="bg-gray-100"><th class="border p-2">ชื่อรอบ</th><th class="border p-2">เริ่ม - สิ้นสุด</th><th class="border p-2">สถานะ</th><th class="border p-2">ลบ</th></tr>
        <tr v-for="p in periods" :key="p.id" class="text-center">
          <td class="border p-2">{{ p.name_th }}</td>
          <td class="border p-2">{{ p.start_date?.slice(0,10) }} ถึง {{ p.end_date?.slice(0,10) }}</td>
          <td class="border p-2">{{ p.is_active ? 'เปิด' : 'ปิด' }}</td>
          <td class="border p-2"><button @click="removePeriod(p.id)" class="text-red-600">ลบ</button></td>
        </tr>
      </table>
    </div>

    <!-- กล่องที่ 3: เพิ่มหัวข้อและตัวชี้วัด (ข้อ 5.1.1, 5.1.3, 5.1.4) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-3">
      <h2 class="text-lg font-bold">2. เพิ่มหัวข้อการประเมิน (5.1.1)</h2>
      <div class="flex gap-2">
        <input v-model="topicForm.title_th" placeholder="ชื่อหัวข้อการประเมิน" class="border p-2 rounded flex-1" />
        <input v-model="topicForm.weight" type="number" step="0.1" placeholder="น้ำหนัก" class="border p-2 rounded w-24" />
        <button @click="addTopic" class="bg-blue-600 text-white px-4 rounded font-bold">เพิ่มหัวข้อ</button>
      </div>

      <hr class="my-3" />
      <h2 class="text-lg font-bold">3. เพิ่มตัวชี้วัดและรูปแบบคะแนน (5.1.3 - 5.1.4)</h2>
      <div class="grid gap-2">
        <select v-model="indForm.topic_id" class="border p-2 rounded">
          <option v-for="t in topics" :key="t.id" :value="t.id">{{ t.title_th }}</option>
        </select>
        <input v-model="indForm.name_th" placeholder="ชื่อตัวชี้วัด" class="border p-2 rounded" />
        <input v-model="indForm.description" placeholder="รายละเอียดตัวชี้วัด" class="border p-2 rounded" />
        <div class="flex gap-2">
          <input v-model="indForm.weight" type="number" placeholder="น้ำหนัก" class="border p-2 rounded w-28" />
          <input v-model="indForm.evidence" placeholder="หลักฐาน (PDF / URL)" class="border p-2 rounded flex-1" />
          <select v-model="indForm.type" class="border p-2 rounded">
            <option value="yes_no">มี / ไม่มี</option>
            <option value="score_1_4">สเกลคะแนน 1 - 4</option>
          </select>
        </div>
        <div v-if="indForm.type === 'score_1_4'" class="text-xs bg-blue-50 p-2 rounded">
          ระดับ 1: ต่ำกว่าคาดหวังมาก | ระดับ 2: ต่ำกว่าคาดหวัง | ระดับ 3: ตามคาดหวัง | ระดับ 4: สูงกว่าคาดหวัง
        </div>
        <button @click="addIndicator" class="bg-green-600 text-white px-4 py-2 rounded font-bold">บันทึกตัวชี้วัด</button>
      </div>

      <table class="w-full border text-sm">
        <tr class="bg-gray-100"><th class="border p-2">ตัวชี้วัด</th><th class="border p-2">รายละเอียด/หลักฐาน</th><th class="border p-2">รูปแบบ</th><th class="border p-2">ลบ</th></tr>
        <tr v-for="i in indicators" :key="i.id">
          <td class="border p-2">{{ i.name_th }}</td>
          <td class="border p-2">{{ i.description }}</td>
          <td class="border p-2 text-center">{{ i.type }}</td>
          <td class="border p-2 text-center"><button @click="removeInd(i.id)" class="text-red-600">ลบ</button></td>
        </tr>
      </table>
    </div>

    <!-- กล่องที่ 4: มอบหมายกรรมการ (ข้อ 5.1.8 - 5.1.9) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-3">
      <h2 class="text-lg font-bold">4. มอบหมายกรรมการและบทบาท (5.1.8 - 5.1.9)</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
        <select v-model="asgForm.evaluator_id" class="border p-2 rounded">
          <option value="">-- เลือกกรรมการ --</option>
          <option v-for="u in users.filter(x => x.role === 'evaluator')" :key="u.id" :value="u.id">{{ u.name_th }}</option>
        </select>
        <select v-model="asgForm.evaluatee_id" class="border p-2 rounded">
          <option value="">-- เลือกผู้รับการประเมิน --</option>
          <option v-for="u in users.filter(x => x.role === 'evaluatee')" :key="u.id" :value="u.id">{{ u.name_th }}</option>
        </select>
        <select v-model="asgForm.evaluator_role" class="border p-2 rounded">
          <option value="ประธาน">บทบาท: ประธาน</option>
          <option value="กรรมการร่วม">บทบาท: กรรมการร่วม</option>
        </select>
      </div>
      <button @click="addAssignment" class="bg-purple-600 text-white px-4 py-2 rounded font-bold">บันทึกการมอบหมาย</button>

      <table class="w-full border text-sm">
        <tr class="bg-gray-100"><th class="border p-2">กรรมการ</th><th class="border p-2">ผู้รับการประเมิน</th><th class="border p-2">ลบ</th></tr>
        <tr v-for="a in assignments" :key="a.id" class="text-center">
          <td class="border p-2">{{ a.evaluator_name }}</td>
          <td class="border p-2">{{ a.evaluatee_name }}</td>
          <td class="border p-2"><button @click="removeAsg(a.id)" class="text-red-600">ลบ</button></td>
        </tr>
      </table>
    </div>

    <!-- กล่องที่ 5: ติดตามสถานะ & รายงานผล (ข้อ 5.1.10 - 5.1.13) -->
    <div class="bg-white p-4 rounded border shadow-sm space-y-3">
      <div class="flex justify-between items-center">
        <h2 class="text-lg font-bold">5. ติดตามสถานะ & สรุปผลรายบุคคล (5.1.10 - 5.1.13)</h2>
        <button @click="printPage" class="bg-green-600 text-white px-3 py-1 rounded font-bold">🖨️ พิมพ์รายงาน</button>
      </div>
      <div class="p-2 bg-blue-50 rounded border text-sm">
        ความคืบหน้าการบันทึกข้อมูล: <b>{{ percent }}%</b> ({{ monitorList.length }} / {{ totalInd }} ตัวชี้วัด)
      </div>
      <table class="w-full border text-sm">
        <tr class="bg-gray-100">
          <th class="border p-2">ผู้รับประเมิน</th><th class="border p-2">กรรมการ</th><th class="border p-2">ตัวชี้วัด</th><th class="border p-2">คะแนน</th><th class="border p-2">สถานะ</th>
        </tr>
        <tr v-for="r in monitorList" :key="r.id" class="text-center">
          <td class="border p-2">{{ r.evaluatee_name }}</td>
          <td class="border p-2">{{ r.evaluator_name }}</td>
          <td class="border p-2">{{ r.indicator_name }}</td>
          <td class="border p-2 font-bold text-blue-600">{{ r.score }}</td>
          <td class="border p-2">{{ r.status === 'submitted' ? 'ยืนยันผลแล้ว' : 'บันทึกร่าง' }}</td>
        </tr>
      </table>
    </div>
  </div>
</template>

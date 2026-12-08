<!--
  pages/hr/evaluation.vue
  =====================================================================
  หน้าจัดการระบบประเมินของฝ่ายบุคลากร (HR / admin)
  ครอบคลุมเกณฑ์ข้อ 5.1.1 - 5.1.9 และ 8.2 (Data Validation):
  - แท็บ 1: กำหนดช่วงเวลาเปิด-ปิดการประเมิน (5.1.2)
  - แท็บ 2: เพิ่มหัวข้อ + เพิ่มตัวชี้วัด + เลือกรูปแบบ มี/ไม่มี หรือ สเกล 1-4 (5.1.1, 5.1.3, 5.1.4)
  - แท็บ 3: เพิ่มผู้รับการประเมิน/กรรมการ และ Reset Password (5.1.5, 5.1.6, 5.1.7)
  - แท็บ 4: มอบหมายกรรมการ และกำหนดบทบาท ประธาน/กรรมการร่วม (5.1.8, 5.1.9)
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()
const router = useRouter()

const tab = ref('periods')
const msg = ref('')
const err = ref('')

// ข้อมูลหลักทั้งหมด
const periods = ref([])
const topics = ref([])
const indicators = ref([])
const users = ref([])
const assignments = ref([])

// ฟอร์ม 1: รอบประเมิน
const periodForm = ref({ code: '', name_th: '', start_date: '', end_date: '', is_active: 1 })
// ฟอร์ม 2: หัวข้อ & ตัวชี้วัด
const topicForm = ref({ title_th: '', weight: 25 })
const indForm = ref({ topic_id: null, name_th: '', description: '', weight: 1, evidence_note: 'PDF หรือ URL', type: 'score_1_4' })
// ฟอร์ม 3: เพิ่มผู้ใช้ & Reset Password
const userForm = ref({ name_th: '', email: '', password: '', role: 'evaluatee' })
// ฟอร์ม 4: มอบหมายกรรมการ
const assignForm = ref({ period_id: null, evaluator_id: null, evaluatee_id: null, role_type: 'member' })

const evaluators = computed(() => users.value.filter((u) => u.role === 'evaluator'))
const evaluatees = computed(() => users.value.filter((u) => u.role === 'evaluatee'))

async function loadAll() {
  try {
    const [pRes, tRes, iRes, uRes, aRes] = await Promise.all([
      $api.get('/api/hr/periods'),
      $api.get('/api/hr/topics'),
      $api.get('/api/hr/indicators'),
      $api.get('/api/users'),
      $api.get('/api/hr/assignments'),
    ])
    periods.value = pRes.data.data || []
    topics.value = tRes.data.data || []
    indicators.value = iRes.data.data || []
    users.value = uRes.data.items || []
    assignments.value = aRes.data.data || []
  } catch (e) {
    err.value = e.response?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  }
}

// ---------------- 5.1.2 รอบการประเมิน ----------------
async function addPeriod() {
  if (!periodForm.value.code || !periodForm.value.name_th || !periodForm.value.start_date || !periodForm.value.end_date) {
    err.value = 'กรุณากรอกข้อมูลรอบประเมินให้ครบ'
    return
  }
  try {
    await $api.post('/api/hr/periods', periodForm.value)
    msg.value = 'เพิ่มช่วงเวลาการประเมินสำเร็จ'
    periodForm.value = { code: '', name_th: '', start_date: '', end_date: '', is_active: 1 }
    await loadAll()
  } catch (e) { err.value = e.response?.data?.message || 'บันทึกไม่สำเร็จ' }
}

async function togglePeriod(p) {
  await $api.put(`/api/hr/periods/${p.id}`, { is_active: p.is_active ? 0 : 1 })
  await loadAll()
}

async function deletePeriod(id) {
  await $api.delete(`/api/hr/periods/${id}`)
  await loadAll()
}

// ---------------- 5.1.1 หัวข้อ ----------------
async function addTopic() {
  if (!topicForm.value.title_th) { err.value = 'กรุณากรอกชื่อหัวข้อ'; return }
  try {
    await $api.post('/api/hr/topics', topicForm.value)
    msg.value = 'เพิ่มหัวข้อการประเมินสำเร็จ'
    topicForm.value = { title_th: '', weight: 25 }
    await loadAll()
  } catch (e) { err.value = e.response?.data?.message || 'บันทึกไม่สำเร็จ' }
}

async function deleteTopic(id) {
  await $api.delete(`/api/hr/topics/${id}`)
  await loadAll()
}

// ---------------- 5.1.3 & 5.1.4 ตัวชี้วัด ----------------
async function addIndicator() {
  if (!indForm.value.topic_id || !indForm.value.name_th) {
    err.value = 'กรุณาเลือกหัวข้อและกรอกชื่อตัวชี้วัด'
    return
  }
  try {
    await $api.post('/api/hr/indicators', indForm.value)
    msg.value = 'เพิ่มตัวชี้วัดสำเร็จ'
    indForm.value = { topic_id: null, name_th: '', description: '', weight: 1, evidence_note: 'PDF หรือ URL', type: 'score_1_4' }
    await loadAll()
  } catch (e) { err.value = e.response?.data?.message || 'บันทึกไม่สำเร็จ' }
}

async function deleteIndicator(id) {
  await $api.delete(`/api/hr/indicators/${id}`)
  await loadAll()
}

// ---------------- 5.1.5, 5.1.6, 5.1.7 ผู้ใช้ & Reset Password ----------------
async function addUser() {
  // 8.2 Data Validation ก่อนส่ง
  if (!userForm.value.name_th || !userForm.value.email || !userForm.value.password) {
    err.value = 'กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบ'
    return
  }
  if (!/.+@.+\..+/.test(userForm.value.email)) {
    err.value = 'รูปแบบอีเมลไม่ถูกต้อง'
    return
  }
  if (userForm.value.password.length < 6) {
    err.value = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
    return
  }
  try {
    await $api.post('/api/users', userForm.value)
    msg.value = 'เพิ่มผู้ใช้งานสำเร็จ'
    userForm.value = { name_th: '', email: '', password: '', role: 'evaluatee' }
    await loadAll()
  } catch (e) { err.value = e.response?.data?.message || 'เพิ่มผู้ใช้ไม่สำเร็จ' }
}

async function resetUserPassword(u) {
  const newPw = window.prompt(`ตั้งรหัสผ่านใหม่ให้ ${u.name_th} (ค่าเริ่มต้น: password123)`, 'password123')
  if (!newPw) return
  try {
    const { data } = await $api.post(`/api/hr/users/${u.id}/reset-password`, { new_password: newPw })
    msg.value = data.message
  } catch (e) { err.value = e.response?.data?.message || 'รีเซ็ตรหัสไม่สำเร็จ' }
}

async function deleteUser(id) {
  await $api.delete(`/api/users/${id}`)
  await loadAll()
}

// ---------------- 5.1.8 & 5.1.9 มอบหมายกรรมการ ----------------
async function addAssignment() {
  if (!assignForm.value.period_id || !assignForm.value.evaluator_id || !assignForm.value.evaluatee_id) {
    err.value = 'กรุณาเลือกรอบประเมิน กรรมการ และผู้รับการประเมิน'
    return
  }
  try {
    await $api.post('/api/hr/assignments', assignForm.value)
    msg.value = 'มอบหมายกรรมการสำเร็จ'
    await loadAll()
  } catch (e) { err.value = e.response?.data?.message || 'มอบหมายไม่สำเร็จ' }
}

async function deleteAssignment(id) {
  await $api.delete(`/api/hr/assignments/${id}`)
  await loadAll()
}

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) return router.push('/login')
  if (auth.user?.role !== 'admin') return router.push('/')
  loadAll()
})
</script>

<template>
  <v-container fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <h1 class="text-h5 font-weight-bold">HR Evaluation (จัดการระบบประเมิน)</h1>
      <v-btn variant="outlined" to="/hr" prepend-icon="mdi-arrow-left">กลับหน้า Dashboard</v-btn>
    </div>

    <v-alert v-if="msg" type="success" class="mb-4" closable @click:close="msg = ''">{{ msg }}</v-alert>
    <v-alert v-if="err" type="error" class="mb-4" closable @click:close="err = ''">{{ err }}</v-alert>

    <v-card>
      <v-tabs v-model="tab" bg-color="primary">
        <v-tab value="periods">1. ช่วงเวลาเปิด-ปิด (5.1.2)</v-tab>
        <v-tab value="topics">2. หัวข้อ & ตัวชี้วัด (5.1.1-5.1.4)</v-tab>
        <v-tab value="users">3. ผู้ใช้งาน & Reset PW (5.1.5-5.1.7)</v-tab>
        <v-tab value="assign">4. มอบหมายกรรมการ (5.1.8-5.1.9)</v-tab>
      </v-tabs>

      <v-window v-model="tab" class="pa-4">
        <!-- แท็บ 1: ช่วงเวลาเปิด-ปิด -->
        <v-window-item value="periods">
          <v-row class="mb-3">
            <v-col cols="12" md="2"><v-text-field v-model="periodForm.code" label="รหัสรอบ (เช่น Y2569)" /></v-col>
            <v-col cols="12" md="4"><v-text-field v-model="periodForm.name_th" label="ชื่อรอบการประเมิน" /></v-col>
            <v-col cols="6" md="2"><v-text-field v-model="periodForm.start_date" type="date" label="วันเริ่มต้น" /></v-col>
            <v-col cols="6" md="2"><v-text-field v-model="periodForm.end_date" type="date" label="วันสิ้นสุด" /></v-col>
            <v-col cols="12" md="2"><v-btn color="primary" block height="54" @click="addPeriod">เพิ่มรอบ</v-btn></v-col>
          </v-row>
          <v-table>
            <thead><tr><th>รหัส</th><th>ชื่อรอบ</th><th>วันเริ่ม</th><th>วันสิ้นสุด</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
            <tbody>
              <tr v-for="p in periods" :key="p.id">
                <td>{{ p.code }}</td>
                <td>{{ p.name_th }}</td>
                <td>{{ String(p.start_date).slice(0, 10) }}</td>
                <td>{{ String(p.end_date).slice(0, 10) }}</td>
                <td>
                  <v-btn size="small" :color="p.is_active ? 'success' : 'grey'" @click="togglePeriod(p)">
                    {{ p.is_active ? 'เปิดระบบ' : 'ปิดระบบ' }}
                  </v-btn>
                </td>
                <td><v-btn size="small" color="error" variant="text" @click="deletePeriod(p.id)">ลบ</v-btn></td>
              </tr>
            </tbody>
          </v-table>
        </v-window-item>

        <!-- แท็บ 2: หัวข้อและตัวชี้วัด -->
        <v-window-item value="topics">
          <h3 class="text-subtitle-1 font-weight-bold mb-2">เพิ่มหัวข้อการประเมิน (5.1.1)</h3>
          <v-row class="mb-4">
            <v-col cols="12" md="6"><v-text-field v-model="topicForm.title_th" label="ชื่อหัวข้อการประเมิน" /></v-col>
            <v-col cols="6" md="3"><v-text-field v-model="topicForm.weight" type="number" label="น้ำหนักคะแนน" /></v-col>
            <v-col cols="6" md="3"><v-btn color="primary" block height="54" @click="addTopic">+ เพิ่มหัวข้อ</v-btn></v-col>
          </v-row>

          <v-divider class="my-4" />
          <h3 class="text-subtitle-1 font-weight-bold mb-2">เพิ่มตัวชี้วัดและกำหนดรูปแบบ (5.1.3 - 5.1.4)</h3>
          <v-row>
            <v-col cols="12" md="4">
              <v-select v-model="indForm.topic_id" :items="topics" item-title="title_th" item-value="id" label="เลือกหัวข้อ" />
            </v-col>
            <v-col cols="12" md="4"><v-text-field v-model="indForm.name_th" label="ชื่อตัวชี้วัด" /></v-col>
            <v-col cols="12" md="4">
              <v-select
                v-model="indForm.type"
                :items="[
                  { title: 'แบบตัวเลือก มี / ไม่มี', value: 'yes_no' },
                  { title: 'แบบสเกลคะแนน 1 - 4', value: 'score_1_4' }
                ]"
                label="รูปแบบการประเมิน"
              />
            </v-col>
            <v-col cols="12" md="4"><v-text-field v-model="indForm.description" label="รายละเอียดตัวชี้วัด" /></v-col>
            <v-col cols="6" md="4"><v-text-field v-model="indForm.weight" type="number" label="น้ำหนักคะแนน" /></v-col>
            <v-col cols="6" md="4"><v-text-field v-model="indForm.evidence_note" label="หลักฐานที่ใช้แนบ" /></v-col>
          </v-row>

          <!-- คำอธิบายระดับ 1-4 ตามเกณฑ์ 5.1.4 ข้อ 2 -->
          <v-alert v-if="indForm.type === 'score_1_4'" type="info" variant="tonal" class="mb-3">
            <strong>คำอธิบายเกณฑ์สเกล 1–4:</strong><br />
            • ระดับ 1: ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวังมาก<br />
            • ระดับ 2: ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวัง<br />
            • ระดับ 3: ปฏิบัติได้ตามระดับการปฏิบัติที่คาดหวัง<br />
            • ระดับ 4: ปฏิบัติได้สูงกว่าระดับการปฏิบัติที่คาดหวัง
          </v-alert>
          <v-btn color="success" class="mb-4" @click="addIndicator">+ เพิ่มตัวชี้วัด</v-btn>

          <v-table>
            <thead><tr><th>หัวข้อ</th><th>ตัวชี้วัด</th><th>รูปแบบ</th><th>น้ำหนัก</th><th>หลักฐาน</th><th>ลบ</th></tr></thead>
            <tbody>
              <tr v-for="i in indicators" :key="i.id">
                <td>{{ i.topic_title }}</td>
                <td>{{ i.name_th }}</td>
                <td>{{ i.type === 'yes_no' ? 'มี / ไม่มี' : 'สเกล 1-4' }}</td>
                <td>{{ i.weight }}</td>
                <td>{{ i.evidence_note }}</td>
                <td><v-btn size="small" color="error" variant="text" @click="deleteIndicator(i.id)">ลบ</v-btn></td>
              </tr>
            </tbody>
          </v-table>
        </v-window-item>

        <!-- แท็บ 3: เพิ่มผู้รับการประเมิน/กรรมการ และ Reset Password -->
        <v-window-item value="users">
          <v-row class="mb-4">
            <v-col cols="12" md="3"><v-text-field v-model="userForm.name_th" label="ชื่อ-นามสกุล" /></v-col>
            <v-col cols="12" md="3"><v-text-field v-model="userForm.email" label="อีเมล" /></v-col>
            <v-col cols="6" md="2"><v-text-field v-model="userForm.password" type="password" label="รหัสผ่าน" /></v-col>
            <v-col cols="6" md="2">
              <v-select
                v-model="userForm.role"
                :items="[
                  { title: 'ผู้รับการประเมิน', value: 'evaluatee' },
                  { title: 'กรรมการผู้ประเมิน', value: 'evaluator' },
                  { title: 'HR / Admin', value: 'admin' }
                ]"
                label="บทบาท"
              />
            </v-col>
            <v-col cols="12" md="2"><v-btn color="primary" block height="54" @click="addUser">+ เพิ่มผู้ใช้</v-btn></v-col>
          </v-row>

          <v-table>
            <thead><tr><th>ชื่อ</th><th>อีเมล</th><th>บทบาท</th><th>จัดการรหัสผ่าน</th><th>ลบ</th></tr></thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td>{{ u.name_th }}</td>
                <td>{{ u.email }}</td>
                <td>{{ u.role }}</td>
                <td>
                  <v-btn size="small" color="warning" @click="resetUserPassword(u)">Reset Password</v-btn>
                </td>
                <td>
                  <v-btn size="small" color="error" variant="text" @click="deleteUser(u.id)">ลบ</v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-window-item>

        <!-- แท็บ 4: มอบหมายกรรมการและบทบาท (5.1.8, 5.1.9) -->
        <v-window-item value="assign">
          <v-row class="mb-4">
            <v-col cols="12" md="3">
              <v-select v-model="assignForm.period_id" :items="periods" item-title="name_th" item-value="id" label="รอบประเมิน" />
            </v-col>
            <v-col cols="12" md="3">
              <v-select v-model="assignForm.evaluatee_id" :items="evaluatees" item-title="name_th" item-value="id" label="ผู้รับการประเมิน" />
            </v-col>
            <v-col cols="12" md="2">
              <v-select v-model="assignForm.evaluator_id" :items="evaluators" item-title="name_th" item-value="id" label="กรรมการ" />
            </v-col>
            <v-col cols="12" md="2">
              <v-select
                v-model="assignForm.role_type"
                :items="[
                  { title: 'ประธาน', value: 'chairman' },
                  { title: 'กรรมการร่วม', value: 'member' }
                ]"
                label="บทบาทกรรมการ"
              />
            </v-col>
            <v-col cols="12" md="2"><v-btn color="primary" block height="54" @click="addAssignment">มอบหมาย</v-btn></v-col>
          </v-row>

          <v-table>
            <thead><tr><th>รอบ</th><th>ผู้รับการประเมิน</th><th>กรรมการ</th><th>บทบาท</th><th>สถานะ</th><th>ลบ</th></tr></thead>
            <tbody>
              <tr v-for="a in assignments" :key="a.id">
                <td>{{ a.period_name }}</td>
                <td>{{ a.evaluatee_name }}</td>
                <td>{{ a.evaluator_name }}</td>
                <td>{{ a.role_type === 'chairman' ? 'ประธาน' : 'กรรมการร่วม' }}</td>
                <td>{{ a.eval_status }}</td>
                <td><v-btn size="small" color="error" variant="text" @click="deleteAssignment(a.id)">ลบ</v-btn></td>
              </tr>
            </tbody>
          </v-table>
        </v-window-item>
      </v-window>
    </v-card>
  </v-container>
</template>

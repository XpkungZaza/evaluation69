<!--
  pages/me/index.vue
  =====================================================================
  หน้า Dashboard ของ ผู้รับการประเมิน (User / evaluatee)
  ครอบคลุมเกณฑ์ข้อ 5.2:
  - 5.2.1 บังคับให้เปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งแรก (Popup persistent)
  - 5.2.2 แก้ไขข้อมูลส่วนตัวเบื้องต้น (พร้อม Data Validation)
  - 5.2.7 ดูความก้าวหน้าในการดำเนินงานของแต่ละตัวชี้วัด
  - 5.2.8 Export ผลการประเมินออกมาเป็นไฟล์ PDF (window.print)
  - 5.2.9 ดูความคิดเห็นของกรรมการที่ประเมินตนเอง
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()
const router = useRouter()

const msg = ref('')
const err = ref('')

// 5.2.1 บังคับเปลี่ยนรหัสครั้งแรก
const mustChangePassword = ref(false)
const newPassword = ref('')
const confirmPassword = ref('')

// 5.2.2 ข้อมูลส่วนตัว
const profile = ref({ name_th: '', email: '' })

// 5.2.7 & 5.2.9 ความก้าวหน้าและความเห็นกรรมการ
const period = ref(null)
const indicators = ref([])
const committeeComments = ref([])

const completedCount = computed(() => indicators.value.filter((i) => i.is_completed).length)
const progressPercent = computed(() =>
  indicators.value.length > 0 ? Math.round((completedCount.value / indicators.value.length) * 100) : 0
)

async function loadData() {
  try {
    const [profRes, overRes] = await Promise.all([
      $api.get('/api/evaluatee/profile'),
      $api.get('/api/evaluatee/overview'),
    ])
    const p = profRes.data.data
    profile.value = { name_th: p.name_th, email: p.email }
    mustChangePassword.value = Boolean(p.must_change_password)

    period.value = overRes.data.data.period
    indicators.value = overRes.data.data.indicators || []
    committeeComments.value = overRes.data.data.committeeComments || []
  } catch (e) {
    err.value = e.response?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  }
}

// 5.2.1 ยืนยันเปลี่ยนรหัสผ่านครั้งแรก
async function submitFirstPassword() {
  if (!newPassword.value || newPassword.value.length < 6) {
    err.value = 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    err.value = 'รหัสผ่านทั้งสองช่องไม่ตรงกัน'
    return
  }
  try {
    await $api.post('/api/evaluatee/change-password', { new_password: newPassword.value })
    mustChangePassword.value = false
    msg.value = 'เปลี่ยนรหัสผ่านสำเร็จ'
    if (auth.user) {
      auth.setAuth(auth.token, { ...auth.user, must_change_password: false })
    }
  } catch (e) {
    err.value = e.response?.data?.message || 'เปลี่ยนรหัสไม่สำเร็จ'
  }
}

// 5.2.2 แก้ไขข้อมูลส่วนตัว
async function saveProfile() {
  if (!profile.value.name_th || !/.+@.+\..+/.test(profile.value.email)) {
    err.value = 'กรุณากรอกชื่อและอีเมลให้ถูกต้อง'
    return
  }
  try {
    const { data } = await $api.put('/api/evaluatee/profile', profile.value)
    msg.value = data.message
    if (auth.user) {
      auth.setAuth(auth.token, { ...auth.user, name: profile.value.name_th, email: profile.value.email })
    }
  } catch (e) {
    err.value = e.response?.data?.message || 'บันทึกข้อมูลส่วนตัวไม่สำเร็จ'
  }
}

// 5.2.8 Export เป็น PDF (เรียกหน้าพิมพ์ของเบราว์เซอร์เพื่อ Save as PDF)
function exportPDF() {
  window.print()
}

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) return router.push('/login')
  if (auth.user?.role !== 'evaluatee') return router.push('/')
  loadData()
})
</script>

<template>
  <v-container fluid>
    <!-- Popup บังคับเปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งแรก (5.2.1) -->
    <v-dialog v-model="mustChangePassword" persistent max-width="440">
      <v-card class="pa-6">
        <v-card-title class="text-h6">กรุณาเปลี่ยนรหัสผ่านครั้งแรก</v-card-title>
        <p class="text-body-2 mb-4 text-grey-darken-1">
          เพื่อความปลอดภัย ระบบบังคับให้เปลี่ยนรหัสผ่านก่อนเริ่มใช้งาน
        </p>
        <v-text-field v-model="newPassword" type="password" label="รหัสผ่านใหม่ (อย่างน้อย 6 ตัว)" class="mb-2" />
        <v-text-field v-model="confirmPassword" type="password" label="ยืนยันรหัสผ่านใหม่" class="mb-4" />
        <v-btn color="primary" block @click="submitFirstPassword">บันทึกรหัสผ่านใหม่</v-btn>
      </v-card>
    </v-dialog>

    <div class="d-flex flex-wrap justify-space-between align-center mb-4 ga-2">
      <h1 class="text-h5 font-weight-bold">User Dashboard (ผู้รับการประเมิน)</h1>
      <div class="d-flex ga-2">
        <v-btn color="primary" to="/me/user" prepend-icon="mdi-clipboard-edit">ไปหน้าประเมินตนเอง / แนบหลักฐาน</v-btn>
        <v-btn color="error" prepend-icon="mdi-file-pdf-box" @click="exportPDF">Export PDF</v-btn>
      </div>
    </div>

    <v-alert v-if="msg" type="success" class="mb-4" closable @click:close="msg = ''">{{ msg }}</v-alert>
    <v-alert v-if="err" type="error" class="mb-4" closable @click:close="err = ''">{{ err }}</v-alert>

    <!-- 5.2.2 แก้ไขข้อมูลส่วนตัวเบื้องต้น -->
    <v-card class="mb-6 pa-4">
      <v-card-title>ข้อมูลส่วนตัวเบื้องต้น</v-card-title>
      <v-row class="mt-1">
        <v-col cols="12" md="5"><v-text-field v-model="profile.name_th" label="ชื่อ-นามสกุล" /></v-col>
        <v-col cols="12" md="5"><v-text-field v-model="profile.email" label="อีเมล" /></v-col>
        <v-col cols="12" md="2"><v-btn color="primary" block height="54" @click="saveProfile">บันทึก</v-btn></v-col>
      </v-row>
    </v-card>

    <!-- 5.2.7 ดูความก้าวหน้าในการดำเนินงานของแต่ละตัวชี้วัด -->
    <v-card class="mb-6 pa-4">
      <div class="d-flex justify-space-between align-center mb-3">
        <v-card-title class="pa-0">ความก้าวหน้าการประเมินตนเอง</v-card-title>
        <v-chip color="primary">{{ completedCount }} / {{ indicators.length }} ตัวชี้วัด ({{ progressPercent }}%)</v-chip>
      </div>
      <v-progress-linear :model-value="progressPercent" color="success" height="12" rounded class="mb-4" />

      <v-table>
        <thead>
          <tr>
            <th>หัวข้อ</th>
            <th>ตัวชี้วัด</th>
            <th>รายการรายละเอียด/หลักฐาน</th>
            <th>คะแนนประเมินตนเอง</th>
            <th>คะแนนจากกรรมการ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ind in indicators" :key="ind.id">
            <td>{{ ind.topic_title }}</td>
            <td>{{ ind.name_th }}</td>
            <td>
              <v-chip size="small" :color="ind.evidence_items.length > 0 ? 'success' : 'grey'">
                {{ ind.evidence_items.length }} รายการ
              </v-chip>
            </td>
            <td>
              <span v-if="ind.self_eval">
                {{ ind.type === 'yes_no' ? (ind.self_eval.self_yes_no ? 'มี' : 'ไม่มี') : ind.self_eval.self_score }}
              </span>
              <span v-else class="text-grey">ยังไม่กรอก</span>
            </td>
            <td>
              <div v-if="ind.committee_results.length > 0">
                <div v-for="(cr, idx) in ind.committee_results" :key="idx">
                  {{ cr.evaluator_name }}:
                  <strong>{{ ind.type === 'yes_no' ? (cr.value_yes_no ? 'มี' : 'ไม่มี') : cr.score }}</strong>
                </div>
              </div>
              <span v-else class="text-grey">รอการประเมิน</span>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- 5.2.9 ดูความคิดเห็นของกรรมการที่ประเมินตนเอง -->
    <v-card class="pa-4">
      <v-card-title>ความคิดเห็นจากกรรมการผู้ประเมิน</v-card-title>
      <div v-if="committeeComments.length === 0" class="text-grey pa-3">ยังไม่มีความคิดเห็นจากกรรมการ</div>
      <v-list v-else>
        <v-list-item v-for="(c, idx) in committeeComments" :key="idx" class="border-b">
          <v-list-item-title class="font-weight-bold">
            {{ c.evaluator_name }} ({{ c.role_type === 'chairman' ? 'ประธาน' : 'กรรมการร่วม' }})
          </v-list-item-title>
          <v-list-item-subtitle class="mt-1">
            สถานะ: {{ c.eval_status }} | ความเห็น: {{ c.overall_comment || 'ยังไม่มีความเห็น' }}
          </v-list-item-subtitle>
        </v-list-item>
      </v-list>
    </v-card>
  </v-container>
</template>

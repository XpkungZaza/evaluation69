<!--
  pages/hr/index.vue
  =====================================================================
  หน้า Dashboard ของฝ่ายบุคลากร (HR / admin)
  ครอบคลุมเกณฑ์:
  - 5.1.10 แสดงผลสรุปการประเมินรายกรรมการ และรายผู้รับการประเมิน
  - 5.1.11 ติดตามสถานะการประเมินของกรรมการแต่ละคน
  - 5.1.12 แสดงค่าร้อยละการบันทึกข้อมูลตามตัวชี้วัดของผู้รับการประเมิน
  - 5.1.13 แสดงรายงานผลการประเมินรายบุคคล
  - 8.1 แสดงข้อมูลสรุปบน Dashboard
  - 8.3 & 8.4 สำรองข้อมูล (Backup) และกู้คืนข้อมูล (Restore)
  - 8.5 การออกรายงาน (Reporting / Print PDF)
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()
const router = useRouter()

const loading = ref(false)
const msg = ref('')
const err = ref('')

const stats = ref({
  total_evaluatees: 0,
  total_evaluators: 0,
  total_indicators: 0,
  total_submitted: 0,
  overall_average: 0,
})
const committeeStatus = ref([])
const evaluateeSummary = ref([])
const results = ref([])

// สำหรับเปิดหน้าต่างรายงานรายบุคคล (ข้อ 5.1.13, 8.5)
const reportDialog = ref(false)
const reportData = ref(null)

// สำหรับกู้คืนข้อมูล Restore (ข้อ 8.3, 8.4)
const restoreInput = ref(null)

async function loadDashboard() {
  loading.value = true
  err.value = ''
  try {
    const { data } = await $api.get('/api/hr/dashboard')
    stats.value = data.data.stats
    committeeStatus.value = data.data.committeeStatus
    evaluateeSummary.value = data.data.evaluateeSummary
    results.value = data.data.results
  } catch (e) {
    err.value = e.response?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}

// เปิดดูรายงานผลการประเมินรายบุคคล
async function openReport(evaluateeId) {
  try {
    const { data } = await $api.get(`/api/hr/reports/${evaluateeId}`)
    reportData.value = data.data
    reportDialog.value = true
  } catch (e) {
    err.value = e.response?.data?.message || 'ไม่สามารถเปิดรายงานได้'
  }
}

// สั่งพิมพ์ / Export PDF
function printReport() {
  window.print()
}

// สำรองข้อมูล Backup เป็นไฟล์ JSON (ข้อ 8.3 - 8.4)
async function downloadBackup() {
  try {
    const { data } = await $api.get('/api/hr/backup')
    const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pes-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    msg.value = 'สำรองข้อมูล (Backup) สำเร็จ'
  } catch (e) {
    err.value = 'สำรองข้อมูลไม่สำเร็จ'
  }
}

// กู้คืนข้อมูล Restore จากไฟล์ JSON
async function handleRestore(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const parsed = JSON.parse(text)
    await $api.post('/api/hr/restore', { data: parsed })
    msg.value = 'กู้คืนข้อมูล (Restore) สำเร็จ'
    await loadDashboard()
  } catch (e2) {
    err.value = e2.response?.data?.message || 'ไฟล์ Backup ไม่ถูกต้อง'
  } finally {
    e.target.value = ''
  }
}

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) return router.push('/login')
  if (auth.user?.role !== 'admin') return router.push('/')
  loadDashboard()
})
</script>

<template>
  <v-container fluid>
    <!-- หัวข้อและปุ่มเครื่องมือพิเศษ (Backup / Restore / ไปหน้าจัดการ) -->
    <div class="d-flex flex-wrap justify-space-between align-center mb-4 ga-2">
      <h1 class="text-h5 font-weight-bold">HR Dashboard (ภาพรวมและติดตามผล)</h1>
      <div class="d-flex flex-wrap ga-2">
        <v-btn color="primary" to="/hr/evaluation" prepend-icon="mdi-cog">จัดการหัวข้อ/ตัวชี้วัด/คน</v-btn>
        <v-btn color="teal" variant="tonal" prepend-icon="mdi-download" @click="downloadBackup">Backup ข้อมูล</v-btn>
        <v-btn color="orange" variant="tonal" prepend-icon="mdi-upload" @click="restoreInput.click()">Restore ข้อมูล</v-btn>
        <input ref="restoreInput" type="file" accept=".json" class="d-none" @change="handleRestore" />
      </div>
    </div>

    <v-alert v-if="msg" type="success" class="mb-4" closable @click:close="msg = ''">{{ msg }}</v-alert>
    <v-alert v-if="err" type="error" class="mb-4" closable @click:close="err = ''">{{ err }}</v-alert>

    <!-- การ์ดสถิติภาพรวม (ข้อ 8.1 และค่าเฉลี่ยคะแนน) -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4 text-center" color="blue-lighten-5">
          <div class="text-caption">ผู้รับการประเมินทั้งหมด</div>
          <div class="text-h4 font-weight-bold text-primary">{{ stats.total_evaluatees }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4 text-center" color="green-lighten-5">
          <div class="text-caption">กรรมการผู้ประเมิน</div>
          <div class="text-h4 font-weight-bold text-success">{{ stats.total_evaluators }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4 text-center" color="amber-lighten-5">
          <div class="text-caption">รายการประเมินที่ยืนยันแล้ว</div>
          <div class="text-h4 font-weight-bold text-warning">{{ stats.total_submitted }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4 text-center" color="purple-lighten-5">
          <div class="text-caption">ค่าเฉลี่ยคะแนนทั้งระบบ</div>
          <div class="text-h4 font-weight-bold text-purple">{{ stats.overall_average }}</div>
        </v-card>
      </v-col>
    </v-row>

    <!-- ตารางที่ 1: ร้อยละความคืบหน้าของผู้รับการประเมิน & ปุ่มดูรายงานรายบุคคล (5.1.12, 5.1.13) -->
    <v-card class="mb-6 pa-4">
      <v-card-title>ความคืบหน้าการกรอกข้อมูลและผลคะแนนรายบุคคล</v-card-title>
      <v-table>
        <thead>
          <tr>
            <th>ชื่อผู้รับการประเมิน</th>
            <th>อีเมล</th>
            <th>ร้อยละการบันทึกตัวชี้วัด</th>
            <th>คะแนนเฉลี่ยจากกรรมการ</th>
            <th>รายงาน</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in evaluateeSummary" :key="u.id">
            <td>{{ u.name_th }}</td>
            <td>{{ u.email }}</td>
            <td style="min-width: 180px;">
              <v-progress-linear :model-value="u.progress_percent" color="primary" height="20" rounded>
                <strong class="text-caption">{{ u.progress_percent }}% ({{ u.completed_indicators }}/{{ u.total_indicators }})</strong>
              </v-progress-linear>
            </td>
            <td><strong>{{ u.average_score }}</strong></td>
            <td>
              <v-btn size="small" color="info" prepend-icon="mdi-file-document" @click="openReport(u.id)">
                รายงานรายบุคคล
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- ตารางที่ 2: ติดตามสถานะการประเมินของกรรมการแต่ละคน (5.1.11) -->
    <v-card class="mb-6 pa-4">
      <v-card-title>ติดตามสถานะการประเมินของกรรมการ</v-card-title>
      <v-table>
        <thead>
          <tr>
            <th>รอบประเมิน</th>
            <th>กรรมการ</th>
            <th>บทบาท</th>
            <th>ผู้รับการประเมิน</th>
            <th>สถานะ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in committeeStatus" :key="c.id">
            <td>{{ c.period_name }}</td>
            <td>{{ c.evaluator_name }}</td>
            <td>{{ c.role_type === 'chairman' ? 'ประธาน' : 'กรรมการร่วม' }}</td>
            <td>{{ c.evaluatee_name }}</td>
            <td>
              <v-chip size="small" :color="c.eval_status === 'submitted' ? 'success' : c.eval_status === 'draft' ? 'warning' : 'grey'">
                {{ c.eval_status === 'submitted' ? 'ยืนยันผลการประเมิน' : c.eval_status === 'draft' ? 'บันทึกร่างคะแนน' : 'ยังไม่ได้ประเมิน' }}
              </v-chip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- ตารางที่ 3: ผลสรุปการประเมินรายตัวชี้วัดและรายกรรมการ (5.1.10) -->
    <v-card class="pa-4">
      <v-card-title>ผลสรุปคะแนนรายกรรมการและตัวชี้วัด</v-card-title>
      <v-table>
        <thead>
          <tr>
            <th>ผู้รับการประเมิน</th>
            <th>กรรมการ</th>
            <th>หัวข้อ</th>
            <th>ตัวชี้วัด</th>
            <th>คะแนน</th>
            <th>สถานะ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in results" :key="r.id">
            <td>{{ r.evaluatee_name }}</td>
            <td>{{ r.evaluator_name }}</td>
            <td>{{ r.topic_title }}</td>
            <td>{{ r.indicator_name }}</td>
            <td>{{ r.indicator_type === 'yes_no' ? (r.value_yes_no ? 'มี' : 'ไม่มี') : r.score }}</td>
            <td>{{ r.status }}</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Dialog แสดงรายงานรายบุคคล + ปุ่มพิมพ์/Export (5.1.13, 8.5) -->
    <v-dialog v-model="reportDialog" max-width="800">
      <v-card v-if="reportData" class="pa-6">
        <div class="d-flex justify-space-between align-center mb-4">
          <h2 class="text-h6">รายงานผลการประเมินรายบุคคล: {{ reportData.evaluatee.name_th }}</h2>
          <v-btn color="error" prepend-icon="mdi-printer" @click="printReport">พิมพ์ / Export PDF</v-btn>
        </div>

        <v-table density="compact" class="mb-4">
          <thead>
            <tr><th>หัวข้อ</th><th>ตัวชี้วัด</th><th>กรรมการ</th><th>คะแนน</th><th>หมายเหตุ</th></tr>
          </thead>
          <tbody>
            <tr v-for="(s, idx) in reportData.scores" :key="idx">
              <td>{{ s.topic_title }}</td>
              <td>{{ s.indicator_name }}</td>
              <td>{{ s.evaluator_name }}</td>
              <td>{{ s.indicator_type === 'yes_no' ? (s.value_yes_no ? 'มี' : 'ไม่มี') : s.score }}</td>
              <td>{{ s.notes }}</td>
            </tr>
          </tbody>
        </v-table>

        <h3 class="text-subtitle-1 font-weight-bold mb-2">ความเห็นสรุปจากคณะกรรมการ</h3>
        <div v-for="(a, idx) in reportData.assignments" :key="idx" class="mb-2 pa-2 bg-grey-lighten-4 rounded">
          <strong>{{ a.evaluator_name }} ({{ a.role_type === 'chairman' ? 'ประธาน' : 'กรรมการร่วม' }}):</strong>
          {{ a.overall_comment || '-' }}
        </div>

        <v-card-actions>
          <v-spacer />
          <v-btn @click="reportDialog = false">ปิด</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

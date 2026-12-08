<!--
  pages/admin/evaluation.vue
  =====================================================================
  หน้า Evaluation ของ กรรมการผู้ประเมิน (Evaluator)
  ครอบคลุมเกณฑ์ข้อ 5.3.2 - 5.3.10:
  - 5.3.2 แสดงหัวข้อ ตัวชี้วัด รายละเอียดข้อมูล และหลักฐานของผู้รับการประเมิน
  - 5.3.3 แสดงคะแนนที่ผู้รับการประเมิน ประเมินตนเอง
  - 5.3.4 ให้คะแนนผู้รับการประเมินตามตัวชี้วัด
  - 5.3.5 ให้ความคิดเห็นสรุปโดยภาพรวมของการประเมิน
  - 5.3.6 แสดงผลลัพธ์การประเมินแต่ละตัวชี้วัดในรูปแบบตาราง
  - 5.3.7 & 5.3.9 ลงนามการประเมิน โดยแนบลายเซ็น
  - 5.3.8 แก้ไขข้อมูลร่างของคะแนนตามตัวชี้วัดและความคิดเห็นสรุป
  - 5.3.10 ยืนยันและส่งผลการประเมิน
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const config = useRuntimeConfig()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const assignedList = ref([])
const selectedAssignmentId = ref(null)
const assignment = ref(null)
const indicators = ref([])

const overallComment = ref('')
const signatureFile = ref(null)
const msg = ref('')
const err = ref('')

const isSubmitted = computed(() => assignment.value?.eval_status === 'submitted')

// ค่าเฉลี่ยคะแนนจากที่กรรมการกรอกในตาราง
const totalAverage = computed(() => {
  const scored = indicators.value.filter((i) => i.type === 'score_1_4' && i.give_score != null)
  if (scored.length === 0) return 0
  return (scored.reduce((s, i) => s + Number(i.give_score), 0) / scored.length).toFixed(2)
})

async function loadAssignedList() {
  const { data } = await $api.get('/api/evaluator/assignments')
  assignedList.value = data.data || []
  const qId = Number(route.query.assignmentId)
  if (qId) {
    selectedAssignmentId.value = qId
  } else if (assignedList.value.length > 0) {
    selectedAssignmentId.value = assignedList.value[0].assignment_id
  }
  if (selectedAssignmentId.value) {
    await loadDetail()
  }
}

async function loadDetail() {
  if (!selectedAssignmentId.value) return
  try {
    const { data } = await $api.get(`/api/evaluator/assignments/${selectedAssignmentId.value}`)
    assignment.value = data.data.assignment
    overallComment.value = assignment.value.overall_comment || ''
    indicators.value = (data.data.indicators || []).map((ind) => ({
      ...ind,
      give_score: ind.evaluator_result?.score ? Number(ind.evaluator_result.score) : null,
      give_yes_no: ind.evaluator_result?.value_yes_no ?? null,
      give_notes: ind.evaluator_result?.notes || '',
    }))
  } catch (e) {
    err.value = e.response?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  }
}

// 5.3.4, 5.3.5, 5.3.8 บันทึกร่างคะแนนและความคิดเห็นสรุป (แก้ไขได้จนกว่าจะกดยืนยัน)
async function saveDraft() {
  try {
    const scores = indicators.value.map((i) => ({
      topic_id: i.topic_id,
      indicator_id: i.id,
      score: i.type === 'score_1_4' ? i.give_score : null,
      value_yes_no: i.type === 'yes_no' ? i.give_yes_no : null,
      notes: i.give_notes,
    }))
    const { data } = await $api.post(`/api/evaluator/assignments/${selectedAssignmentId.value}/draft`, {
      scores,
      overall_comment: overallComment.value,
    })
    msg.value = data.message
    await loadDetail()
  } catch (e) {
    err.value = e.response?.data?.message || 'บันทึกร่างไม่สำเร็จ'
  }
}

// 5.3.7 & 5.3.9 แนบไฟล์ลายเซ็นกรรมการ
async function uploadSignature() {
  const f = Array.isArray(signatureFile.value) ? signatureFile.value[0] : signatureFile.value
  if (!f) { err.value = 'กรุณาเลือกไฟล์ลายเซ็น'; return }
  try {
    const fd = new FormData()
    fd.append('file', f)
    const { data } = await $api.post(`/api/evaluator/assignments/${selectedAssignmentId.value}/signature`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    msg.value = data.message
    signatureFile.value = null
    await loadDetail()
  } catch (e) {
    err.value = e.response?.data?.message || 'แนบลายเซ็นไม่สำเร็จ'
  }
}

// 5.3.10 ยืนยันและส่งผลการประเมิน (Lock การแก้ไข)
async function submitFinal() {
  if (!window.confirm('ยืนยันส่งผลการประเมิน? เมื่อยืนยันแล้วจะไม่สามารถแก้ไขได้')) return
  try {
    await saveDraft()
    const { data } = await $api.post(`/api/evaluator/assignments/${selectedAssignmentId.value}/submit`)
    msg.value = data.message
    await loadDetail()
  } catch (e) {
    err.value = e.response?.data?.message || 'ยืนยันผลไม่สำเร็จ'
  }
}

function fileFullUrl(path) {
  const base = config.public.apiBase || 'http://localhost:7000'
  return `${base}${path}`
}

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) return router.push('/login')
  if (auth.user?.role !== 'evaluator') return router.push('/')
  loadAssignedList()
})
</script>

<template>
  <v-container fluid>
    <div class="d-flex flex-wrap justify-space-between align-center mb-4 ga-2">
      <h1 class="text-h5 font-weight-bold">Evaluator Evaluation (ให้คะแนน & ลงนาม)</h1>
      <v-btn variant="outlined" to="/admin" prepend-icon="mdi-arrow-left">กลับหน้า Dashboard</v-btn>
    </div>

    <v-alert v-if="msg" type="success" class="mb-4" closable @click:close="msg = ''">{{ msg }}</v-alert>
    <v-alert v-if="err" type="error" class="mb-4" closable @click:close="err = ''">{{ err }}</v-alert>

    <!-- เลือกผู้รับการประเมิน -->
    <v-card class="pa-4 mb-4">
      <v-select
        v-model="selectedAssignmentId"
        :items="assignedList"
        item-title="evaluatee_name"
        item-value="assignment_id"
        label="เลือกผู้รับการประเมิน"
        @update:model-value="loadDetail"
      />
    </v-card>

    <v-card v-if="assignment" class="pa-4">
      <div class="d-flex justify-space-between align-center mb-3">
        <div>
          <h2 class="text-h6">{{ assignment.evaluatee_name }} ({{ assignment.period_name }})</h2>
          <span class="text-caption">คะแนนเฉลี่ยปัจจุบัน: <strong>{{ totalAverage }}</strong></span>
        </div>
        <v-chip :color="isSubmitted ? 'success' : 'warning'">
          {{ isSubmitted ? 'ยืนยันผลการประเมินแล้ว' : 'สถานะ: กำลังประเมิน/ร่าง' }}
        </v-chip>
      </div>

      <!-- ตารางประเมินรายตัวชี้วัด (5.3.2, 5.3.3, 5.3.4, 5.3.6, 5.3.8) -->
      <v-table>
        <thead>
          <tr>
            <th>หัวข้อ / ตัวชี้วัด</th>
            <th>รายละเอียดและหลักฐานผู้รับการประเมิน</th>
            <th>ประเมินตนเอง</th>
            <th style="min-width: 150px;">คะแนนกรรมการ</th>
            <th style="min-width: 180px;">ความเห็นรายตัวชี้วัด</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ind in indicators" :key="ind.id">
            <td>
              <strong>{{ ind.topic_title }}</strong><br />
              {{ ind.name_th }}
            </td>
            <td>
              <div v-if="ind.evidence_items.length === 0" class="text-grey">ยังไม่มีหลักฐาน</div>
              <div v-for="ev in ind.evidence_items" :key="ev.id" class="mb-1">
                • {{ ev.title }} ({{ ev.detail }})
                <a v-if="ev.file_path" :href="fileFullUrl(ev.file_path)" target="_blank">[ไฟล์]</a>
                <a v-if="ev.evidence_url" :href="ev.evidence_url" target="_blank">[URL]</a>
              </div>
            </td>
            <td>
              <span v-if="ind.self_eval">
                {{ ind.type === 'yes_no' ? (ind.self_eval.self_yes_no ? 'มี' : 'ไม่มี') : ind.self_eval.self_score }}
              </span>
              <span v-else>-</span>
            </td>
            <td>
              <v-select
                v-if="ind.type === 'score_1_4'"
                v-model="ind.give_score"
                :items="[1, 2, 3, 4]"
                density="compact"
                :disabled="isSubmitted"
                hide-details
              />
              <v-select
                v-else
                v-model="ind.give_yes_no"
                :items="[{ title: 'มี', value: 1 }, { title: 'ไม่มี', value: 0 }]"
                density="compact"
                :disabled="isSubmitted"
                hide-details
              />
            </td>
            <td>
              <v-text-field v-model="ind.give_notes" density="compact" :disabled="isSubmitted" hide-details />
            </td>
          </tr>
        </tbody>
      </v-table>

      <v-divider class="my-4" />

      <!-- 5.3.5 ความคิดเห็นสรุปโดยภาพรวม -->
      <v-textarea
        v-model="overallComment"
        label="ความคิดเห็นสรุปโดยภาพรวมของการประเมิน"
        rows="3"
        :disabled="isSubmitted"
      />

      <!-- 5.3.7 & 5.3.9 แนบลายเซ็นกรรมการ -->
      <v-row align="center" class="mt-2">
        <v-col cols="12" md="6">
          <v-file-input
            v-model="signatureFile"
            accept="image/*"
            label="แนบไฟล์รูปลายเซ็นกรรมการ"
            :disabled="isSubmitted"
          />
        </v-col>
        <v-col cols="12" md="2">
          <v-btn color="secondary" block :disabled="isSubmitted" @click="uploadSignature">อัปโหลดลายเซ็น</v-btn>
        </v-col>
        <v-col cols="12" md="4" v-if="assignment.signature_path">
          <div class="text-caption">ลายเซ็นที่แนบไว้:</div>
          <img :src="fileFullUrl(assignment.signature_path)" alt="Signature" style="max-height: 60px; border: 1px solid #ccc;" />
        </v-col>
      </v-row>

      <!-- 5.3.8 บันทึกร่าง & 5.3.10 ยืนยันส่งผล -->
      <div class="d-flex flex-wrap ga-3 mt-4">
        <v-btn color="warning" :disabled="isSubmitted" @click="saveDraft">บันทึกร่าง (แก้ไขได้)</v-btn>
        <v-btn color="success" :disabled="isSubmitted" @click="submitFinal">ยืนยันและส่งผลการประเมิน</v-btn>
      </div>
    </v-card>
  </v-container>
</template>

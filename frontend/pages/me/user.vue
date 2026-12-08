<!--
  pages/me/user.vue
  =====================================================================
  หน้า Evaluation ของ ผู้รับการประเมิน (User / evaluatee)
  ครอบคลุมเกณฑ์ข้อ 5.2:
  - 5.2.3 เพิ่มรายละเอียดประกอบการประเมินในแต่ละตัวชี้วัด (เพิ่มได้มากกว่า 1 รายการ)
  - 5.2.4 แนบหลักฐานประกอบการประเมิน (PDF, รูปภาพ หรือ URL)
  - 5.2.5 กรอกคะแนนการประเมินของตนเอง
  - 5.2.6 แก้ไขข้อมูลการประเมินตนเองในแต่ละตัวชี้วัด
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const config = useRuntimeConfig()
const auth = useAuthStore()
const router = useRouter()

const indicators = ref([])
const msg = ref('')
const err = ref('')

// เก็บข้อมูลฟอร์มสำหรับแต่ละตัวชี้วัดแยกตาม indicator.id
const itemForms = ref({})
const selfForms = ref({})

async function loadOverview() {
  try {
    const { data } = await $api.get('/api/evaluatee/overview')
    indicators.value = data.data.indicators || []

    for (const ind of indicators.value) {
      if (!itemForms.value[ind.id]) {
        itemForms.value[ind.id] = { title: '', detail: '', evidence_url: '', file: null }
      }
      selfForms.value[ind.id] = {
        self_score: ind.self_eval?.self_score ? Number(ind.self_eval.self_score) : null,
        self_yes_no: ind.self_eval?.self_yes_no ?? null,
        self_note: ind.self_eval?.self_note || '',
      }
    }
  } catch (e) {
    err.value = e.response?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  }
}

// 5.2.3 & 5.2.4 เพิ่มรายละเอียดประกอบการประเมิน + แนบไฟล์ (PDF/รูปภาพ) หรือ URL
async function addEvidence(indId) {
  const f = itemForms.value[indId]
  if (!f?.title) {
    err.value = 'กรุณากรอกชื่อรายละเอียดประกอบการประเมิน'
    return
  }
  try {
    const fd = new FormData()
    fd.append('indicator_id', indId)
    fd.append('title', f.title)
    fd.append('detail', f.detail || '')
    fd.append('evidence_url', f.evidence_url || '')

    const pickedFile = Array.isArray(f.file) ? f.file[0] : f.file
    if (pickedFile) {
      fd.append('file', pickedFile)
    }

    await $api.post('/api/evaluatee/evidence', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    msg.value = 'เพิ่มรายละเอียดและหลักฐานสำเร็จ'
    itemForms.value[indId] = { title: '', detail: '', evidence_url: '', file: null }
    await loadOverview()
  } catch (e) {
    err.value = e.response?.data?.message || 'อัปโหลดหลักฐานไม่สำเร็จ'
  }
}

async function removeEvidence(itemId) {
  try {
    await $api.delete(`/api/evaluatee/evidence/${itemId}`)
    msg.value = 'ลบรายการสำเร็จ'
    await loadOverview()
  } catch (e) {
    err.value = 'ลบรายการไม่สำเร็จ'
  }
}

// 5.2.5 & 5.2.6 บันทึก/แก้ไขคะแนนประเมินตนเอง
async function saveSelfScore(ind) {
  const sf = selfForms.value[ind.id]
  try {
    await $api.post('/api/evaluatee/self-eval', {
      indicator_id: ind.id,
      self_score: ind.type === 'score_1_4' ? sf.self_score : null,
      self_yes_no: ind.type === 'yes_no' ? sf.self_yes_no : null,
      self_note: sf.self_note,
    })
    msg.value = `บันทึกคะแนนประเมินตนเอง "${ind.name_th}" สำเร็จ`
    await loadOverview()
  } catch (e) {
    err.value = e.response?.data?.message || 'บันทึกคะแนนตนเองไม่สำเร็จ'
  }
}

function fileFullUrl(path) {
  const base = config.public.apiBase || 'http://localhost:7000'
  return `${base}${path}`
}

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) return router.push('/login')
  if (auth.user?.role !== 'evaluatee') return router.push('/')
  loadOverview()
})
</script>

<template>
  <v-container fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <h1 class="text-h5 font-weight-bold">User Evaluation (ประเมินตนเอง & แนบหลักฐาน)</h1>
      <v-btn variant="outlined" to="/me" prepend-icon="mdi-arrow-left">กลับหน้า Dashboard</v-btn>
    </div>

    <v-alert v-if="msg" type="success" class="mb-4" closable @click:close="msg = ''">{{ msg }}</v-alert>
    <v-alert v-if="err" type="error" class="mb-4" closable @click:close="err = ''">{{ err }}</v-alert>

    <v-expansion-panels multiple>
      <v-expansion-panel v-for="ind in indicators" :key="ind.id" class="mb-3">
        <v-expansion-panel-title>
          <div class="d-flex justify-space-between align-center w-100 pr-4">
            <span><strong>{{ ind.topic_title }}</strong> : {{ ind.name_th }}</span>
            <v-chip size="small" :color="ind.evidence_items.length > 1 ? 'success' : ind.evidence_items.length === 1 ? 'warning' : 'grey'">
              หลักฐาน {{ ind.evidence_items.length }} รายการ
            </v-chip>
          </div>
        </v-expansion-panel-title>

        <v-expansion-panel-text>
          <p class="text-body-2 text-grey-darken-1 mb-3">
            รายละเอียด: {{ ind.description || '-' }} | หลักฐานที่แนะนำ: {{ ind.evidence_note || 'PDF หรือ URL' }}
          </p>

          <!-- รายการรายละเอียดและหลักฐานที่เพิ่มไว้แล้ว (ข้อ 5.2.3) -->
          <div v-if="ind.evidence_items.length > 0" class="mb-4">
            <h4 class="text-subtitle-2 font-weight-bold mb-2">รายละเอียดและหลักฐานที่แนบไว้:</h4>
            <v-table density="compact" class="border">
              <thead><tr><th>หัวข้อรายการ</th><th>คำอธิบาย</th><th>ไฟล์แนบ / URL</th><th>ลบ</th></tr></thead>
              <tbody>
                <tr v-for="ev in ind.evidence_items" :key="ev.id">
                  <td>{{ ev.title }}</td>
                  <td>{{ ev.detail }}</td>
                  <td>
                    <a v-if="ev.file_path" :href="fileFullUrl(ev.file_path)" target="_blank" class="mr-3">
                      [ไฟล์: {{ ev.file_name }}]
                    </a>
                    <a v-if="ev.evidence_url" :href="ev.evidence_url" target="_blank">
                      [เปิด URL]
                    </a>
                  </td>
                  <td><v-btn size="x-small" color="error" variant="text" @click="removeEvidence(ev.id)">ลบ</v-btn></td>
                </tr>
              </tbody>
            </v-table>
          </div>

          <!-- ฟอร์มเพิ่มรายละเอียดและหลักฐานใหม่ (เพิ่มได้มากกว่า 1 รายการตามข้อ 5.2.3 - 5.2.4) -->
          <v-card variant="outlined" class="pa-3 mb-4 bg-grey-lighten-5">
            <h4 class="text-subtitle-2 font-weight-bold mb-2">+ เพิ่มรายละเอียดและหลักฐานใหม่</h4>
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field v-model="itemForms[ind.id].title" label="หัวข้อรายการหลักฐาน *" density="compact" />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field v-model="itemForms[ind.id].detail" label="คำอธิบายเพิ่มเติม" density="compact" />
              </v-col>
              <v-col cols="12" md="6">
                <v-file-input
                  v-model="itemForms[ind.id].file"
                  accept=".pdf,image/*"
                  label="แนบไฟล์ (PDF หรือ รูปภาพ)"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field v-model="itemForms[ind.id].evidence_url" label="หรือใส่ลิงก์ URL หลักฐาน" density="compact" />
              </v-col>
            </v-row>
            <v-btn color="primary" size="small" @click="addEvidence(ind.id)">บันทึกรายการหลักฐาน</v-btn>
          </v-card>

          <!-- ฟอร์มกรอกและแก้ไขคะแนนประเมินตนเอง (5.2.5 - 5.2.6) -->
          <v-card variant="outlined" class="pa-3">
            <h4 class="text-subtitle-2 font-weight-bold mb-2">คะแนนประเมินตนเอง</h4>
            <v-radio-group v-if="ind.type === 'score_1_4'" v-model="selfForms[ind.id].self_score" inline>
              <v-radio label="ระดับ 1 (ต่ำกว่าคาดหวังมาก)" :value="1" />
              <v-radio label="ระดับ 2 (ต่ำกว่าคาดหวัง)" :value="2" />
              <v-radio label="ระดับ 3 (ตามคาดหวัง)" :value="3" />
              <v-radio label="ระดับ 4 (สูงกว่าคาดหวัง)" :value="4" />
            </v-radio-group>
            <v-radio-group v-else v-model="selfForms[ind.id].self_yes_no" inline>
              <v-radio label="มี" :value="1" />
              <v-radio label="ไม่มี" :value="0" />
            </v-radio-group>
            <v-text-field v-model="selfForms[ind.id].self_note" label="หมายเหตุการประเมินตนเอง" density="compact" />
            <v-btn color="success" size="small" @click="saveSelfScore(ind)">บันทึก / แก้ไขคะแนนประเมินตนเอง</v-btn>
          </v-card>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-container>
</template>

<!--
  pages/admin/index.vue
  =====================================================================
  หน้า Dashboard ของ กรรมการผู้ประเมิน (Evaluator)
  ครอบคลุมเกณฑ์ข้อ 5.3:
  - 5.3.1 แสดงข้อมูลของผู้รับการประเมินที่ต้องประเมิน
  - 5.3.6 แสดงสรุปภาพรวมของผู้รับการประเมินรายบุคคล
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const { $api } = useNuxtApp()
const auth = useAuthStore()
const router = useRouter()

const assigned = ref([])
const err = ref('')

async function loadAssigned() {
  try {
    const { data } = await $api.get('/api/evaluator/assignments')
    assigned.value = data.data || []
  } catch (e) {
    err.value = e.response?.data?.message || 'โหลดข้อมูลไม่สำเร็จ'
  }
}

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) return router.push('/login')
  if (auth.user?.role !== 'evaluator') return router.push('/')
  loadAssigned()
})
</script>

<template>
  <v-container fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <h1 class="text-h5 font-weight-bold">Evaluator Dashboard (กรรมการผู้ประเมิน)</h1>
      <v-btn color="primary" to="/admin/evaluation" prepend-icon="mdi-clipboard-check">เข้าหน้าให้คะแนน</v-btn>
    </div>

    <v-alert v-if="err" type="error" class="mb-4">{{ err }}</v-alert>

    <!-- 5.3.1 แสดงข้อมูลของผู้รับการประเมินที่ต้องประเมิน + 5.3.6 สรุปภาพรวม -->
    <v-card class="pa-4">
      <v-card-title>รายชื่อผู้รับการประเมินที่ได้รับมอบหมาย</v-card-title>
      <v-table>
        <thead>
          <tr>
            <th>รอบประเมิน</th>
            <th>ชื่อผู้รับการประเมิน</th>
            <th>อีเมล</th>
            <th>บทบาทของคุณ</th>
            <th>สถานะการประเมิน</th>
            <th>คะแนนเฉลี่ยที่ให้</th>
            <th>ดำเนินการ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in assigned" :key="a.assignment_id">
            <td>{{ a.period_name }}</td>
            <td>{{ a.evaluatee_name }}</td>
            <td>{{ a.evaluatee_email }}</td>
            <td>{{ a.role_type === 'chairman' ? 'ประธาน' : 'กรรมการร่วม' }}</td>
            <td>
              <v-chip size="small" :color="a.eval_status === 'submitted' ? 'success' : a.eval_status === 'draft' ? 'warning' : 'grey'">
                {{ a.eval_status === 'submitted' ? 'ยืนยันผลแล้ว' : a.eval_status === 'draft' ? 'บันทึกร่าง' : 'รอประเมิน' }}
              </v-chip>
            </td>
            <td><strong>{{ a.avg_score }}</strong></td>
            <td>
              <v-btn size="small" color="primary" :to="`/admin/evaluation?assignmentId=${a.assignment_id}`">
                {{ a.eval_status === 'submitted' ? 'ดูผลการประเมิน' : 'ประเมิน / แก้ไขร่าง' }}
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </v-container>
</template>

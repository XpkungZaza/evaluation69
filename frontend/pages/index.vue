<!--
  pages/index.vue
  =====================================================================
  หน้าแรกของระบบ: ตรวจสอบว่าล็อกอินแล้วหรือยัง
  ถ้าล็อกอินแล้วจะพาไปยังหน้า Dashboard ของบทบาทนั้นๆ ทันที
  =====================================================================
-->
<script setup>
definePageMeta({ layout: 'default', ssr: false })
import { onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const router = useRouter()

onMounted(() => {
  auth.hydrateFromStorage()
  if (!auth.isLogged) {
    router.replace('/login')
    return
  }
  const role = auth.user?.role
  if (role === 'admin') router.replace('/hr')
  else if (role === 'evaluator') router.replace('/admin')
  else router.replace('/me')
})
</script>

<template>
  <v-container class="text-center py-12">
    <v-progress-circular indeterminate color="primary" />
    <p class="mt-3">กำลังเข้าสู่ระบบตามสิทธิ์ผู้ใช้งาน...</p>
  </v-container>
</template>

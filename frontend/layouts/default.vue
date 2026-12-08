<!--
  layouts/default.vue
  =====================================================================
  โครงสร้างหน้าเว็บหลัก (แถบด้านบน + เมนูด้านซ้ายตาม Role + ปุ่ม Logout)
  รองรับการแสดงผลแบบ Responsive ทั้ง Desktop และมือถือ (ข้อ 7.10)
  =====================================================================
-->
<script setup>
import { ref, computed } from 'vue'
import { useMenu } from '~/composables/useMenu'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const router = useRouter()

// ดึง role จากผู้ใช้ที่ล็อกอินอยู่ เพื่อให้เมนูด้านซ้ายเปลี่ยนตามสิทธิ์อัตโนมัติ
const role = computed(() => auth.user?.role || 'evaluatee')
const { menu } = useMenu(role)
const drawer = ref(true)

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <v-app>
    <v-app-bar color="primary" flat>
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-toolbar-title>ระบบประเมินบุคลากร (PES)</v-toolbar-title>
      <v-spacer />
      <span class="mr-3 text-body-2 d-none d-sm-inline" v-if="auth.user">
        {{ auth.user.name }} ({{ auth.user.role }})
      </span>
      <v-btn variant="outlined" size="small" color="white" class="mr-3" @click="logout">
        ออกจากระบบ
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" width="250">
      <v-list density="comfortable" nav>
        <template v-for="(section, i) in menu" :key="i">
          <v-list-subheader class="text-caption">{{ section.label }}</v-list-subheader>
          <v-list-item
            v-for="(it, j) in section.items"
            :key="j"
            :to="it.to"
            :href="it.href"
            :target="it.target"
            :prepend-icon="it.icon"
            :title="it.label"
            :value="it.to || it.href"
          />
          <v-divider class="my-2" />
        </template>
      </v-list>
    </v-navigation-drawer>

    <v-main class="bg-grey-lighten-4">
      <v-container fluid class="py-6">
        <slot />
      </v-container>
      <v-footer app class="text-caption justify-center">© 2026 VEC Skills - Personnel Evaluation System</v-footer>
    </v-main>
  </v-app>
</template>

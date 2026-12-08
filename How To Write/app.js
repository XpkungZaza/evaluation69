// =========================================================================
// เกมฝึกเขียนโค้ดเตรียมแข่ง PES (HTML / CSS / JS / VUE)
// อิงโจทย์ระบบประเมินบุคลากรจริง 12 ด่าน + มีตรวจคำตอบ + รีเซ็ตทำใหม่
// =========================================================================

const QUESTS = [
  // -------------------- หมวด HTML (3 ด่าน) --------------------
  {
    id: 1,
    cat: "HTML",
    xp: 100,
    criteria: "เกณฑ์ 5.2.8 (Export PDF)",
    title: "ด่าน 1: สร้างปุ่มพิมพ์รายงาน Export PDF",
    desc: "ในหน้า Export PDF ของผู้รับการประเมิน ให้สร้างแท็ก <button> ที่มีคำสั่ง onclick=\"window.print()\" เพื่อสั่งพิมพ์/เซฟเป็น PDF ได้ทันที",
    requirements: [
      "ใช้แท็ก <button> ... </button>",
      "ใส่เหตุการณ์ onclick=\"window.print()\"",
      "มีข้อความในปุ่ม เช่น Export PDF หรือ พิมพ์รายงาน"
    ],
    starter: `<!-- พิมพ์โค้ดปุ่มตรงนี้ -->\n`,
    hint: "ใช้แท็ก <button onclick=\"window.print()\">ข้อความบนปุ่ม</button>",
    solution: `<button onclick="window.print()">Export เป็น PDF</button>`,
    explain: "onclick คือรอรับการคลิก ส่วน window.print() คือคำสั่งเปิดหน้าต่างพิมพ์ของเบราว์เซอร์ (เลือก Save as PDF ได้เลย)",
    checks: [
      { label: "มีแท็กเปิด-ปิด <button>...</button>", test: c => /<button[\s>][\s\S]*<\/button>/i.test(c) },
      { label: "มีคำสั่ง onclick=\"window.print()\"", test: c => /onclick\s*=\s*["']\s*window\.print\(\)\s*;?\s*["']/i.test(c) }
    ]
  },
  {
    id: 2,
    cat: "HTML",
    xp: 100,
    criteria: "เกณฑ์ 5.1.4 & 5.2.5 (สเกล 1-4)",
    title: "ด่าน 2: สร้างช่องตัวเลือกคะแนน 1 - 4",
    desc: "สร้างดรอปดาวน์ <select> สำหรับให้คะแนนตัวชี้วัด โดยมีตัวเลือก <option> ตั้งแต่ระดับ 1 ถึง 4",
    requirements: [
      "ใช้แท็ก <select> ... </select>",
      "มี <option> อย่างน้อย 4 ตัวเลือก (1, 2, 3, 4)",
      "กำหนด value=\"1\" ถึง value=\"4\""
    ],
    starter: `<label>ให้คะแนน (1-4):</label>\n<!-- สร้าง select และ option 1-4 ด้านล่าง -->\n`,
    hint: "ครอบตัวเลือกด้วย <select> แล้วข้างในใส่ <option value=\"1\">ระดับ 1</option> จนถึง 4",
    solution: `<label>ให้คะแนน (1-4):</label>
<select>
  <option value="1">ระดับ 1 - ต่ำกว่าคาดหวังมาก</option>
  <option value="2">ระดับ 2 - ต่ำกว่าคาดหวัง</option>
  <option value="3">ระดับ 3 - ตามคาดหวัง</option>
  <option value="4">ระดับ 4 - สูงกว่าคาดหวัง</option>
</select>`,
    explain: "แท็ก <select> สร้างกล่องเลือก ส่วน <option value=\"...\"> คือค่าที่จะถูกส่งไปเก็บจริงตอนเลือก",
    checks: [
      { label: "มีแท็ก <select>...</select>", test: c => /<select[\s>][\s\S]*<\/select>/i.test(c) },
      { label: "มี <option> ครบทั้งเลข 1, 2, 3, 4", test: c => [1,2,3,4].every(n => new RegExp(`value\\s*=\\s*["']${n}["']`, "i").test(c)) }
    ]
  },
  {
    id: 3,
    cat: "HTML",
    xp: 120,
    criteria: "เกณฑ์ 5.3.5 & 5.3.7 (กรรมการ)",
    title: "ด่าน 3: ฟอร์มกรรมการ (ความเห็น + แนบลายเซ็น)",
    desc: "สร้างฟอร์มสำหรับกรรมการผู้ประเมิน: 1) ช่องพิมพ์ความคิดเห็นสรุป (<textarea>) และ 2) ช่องแนบไฟล์ภาพลายเซ็น (<input type=\"file\">)",
    requirements: [
      "มีแท็ก <textarea> สำหรับกรอกความคิดเห็น",
      "มี <input type=\"file\"> สำหรับแนบรูปลายเซ็น",
      "มีปุ่ม <button> ยืนยันส่งผล"
    ],
    starter: `<h3>แบบฟอร์มกรรมการ</h3>\n<!-- พิมพ์ textarea, input file และ button -->\n`,
    hint: "ใช้ <textarea></textarea> คู่กับ <input type=\"file\" accept=\"image/*\" /> และ <button>ส่งผล</button>",
    solution: `<h3>แบบฟอร์มกรรมการ</h3>
<p>ความคิดเห็นสรุป:</p>
<textarea rows="3" placeholder="กรอกความคิดเห็น..."></textarea>

<p>แนบลายเซ็น:</p>
<input type="file" accept="image/*" />

<br><br>
<button onclick="alert('ส่งผลสำเร็จ!')">ยืนยันและส่งผล</button>`,
    explain: "<textarea> เอาไว้พิมพ์ข้อความหลายบรรทัด ส่วน <input type=\"file\"> จะสร้างปุ่ม Browse ให้เลือกไฟล์จากเครื่อง",
    checks: [
      { label: "มี <textarea> สำหรับกรอกความเห็น", test: c => /<textarea[\s>][\s\S]*<\/textarea>/i.test(c) },
      { label: "มี <input type=\"file\"> สำหรับแนบลายเซ็น", test: c => /<input[^>]*type\s*=\s*["']file["']/i.test(c) },
      { label: "มีปุ่ม <button> สำหรับส่งผล", test: c => /<button[\s>][\s\S]*<\/button>/i.test(c) }
    ]
  },

  // -------------------- หมวด CSS (3 ด่าน) --------------------
  {
    id: 4,
    cat: "CSS",
    xp: 100,
    criteria: "UI พื้นฐาน (ปุ่มสีสวยอ่านง่าย)",
    title: "ด่าน 4: แต่งปุ่มบันทึกด้วย CSS พื้นฐาน",
    desc: "เขียน CSS ให้คลาส .btn-save มีพื้นหลังสีน้ำเงิน (#2563eb) ตัวหนังสือสีขาว (white) ขอบมน (border-radius) และมีระยะขอบด้านใน (padding)",
    requirements: [
      "กำหนด background หรือ background-color เป็น #2563eb หรือ blue",
      "กำหนด color เป็น white หรือ #ffffff",
      "กำหนด padding และ border-radius"
    ],
    starter: `<style>
.btn-save {
  /* เขียน CSS ตรงนี้ */
  
}
</style>
<button class="btn-save">บันทึกข้อมูล</button>`,
    hint: "ใน .btn-save ใส่: background: #2563eb; color: white; padding: 10px 16px; border-radius: 8px; border: none;",
    solution: `<style>
.btn-save {
  background: #2563eb;
  color: white;
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}
</style>
<button class="btn-save">บันทึกข้อมูล</button>`,
    explain: "padding คือระยะอ้วนด้านในปุ่ม ส่วน border-radius ทำให้มุมปุ่มโค้งมน",
    checks: [
      { label: "มี background / background-color", test: c => /background(-color)?\s*:/i.test(c) },
      { label: "มี color: white หรือ #fff", test: c => /color\s*:\s*(white|#fff)/i.test(c) },
      { label: "มี padding และ border-radius", test: c => /padding\s*:/i.test(c) && /border-radius\s*:/i.test(c) }
    ]
  },
  {
    id: 5,
    cat: "CSS",
    xp: 120,
    criteria: "เกณฑ์ 7.10 & 8.1 (Dashboard Responsive)",
    title: "ด่าน 5: จัดการ์ด Dashboard แบบ Grid Responsive",
    desc: "ใช้ CSS Grid จัดกล่องสรุปข้อมูล 3 กล่องให้อยู่เรียงแนวนอนบนจอใหญ่ และปรับเป็น 1 คอลัมน์เมื่อจอมือถือ (ใช้ repeat(auto-fit, minmax(180px, 1fr)))",
    requirements: [
      "ใช้ display: grid",
      "ใช้ grid-template-columns",
      "ใส่ gap เพื่อเว้นระยะห่างระหว่างกล่อง"
    ],
    starter: `<style>
.dashboard-grid {
  /* จัด Grid Responsive ตรงนี้ */
  
}
.card { background: #e0f2fe; padding: 14px; border-radius: 8px; font-family: sans-serif; }
</style>
<div class="dashboard-grid">
  <div class="card">ผู้ใช้: 6 คน</div>
  <div class="card">ตัวชี้วัด: 17 ข้อ</div>
  <div class="card">ประเมินแล้ว: 12 รายการ</div>
</div>`,
    hint: "ใส่ display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px;",
    solution: `<style>
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}
.card { background: #e0f2fe; padding: 14px; border-radius: 8px; font-family: sans-serif; }
</style>
<div class="dashboard-grid">
  <div class="card">ผู้ใช้: 6 คน</div>
  <div class="card">ตัวชี้วัด: 17 ข้อ</div>
  <div class="card">ประเมินแล้ว: 12 รายการ</div>
</div>`,
    explain: "auto-fit + minmax ช่วยให้กล่องเรียง 3 คอลัมน์บนคอม และปัดลงบรรทัดใหม่บนมือถืออัตโนมัติ!",
    checks: [
      { label: "ใช้ display: grid", test: c => /display\s*:\s*grid/i.test(c) },
      { label: "กำหนด grid-template-columns", test: c => /grid-template-columns\s*:/i.test(c) },
      { label: "กำหนด gap ระยะห่าง", test: c => /gap\s*:/i.test(c) }
    ]
  },
  {
    id: 6,
    cat: "CSS",
    xp: 100,
    criteria: "เกณฑ์ 7.1 (กล่องแจ้งเตือน Error Login)",
    title: "ด่าน 6: ทำกล่องแจ้งเตือน Error สีแดง",
    desc: "ตกแต่งคลาส .alert-error ให้มีพื้นหลังสีแดงอ่อน (#fee2e2), ตัวอักษรสีแดงเข้ม (#b91c1c), เส้นขอบสีแดง และ padding",
    requirements: [
      "กำหนด background เป็น #fee2e2 (หรือสีโทนแดงอ่อน)",
      "กำหนด color เป็น #b91c1c หรือ red",
      "กำหนด border และ padding"
    ],
    starter: `<style>
.alert-error {
  /* ตกแต่งกล่องเตือน Error */
  
}
</style>
<div class="alert-error">❌ อีเมลหรือรหัสผ่านไม่ถูกต้อง</div>`,
    hint: "ใส่ background: #fee2e2; color: #b91c1c; border: 1px solid #ef4444; padding: 10px; border-radius: 6px;",
    solution: `<style>
.alert-error {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #ef4444;
  padding: 10px;
  border-radius: 6px;
}
</style>
<div class="alert-error">❌ อีเมลหรือรหัสผ่านไม่ถูกต้อง</div>`,
    explain: "เวลาทดสอบรหัสผ่านผิด (เกณฑ์ 7.1) กล่องสีแดงเด่นชัดจะช่วยให้กรรมการเห็นผลการ Validate ทันที",
    checks: [
      { label: "มี background สีพื้นหลัง", test: c => /background(-color)?\s*:/i.test(c) },
      { label: "มี color สีตัวหนังสือ", test: c => /color\s*:/i.test(c) },
      { label: "มี border และ padding", test: c => /border\s*:/i.test(c) && /padding\s*:/i.test(c) }
    ]
  },

  // -------------------- หมวด JS (3 ด่าน) --------------------
  {
    id: 7,
    cat: "JS",
    xp: 150,
    criteria: "เกณฑ์ 8.2 (Data Validation)",
    title: "ด่าน 7: เขียนฟังก์ชันตรวจคะแนน 1 - 4",
    desc: "เขียนฟังก์ชัน checkScore(score) ให้ตรวจว่าถ้า score น้อยกว่า 1 หรือ มากกว่า 4 ให้ return 'คะแนนไม่ถูกต้อง' นอกนั้น return 'ผ่าน'",
    requirements: [
      "สร้างฟังก์ชันชื่อ checkScore(score)",
      "ใช้ if (score < 1 || score > 4)",
      "คืนค่า (return) ข้อความเมื่อผิดและเมื่อผ่าน"
    ],
    starter: `function checkScore(score) {
  // เขียนเงื่อนไข if ตรวจสอบ 1 - 4 ตรงนี้
  
}

// ทดสอบรัน
console.log("เทสคะแนน 5 =>", checkScore(5));
console.log("เทสคะแนน 3 =>", checkScore(3));`,
    hint: "ใช้เครื่องหมาย || (หรือ): if (score < 1 || score > 4) { return 'คะแนนไม่ถูกต้อง'; } return 'ผ่าน';",
    solution: `function checkScore(score) {
  if (!score || score < 1 || score > 4) {
    return 'คะแนนไม่ถูกต้อง';
  }
  return 'ผ่าน';
}

console.log("เทสคะแนน 5 =>", checkScore(5));
console.log("เทสคะแนน 3 =>", checkScore(3));`,
    explain: "|| แปลว่า 'หรือ' ถ้าน้อยกว่า 1 หรือมากกว่า 4 อย่างใดอย่างหนึ่ง ให้เด้งแจ้งเตือนทันที",
    checks: [
      { label: "มีฟังก์ชัน checkScore(score)", test: c => /function\s+checkScore\s*\(/i.test(c) },
      { label: "มีเงื่อนไข if ตรวจ < 1 และ > 4", test: c => /if\s*\(/.test(c) && /<\s*1/.test(c) && />\s*4/.test(c) },
      { label: "รันทดสอบแล้วผลลัพธ์ถูกต้อง", test: c => { try { return new Function(c + "; return typeof checkScore === 'function' && checkScore(5) !== checkScore(3);")(); } catch { return false; } } }
    ]
  },
  {
    id: 8,
    cat: "JS",
    xp: 150,
    criteria: "เกณฑ์ 5.1.13 & 7.5 (คำนวณค่าเฉลี่ย)",
    title: "ด่าน 8: คำนวณคะแนนเฉลี่ย (Average Score)",
    desc: "เขียนฟังก์ชัน calcAverage(scores) รับ Array เช่น [4, 3, 4, 1] แล้วคำนวณค่าเฉลี่ยออกมา (เช่นใช้ reduce หรือ for loop หารด้วย scores.length)",
    requirements: [
      "สร้างฟังก์ชัน calcAverage(scores)",
      "รวมผลบวกคะแนนทั้งหมดแล้วหารด้วย scores.length",
      "คืนค่าผลลัพธ์ (return)"
    ],
    starter: `function calcAverage(scores) {
  // รวมค่าใน scores แล้วหารด้วย scores.length
  
}

console.log("ค่าเฉลี่ย [4, 3, 4, 1] =>", calcAverage([4, 3, 4, 1]));`,
    hint: "วิธีง่ายสุดใช้ for: let sum = 0; for (let s of scores) { sum += s; } return sum / scores.length;",
    solution: `function calcAverage(scores) {
  let sum = 0;
  for (let s of scores) {
    sum += s;
  }
  return (sum / scores.length).toFixed(2);
}

console.log("ค่าเฉลี่ย [4, 3, 4, 1] =>", calcAverage([4, 3, 4, 1]));`,
    explain: "วนลูปบวกทุกตัวเก็บไว้ใน sum แล้วหารด้วยจำนวนข้อทั้งหมด (scores.length) และใช้ .toFixed(2) เพื่อเอาทศนิยม 2 ตำแหน่ง",
    checks: [
      { label: "มีฟังก์ชัน calcAverage(scores)", test: c => /function\s+calcAverage\s*\(/i.test(c) },
      { label: "ใช้ .length ในการหารจำนวนข้อ", test: c => /\.length/.test(c) },
      { label: "รันกับ [4, 3, 4, 1] แล้วได้ค่า 3 (หรือ 3.00)", test: c => { try { return new Function(c + "; return Number(calcAverage([4,3,4,1])) === 3;")(); } catch { return false; } } }
    ]
  },
  {
    id: 9,
    cat: "JS",
    xp: 150,
    criteria: "เกณฑ์ 6.1 & 6.7 (ดึง API แบบ async/await)",
    title: "ด่าน 9: ยิง GET API ด้วย async/await และ try/catch",
    desc: "เขียนฟังก์ชัน async function loadTopics() ที่ใช้ await $api.get('/api/topics') และครอบด้วย try { ... } catch (err) { ... } เพื่อป้องกันเว็บพัง",
    requirements: [
      "มีคำว่า async function loadTopics()",
      "มี try { ... } catch (err) { ... }",
      "ใช้ await $api.get('/api/topics')"
    ],
    starter: `// เขียนฟังก์ชันดึงข้อมูลจาก /api/topics
`,
    hint: "async function loadTopics() { try { const res = await $api.get('/api/topics'); console.log(res.data); } catch (err) { alert('ผิดพลาด'); } }",
    solution: `async function loadTopics() {
  try {
    const res = await $api.get('/api/topics');
    console.log('ได้หัวข้อ:', res.data);
  } catch (err) {
    console.error('โหลดไม่สำเร็จ:', err);
  }
}`,
    explain: "การยิง API ต้องใช้ async คู่กับ await เสมอ เพื่อให้รอข้อมูลจาก Server ก่อนค่อยทำบรรทัดถัดไป และใช้ try/catch ดัก Error",
    checks: [
      { label: "ใช้ async function loadTopics()", test: c => /async\s+function\s+loadTopics/i.test(c) },
      { label: "ใช้ try { ... } catch (...)", test: c => /try\s*\{[\s\S]*\}\s*catch\s*\(/i.test(c) },
      { label: "เรียก await $api.get('/api/topics')", test: c => /await\s+\$api\.get\s*\(\s*['"]\/api\/topics['"]\s*\)/i.test(c) }
    ]
  },

  // -------------------- หมวด VUE 3 (3 ด่าน) --------------------
  {
    id: 10,
    cat: "VUE",
    xp: 150,
    criteria: "พื้นฐาน Vue 3 (Reactivity)",
    title: "ด่าน 10: ผูกกล่องข้อความด้วย ref และ v-model",
    desc: "สร้างตัวแปร comment ด้วย ref('') ใน <script setup> และผูกเข้ากับ <textarea> ใน <template> ด้วยคำสั่ง v-model=\"comment\"",
    requirements: [
      "ประกาศ const comment = ref('')",
      "ใน <template> มี v-model=\"comment\"",
      "แสดงค่าที่พิมพ์ด้วย {{ comment }}"
    ],
    starter: `<script setup>
import { ref } from 'vue'
// 1. สร้างตัวแปร ref ตรงนี้

</script>

<template>
  <!-- 2. ผูก v-model และแสดงค่า {{ comment }} -->
  
</template>`,
    hint: "ใน script ใส่ const comment = ref('') ส่วนใน template ใส่ <textarea v-model=\"comment\"></textarea> และ <p>{{ comment }}</p>",
    solution: `<script setup>
import { ref } from 'vue'
const comment = ref('')
</script>

<template>
  <textarea v-model="comment" placeholder="พิมพ์ความคิดเห็น..."></textarea>
  <p>ตัวอย่างข้อความ: {{ comment }}</p>
</template>`,
    explain: "v-model คือท่อเชื่อม 2 ทาง พิมพ์ใน textarea ปุ๊บ ค่าจะวิ่งไปเก็บในตัวแปร comment ทันที และโชว์ที่ {{ comment }} อัตโนมัติ",
    checks: [
      { label: "ประกาศ const comment = ref(...)", test: c => /const\s+comment\s*=\s*ref\s*\(/i.test(c) },
      { label: "ใช้ v-model=\"comment\" ใน template", test: c => /v-model\s*=\s*["']comment["']/i.test(c) },
      { label: "แสดงผลด้วย {{ comment }}", test: c => /\{\{\s*comment\s*\}\}/i.test(c) }
    ]
  },
  {
    id: 11,
    cat: "VUE",
    xp: 150,
    criteria: "เกณฑ์ 5.1.11 (แสดงตาราง + สถานะ)",
    title: "ด่าน 11: วนลูปด้วย v-for และเช็กสถานะด้วย v-if",
    desc: "ใช้ v-for=\"item in list\" :key=\"item.id\" เพื่อวนลูปแสดงผล และใช้ v-if=\"item.status === 'submitted'\" เพื่อแสดงข้อความ 'ยืนยันแล้ว'",
    requirements: [
      "มี v-for=\"item in list\" และ :key=\"item.id\"",
      "มี v-if ตรวจสอบสถานะ 'submitted'",
      "มี v-else สำหรับกรณีที่ยังไม่ส่ง"
    ],
    starter: `<template>
  <div v-for="..." :key="...">
    <!-- แสดงชื่อ และเช็กสถานะ v-if / v-else -->
    
  </div>
</template>`,
    hint: "ใส่ <div v-for=\"item in list\" :key=\"item.id\"> <span v-if=\"item.status === 'submitted'\">ยืนยันแล้ว</span> <span v-else>ยังไม่ส่ง</span> </div>",
    solution: `<template>
  <div v-for="item in list" :key="item.id">
    <span>{{ item.name_th }}</span>
    <span v-if="item.status === 'submitted'">ยืนยันแล้ว</span>
    <span v-else>ยังไม่ส่ง</span>
  </div>
</template>`,
    explain: "v-for ใช้สร้างแถวซ้ำตามจำนวนข้อมูลใน list (ต้องมี :key เสมอ) ส่วน v-if / v-else ใช้สลับแสดงข้อความตามเงื่อนไข",
    checks: [
      { label: "ใช้ v-for=\"item in list\"", test: c => /v-for\s*=\s*["']\s*item\s+in\s+list\s*["']/i.test(c) },
      { label: "ใส่ :key=\"item.id\"", test: c => /:key\s*=\s*["']item\.id["']/i.test(c) },
      { label: "มี v-if เช็ก 'submitted' และ v-else", test: c => /v-if\s*=\s*["'][^"']*submitted[^"']*["']/i.test(c) && /v-else/i.test(c) }
    ]
  },
  {
    id: 12,
    cat: "VUE",
    xp: 200,
    criteria: "บอสใหญ่! เกณฑ์ 5.2.5 & 5.3.10 (ปุ่มยิง POST)",
    title: "ด่าน 12 (Boss): ปุ่ม @click ส่งคะแนนไป API POST",
    desc: "เขียนหน้า Vue สมบูรณ์แบบย่อ: 1) สร้าง score = ref(4) 2) ฟังก์ชัน async saveScore() ยิง await $api.post('/api/results', { score: score.value }) 3) ปุ่ม <button @click=\"saveScore\">",
    requirements: [
      "สร้างตัวแปร const score = ref(4)",
      "สร้าง async function saveScore() ยิง $api.post('/api/results', ...)",
      "ใช้ score.value (อย่าลืม .value ใน script!)",
      "ปุ่มใน <template> ใช้ @click=\"saveScore\""
    ],
    starter: `<script setup>
import { ref } from 'vue'
const { $api } = useNuxtApp()

// 1. สร้างตัวแปร score = ref(4) และฟังก์ชัน saveScore

</script>

<template>
  <!-- 2. สร้างปุ่ม @click="saveScore" -->
  
</template>`,
    hint: "อย่าลืม .value ใน script! -> await $api.post('/api/results', { score: score.value }) และใน template ใช้ <button @click=\"saveScore\">บันทึก</button>",
    solution: `<script setup>
import { ref } from 'vue'
const { $api } = useNuxtApp()

const score = ref(4)

async function saveScore() {
  try {
    await $api.post('/api/results', { score: score.value })
    alert('บันทึกคะแนนสำเร็จ!')
  } catch (e) {
    alert('บันทึกไม่สำเร็จ')
  }
}
</script>

<template>
  <button @click="saveScore">ยืนยันและส่งคะแนน</button>
</template>`,
    explain: "ถ้าเขียนท่านี้ได้คล่อง คุณจะเขียนปุ่มบันทึกใน Vue ได้ทุกหน้าในห้องแข่งทันที!",
    checks: [
      { label: "มี const score = ref(...)", test: c => /const\s+score\s*=\s*ref\s*\(/i.test(c) },
      { label: "มี async function saveScore()", test: c => /async\s+function\s+saveScore/i.test(c) },
      { label: "ยิง await $api.post('/api/results', ...) พร้อม score.value", test: c => /await\s+\$api\.post\s*\(\s*['"]\/api\/results['"]/.test(c) && /score\.value/.test(c) },
      { label: "ปุ่มใช้ @click=\"saveScore\"", test: c => /@click\s*=\s*["']saveScore(\(\))?["']/i.test(c) }
    ]
  },
  {
    id: 13,
    cat: "VUE",
    xp: 180,
    criteria: "เกณฑ์ 5.1.1 & 6.4 (Form Object + ลบข้อมูล)",
    title: "ด่าน 13: ฟอร์มหลายช่อง (Object) + ปุ่มลบและรีเฟรชตาราง",
    desc: "สร้าง form = ref({ title_th: '' }) และฟังก์ชัน removeItem(id) ที่ยิง await $api.delete(`/api/topics/${id}`) แล้วเรียก await load() เพื่ออัปเดตตาราง",
    requirements: [
      "สร้าง const form = ref({ title_th: '' })",
      "ผูกช่อง input ด้วย v-model=\"form.title_th\"",
      "มี async function removeItem(id) ยิง $api.delete และเรียก load()"
    ],
    starter: `<script setup>
import { ref } from 'vue'
const { $api } = useNuxtApp()

// 1. สร้าง form = ref({ title_th: '' }) และฟังก์ชัน removeItem(id)

</script>

<template>
  <!-- 2. ผูก v-model="form.title_th" และปุ่ม @click="removeItem(item.id)" -->
  
</template>`,
    hint: "async function removeItem(id) { await $api.delete(`/api/topics/${id}`); await load(); } และปุ่มใช้ @click=\"removeItem(item.id)\"",
    solution: `<script setup>
import { ref } from 'vue'
const { $api } = useNuxtApp()

const form = ref({ title_th: '' })

async function removeItem(id) {
  if (!confirm('ยืนยันการลบ?')) return
  await $api.delete(\`/api/topics/\${id}\`)
  await load()
}
</script>

<template>
  <input v-model="form.title_th" placeholder="ชื่อหัวข้อ" />
  <button @click="removeItem(item.id)">ลบ</button>
</template>`,
    explain: "เก็บค่าฟอร์มหลายช่องใน Object เดียว (form = ref({...})) จะส่งก้อนเดียวเข้า $api.post('/api/...', form.value) ได้เลย สะดวกมาก!",
    checks: [
      { label: "สร้าง const form = ref({ ... })", test: c => /const\s+form\s*=\s*ref\s*\(\s*\{/i.test(c) },
      { label: "ผูก v-model=\"form.title_th\"", test: c => /v-model\s*=\s*["']form\.title_th["']/i.test(c) },
      { label: "มี async function removeItem(id) ที่ยิง $api.delete", test: c => /async\s+function\s+removeItem\s*\(/i.test(c) && /\$api\.delete\s*\(/i.test(c) },
      { label: "สั่ง load() หลังลบเสร็จ", test: c => /load\s*\(\s*\)/i.test(c) }
    ]
  },
  {
    id: 14,
    cat: "VUE",
    xp: 180,
    criteria: "เกณฑ์ 8.3 (Upload + ตรวจขนาดไฟล์ 10MB)",
    title: "ด่าน 14: เช็กขนาดไฟล์ไม่เกิน 10MB และสร้าง FormData",
    desc: "เขียนฟังก์ชัน uploadFile(file) เช็กว่าถ้า file.size > 10 * 1024 * 1024 ให้แจ้งเตือนแล้ว return นอกนั้นสร้าง new FormData() แล้ว append('file', file)",
    requirements: [
      "สร้างฟังก์ชัน uploadFile(file)",
      "ดักขนาดไฟล์ file.size > 10 * 1024 * 1024",
      "สร้าง new FormData() และใช้ .append('file', file)"
    ],
    starter: `function uploadFile(file) {
  // 1. เช็กขนาดไฟล์ > 10 * 1024 * 1024
  
  // 2. สร้าง FormData และ append ไฟล์
  
}`,
    hint: "if (file.size > 10 * 1024 * 1024) { return alert('ไฟล์เกิน 10MB'); } const fd = new FormData(); fd.append('file', file);",
    solution: `function uploadFile(file) {
  if (!file) return alert('กรุณาเลือกไฟล์');
  if (file.size > 10 * 1024 * 1024) {
    return alert('ไฟล์ต้องไม่เกิน 10MB');
  }
  const fd = new FormData();
  fd.append('file', file);
  return fd;
}`,
    explain: "เวลาอัปโหลดไฟล์ห้ามส่ง JSON ธรรมดา ต้องยัดใส่ new FormData() เสมอ และเช็ก file.size (หน่วยเป็น Byte) เพื่อให้ได้คะแนน Validation ข้อ 8.2/8.3",
    checks: [
      { label: "มีฟังก์ชัน uploadFile(file)", test: c => /function\s+uploadFile\s*\(/i.test(c) },
      { label: "เช็กขนาดด้วย file.size", test: c => /file\.size\s*>/i.test(c) },
      { label: "ใช้ new FormData() และ .append('file', ...)", test: c => /new\s+FormData\s*\(\)/i.test(c) && /\.append\s*\(\s*['"]file['"]/i.test(c) }
    ]
  },

  // -------------------- หมวด BACKEND (4 ด่าน) --------------------
  {
    id: 15,
    cat: "BACKEND",
    xp: 160,
    criteria: "เกณฑ์ 6.1 (Backend API GET)",
    title: "ด่าน 15: เขียน API GET ดึงข้อมูลจากตารางด้วย SQL/Knex",
    desc: "เขียน Express route app.get('/api/topics', async (req, res) => { ... }) ดึงข้อมูลจากตาราง evaluation_topics ด้วย db.raw หรือ db('evaluation_topics') แล้วตอบกลับ res.json",
    requirements: [
      "ใช้ app.get('/api/topics', async (req, res) => { ... })",
      "ดึงข้อมูลด้วย db('evaluation_topics') หรือ db.raw('SELECT ...')",
      "ส่งผลลัพธ์กลับด้วย res.json({ success: true, data })"
    ],
    starter: `// เขียน GET API สำหรับ /api/topics
`,
    hint: "app.get('/api/topics', async (req, res) => { const data = await db('evaluation_topics').select('*'); res.json({ success: true, data }); });",
    solution: `app.get('/api/topics', async (req, res) => {
  const data = await db('evaluation_topics').select('*');
  res.json({ success: true, data });
});`,
    explain: "โครงสร้าง Backend จำง่ายๆ: app.get('URL', async (req, res) => { ดึง DB -> res.json(...) }) สามารถใช้ db.raw('SELECT * FROM evaluation_topics') แทนก็ได้!",
    checks: [
      { label: "ใช้ app.get('/api/topics', async (req, res) => ...)", test: c => /app\.get\s*\(\s*['"]\/api\/topics['"]\s*,\s*async\s*\(/i.test(c) },
      { label: "ดึงจาก evaluation_topics (Knex หรือ SELECT)", test: c => /evaluation_topics/i.test(c) },
      { label: "ตอบกลับด้วย res.json(...)", test: c => /res\.json\s*\(/i.test(c) }
    ]
  },
  {
    id: 16,
    cat: "BACKEND",
    xp: 180,
    criteria: "เกณฑ์ 6.2 & 6.7 (API POST + Validation 400)",
    title: "ด่าน 16: เขียน API POST รับ req.body + เช็กค่าว่าง (400)",
    desc: "เขียน app.post('/api/topics', async (req, res) => { ... }) อ่านค่า req.body.title_th ถ้าไม่มีค่าให้ตอบ res.status(400).json(...) ถ้ามีให้ insert ลงตารางแล้วตอบ 201",
    requirements: [
      "ใช้ app.post('/api/topics', async (req, res) => ...)",
      "อ่านข้อมูลจาก req.body",
      "เช็กค่าว่างแล้วส่ง res.status(400)",
      "บันทึกด้วย .insert(...) หรือ INSERT INTO แล้วตอบ status(201)"
    ],
    starter: `// เขียน POST API รับ req.body และเช็กค่าว่าง 400
`,
    hint: "const { title_th } = req.body; if (!title_th) return res.status(400).json({ success: false }); await db('evaluation_topics').insert({ title_th }); res.status(201).json({ success: true });",
    solution: `app.post('/api/topics', async (req, res) => {
  const { title_th } = req.body || {};
  if (!title_th) {
    return res.status(400).json({ success: false, message: 'กรุณากรอกชื่อหัวข้อ' });
  }
  await db('evaluation_topics').insert({ code: 'TOP1', title_th });
  res.status(201).json({ success: true, message: 'บันทึกสำเร็จ' });
});`,
    explain: "จำเลข HTTP Status ไว้ตอบกรรมการ: 201 = สร้างใหม่สำเร็จ, 400 = ข้อมูลที่ส่งมาไม่ครบ/ผิดรูปแบบ",
    checks: [
      { label: "ใช้ app.post('/api/topics', async ...)", test: c => /app\.post\s*\(\s*['"]\/api\/topics['"]\s*,\s*async/i.test(c) },
      { label: "รับค่าจาก req.body", test: c => /req\.body/.test(c) },
      { label: "เช็กค่าว่างส่ง status(400)", test: c => /status\s*\(\s*400\s*\)/.test(c) },
      { label: "บันทึก (insert) และตอบ status(201)", test: c => /(insert|INSERT\s+INTO)/i.test(c) && /status\s*\(\s*201\s*\)/.test(c) }
    ]
  },
  {
    id: 17,
    cat: "BACKEND",
    xp: 180,
    criteria: "เกณฑ์ 6.3 & 6.4 (API PUT & DELETE รับ params.id)",
    title: "ด่าน 17: เขียน API DELETE รับ :id จาก req.params.id",
    desc: "เขียน app.delete('/api/topics/:id', async (req, res) => { ... }) เพื่อลบข้อมูลตาม req.params.id ถ้าไม่พบแถวที่ลบ (affected === 0) ให้ตอบ status(404)",
    requirements: [
      "ใช้ app.delete('/api/topics/:id', async (req, res) => ...)",
      "อ่านค่า id จาก req.params.id",
      "ลบข้อมูลด้วย .where({ id: req.params.id }).del() หรือ DELETE FROM",
      "เช็กไม่พบข้อมูลตอบ status(404)"
    ],
    starter: `// เขียน DELETE API ลบตาม :id และดัก 404
`,
    hint: "const affected = await db('evaluation_topics').where({ id: req.params.id }).del(); if (!affected) return res.status(404).json({ success: false }); res.json({ success: true });",
    solution: `app.delete('/api/topics/:id', async (req, res) => {
  const affected = await db('evaluation_topics').where({ id: req.params.id }).del();
  if (!affected) {
    return res.status(404).json({ success: false, message: 'ไม่พบข้อมูล' });
  }
  res.json({ success: true, message: 'ลบสำเร็จ' });
});`,
    explain: "ถ้าใน URL มี :id (Path Parameter) ใน Backend ต้องดึงด้วย req.params.id เสมอ และถ้าลบแล้วไม่เจอแถวต้องตอบ 404 Not Found",
    checks: [
      { label: "ใช้ app.delete('/api/topics/:id', ...)", test: c => /app\.delete\s*\(\s*['"]\/api\/topics\/:id['"]/i.test(c) },
      { label: "ใช้ req.params.id", test: c => /req\.params\.id/.test(c) },
      { label: "มีการลบ (.del() หรือ DELETE)", test: c => /(\.del\s*\(|DELETE\s+FROM)/i.test(c) },
      { label: "ดักไม่พบข้อมูลตอบ status(404)", test: c => /status\s*\(\s*404\s*\)/.test(c) }
    ]
  },
  {
    id: 18,
    cat: "BACKEND",
    xp: 200,
    criteria: "บอส Backend! เกณฑ์ 6.7 & 8.4 (try/catch + Backup)",
    title: "ด่าน 18 (Boss Backend): API Backup JSON พร้อม try/catch",
    desc: "เขียน app.get('/api/backup', async (req, res) => { ... }) ครอบด้วย try { ... } catch (err) { res.status(500)... } เพื่อดึง evaluation_results ทั้งหมดส่งกลับเป็นไฟล์ดาวน์โหลด",
    requirements: [
      "ใช้ app.get('/api/backup', async (req, res) => ...)",
      "ครอบด้วย try { ... } catch (err) { ... }",
      "ดึงตาราง evaluation_results และส่งกลับด้วย res.json",
      "ใน catch ส่ง status(500)"
    ],
    starter: `// เขียน Backup API พร้อม try / catch และ status(500)
`,
    hint: "try { const rows = await db('evaluation_results').select('*'); res.setHeader('Content-Disposition', 'attachment; filename=backup.json'); res.json(rows); } catch (err) { res.status(500).json({ success: false }); }",
    solution: `app.get('/api/backup', async (req, res) => {
  try {
    const rows = await db('evaluation_results').select('*');
    res.setHeader('Content-Disposition', 'attachment; filename=backup.json');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});`,
    explain: "การครอบ try/catch เป็นเกณฑ์สำคัญมาก (ข้อ 6.7) เพื่อให้ Server ไม่ดับเมื่อ DB มีปัญหา และสามารถตอบ 500 JSON กลับไปอย่างสวยงาม",
    checks: [
      { label: "ใช้ app.get('/api/backup', async ...)", test: c => /app\.get\s*\(\s*['"]\/api\/backup['"]\s*,\s*async/i.test(c) },
      { label: "ครอบด้วย try { ... } catch (...)", test: c => /try\s*\{[\s\S]*\}\s*catch\s*\(/i.test(c) },
      { label: "ดึงข้อมูลจาก evaluation_results", test: c => /evaluation_results/i.test(c) },
      { label: "ใน catch ส่ง status(500)", test: c => /status\s*\(\s*500\s*\)/.test(c) }
    ]
  },

  // -------------------- เพิ่มเติม: สร้างกรอบ / ตาราง / ฟอร์ม / เลย์เอาต์ (ด่าน 19-30) --------------------
  {
    id: 19,
    cat: "HTML",
    xp: 100,
    criteria: "โครงสร้างกรอบการ์ด (หน้าตัวชี้วัด/Dashboard)",
    title: "ด่าน 19: สร้างกรอบการ์ดข้อมูลตัวชี้วัดด้วย <div>",
    desc: "สร้างกรอบการ์ด 1 ใบด้วย <div class=\"card\"> ข้างในใส่หัวข้อ <h2> หรือ <h3>, คำอธิบาย <p>, และปุ่ม <button>",
    requirements: [
      "มี <div class=\"card\">...</div> ครอบทั้งหมด",
      "มีหัวข้อ <h2> หรือ <h3>",
      "มี <p> รายละเอียด และ <button>"
    ],
    starter: `<!-- สร้างกรอบการ์ด 1 ใบด้วย <div class="card"> -->\n`,
    hint: "<div class=\"card\"><h2>ตัวชี้วัดที่ 1</h2><p>แผนการจัดการเรียนรู้</p><button>ประเมิน</button></div>",
    solution: `<div class="card">
  <h3>T1-PLAN : แผนการจัดการเรียนรู้</h3>
  <p>รูปแบบการประเมิน: สเกลคะแนน 1 - 4</p>
  <button>เลือกประเมินข้อนี้</button>
</div>`,
    explain: "<div> คือกล่องพื้นฐานสำหรับสร้างกรอบการ์ดในหน้าเว็บ พอใส่ class=\"card\" เราจะเอาไปแต่งเส้นขอบและเงาใน CSS ต่อได้ทันที",
    checks: [
      { label: "มี <div class=\"card\">...</div>", test: c => /<div[^>]*class\s*=\s*["'][^"']*card[^"']*["'][\s\S]*<\/div>/i.test(c) },
      { label: "มีหัวข้อ <h2> หรือ <h3>", test: c => /<h[23][\s>][\s\S]*<\/h[23]>/i.test(c) },
      { label: "มี <p> และ <button>", test: c => /<p[\s>][\s\S]*<\/p>/i.test(c) && /<button[\s>][\s\S]*<\/button>/i.test(c) }
    ]
  },
  {
    id: 20,
    cat: "HTML",
    xp: 120,
    criteria: "เกณฑ์ 5.3.6 (แสดงผลลัพธ์เป็นตาราง)",
    title: "ด่าน 20: สร้างตารางสรุปผลประเมิน (<table>)",
    desc: "สร้างตาราง <table> ที่มีหัวตาราง <thead> (ใส่ <tr> และ <th> 3 ช่อง: ตัวชี้วัด, คะแนน, สถานะ) และเนื้อหา <tbody> (ใส่ <tr> และ <td>)",
    requirements: [
      "มี <table>...</table>",
      "มี <thead> พร้อม <th> อย่างน้อย 3 ช่อง",
      "มี <tbody> พร้อม <td> อย่างน้อย 3 ช่อง"
    ],
    starter: `<!-- สร้างตารางสรุปผลประเมิน -->\n`,
    hint: "<table><thead><tr><th>ตัวชี้วัด</th><th>คะแนน</th><th>สถานะ</th></tr></thead><tbody><tr><td>แผนการสอน</td><td>4</td><td>ผ่าน</td></tr></tbody></table>",
    solution: `<table>
  <thead>
    <tr>
      <th>ตัวชี้วัด</th>
      <th>คะแนน</th>
      <th>สถานะ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>แผนการจัดการเรียนรู้</td>
      <td>4</td>
      <td>ยืนยันแล้ว</td>
    </tr>
  </tbody>
</table>`,
    explain: "จำง่ายๆ: table = ทั้งตาราง, thead = แถวหัวข้อสีเทาด้านบน (ใช้ th), tbody = แถวข้อมูลด้านล่าง (ใช้ td)",
    checks: [
      { label: "มีแท็ก <table>...</table>", test: c => /<table[\s>][\s\S]*<\/table>/i.test(c) },
      { label: "มี <thead> และ <th> อย่างน้อย 3 ช่อง", test: c => /<thead[\s>][\s\S]*<\/thead>/i.test(c) && (c.match(/<th[\s>]/gi) || []).length >= 3 },
      { label: "มี <tbody> และ <td> อย่างน้อย 3 ช่อง", test: c => /<tbody[\s>][\s\S]*<\/tbody>/i.test(c) && (c.match(/<td[\s>]/gi) || []).length >= 3 }
    ]
  },
  {
    id: 21,
    cat: "HTML",
    xp: 120,
    criteria: "เกณฑ์ 3.2.3.1 & 7.1 (หน้าจอ Login)",
    title: "ด่าน 21: สร้างกรอบฟอร์ม Login (Email + Password)",
    desc: "สร้างแท็ก <form> ที่มีช่องกรอกอีเมล (<input type=\"email\">), ช่องรหัสผ่าน (<input type=\"password\">), และปุ่มกดเข้าสู่ระบบ (<button type=\"submit\">)",
    requirements: [
      "มี <form>...</form>",
      "มี <input type=\"email\">",
      "มี <input type=\"password\">",
      "มี <button type=\"submit\">"
    ],
    starter: `<!-- สร้างกรอบฟอร์ม Login ตรงนี้ -->\n`,
    hint: "<form><input type=\"email\" placeholder=\"Email\"><input type=\"password\" placeholder=\"Password\"><button type=\"submit\">Sign in</button></form>",
    solution: `<form>
  <h3>เข้าสู่ระบบ</h3>
  <input type="email" placeholder="อีเมล" required />
  <br><br>
  <input type="password" placeholder="รหัสผ่าน" required />
  <br><br>
  <button type="submit">Sign in</button>
</form>`,
    explain: "type=\"email\" ช่วยตรวจรูปแบบอีเมลเบื้องต้นให้เลย ส่วน type=\"password\" จะปิดบังรหัสเป็นจุดกลมๆ อัตโนมัติ",
    checks: [
      { label: "มี <form>...</form>", test: c => /<form[\s>][\s\S]*<\/form>/i.test(c) },
      { label: "มี <input type=\"email\">", test: c => /<input[^>]*type\s*=\s*["']email["']/i.test(c) },
      { label: "มี <input type=\"password\">", test: c => /<input[^>]*type\s*=\s*["']password["']/i.test(c) },
      { label: "มี <button type=\"submit\">", test: c => /<button[^>]*type\s*=\s*["']submit["']/i.test(c) }
    ]
  },
  {
    id: 22,
    cat: "HTML",
    xp: 110,
    criteria: "เกณฑ์ 5.1.4 ข้อ 1) (ตัวเลือก มี/ไม่มี)",
    title: "ด่าน 22: สร้างตัวเลือกแบบ 'มี / ไม่มี' (Radio)",
    desc: "สร้างปุ่มวงกลม <input type=\"radio\" name=\"has_doc\"> 2 ตัวเลือก คือ value=\"1\" (มี) และ value=\"0\" (ไม่มี)",
    requirements: [
      "ใช้ <input type=\"radio\"> อย่างน้อย 2 อัน",
      "ทั้ง 2 อันต้องใส่ name=\"has_doc\" เหมือนกัน (เพื่อให้เลือกได้แค่อันเดียว)",
      "กำหนด value=\"1\" และ value=\"0\""
    ],
    starter: `<p>หลักฐานบันทึกหลังการสอน:</p>\n<!-- สร้าง radio มี / ไม่มี 2 อัน -->\n`,
    hint: "<label><input type=\"radio\" name=\"has_doc\" value=\"1\"> มี</label> <label><input type=\"radio\" name=\"has_doc\" value=\"0\"> ไม่มี</label>",
    solution: `<p>หลักฐานบันทึกหลังการสอน:</p>
<label><input type="radio" name="has_doc" value="1" /> มี</label>
<label><input type="radio" name="has_doc" value="0" /> ไม่มี</label>`,
    explain: "ปุ่ม Radio ต้องตั้ง name ให้เหมือนกันทั้งคู่ ถึงจะติ๊กสลับไปมาระหว่าง 'มี' กับ 'ไม่มี' ได้ (ถ้า name ไม่ตรงจะติ๊กพร้อมกันทั้งคู่)",
    checks: [
      { label: "มี <input type=\"radio\"> อย่างน้อย 2 ตัว", test: c => (c.match(/type\s*=\s*["']radio["']/gi) || []).length >= 2 },
      { label: "ใส่ name เดียวกันทั้ง 2 ตัว", test: c => (c.match(/name\s*=\s*["']has_doc["']/gi) || []).length >= 2 },
      { label: "มี value=\"1\" และ value=\"0\"", test: c => /value\s*=\s*["']1["']/.test(c) && /value\s*=\s*["']0["']/.test(c) }
    ]
  },
  {
    id: 23,
    cat: "CSS",
    xp: 120,
    criteria: "การสร้างกรอบการ์ด (Box & Shadow)",
    title: "ด่าน 23: สร้างกรอบการ์ดมีเส้นขอบและเงา (.box)",
    desc: "เขียน CSS ให้คลาส .box ดูเป็นกรอบสวยงาม: 1) พื้นหลังสีขาว (background: #ffffff) 2) เส้นขอบ (border: 1px solid #cbd5e1) 3) ขอบมน (border-radius) 4) เงา (box-shadow) 5) padding",
    requirements: [
      "กำหนด background เป็นสีขาว (#fff หรือ white)",
      "กำหนด border และ border-radius",
      "กำหนด box-shadow เพื่อสร้างเงากรอบ",
      "กำหนด padding ระยะห่างข้างในกรอบ"
    ],
    starter: `<style>
.box {
  /* แต่งกรอบตรงนี้ */
  
}
</style>
<div class="box">
  <h3>กรอบข้อมูลประเมิน</h3>
  <p>เนื้อหาภายในกรอบการ์ด</p>
</div>`,
    hint: "ใส่ background: white; border: 1px solid #cbd5e1; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); padding: 16px;",
    solution: `<style>
.box {
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 16px;
}
</style>
<div class="box">
  <h3>กรอบข้อมูลประเมิน</h3>
  <p>เนื้อหาภายในกรอบการ์ด</p>
</div>`,
    explain: "สูตรสร้างกรอบสวยระดับมืออาชีพมีแค่ 5 บรรทัดนี้: background + border + border-radius + box-shadow + padding จำไปใช้ได้ทุกกรอบ!",
    checks: [
      { label: "มี background สีพื้นหลัง", test: c => /background(-color)?\s*:/i.test(c) },
      { label: "มี border และ border-radius", test: c => /border\s*:/i.test(c) && /border-radius\s*:/i.test(c) },
      { label: "มี box-shadow สร้างเงา", test: c => /box-shadow\s*:/i.test(c) },
      { label: "มี padding", test: c => /padding\s*:/i.test(c) }
    ]
  },
  {
    id: 24,
    cat: "CSS",
    xp: 120,
    criteria: "จัดวางกรอบกลางหน้าจอ (Login / Form)",
    title: "ด่าน 24: จัดกรอบให้อยู่กึ่งกลางหน้าจอ (Center Box)",
    desc: "จัดคลาส .login-box ให้มีความกว้างสูงสุดไม่เกิน 400px (max-width: 400px) และวางอยู่กึ่งกลางแนวนอนด้วย margin: 20px auto",
    requirements: [
      "กำหนด max-width: 400px",
      "กำหนด margin ที่มี auto (เช่น margin: 20px auto)",
      "ใส่ padding และ border เพื่อเห็นเป็นกรอบ"
    ],
    starter: `<style>
.login-box {
  border: 2px solid #3b82f6;
  border-radius: 10px;
  /* ใส่ max-width, margin auto และ padding ตรงนี้ */
  
}
</style>
<div class="login-box">กรอบ Login กึ่งกลางจอ</div>`,
    hint: "เพิ่ม max-width: 400px; margin: 20px auto; padding: 20px;",
    solution: `<style>
.login-box {
  border: 2px solid #3b82f6;
  border-radius: 10px;
  max-width: 400px;
  margin: 20px auto;
  padding: 20px;
}
</style>
<div class="login-box">กรอบ Login กึ่งกลางจอ</div>`,
    explain: "max-width จำกัดไม่ให้กรอบยืดเต็มจอ ส่วน margin: 0 auto คือคำสั่งบังคับให้เบราว์เซอร์แบ่งขอบซ้าย-ขวาเท่ากัน = อยู่กลางจอเป๊ะ!",
    checks: [
      { label: "กำหนด max-width", test: c => /max-width\s*:/i.test(c) },
      { label: "ใช้ margin ที่มี auto", test: c => /margin(-left|-right)?\s*:[^;]*auto/i.test(c) },
      { label: "มี padding", test: c => /padding\s*:/i.test(c) }
    ]
  },
  {
    id: 25,
    cat: "CSS",
    xp: 120,
    criteria: "ตกแต่งกรอบตารางรายงาน (Report Table)",
    title: "ด่าน 25: ตีเส้นกรอบตารางให้ติดกันเป็นเส้นเดียว",
    desc: "เขียน CSS ให้ table มี width: 100% และ border-collapse: collapse; และให้ th, td มีเส้นขอบ border: 1px solid #94a3b8 และ padding: 8px",
    requirements: [
      "ใน table ใช้ width: 100% และ border-collapse: collapse",
      "ใน th, td ใส่ border และ padding"
    ],
    starter: `<style>
table {
  /* กำหนด width และ border-collapse */
  
}
th, td {
  /* กำหนด border และ padding */
  
}
</style>
<table>
  <tr><th>หัวข้อ</th><th>คะแนน</th></tr>
  <tr><td>การสอน</td><td>4</td></tr>
</table>`,
    hint: "table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #94a3b8; padding: 8px; }",
    solution: `<style>
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  border: 1px solid #94a3b8;
  padding: 8px;
}
</style>
<table>
  <tr><th>หัวข้อ</th><th>คะแนน</th></tr>
  <tr><td>การสอน</td><td>4</td></tr>
</table>`,
    explain: "ถ้าไม่ใส่ border-collapse: collapse เส้นขอบตารางจะซ้อนเป็น 2 ชั้นดูไม่สวย คำสั่งนี้จะรวมเส้นขอบให้คมเป็นเส้นเดียวทันที",
    checks: [
      { label: "ใช้ width: 100%", test: c => /width\s*:\s*100%/i.test(c) },
      { label: "ใช้ border-collapse: collapse", test: c => /border-collapse\s*:\s*collapse/i.test(c) },
      { label: "ใส่ border และ padding ให้ช่องตาราง", test: c => /border\s*:/i.test(c) && /padding\s*:/i.test(c) }
    ]
  },
  {
    id: 26,
    cat: "CSS",
    xp: 130,
    criteria: "แถบหัวข้อ + ปุ่มคนละฝั่ง (Flexbox)",
    title: "ด่าน 26: จัดหัวข้อชิดซ้าย และปุ่ม Export ชิดขวา",
    desc: "ใช้ Flexbox บนคลาส .header-bar ด้วย display: flex; justify-content: space-between; align-items: center;",
    requirements: [
      "ใช้ display: flex",
      "ใช้ justify-content: space-between",
      "ใช้ align-items: center"
    ],
    starter: `<style>
.header-bar {
  background: #f1f5f9;
  padding: 12px;
  border-radius: 8px;
  /* ใส่คำสั่ง Flex ตรงนี้ */
  
}
</style>
<div class="header-bar">
  <strong>📊 รายงานผลประเมิน</strong>
  <button>Export PDF</button>
</div>`,
    hint: "ใส่ 3 บรรทัดทองของ Flexbox: display: flex; justify-content: space-between; align-items: center;",
    solution: `<style>
.header-bar {
  background: #f1f5f9;
  padding: 12px;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
<div class="header-bar">
  <strong>📊 รายงานผลประเมิน</strong>
  <button>Export PDF</button>
</div>`,
    explain: "Flexbox 3 บรรทัดนี้ใช้บ่อยที่สุดในโลกของการจัดแถบเมนู: display: flex + space-between (ดันไปคนละฝั่ง) + align-items: center (กึ่งกลางแนวตั้ง)",
    checks: [
      { label: "ใช้ display: flex", test: c => /display\s*:\s*flex/i.test(c) },
      { label: "ใช้ justify-content: space-between", test: c => /justify-content\s*:\s*space-between/i.test(c) },
      { label: "ใช้ align-items: center", test: c => /align-items\s*:\s*center/i.test(c) }
    ]
  },
  {
    id: 27,
    cat: "JS",
    xp: 150,
    criteria: "เกณฑ์ 5.1.12 & 5.2.7 (คำนวณค่าร้อยละ %)",
    title: "ด่าน 27: คำนวณร้อยละความคืบหน้า (Progress %)",
    desc: "เขียนฟังก์ชัน calcPercent(done, total) เพื่อคำนวณค่าร้อยละ (done / total) * 100 แล้วปัดเศษด้วย Math.round(...)",
    requirements: [
      "สร้างฟังก์ชัน calcPercent(done, total)",
      "เช็กกรณี total === 0 ให้ return 0",
      "คำนวณ (done / total) * 100 และใช้ Math.round"
    ],
    starter: `function calcPercent(done, total) {
  // คำนวณร้อยละตรงนี้
  
}

console.log("ทำไป 3 จาก 5 ข้อ =>", calcPercent(3, 5) + "%");`,
    hint: "if (total === 0) return 0; return Math.round((done / total) * 100);",
    solution: `function calcPercent(done, total) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

console.log("ทำไป 3 จาก 5 ข้อ =>", calcPercent(3, 5) + "%");`,
    explain: "เอาไว้ใช้ทำหลอดความคืบหน้า (Progress Bar) ของผู้รับการประเมินและหน้าติดตามของ Admin (เกณฑ์ 5.1.12 และ 5.2.7)",
    checks: [
      { label: "มีฟังก์ชัน calcPercent(done, total)", test: c => /function\s+calcPercent\s*\(/i.test(c) },
      { label: "ใช้ Math.round(...)", test: c => /Math\.round\s*\(/i.test(c) },
      { label: "ทดสอบ (3, 5) แล้วได้ค่า 60", test: c => { try { return new Function(c + "; return calcPercent(3, 5) === 60;")(); } catch { return false; } } }
    ]
  },
  {
    id: 28,
    cat: "VUE",
    xp: 160,
    criteria: "สร้างกรอบ Popup ยืนยันเปิด-ปิดได้ (Modal)",
    title: "ด่าน 28: สร้างกรอบแจ้งเตือน/ยืนยันเปิด-ปิดด้วย v-if",
    desc: "สร้างตัวแปร showModal = ref(false) ปุ่มกดเปิดตั้ง showModal = true และกรอบ <div> ที่มี v-if=\"showModal\" พร้อมปุ่มปิด",
    requirements: [
      "ประกาศ const showModal = ref(false)",
      "ปุ่มเปิดมี @click=\"showModal = true\"",
      "กรอบกล่องข้อความใส่ v-if=\"showModal\"",
      "ปุ่มปิดข้างในกรอบใส่ @click=\"showModal = false\""
    ],
    starter: `<script setup>
import { ref } from 'vue'
// 1. สร้างตัวแปร showModal

</script>

<template>
  <!-- 2. ปุ่มเปิด + กรอบ Modal ที่เปิด-ปิดด้วย v-if -->
  
</template>`,
    hint: "ปุ่มเปิด: <button @click=\"showModal = true\">เปิด</button> กรอบ: <div v-if=\"showModal\">ยืนยัน? <button @click=\"showModal = false\">ปิด</button></div>",
    solution: `<script setup>
import { ref } from 'vue'
const showModal = ref(false)
</script>

<template>
  <button @click="showModal = true">กดเพื่อยืนยันลบ</button>

  <div v-if="showModal" style="border: 1px solid #ccc; padding: 12px; margin-top: 8px;">
    <p>คุณต้องการลบข้อมูลนี้ใช่ไหม?</p>
    <button @click="showModal = false">ยกเลิก / ปิดกรอบ</button>
  </div>
</template>`,
    explain: "ใน <template> เราแก้ค่าตัวแปร ref ตรงๆ ได้เลยโดยไม่ต้องใส่ .value! แค่สลับ true/false กรอบก็จะเด้งโผล่/ซ่อนทันที",
    checks: [
      { label: "ประกาศ const showModal = ref(false)", test: c => /const\s+showModal\s*=\s*ref\s*\(\s*false\s*\)/i.test(c) },
      { label: "มีปุ่ม @click=\"showModal = true\"", test: c => /@click\s*=\s*["']showModal\s*=\s*true["']/i.test(c) },
      { label: "มีกรอบใส่ v-if=\"showModal\"", test: c => /v-if\s*=\s*["']showModal["']/i.test(c) },
      { label: "มีปุ่มปิด @click=\"showModal = false\"", test: c => /@click\s*=\s*["']showModal\s*=\s*false["']/i.test(c) }
    ]
  },
  {
    id: 29,
    cat: "VUE",
    xp: 170,
    criteria: "ใช้กรอบ Vuetify <v-card> + ตาราง v-for",
    title: "ด่าน 29: ใส่ตาราง v-for ไว้ในกรอบ <v-card> ของ Vuetify",
    desc: "ในโปรเจกต์ใช้ Vuetify เป็นหลัก ให้ฝึกสร้างกรอบ <v-card> ที่มี <v-card-title> และ <v-card-text> ข้างในวนลูป <tr v-for=\"r in results\" :key=\"r.id\">",
    requirements: [
      "มีกรอบ <v-card>...</v-card>",
      "มี <v-card-title>...</v-card-title> และ <v-card-text>...</v-card-text>",
      "มี <tr v-for=\"r in results\" :key=\"r.id\"> แสดง {{ r.score }}"
    ],
    starter: `<template>
  <!-- สร้างกรอบ v-card ครอบตาราง v-for -->
  
</template>`,
    hint: "<v-card><v-card-title>ผลประเมิน</v-card-title><v-card-text><table><tr v-for=\"r in results\" :key=\"r.id\"><td>{{ r.score }}</td></tr></table></v-card-text></v-card>",
    solution: `<template>
  <v-card class="pa-4">
    <v-card-title>ตารางสรุปผลประเมิน</v-card-title>
    <v-card-text>
      <table>
        <tr v-for="r in results" :key="r.id">
          <td>{{ r.indicator_id }}</td>
          <td>{{ r.score }}</td>
        </tr>
      </table>
    </v-card-text>
  </v-card>
</template>`,
    explain: "<v-card> คือกรอบสำเร็จรูปของ Vuetify ที่มีเงาและขอบมนให้เลย ไม่ต้องเขียน CSS เองสักบรรทัด!",
    checks: [
      { label: "มี <v-card>...</v-card>", test: c => /<v-card[\s>][\s\S]*<\/v-card>/i.test(c) },
      { label: "มี <v-card-title> และ <v-card-text>", test: c => /<v-card-title[\s>]/i.test(c) && /<v-card-text[\s>]/i.test(c) },
      { label: "มี v-for=\"r in results\" :key=\"r.id\" และ {{ r.score }}", test: c => /v-for\s*=\s*["']r\s+in\s+results["']/i.test(c) && /:key\s*=\s*["']r\.id["']/i.test(c) && /\{\{\s*r\.score\s*\}\}/.test(c) }
    ]
  },
  {
    id: 30,
    cat: "BACKEND",
    xp: 200,
    criteria: "เกณฑ์ 6.3 & 7.3 (API PUT แก้ไขข้อมูล)",
    title: "ด่าน 30 (Final Boss): เขียน API PUT แก้ไขข้อมูลตาม :id",
    desc: "เขียน app.put('/api/topics/:id', async (req, res) => { ... }) เพื่ออัปเดตข้อมูลในตาราง evaluation_topics ด้วย .where({ id: req.params.id }).update(req.body) และตอบ 404 ถ้าไม่พบแถว",
    requirements: [
      "ใช้ app.put('/api/topics/:id', async (req, res) => ...)",
      "ใช้ .where({ id: req.params.id })",
      "ใช้ .update(...) (หรือ SQL UPDATE)",
      "ดักไม่เจอแถวส่ง status(404)"
    ],
    starter: `// เขียน API PUT แก้ไขข้อมูลใน evaluation_topics
`,
    hint: "const affected = await db('evaluation_topics').where({ id: req.params.id }).update(req.body); if (!affected) return res.status(404).json({ success: false }); res.json({ success: true });",
    solution: `app.put('/api/topics/:id', async (req, res) => {
  try {
    const affected = await db('evaluation_topics')
      .where({ id: req.params.id })
      .update(req.body);
    if (!affected) {
      return res.status(404).json({ success: false, message: 'ไม่พบข้อมูล' });
    }
    res.json({ success: true, message: 'แก้ไขสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});`,
    explain: "ครบชุดแล้ว! ทั้ง GET (ดึง), POST (เพิ่ม), PUT (แก้), DELETE (ลบ) ถ้าเขียน 4 เส้นนี้ได้ คุณทำ Backend API ผ่านเกณฑ์ 100% แน่นอน!",
    checks: [
      { label: "ใช้ app.put('/api/topics/:id', async ...)", test: c => /app\.put\s*\(\s*['"]\/api\/topics\/:id['"]\s*,\s*async/i.test(c) },
      { label: "ใช้ req.params.id และ .update(...) / UPDATE", test: c => /req\.params\.id/.test(c) && /(\.update\s*\(|UPDATE\s+)/i.test(c) },
      { label: "ดักไม่พบข้อมูลตอบ status(404)", test: c => /status\s*\(\s*404\s*\)/.test(c) }
    ]
  }
];

function runJsCheck(code, fn) {
  return fn(code);
}

// =========================================================================
// State & LocalStorage
// =========================================================================
const STORAGE_KEY = "pes_how_to_write_progress_v1";

let state = loadState();
let currentFilter = "ALL";
let currentQuestId = state.lastQuestId || 1;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { passedIds: [], drafts: {}, lastQuestId: 1 };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

// =========================================================================
// DOM Elements
// =========================================================================
const elQuestList = document.getElementById("questList");
const elCategoryTabs = document.getElementById("categoryTabs");
const elProgressCount = document.getElementById("progressCount");
const elXpCount = document.getElementById("xpCount");
const elProgressBar = document.getElementById("progressBar");

const elBadge = document.getElementById("questBadge");
const elCriteria = document.getElementById("questCriteria");
const elStatus = document.getElementById("questStatus");
const elTitle = document.getElementById("questTitle");
const elDesc = document.getElementById("questDesc");
const elRequirements = document.getElementById("questRequirements");

const elEditor = document.getElementById("codeEditor");
const elHintBox = document.getElementById("hintBox");
const elSolutionBox = document.getElementById("solutionBox");
const elSolutionCode = document.getElementById("solutionCode");
const elSolutionExplain = document.getElementById("solutionExplain");
const elCheckResult = document.getElementById("checkResult");
const elPreviewFrame = document.getElementById("previewFrame");
const elConsoleOutput = document.getElementById("consoleOutput");

// =========================================================================
// Render Functions
// =========================================================================
function renderSidebar() {
  elQuestList.innerHTML = "";

  const filtered = currentFilter === "ALL"
    ? QUESTS
    : QUESTS.filter(q => q.cat === currentFilter);

  filtered.forEach(q => {
    const isPassed = state.passedIds.includes(q.id);
    const li = document.createElement("li");
    li.className = `quest-item ${q.id === currentQuestId ? "active" : ""} ${isPassed ? "done" : ""}`;
    li.innerHTML = `
      <div class="quest-item-top">
        <span class="badge badge-${q.cat}">${q.cat}</span>
        <span>${isPassed ? "✅ ผ่านแล้ว" : `+${q.xp} XP`}</span>
      </div>
      <div class="quest-item-title">${q.title}</div>
    `;
    li.addEventListener("click", () => selectQuest(q.id));
    elQuestList.appendChild(li);
  });

  // Update top progress stats
  const total = QUESTS.length;
  const doneCount = state.passedIds.length;
  const totalXp = QUESTS
    .filter(q => state.passedIds.includes(q.id))
    .reduce((sum, q) => sum + q.xp, 0);

  elProgressCount.textContent = `${doneCount} / ${total}`;
  elXpCount.textContent = `${totalXp} XP`;
  elProgressBar.style.width = `${Math.round((doneCount / total) * 100)}%`;
}

function selectQuest(id) {
  currentQuestId = id;
  state.lastQuestId = id;
  saveState();

  const q = QUESTS.find(item => item.id === id);
  if (!q) return;

  // Fill quest info
  elBadge.className = `badge badge-${q.cat}`;
  elBadge.textContent = q.cat;
  elCriteria.textContent = q.criteria;

  const isPassed = state.passedIds.includes(q.id);
  elStatus.textContent = isPassed ? "✅ ผ่านแล้ว" : "ยังไม่ผ่าน";
  elStatus.className = `status-badge ${isPassed ? "passed" : ""}`;

  elTitle.textContent = q.title;
  elDesc.textContent = q.desc;
  elRequirements.innerHTML = q.requirements.map(r => `<li>${r}</li>`).join("");

  // Restore saved draft or starter code
  elEditor.value = state.drafts[q.id] !== undefined ? state.drafts[q.id] : q.starter;

  // Hide hint & solution boxes
  elHintBox.classList.add("hidden");
  elSolutionBox.classList.add("hidden");

  // Reset result panel
  elCheckResult.className = "check-result empty";
  elCheckResult.innerHTML = `กดปุ่ม <b>"▶ ตรวจคำตอบ & รันดูผล"</b> เพื่อเช็กโค้ดของคุณ`;

  renderPreview(q, elEditor.value);
  renderSidebar();
}

function renderPreview(q, code) {
  if (q.cat === "HTML" || q.cat === "CSS") {
    elPreviewFrame.classList.remove("hidden");
    elConsoleOutput.classList.add("hidden");
    elPreviewFrame.srcdoc = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: sans-serif; padding: 14px;">
        ${code}
      </body>
      </html>
    `;
  } else if (q.cat === "JS" || q.cat === "BACKEND") {
    elPreviewFrame.classList.add("hidden");
    elConsoleOutput.classList.remove("hidden");
    if (q.cat === "JS") {
      runJsPreview(code);
    } else {
      elConsoleOutput.style.color = "#c084fc";
      elConsoleOutput.textContent = "🛠️ [Backend Express Preview]\nเมื่อกด '▶ ตรวจคำตอบ & รันดูผล' ระบบจะตรวจโครงสร้าง Route, SQL/Knex, status code และ try/catch ให้ครับ";
    }
  } else {
    // VUE: โชว์เฉพาะส่วน template ใน preview แบบจำลอง
    elPreviewFrame.classList.remove("hidden");
    elConsoleOutput.classList.add("hidden");
    const tplMatch = code.match(/<template>([\s\S]*)<\/template>/i);
    const htmlPart = tplMatch ? tplMatch[1] : code;
    elPreviewFrame.srcdoc = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: sans-serif; padding: 14px;">
        <div style="font-size:12px;color:#64748b;margin-bottom:8px;">[Vue Template Preview]</div>
        ${htmlPart}
      </body>
      </html>
    `;
  }
}

function runJsPreview(code) {
  const logs = [];
  const fakeConsole = {
    log: (...args) => logs.push(args.map(a => typeof a === "object" ? JSON.stringify(a) : String(a)).join(" ")),
    error: (...args) => logs.push("[ERROR] " + args.join(" "))
  };
  const $api = {
    get: async (url) => ({ data: [{ id: 1, title_th: "หัวข้อตัวอย่างจาก " + url }] }),
    post: async (url, body) => ({ data: { success: true, url, body } })
  };
  try {
    const fn = new Function("console", "$api", code);
    fn(fakeConsole, $api);
    elConsoleOutput.style.color = "#4ade80";
    elConsoleOutput.textContent = logs.length ? logs.join("\n") : "✅ Syntax ถูกต้อง! (ไม่มี console.log แสดงผล)";
  } catch (err) {
    elConsoleOutput.style.color = "#f87171";
    elConsoleOutput.textContent = "❌ Syntax Error: " + err.message;
  }
}

// =========================================================================
// Button Actions
// =========================================================================
document.getElementById("btnCheck").addEventListener("click", () => {
  const q = QUESTS.find(item => item.id === currentQuestId);
  const code = elEditor.value;

  renderPreview(q, code);

  let allPass = true;
  const htmlLines = q.checks.map(chk => {
    const ok = chk.test(code);
    if (!ok) allPass = false;
    return `<div class="check-line ${ok ? "ok" : "fail"}">${ok ? "✅" : "❌"} ${chk.label}</div>`;
  });

  if (allPass) {
    if (!state.passedIds.includes(q.id)) {
      state.passedIds.push(q.id);
      saveState();
    }
    const nextQuest = QUESTS.find(item => item.id === q.id + 1);
    const nextBtnHtml = nextQuest
      ? `<div style="margin-top:10px;text-align:center;"><button onclick="selectQuest(${nextQuest.id})" class="btn btn-secondary">➡ ลุยข้อถัดไป: ${nextQuest.title}</button></div>`
      : `<div style="margin-top:10px;text-align:center;color:#fde047;font-weight:bold;">🏆 สุดยอด! คุณพิชิตครบทุกด่านแล้ว พร้อมเข้าห้องแข่ง!</div>`;
    htmlLines.push(`<div class="banner-pass">🎉 ยอดเยี่ยม! ผ่านด่านนี้แล้ว (+${q.xp} XP)</div>${nextBtnHtml}`);
    elCheckResult.className = "check-result";
    elCheckResult.innerHTML = htmlLines.join("");
    elStatus.textContent = "✅ ผ่านแล้ว";
    elStatus.className = "status-badge passed";
    renderSidebar();
  } else {
    htmlLines.push(`<p style="margin-top:8px;color:#fca5a5;">ลองแก้จุดที่ขึ้น ❌ แล้วกดตรวจใหม่อีกครั้ง หรือกดปุ่ม 💡 คำใบ้ ได้เลย!</p>`);
    elCheckResult.className = "check-result";
    elCheckResult.innerHTML = htmlLines.join("");
  }
});

// คำใบ้
document.getElementById("btnHint").addEventListener("click", () => {
  const q = QUESTS.find(item => item.id === currentQuestId);
  elHintBox.innerHTML = `<strong>💡 คำใบ้:</strong> ${q.hint}`;
  elHintBox.classList.toggle("hidden");
});

// ดูเฉลย
document.getElementById("btnSolution").addEventListener("click", () => {
  const q = QUESTS.find(item => item.id === currentQuestId);
  elSolutionCode.textContent = q.solution;
  elSolutionExplain.textContent = "คำอธิบาย: " + q.explain;
  elSolutionBox.classList.toggle("hidden");
});

// คัดลอกเฉลยมาใส่ช่อง Editor
document.getElementById("btnCopySolution").addEventListener("click", () => {
  const q = QUESTS.find(item => item.id === currentQuestId);
  elEditor.value = q.solution;
  state.drafts[q.id] = q.solution;
  saveState();
  renderPreview(q, q.solution);
});

// ปุ่มรีเซ็ตทำใหม่เฉพาะข้อนี้
document.getElementById("btnResetOne").addEventListener("click", () => {
  const q = QUESTS.find(item => item.id === currentQuestId);
  delete state.drafts[q.id];
  saveState();
  elEditor.value = q.starter;
  elHintBox.classList.add("hidden");
  elSolutionBox.classList.add("hidden");
  elCheckResult.className = "check-result empty";
  elCheckResult.innerHTML = `รีเซ็ตข้อนี้เรียบร้อย! ลองพิมพ์ใหม่ได้เลยครับ`;
  renderPreview(q, q.starter);
});

// ปุ่มรีเซ็ตเกมทั้งหมด
document.getElementById("btnResetAll").addEventListener("click", () => {
  if (!confirm("ต้องการรีเซ็ตคะแนนและล้างโค้ดทุกด่านเพื่อเริ่มเล่นใหม่ทั้งหมดใช่ไหม?")) return;
  state = { passedIds: [], drafts: {}, lastQuestId: 1 };
  saveState();
  selectQuest(1);
});

// Filter tabs
elCategoryTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = btn.dataset.cat;
  renderSidebar();
});

// Auto-save draft & VS Code IntelliSense + Auto-close pairs
const elAcPopup = document.getElementById("acPopup");
const elBtnAutocomplete = document.getElementById("btnAutocomplete");
let acEnabled = true;
let acMatches = [];
let acIndex = 0;
let acTokenStart = 0;

// พจนานุกรมคาดเดาโค้ดสไตล์ VS Code (| คือตำแหน่งเคอร์เซอร์หลังกด Tab)
const SNIPPETS = [
  // HTML
  { trigger: "<button", label: "<button>...</button>", insert: "<button>|</button>", kind: "html", desc: "ปุ่มกด HTML" },
  { trigger: "button", label: "<button>...</button>", insert: "<button>|</button>", kind: "html", desc: "ปุ่มกด HTML" },
  { trigger: "onclick", label: 'onclick="window.print()"', insert: 'onclick="window.print()"', kind: "html", desc: "สั่งพิมพ์/Export PDF" },
  { trigger: "window.print", label: "window.print()", insert: "window.print()", kind: "js", desc: "พิมพ์หน้าเว็บเป็น PDF" },
  { trigger: "<select", label: "<select>...</select>", insert: "<select>\n  |\n</select>", kind: "html", desc: "ดรอปดาวน์ตัวเลือก" },
  { trigger: "select", label: "<select>...</select>", insert: "<select>\n  |\n</select>", kind: "html", desc: "ดรอปดาวน์ตัวเลือก" },
  { trigger: "<option", label: '<option value="">...</option>', insert: '<option value="|"></option>', kind: "html", desc: "ตัวเลือกใน select" },
  { trigger: "option", label: '<option value="">...</option>', insert: '<option value="|"></option>', kind: "html", desc: "ตัวเลือกใน select" },
  { trigger: "<textarea", label: "<textarea>...</textarea>", insert: '<textarea rows="3" placeholder="|"></textarea>', kind: "html", desc: "กล่องข้อความหลายบรรทัด" },
  { trigger: "textarea", label: "<textarea>...</textarea>", insert: '<textarea rows="3" placeholder="|"></textarea>', kind: "html", desc: "กล่องข้อความหลายบรรทัด" },
  { trigger: "<input", label: '<input type="..." />', insert: '<input type="|" />', kind: "html", desc: "ช่องกรอก / แนบไฟล์" },
  { trigger: "input", label: '<input type="file" />', insert: '<input type="file" accept="image/*" />', kind: "html", desc: "แนบไฟล์รูป/ลายเซ็น" },
  { trigger: "<label", label: "<label>...</label>", insert: "<label>|</label>", kind: "html", desc: "ป้ายกำกับ" },
  { trigger: "<div", label: "<div>...</div>", insert: "<div>|</div>", kind: "html", desc: "กล่องจัดวาง" },
  { trigger: "<table", label: "<table>...</table>", insert: "<table>\n  <thead>\n    <tr><th>|</th></tr>\n  </thead>\n  <tbody>\n    <tr><td></td></tr>\n  </tbody>\n</table>", kind: "html", desc: "ตาราง HTML" },
  { trigger: "<thead", label: "<thead><tr><th>...</th></tr></thead>", insert: "<thead>\n  <tr>\n    <th>|</th>\n  </tr>\n</thead>", kind: "html", desc: "หัวตาราง" },
  { trigger: "<tbody", label: "<tbody><tr><td>...</td></tr></tbody>", insert: "<tbody>\n  <tr>\n    <td>|</td>\n  </tr>\n</tbody>", kind: "html", desc: "เนื้อหาตาราง" },
  { trigger: "<form", label: "<form>...</form>", insert: "<form>\n  |\n</form>", kind: "html", desc: "กรอบฟอร์มส่งข้อมูล" },
  { trigger: "radio", label: '<input type="radio" name="..." value="1" />', insert: '<input type="radio" name="|" value="1" />', kind: "html", desc: "ปุ่มตัวเลือกวงกลม" },
  { trigger: "alert", label: "alert('...')", insert: "alert('|')", kind: "js", desc: "เด้งแจ้งเตือน" },

  // CSS
  { trigger: "background", label: "background: #2563eb;", insert: "background: |;", kind: "css", desc: "สีพื้นหลัง" },
  { trigger: "color", label: "color: white;", insert: "color: |;", kind: "css", desc: "สีตัวอักษร" },
  { trigger: "padding", label: "padding: 10px;", insert: "padding: |;", kind: "css", desc: "ระยะขอบด้านใน" },
  { trigger: "margin", label: "margin: 20px auto;", insert: "margin: | auto;", kind: "css", desc: "จัดกรอบกลางจอ" },
  { trigger: "max-width", label: "max-width: 400px;", insert: "max-width: |px;", kind: "css", desc: "ความกว้างสูงสุด" },
  { trigger: "width", label: "width: 100%;", insert: "width: 100%;", kind: "css", desc: "ความกว้างเต็มกรอบ" },
  { trigger: "border-radius", label: "border-radius: 8px;", insert: "border-radius: |;", kind: "css", desc: "มุมโค้งมน" },
  { trigger: "border-collapse", label: "border-collapse: collapse;", insert: "border-collapse: collapse;", kind: "css", desc: "รวมเส้นขอบตาราง" },
  { trigger: "box-shadow", label: "box-shadow: 0 4px 12px rgba(0,0,0,0.1);", insert: "box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);", kind: "css", desc: "เงากรอบการ์ด" },
  { trigger: "border", label: "border: 1px solid #cbd5e1;", insert: "border: 1px solid |;", kind: "css", desc: "เส้นขอบ" },
  { trigger: "display", label: "display: flex; / grid;", insert: "display: |;", kind: "css", desc: "จัดเลย์เอาต์" },
  { trigger: "justify-content", label: "justify-content: space-between;", insert: "justify-content: space-between;", kind: "css", desc: "แยกซ้าย-ขวา (Flex)" },
  { trigger: "align-items", label: "align-items: center;", insert: "align-items: center;", kind: "css", desc: "จัดกึ่งกลางแนวตั้ง" },
  { trigger: "grid-template-columns", label: "grid-template-columns: repeat(...)", insert: "grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));", kind: "css", desc: "คอลัมน์ Responsive" },
  { trigger: "gap", label: "gap: 12px;", insert: "gap: 12px;", kind: "css", desc: "ช่องว่างระหว่างกล่อง" },
  { trigger: "cursor", label: "cursor: pointer;", insert: "cursor: pointer;", kind: "css", desc: "เมาส์รูปมือตอนชี้" },

  // JS
  { trigger: "const", label: "const name = ...", insert: "const | = ", kind: "js", desc: "ประกาศตัวแปร" },
  { trigger: "let", label: "let sum = 0", insert: "let | = 0", kind: "js", desc: "ตัวแปรเปลี่ยนค่าได้" },
  { trigger: "function", label: "function name() { ... }", insert: "function |() {\n  \n}", kind: "js", desc: "สร้างฟังก์ชัน" },
  { trigger: "async", label: "async function name() { ... }", insert: "async function |() {\n  try {\n    \n  } catch (err) {\n    alert('ผิดพลาด')\n  }\n}", kind: "js", desc: "ฟังก์ชันรอผล API" },
  { trigger: "await", label: "await $api.get('/api/...')", insert: "await $api.get('/api/|')", kind: "js", desc: "รอผลลัพธ์จาก API" },
  { trigger: "try", label: "try { ... } catch (err) { ... }", insert: "try {\n  |\n} catch (err) {\n  console.error(err)\n}", kind: "js", desc: "ดัก Error กันเว็บพัง" },
  { trigger: "if", label: "if (...) { ... }", insert: "if (|) {\n  \n}", kind: "js", desc: "ตรวจสอบเงื่อนไข" },
  { trigger: "for", label: "for (let item of list) { ... }", insert: "for (let | of list) {\n  \n}", kind: "js", desc: "วนลูปข้อมูล" },
  { trigger: "console.log", label: "console.log(...)", insert: "console.log(|)", kind: "js", desc: "พิมพ์ค่าดูใน F12" },
  { trigger: ".length", label: ".length", insert: ".length", kind: "js", desc: "นับจำนวนใน Array" },
  { trigger: ".toFixed", label: ".toFixed(2)", insert: ".toFixed(2)", kind: "js", desc: "ทศนิยม 2 ตำแหน่ง" },
  { trigger: "Math.round", label: "Math.round(...)", insert: "Math.round(|)", kind: "js", desc: "ปัดเศษเป็นจำนวนเต็ม" },
  { trigger: "FormData", label: "new FormData()", insert: "new FormData()", kind: "js", desc: "แพ็กไฟล์สำหรับ Upload" },
  { trigger: "new FormData", label: "new FormData()", insert: "new FormData()", kind: "js", desc: "แพ็กไฟล์สำหรับ Upload" },

  // VUE 3 & Nuxt (Vue Volar)
  { trigger: "vbase", label: "vbase (Vue 3 Setup + Template)", insert: "<script setup>\nimport { ref } from 'vue'\n|\n</script>\n\n<template>\n  <div>\n    \n  </div>\n</template>", kind: "vue", desc: "โครงไฟล์ Vue 3 (Volar)" },
  { trigger: "definePageMeta", label: "definePageMeta({ layout: 'dashboard' })", insert: "definePageMeta({ layout: 'dashboard' })", kind: "vue", desc: "ใช้โครง Dashboard (Nuxt)" },
  { trigger: "computed", label: "computed(() => ...)", insert: "const | = computed(() => {\n  return \n})", kind: "vue", desc: "คำนวณค่าอัตโนมัติ (Volar)" },
  { trigger: "watch", label: "watch(val, () => ...)", insert: "watch(|, (newVal) => {\n  \n})", kind: "vue", desc: "เฝ้าดูตัวแปรเปลี่ยน (Volar)" },
  { trigger: "<script", label: "<script setup>...</script>", insert: "<script setup>\nimport { ref } from 'vue'\n|\n</script>", kind: "vue", desc: "ส่วนสมอง Vue 3" },
  { trigger: "<template", label: "<template>...</template>", insert: "<template>\n  |\n</template>", kind: "vue", desc: "ส่วนหน้าตา HTML" },
  { trigger: "ref", label: "ref(...)", insert: "ref(|)", kind: "vue", desc: "ตัวแปร Reactive" },
  { trigger: "v-model", label: 'v-model="..."', insert: 'v-model="|"', kind: "vue", desc: "ผูก Input กับตัวแปร" },
  { trigger: "v-for", label: 'v-for="item in list" :key="item.id"', insert: 'v-for="item in list" :key="item.id"', kind: "vue", desc: "วนลูปแสดงรายการ" },
  { trigger: ":key", label: ':key="item.id"', insert: ':key="item.id"', kind: "vue", desc: "คีย์บังคับคู่ v-for" },
  { trigger: "v-if", label: 'v-if="..."', insert: 'v-if="|"', kind: "vue", desc: "แสดงตามเงื่อนไข" },
  { trigger: "v-else", label: "v-else", insert: "v-else", kind: "vue", desc: "กรณีไม่ตรงเงื่อนไข" },
  { trigger: "@click", label: '@click="..."', insert: '@click="|"', kind: "vue", desc: "สั่งงานเมื่อกดปุ่ม" },
  { trigger: "useNuxtApp", label: "const { $api } = useNuxtApp()", insert: "const { $api } = useNuxtApp()", kind: "vue", desc: "เรียกตัวยิง API" },
  { trigger: "$api.get", label: "$api.get('/api/...')", insert: "$api.get('/api/|')", kind: "vue", desc: "ดึงข้อมูล GET" },
  { trigger: "$api.post", label: "$api.post('/api/...', { ... })", insert: "$api.post('/api/|', {  })", kind: "vue", desc: "ส่งบันทึกข้อมูล POST" },
  { trigger: "$api.put", label: "$api.put(`/api/.../${id}`, { ... })", insert: "$api.put(`/api/|/${id}`, {  })", kind: "vue", desc: "แก้ไขข้อมูล PUT" },
  { trigger: "$api.delete", label: "$api.delete(`/api/.../${id}`)", insert: "$api.delete(`/api/|/${id}`)", kind: "vue", desc: "ลบข้อมูล DELETE" },
  { trigger: "<v-card", label: "<v-card>...</v-card>", insert: "<v-card class=\"pa-4\">\n  <v-card-title>|</v-card-title>\n  <v-card-text>\n    \n  </v-card-text>\n</v-card>", kind: "vue", desc: "กรอบการ์ด Vuetify" },
  { trigger: "<v-btn", label: "<v-btn color=\"primary\">...</v-btn>", insert: "<v-btn color=\"primary\">|</v-btn>", kind: "vue", desc: "ปุ่ม Vuetify" },
  { trigger: "onMounted", label: "onMounted(() => { ... })", insert: "onMounted(() => {\n  |\n})", kind: "vue", desc: "ทำงานตอนเปิดหน้า" },

  // BACKEND Express + Knex/SQL
  { trigger: "app.get", label: "app.get('/api/...', async (req, res) => ...)", insert: "app.get('/api/|', async (req, res) => {\n  try {\n    const data = await db('table').select('*');\n    res.json({ success: true, data });\n  } catch (err) {\n    res.status(500).json({ success: false, message: err.message });\n  }\n});", kind: "api", desc: "API ดึงข้อมูล" },
  { trigger: "app.post", label: "app.post('/api/...', async (req, res) => ...)", insert: "app.post('/api/|', async (req, res) => {\n  try {\n    \n    res.status(201).json({ success: true, message: 'บันทึกสำเร็จ' });\n  } catch (err) {\n    res.status(500).json({ success: false, message: err.message });\n  }\n});", kind: "api", desc: "API บันทึกข้อมูล" },
  { trigger: "app.put", label: "app.put('/api/.../:id', async (req, res) => ...)", insert: "app.put('/api/|/:id', async (req, res) => {\n  const affected = await db('table').where({ id: req.params.id }).update(req.body);\n  if (!affected) return res.status(404).json({ success: false });\n  res.json({ success: true });\n});", kind: "api", desc: "API แก้ไขข้อมูล" },
  { trigger: "app.delete", label: "app.delete('/api/.../:id', async (req, res) => ...)", insert: "app.delete('/api/|/:id', async (req, res) => {\n  const affected = await db('table').where({ id: req.params.id }).del();\n  if (!affected) return res.status(404).json({ success: false });\n  res.json({ success: true });\n});", kind: "api", desc: "API ลบข้อมูล" },
  { trigger: "req.body", label: "req.body", insert: "req.body", kind: "api", desc: "ค่าที่ส่งจากฟอร์ม POST" },
  { trigger: "req.params", label: "req.params.id", insert: "req.params.id", kind: "api", desc: "ค่า :id จาก URL" },
  { trigger: "req.query", label: "req.query", insert: "req.query", kind: "api", desc: "ค่าหลัง ? ใน URL" },
  { trigger: "res.json", label: "res.json({ success: true, data })", insert: "res.json({ success: true, | })", kind: "api", desc: "ตอบกลับเป็น JSON" },
  { trigger: "res.status", label: "res.status(400).json({ ... })", insert: "res.status(|).json({ success: false, message: '' })", kind: "api", desc: "ส่ง HTTP Status Code" },
  { trigger: "db(", label: "db('table_name')", insert: "db('|')", kind: "api", desc: "เลือกตาราง MySQL" },
  { trigger: "db.raw", label: 'db.raw("SELECT * FROM ...")', insert: 'db.raw("SELECT * FROM |")', kind: "api", desc: "เขียน SQL ตรงๆ" }
];

const KIND_PRIORITY = { HTML: "html", CSS: "css", JS: "js", VUE: "vue", BACKEND: "api" };

elBtnAutocomplete.addEventListener("click", () => {
  acEnabled = !acEnabled;
  elBtnAutocomplete.textContent = acEnabled ? "✨ เดาโค้ด: เปิด" : "✨ เดาโค้ด: ปิด";
  elBtnAutocomplete.className = acEnabled ? "btn btn-secondary" : "btn btn-ghost";
  if (!acEnabled) hideAc();
});

function hideAc() {
  elAcPopup.classList.add("hidden");
  acMatches = [];
  acIndex = 0;
}

function getCaretCoords(ta, pos) {
  const mirror = document.createElement("div");
  const cs = getComputedStyle(ta);
  const props = [
    "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing",
    "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
    "borderTopWidth", "borderLeftWidth", "boxSizing", "whiteSpace", "wordWrap"
  ];
  mirror.style.position = "absolute";
  mirror.style.visibility = "hidden";
  mirror.style.whiteSpace = "pre-wrap";
  mirror.style.wordWrap = "break-word";
  mirror.style.width = ta.clientWidth + "px";
  props.forEach(p => { mirror.style[p] = cs[p]; });

  mirror.textContent = ta.value.substring(0, pos);
  const span = document.createElement("span");
  span.textContent = "|";
  mirror.appendChild(span);
  document.body.appendChild(mirror);

  const top = span.offsetTop - ta.scrollTop + 24;
  const left = Math.min(span.offsetLeft - ta.scrollLeft, Math.max(0, ta.clientWidth - 300));
  document.body.removeChild(mirror);
  return { top, left };
}

function updateAutocomplete() {
  if (!acEnabled) return hideAc();
  const pos = elEditor.selectionStart;
  const before = elEditor.value.substring(0, pos);

  // เช็ก Emmet ก่อน (เช่น !, div., div>, div.card>h3+p, ul>li*3)
  const emmetInfo = detectEmmetBeforeCursor(before);

  // จับคำที่กำลังพิมพ์อยู่หน้าเคอร์เซอร์
  const match = before.match(/([a-zA-Z0-9_<$@:.\->+*#!]+)$/);
  if (!match && !emmetInfo) return hideAc();

  const token = emmetInfo ? emmetInfo.token : match[1];
  if (token.length < 1) return hideAc();
  acTokenStart = pos - token.length;

  const q = QUESTS.find(item => item.id === currentQuestId);
  const prefKind = q ? KIND_PRIORITY[q.cat] : "";

  const lower = token.toLowerCase();
  const snippetMatches = SNIPPETS
    .filter(s => s.trigger.toLowerCase().startsWith(lower) || s.label.toLowerCase().includes(lower))
    .sort((a, b) => {
      const aStarts = a.trigger.toLowerCase().startsWith(lower) ? 0 : 1;
      const bStarts = b.trigger.toLowerCase().startsWith(lower) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      const aPref = a.kind === prefKind ? 0 : 1;
      const bPref = b.kind === prefKind ? 0 : 1;
      return aPref - bPref;
    })
    .slice(0, 7);

  acMatches = emmetInfo
    ? [{ trigger: emmetInfo.token, label: emmetInfo.previewLabel, insert: emmetInfo.expanded, kind: "emmet", desc: "Emmet กด Tab เพื่อขยาย" }, ...snippetMatches]
    : snippetMatches;

  if (acMatches.length === 0) return hideAc();
  acIndex = 0;
  renderAcPopup(pos);
}

// =========================================================================
// 🔌 Antigravity Extensions Simulation:
// 1. Emmet (!, div., div>, .card, ul>li*3)
// 2. Auto Close Tag (>)
// 3. Auto Rename Tag
// 4. Prettier Formatter
// 5. Live Server Auto Preview
// =========================================================================
const EMMET_TAGS = new Set([
  "div", "p", "span", "a", "button", "input", "select", "option", "textarea",
  "form", "label", "table", "thead", "tbody", "tr", "th", "td",
  "ul", "ol", "li", "h1", "h2", "h3", "h4", "h5", "h6",
  "header", "main", "section", "footer", "nav", "style", "script", "template",
  "v-card", "v-card-title", "v-card-text", "v-btn", "v-text-field", "v-select", "v-alert"
]);
const VOID_TAGS = new Set(["input", "br", "hr", "img", "meta", "link"]);

function detectEmmetBeforeCursor(before) {
  // กรณี 1: พิมพ์ "!" เดี่ยวๆ ต้นบรรทัดหรือหลังช่องว่าง
  const bang = before.match(/(?:^|\s)(!)$/);
  if (bang) {
    return {
      token: "!",
      previewLabel: "! (HTML5 Boilerplate)",
      expanded: `<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8">\n  <title>Document</title>\n</head>\n<body>\n  |\n</body>\n</html>`
    };
  }

  // ดึงก้อน Emmet ที่ติดกันไม่มีช่องว่างหน้าเคอร์เซอร์ (รองรับทั้งต้นบรรทัด หลังช่องว่าง หรือหลังแท็กปิดเช่น <div>)
  const mClean = before.match(/(?:^|\s|<\/?[a-zA-Z0-9-]+[^>]*>)([a-zA-Z.#][a-zA-Z0-9.#\-_*+>]*)$/);
  if (!mClean) return null;
  const expr = mClean[1];

  // ต้องมีสัญลักษณ์ Emmet (., #, >, +, *) หรือเป็นชื่อ Tag ใน EMMET_TAGS เพื่อไม่ให้ชนกับ JS (เช่น res.data)
  if (!/[.#>+*]/.test(expr)) return null;

  // เช็กชิ้นแรกสุดของ expr: ถ้าขึ้นต้นด้วยตัวอักษร ต้องเป็น tag ที่รู้จัก (กันไม่ให้ res.data โดน)
  const firstTagMatch = expr.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
  if (firstTagMatch && !EMMET_TAGS.has(firstTagMatch[1].toLowerCase())) {
    return null;
  }

  const expanded = expandEmmetExpression(expr);
  if (!expanded) return null;

  return {
    token: expr,
    previewLabel: `${expr}  →  ${expanded.replace("|", "").replace(/\n/g, " ").slice(0, 38)}`,
    expanded
  };
}

function expandEmmetExpression(expr) {
  // ตัด > ท้ายสุดออกชั่วคราวกรณีผู้ใช้พิมพ์ค้างไว้เช่น "div>"
  const cleanExpr = expr.replace(/>+$/, "");
  if (!cleanExpr) return null;

  const levels = cleanExpr.split(">");
  let firstCursorPlaced = false;

  function buildLevel(idx) {
    const part = levels[idx];
    if (!part) return "";
    const siblings = part.split("+").filter(Boolean);
    const indent = "  ".repeat(idx);

    return siblings.map(sib => {
      // แยกตัวคูณ *N เช่น li*3 หรือ option*4
      let count = 1;
      let atom = sib;
      const mulMatch = sib.match(/^(.*)\*(\d+)$/);
      if (mulMatch) {
        atom = mulMatch[1];
        count = Math.min(10, Math.max(1, Number(mulMatch[2])));
      }

      // แยก tag, #id, .class
      let rest = atom;
      let tag = "div";
      const tagMatch = rest.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
      if (tagMatch) {
        tag = tagMatch[1].toLowerCase();
        rest = rest.slice(tagMatch[0].length);
      }

      const idMatch = rest.match(/#([a-zA-Z0-9_-]*)/);
      const idAttr = idMatch ? ` id="${idMatch[1]}"` : "";

      const classes = [];
      let endsWithEmptyDot = false;
      const dotParts = rest.replace(/#[a-zA-Z0-9_-]*/, "").split(".");
      if (dotParts.length > 1) {
        dotParts.slice(1).forEach((c, i, arr) => {
          if (c) classes.push(c);
          else if (i === arr.length - 1) endsWithEmptyDot = true;
        });
      }

      let classAttr = "";
      if (classes.length > 0 || endsWithEmptyDot) {
        let clsText = classes.join(" ");
        if (endsWithEmptyDot && !firstCursorPlaced) {
          clsText += (clsText ? " " : "") + "|";
          firstCursorPlaced = true;
        }
        classAttr = ` class="${clsText}"`;
      }

      const items = [];
      for (let i = 0; i < count; i++) {
        if (VOID_TAGS.has(tag)) {
          let extra = tag === "input" ? ' type="text"' : "";
          let cur = "";
          if (!firstCursorPlaced) {
            if (tag === "input") extra = ' type="|"';
            firstCursorPlaced = true;
          }
          items.push(`${indent}<${tag}${idAttr}${classAttr}${extra}${cur} />`);
        } else if (idx < levels.length - 1) {
          const inner = buildLevel(idx + 1);
          items.push(`${indent}<${tag}${idAttr}${classAttr}>\n${inner}\n${indent}</${tag}>`);
        } else {
          let inner = "";
          if (!firstCursorPlaced) {
            inner = "|";
            firstCursorPlaced = true;
          }
          // ถ้าลงท้ายด้วย > เช่น div> ให้ขึ้นบรรทัดใหม่ข้างในสวยๆ
          if (expr.endsWith(">") && !endsWithEmptyDot) {
            items.push(`${indent}<${tag}${idAttr}${classAttr}>\n${indent}  ${inner}\n${indent}</${tag}>`);
          } else {
            items.push(`${indent}<${tag}${idAttr}${classAttr}>${inner}</${tag}>`);
          }
        }
      }
      return items.join("\n");
    }).join("\n");
  }

  return buildLevel(0);
}

function renderAcPopup(pos) {
  elAcPopup.innerHTML = acMatches.map((item, idx) => `
    <li class="ac-item ${idx === acIndex ? "selected" : ""}" data-idx="${idx}">
      <span class="ac-left">
        <span class="ac-kind ac-kind-${item.kind}">${item.kind}</span>
        <span>${escapeHtml(item.label)}</span>
      </span>
      <span class="ac-desc">${item.desc}</span>
    </li>
  `).join("");

  const coords = getCaretCoords(elEditor, pos);
  elAcPopup.style.top = coords.top + "px";
  elAcPopup.style.left = coords.left + "px";
  elAcPopup.classList.remove("hidden");
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function applyAc(idx) {
  const item = acMatches[idx];
  if (!item) return;
  const pos = elEditor.selectionStart;
  const raw = item.insert;
  const cursorIdx = raw.indexOf("|");
  const cleanText = raw.replace("|", "");

  elEditor.value =
    elEditor.value.substring(0, acTokenStart) +
    cleanText +
    elEditor.value.substring(pos);

  const nextPos = cursorIdx >= 0 ? acTokenStart + cursorIdx : acTokenStart + cleanText.length;
  elEditor.selectionStart = elEditor.selectionEnd = nextPos;
  elEditor.focus();

  state.drafts[currentQuestId] = elEditor.value;
  saveState();
  hideAc();
}

elAcPopup.addEventListener("mousedown", (e) => {
  const li = e.target.closest(".ac-item");
  if (!li) return;
  e.preventDefault();
  applyAc(Number(li.dataset.idx));
});

// Auto Rename Tag + Live Server Auto Preview
let liveTimer = null;
let renameCtx = null;

function captureTagContextBeforeEdit() {
  renameCtx = null;
  const pos = elEditor.selectionStart;
  const val = elEditor.value;
  // เช็กว่าเคอร์เซอร์กำลังแก้ชื่อ tag เปิด เช่น <h2| หรือ <div| class=...>
  const left = val.substring(0, pos);
  const openStart = left.lastIndexOf("<");
  if (openStart < 0 || val.substring(openStart, pos).includes(">")) return;
  const tagText = val.substring(openStart);
  const m = tagText.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/);
  if (!m) return;
  const oldTag = m[1];
  if (VOID_TAGS.has(oldTag.toLowerCase())) return;
  // เช็กว่าเคอร์เซอร์อยู่ในช่วงชื่อ tag
  if (pos <= openStart + 1 + oldTag.length) {
    renameCtx = { openStart, oldTag };
  }
}

function tryAutoRenameTag() {
  if (!renameCtx) return;
  const { openStart, oldTag } = renameCtx;
  renameCtx = null;
  const val = elEditor.value;
  const pos = elEditor.selectionStart;
  const afterOpen = val.substring(openStart);
  const m = afterOpen.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/);
  if (!m) return;
  const newTag = m[1];
  if (!newTag || newTag === oldTag) return;

  // หา </oldTag> ตัวที่ใกล้ที่สุดถัดจาก tag เปิดนี้
  const closeEnd = afterOpen.indexOf(">");
  if (closeEnd < 0) return;
  const restStart = openStart + closeEnd + 1;
  const rest = val.substring(restStart);
  const closeRegex = new RegExp(`</${oldTag}\\s*>`);
  const closeMatch = rest.match(closeRegex);
  if (!closeMatch) return;

  const replaceAt = restStart + closeMatch.index;
  elEditor.value =
    val.substring(0, replaceAt) +
    `</${newTag}>` +
    val.substring(replaceAt + closeMatch[0].length);
  elEditor.selectionStart = elEditor.selectionEnd = pos;
}

elEditor.addEventListener("input", (e) => {
  // 1) Auto Close Tag (formulahendry.auto-close-tag): พิมพ์ ">" แล้วปิด </tag> ให้อัตโนมัติ
  if (e.inputType === "insertText" && e.data === ">") {
    const pos = elEditor.selectionStart;
    const before = elEditor.value.substring(0, pos);
    // ไม่ปิดถ้าเป็น =>, />, </tag>, หรือ comment -->
    if (!before.endsWith("=>") && !before.endsWith("/>") && !before.endsWith("-->")) {
      const m = before.match(/<([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*)?>$/);
      if (m && !VOID_TAGS.has(m[1].toLowerCase())) {
        const tagName = m[1];
        const after = elEditor.value.substring(pos);
        if (!after.startsWith(`</${tagName}>`)) {
          elEditor.value = before + `</${tagName}>` + after;
          elEditor.selectionStart = elEditor.selectionEnd = pos;
        }
      }
    }
  } else {
    // 2) Auto Rename Tag (formulahendry.auto-rename-tag)
    tryAutoRenameTag();
  }

  state.drafts[currentQuestId] = elEditor.value;
  saveState();
  updateAutocomplete();

  // 3) Live Server: อัปเดต Preview อัตโนมัติ (HTML / CSS / VUE)
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const q = QUESTS.find(item => item.id === currentQuestId);
    if (q && (q.cat === "HTML" || q.cat === "CSS" || q.cat === "VUE")) {
      renderPreview(q, elEditor.value);
    }
  }, 220);
});

elEditor.addEventListener("blur", () => setTimeout(hideAc, 120));

const AUTO_PAIRS = { "(": ")", "{": "}", "[": "]", '"': '"', "'": "'" };

// Prettier Formatter แบบง่ายสำหรับ HTML / Vue / JS / CSS
function formatCodePrettier() {
  const lines = elEditor.value.replace(/\r\n/g, "\n").split("\n");
  let indent = 0;
  const formatted = lines.map(raw => {
    const line = raw.trim();
    if (!line) return "";
    if (/^(<\/|\}|\])/.test(line)) {
      indent = Math.max(0, indent - 1);
    }
    const out = "  ".repeat(indent) + line;
    const opensTag = /^<([a-zA-Z][a-zA-Z0-9-]*)[^>]*>$/.test(line)
      && !/^<(input|br|hr|img|meta|link|!DOCTYPE)/i.test(line)
      && !line.includes("</")
      && !line.endsWith("/>");
    const opensBrace = /[\{\[]$/.test(line) && !/[\}\]]$/.test(line);
    if (opensTag || opensBrace) indent++;
    return out;
  }).join("\n");

  elEditor.value = formatted;
  state.drafts[currentQuestId] = formatted;
  saveState();
}

document.getElementById("btnPrettier").addEventListener("click", formatCodePrettier);

elEditor.addEventListener("keydown", (e) => {
  captureTagContextBeforeEdit();

  // Shift + Alt + F => Prettier เหมือน VS Code
  if (e.shiftKey && e.altKey && e.key.toLowerCase() === "f") {
    e.preventDefault();
    formatCodePrettier();
    return;
  }

  const popupVisible = !elAcPopup.classList.contains("hidden") && acMatches.length > 0;

  if (popupVisible) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      acIndex = (acIndex + 1) % acMatches.length;
      renderAcPopup(elEditor.selectionStart);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      acIndex = (acIndex - 1 + acMatches.length) % acMatches.length;
      renderAcPopup(elEditor.selectionStart);
      return;
    }
    if (e.key === "Tab" || e.key === "Enter") {
      e.preventDefault();
      applyAc(acIndex);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      hideAc();
      return;
    }
  }

  // ปุ่ม Tab ปกติ -> เช็ก Emmet อีกรอบ เผื่อปิด popup อยู่, ถ้าไม่ใช่ค่อยย่อหน้า 2 ช่อง
  if (e.key === "Tab") {
    e.preventDefault();
    const pos = elEditor.selectionStart;
    const before = elEditor.value.substring(0, pos);
    const emmetInfo = detectEmmetBeforeCursor(before);
    if (emmetInfo) {
      acTokenStart = pos - emmetInfo.token.length;
      acMatches = [{ insert: emmetInfo.expanded }];
      applyAc(0);
      return;
    }
    const end = elEditor.selectionEnd;
    elEditor.value = elEditor.value.substring(0, pos) + "  " + elEditor.value.substring(end);
    elEditor.selectionStart = elEditor.selectionEnd = pos + 2;
    return;
  }

  // ปิดวงเล็บ / เครื่องหมายคำพูดอัตโนมัติเหมือน VS Code
  if (AUTO_PAIRS[e.key] && elEditor.selectionStart === elEditor.selectionEnd) {
    const start = elEditor.selectionStart;
    const nextChar = elEditor.value[start];
    if ((e.key === '"' || e.key === "'") && nextChar === e.key) {
      e.preventDefault();
      elEditor.selectionStart = elEditor.selectionEnd = start + 1;
      return;
    }
    e.preventDefault();
    const closeChar = AUTO_PAIRS[e.key];
    elEditor.value = elEditor.value.substring(0, start) + e.key + closeChar + elEditor.value.substring(start);
    elEditor.selectionStart = elEditor.selectionEnd = start + 1;
    state.drafts[currentQuestId] = elEditor.value;
    saveState();
  }
});

// โหมดสอบจับเวลา (ซ่อนคำใบ้และเฉลย)
let examMode = false;
let examSeconds = 0;
let examTimer = null;
const elBtnExam = document.getElementById("btnExamMode");
const elTimerPill = document.getElementById("timerPill");
const elTimerText = document.getElementById("timerText");
const elBtnHint = document.getElementById("btnHint");
const elBtnSolution = document.getElementById("btnSolution");

elBtnExam.addEventListener("click", () => {
  examMode = !examMode;
  if (examMode) {
    elBtnExam.textContent = "⏱️ โหมดสอบ: เปิด (กำลังจับเวลา)";
    elBtnExam.classList.add("btn-exam-on");
    elTimerPill.classList.remove("hidden");
    elBtnHint.classList.add("hidden");
    elBtnSolution.classList.add("hidden");
    elHintBox.classList.add("hidden");
    elSolutionBox.classList.add("hidden");
    examSeconds = 0;
    elTimerText.textContent = "00:00";
    clearInterval(examTimer);
    examTimer = setInterval(() => {
      examSeconds++;
      const m = String(Math.floor(examSeconds / 60)).padStart(2, "0");
      const s = String(examSeconds % 60).padStart(2, "0");
      elTimerText.textContent = `${m}:${s}`;
    }, 1000);
  } else {
    elBtnExam.textContent = "⏱️ โหมดสอบ: ปิด";
    elBtnExam.classList.remove("btn-exam-on");
    elTimerPill.classList.add("hidden");
    elBtnHint.classList.remove("hidden");
    elBtnSolution.classList.remove("hidden");
    clearInterval(examTimer);
  }
});

// Start!
selectQuest(currentQuestId);

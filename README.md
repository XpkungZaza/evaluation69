# ระบบประเมินบุคลากรด้วยเทคโนโลยีสารสนเทศสมัยใหม่ (PES - Completed Version)

โปรเจกต์ตัวอย่างฉบับสมบูรณ์สำหรับอ้างอิงในการแข่งขันทักษะวิชาชีพ (รายการที่ 57) โครงสร้างแบ่งเป็น **Dashboard** และ **Evaluation** สำหรับทั้ง 3 บทบาท:
1. **งานบุคลากร (HR / `admin`)**: `/hr` และ `/hr/evaluation`
2. **ผู้รับการประเมิน (User / `evaluatee`)**: `/me` และ `/me/user`
3. **กรรมการผู้ประเมิน (Evaluator / `evaluator`)**: `/admin` และ `/admin/evaluation`

---

## ส่วนที่ 4: การออกแบบ RESTful API Service และพารามิเตอร์ (ข้อ 4.1 – 4.5 และ 6.9 – 6.10)

### 1. รายชื่อ Endpoint ตามหลัก RESTful (GET, POST, PUT, DELETE)

| กลุ่มงาน | Method | Endpoint | คำอธิบาย | Parameters (`query`/`path`/`body`) |
|---|---|---|---|---|
| **Auth** | `POST` | `/api/auth/login` | เข้าสู่ระบบและรับ JWT Token | `body`: `{ email, password }` |
| **Users** | `GET` | `/api/users` | ดึงรายชื่อผู้ใช้งานทั้งหมด | `header`: `Authorization: Bearer <token>` |
| **Users** | `POST` | `/api/users` | เพิ่มผู้ใช้งานใหม่ (HR) | `body`: `{ name_th, email, password, role }` |
| **Users** | `PUT` | `/api/users/:id` | แก้ไขข้อมูลผู้ใช้ | `path`: `id`, `body`: `{ name_th, email, role }` |
| **Users** | `DELETE` | `/api/users/:id` | ลบผู้ใช้งาน | `path`: `id` |
| **HR** | `GET` | `/api/hr/dashboard` | ดึงสถิติ สถานะกรรมการ ร้อยละ และสรุปผล | `header`: `Bearer <token>` |
| **HR** | `POST` | `/api/hr/periods` | กำหนดช่วงเวลาเปิด–ปิดการประเมิน | `body`: `{ code, name_th, start_date, end_date }` |
| **HR** | `POST` | `/api/hr/topics` | เพิ่มหัวข้อการประเมิน | `body`: `{ title_th, weight }` |
| **HR** | `POST` | `/api/hr/indicators` | เพิ่มตัวชี้วัดและรูปแบบ (`yes_no`/`score_1_4`) | `body`: `{ topic_id, name_th, type, weight, evidence_note }` |
| **HR** | `POST` | `/api/hr/users/:id/reset-password` | คืนค่ารหัสผ่าน (Reset Password) | `path`: `id`, `body`: `{ new_password }` |
| **HR** | `POST` | `/api/hr/assignments` | มอบหมายกรรมการและบทบาท | `body`: `{ period_id, evaluator_id, evaluatee_id, role_type }` |
| **HR** | `GET` | `/api/hr/reports/:evaluateeId` | รายงานผลการประเมินรายบุคคล | `path`: `evaluateeId` |
| **HR** | `GET` | `/api/hr/backup` | สำรองข้อมูลเป็นไฟล์ JSON | `header`: `Bearer <token>` |
| **HR** | `POST` | `/api/hr/restore` | กู้คืนข้อมูลจากไฟล์ Backup JSON | `body`: `{ data }` |
| **Evaluatee** | `GET` | `/api/evaluatee/overview` | ดูความก้าวหน้า ตัวชี้วัด และความเห็นกรรมการ | `header`: `Bearer <token>` |
| **Evaluatee** | `POST` | `/api/evaluatee/change-password` | เปลี่ยนรหัสผ่านครั้งแรก | `body`: `{ new_password }` |
| **Evaluatee** | `POST` | `/api/evaluatee/evidence` | เพิ่มรายละเอียดและอัปโหลดไฟล์/URL หลักฐาน | `multipart/form-data`: `indicator_id, title, detail, evidence_url, file` |
| **Evaluatee** | `POST` | `/api/evaluatee/self-eval` | บันทึก/แก้ไขคะแนนประเมินตนเอง | `body`: `{ indicator_id, self_score, self_yes_no, self_note }` |
| **Evaluator** | `GET` | `/api/evaluator/assignments` | ดึงรายชื่อผู้รับการประเมินที่ได้รับมอบหมาย | `header`: `Bearer <token>` |
| **Evaluator** | `GET` | `/api/evaluator/assignments/:assignmentId` | ดูหลักฐานและคะแนนประเมินตนเอง | `path`: `assignmentId` |
| **Evaluator** | `POST` | `/api/evaluator/assignments/:assignmentId/draft` | บันทึก/แก้ไขร่างคะแนนและความเห็นสรุป | `path`: `assignmentId`, `body`: `{ scores, overall_comment }` |
| **Evaluator** | `POST` | `/api/evaluator/assignments/:assignmentId/signature` | แนบไฟล์รูปลายเซ็นกรรมการ | `path`: `assignmentId`, `multipart/form-data`: `file` |
| **Evaluator** | `POST` | `/api/evaluator/assignments/:assignmentId/submit` | ยืนยันและส่งผลการประเมิน | `path`: `assignmentId` |

---

### 2. ตัวอย่างรูปแบบ Response Body และ HTTP Status Code (ข้อ 4.3)

**200 OK (เข้าสู่ระบบสำเร็จ — `POST /api/auth/login`)**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "ผู้ดูแลระบบ",
    "email": "admin@ccollege.ac.th",
    "role": "admin",
    "must_change_password": false
  }
}
```

**201 Created (เพิ่มหัวข้อการประเมินสำเร็จ — `POST /api/hr/topics`)**
```json
{
  "success": true,
  "message": "เพิ่มหัวข้อการประเมินสำเร็จ",
  "data": {
    "id": 5,
    "code": "TOP-1700000000",
    "title_th": "ด้านการจัดการเรียนรู้",
    "weight": 25
  }
}
```

---

### 3. ตัวอย่างการจัดการ Error Response (ข้อ 4.4)

- **400 Bad Request** — ข้อมูลที่ส่งมาไม่ครบหรือไม่ถูกต้อง
```json
{
  "success": false,
  "message": "กรุณาระบุชื่อหัวข้อการประเมิน"
}
```
- **401 Unauthorized** — ไม่มี Token หรือ Token หมดอายุ/รหัสผ่านผิด
```json
{
  "success": false,
  "message": "Missing token"
}
```
- **403 Forbidden** — ไม่มีสิทธิ์เข้าถึง (เช่น ผู้รับการประเมินพยายามเรียก API ของ HR)
```json
{
  "success": false,
  "message": "Forbidden"
}
```
- **404 Not Found** — ไม่พบข้อมูลหรือเส้นทาง API ที่เรียก
```json
{
  "success": false,
  "message": "ไม่พบหน้านี้"
}
```

---

### 4. แนวทางด้านความปลอดภัยของ API (ข้อ 4.5)
- ใช้ **JWT (JSON Web Token)** พร้อมการลงนามด้วย `JWT_SECRET` สำหรับยืนยันตัวตนทุกคำขอผ่าน Header `Authorization: Bearer <token>`
- เข้ารหัสรหัสผ่านด้วย **bcrypt** (`password_hash`) และคัดกรองไม่ส่ง `password_hash` กลับไปฝั่ง Client
- ตรวจสอบสิทธิ์ตามบทบาท (**RBAC** via `middlewares/auth.js`) แยก `admin` (HR), `evaluator` (กรรมการ), และ `evaluatee` (ผู้รับการประเมิน)

---

## วิธีรันระบบ
```bash
docker compose up -d --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:7000`
- API Docs (Swagger): `http://localhost:7000/docs`
- phpMyAdmin: `http://localhost:8080`

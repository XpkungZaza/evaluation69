/**
 * routes/evaluator.routes.js
 * =====================================================================
 * เส้นทาง API สำหรับ กรรมการผู้ประเมิน (evaluator)
 * ป้องกันด้วย auth('evaluator') เพื่อความปลอดภัย
 * =====================================================================
 */
const router = require("express").Router();
const auth = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const ctrl = require("../controllers/evaluator.controller");

// รายชื่อผู้รับการประเมินที่ต้องประเมิน (5.3.1)
router.get("/assignments", auth("evaluator"), ctrl.listAssigned);

// รายละเอียดตัวชี้วัด หลักฐาน และคะแนนประเมินตนเองของคนนั้น (5.3.2, 5.3.3, 5.3.6)
router.get("/assignments/:assignmentId", auth("evaluator"), ctrl.getEvaluateeDetail);

// บันทึกร่าง/แก้ไขคะแนนและความคิดเห็นสรุป (5.3.4, 5.3.5, 5.3.8)
router.post("/assignments/:assignmentId/draft", auth("evaluator"), ctrl.saveDraft);

// แนบลายเซ็นกรรมการ (5.3.7, 5.3.9)
router.post("/assignments/:assignmentId/signature", auth("evaluator"), upload.single("file"), ctrl.uploadSignature);

// ยืนยันและส่งผลการประเมิน (5.3.10)
router.post("/assignments/:assignmentId/submit", auth("evaluator"), ctrl.submitEvaluation);

module.exports = router;

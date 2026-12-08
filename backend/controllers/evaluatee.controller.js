/**
 * controllers/evaluatee.controller.js
 * =====================================================================
 * จัดการระบบส่วนของ ผู้รับการประเมิน (User / evaluatee) ตามเกณฑ์ข้อ 5.2
 * - 5.2.1 บังคับเปลี่ยนรหัสผ่านเมื่อเข้าใช้งานครั้งแรก
 * - 5.2.2 แก้ไขข้อมูลส่วนตัวเบื้องต้น
 * - 5.2.3 เพิ่มรายละเอียดประกอบการประเมินได้มากกว่า 1 รายการต่อตัวชี้วัด
 * - 5.2.4 แนบหลักฐานประกอบการประเมิน (PDF, รูปภาพ, หรือ URL)
 * - 5.2.5 - 5.2.6 กรอกและแก้ไขคะแนนการประเมินตนเอง
 * - 5.2.7 ดูความก้าวหน้าแต่ละตัวชี้วัด
 * - 5.2.9 ดูความคิดเห็นของกรรมการที่ประเมินตนเอง
 * =====================================================================
 */

const db = require("../db/knex");
const bcrypt = require("bcrypt");
const path = require("path");

// ดึงรอบการประเมินที่เปิดใช้งานอยู่ล่าสุด
async function getActivePeriod() {
  return db("evaluation_periods").where({ is_active: 1 }).orderBy("id", "desc").first();
}

// =====================================================================
// 5.2.1 เปลี่ยนรหัสผ่านครั้งแรก + 5.2.2 ดู/แก้ไขข้อมูลส่วนตัว
// =====================================================================
exports.getProfile = async (req, res, next) => {
  try {
    const user = await db("users")
      .select("id", "name_th", "email", "role", "must_change_password", "created_at")
      .where({ id: req.user.id })
      .first();
    res.json({ success: true, data: user });
  } catch (e) { next(e); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name_th, email } = req.body || {};
    if (!name_th || !email) {
      return res.status(400).json({ success: false, message: "กรุณากรอกชื่อและอีเมลให้ครบ" });
    }
    const dup = await db("users").where({ email }).andWhereNot({ id: req.user.id }).first();
    if (dup) return res.status(409).json({ success: false, message: "อีเมลนี้ถูกใช้งานแล้ว" });

    await db("users").where({ id: req.user.id }).update({ name_th, email });
    const updated = await db("users")
      .select("id", "name_th", "email", "role", "must_change_password")
      .where({ id: req.user.id })
      .first();
    res.json({ success: true, message: "บันทึกข้อมูลส่วนตัวสำเร็จ", data: updated });
  } catch (e) { next(e); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { new_password } = req.body || {};
    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ success: false, message: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร" });
    }
    const password_hash = await bcrypt.hash(new_password, 10);
    await db("users")
      .where({ id: req.user.id })
      .update({ password_hash, must_change_password: 0 });
    res.json({ success: true, message: "เปลี่ยนรหัสผ่านสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.2.7 ดูความก้าวหน้า + รายการตัวชี้วัด + รายละเอียดที่แนบ + ความเห็นกรรมการ (5.2.9)
// =====================================================================
exports.getOverview = async (req, res, next) => {
  try {
    const period = await getActivePeriod();
    if (!period) {
      return res.json({ success: true, data: { period: null, indicators: [], committeeComments: [] } });
    }

    const indicators = await db("indicators as i")
      .join("evaluation_topics as t", "t.id", "i.topic_id")
      .where("i.active", 1)
      .select(
        "i.id",
        "i.topic_id",
        "t.title_th as topic_title",
        "i.code",
        "i.name_th",
        "i.description",
        "i.type",
        "i.weight",
        "i.evidence_note"
      )
      .orderBy("i.topic_id", "asc")
      .orderBy("i.id", "asc");

    // รายการรายละเอียด/หลักฐานที่ผู้รับการประเมินเพิ่มไว้ (ข้อ 5.2.3, 5.2.4)
    const evidenceItems = await db("self_evidence_items")
      .where({ period_id: period.id, evaluatee_id: req.user.id })
      .orderBy("id", "asc");

    // คะแนนประเมินตนเอง (ข้อ 5.2.5, 5.2.6)
    const selfEvals = await db("self_evaluations")
      .where({ period_id: period.id, evaluatee_id: req.user.id });

    // คะแนนและความเห็นจากกรรมการผู้ประเมิน (ข้อ 5.2.9)
    const committeeResults = await db("evaluation_results as r")
      .join("users as evalr", "evalr.id", "r.evaluator_id")
      .where({ "r.period_id": period.id, "r.evaluatee_id": req.user.id })
      .select("r.indicator_id", "evalr.name_th as evaluator_name", "r.score", "r.value_yes_no", "r.notes", "r.status");

    const committeeComments = await db("assignments as a")
      .join("users as evalr", "evalr.id", "a.evaluator_id")
      .where({ "a.period_id": period.id, "a.evaluatee_id": req.user.id })
      .select("evalr.name_th as evaluator_name", "a.role_type", "a.overall_comment", "a.eval_status", "a.submitted_at");

    // รวมข้อมูลเข้ากับแต่ละตัวชี้วัด
    const merged = indicators.map((ind) => {
      const items = evidenceItems.filter((x) => x.indicator_id === ind.id);
      const self = selfEvals.find((x) => x.indicator_id === ind.id) || null;
      const evalResults = committeeResults.filter((x) => x.indicator_id === ind.id);
      return {
        ...ind,
        evidence_items: items,
        self_eval: self,
        committee_results: evalResults,
        is_completed: items.length > 0 && self != null,
      };
    });

    res.json({
      success: true,
      data: {
        period,
        indicators: merged,
        committeeComments,
      },
    });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.2.3 & 5.2.4 เพิ่ม/ลบรายละเอียดประกอบการประเมิน + แนบไฟล์ (PDF/รูป) หรือ URL
// =====================================================================
exports.addEvidenceItem = async (req, res, next) => {
  try {
    const period = await getActivePeriod();
    if (!period) return res.status(400).json({ success: false, message: "ยังไม่มีรอบการประเมินที่เปิดใช้งาน" });

    const { indicator_id, title, detail = "", evidence_url = "" } = req.body || {};
    if (!indicator_id || !title) {
      return res.status(400).json({ success: false, message: "กรุณาระบุตัวชี้วัดและหัวข้อรายละเอียด" });
    }

    let file_name = null;
    let file_path = null;
    if (req.file) {
      file_name = req.file.originalname;
      const uploadsRoot = path.join(__dirname, "..", "uploads");
      const rel = path.relative(uploadsRoot, req.file.path).replace(/\\/g, "/");
      file_path = `/uploads/${rel}`;
    }

    const [id] = await db("self_evidence_items").insert({
      period_id: period.id,
      evaluatee_id: req.user.id,
      indicator_id,
      title,
      detail,
      evidence_url: evidence_url || null,
      file_name,
      file_path,
    });

    const created = await db("self_evidence_items").where({ id }).first();
    res.status(201).json({ success: true, message: "เพิ่มรายละเอียดและหลักฐานสำเร็จ", data: created });
  } catch (e) { next(e); }
};

exports.deleteEvidenceItem = async (req, res, next) => {
  try {
    const deleted = await db("self_evidence_items")
      .where({ id: req.params.id, evaluatee_id: req.user.id })
      .del();
    if (!deleted) return res.status(404).json({ success: false, message: "ไม่พบรายการ" });
    res.json({ success: true, message: "ลบรายการสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.2.5 & 5.2.6 บันทึก/แก้ไขคะแนนการประเมินตนเองในแต่ละตัวชี้วัด
// =====================================================================
exports.saveSelfEvaluation = async (req, res, next) => {
  try {
    const period = await getActivePeriod();
    if (!period) return res.status(400).json({ success: false, message: "ยังไม่มีรอบการประเมินที่เปิดใช้งาน" });

    const { indicator_id, self_score = null, self_yes_no = null, self_note = "" } = req.body || {};
    if (!indicator_id) {
      return res.status(400).json({ success: false, message: "กรุณาระบุตัวชี้วัด" });
    }

    const existing = await db("self_evaluations")
      .where({ period_id: period.id, evaluatee_id: req.user.id, indicator_id })
      .first();

    if (existing) {
      await db("self_evaluations")
        .where({ id: existing.id })
        .update({ self_score, self_yes_no, self_note });
    } else {
      await db("self_evaluations").insert({
        period_id: period.id,
        evaluatee_id: req.user.id,
        indicator_id,
        self_score,
        self_yes_no,
        self_note,
      });
    }

    const saved = await db("self_evaluations")
      .where({ period_id: period.id, evaluatee_id: req.user.id, indicator_id })
      .first();
    res.json({ success: true, message: "บันทึกคะแนนประเมินตนเองสำเร็จ", data: saved });
  } catch (e) { next(e); }
};

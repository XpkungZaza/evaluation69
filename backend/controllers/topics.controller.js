const db = require("../db/knex");

// 1. ดึงข้อมูลหัวข้อทั้งหมด
exports.list = async (req, res, next) => {
  try {
    const items = await db("evaluation_topics").select("*").orderBy("id", "desc");
    res.json({ success: true, items });
  } catch (e) { next(e); }
};

// 2. เพิ่มหัวข้อใหม่
exports.create = async (req, res, next) => {
  try {
    const { title_th, weight } = req.body;
    const [id] = await db("evaluation_topics").insert({
      code: "TOP-" + Date.now(),
      title_th,
      weight
    });
    res.status(201).json({ success: true, id });
  } catch (e) { next(e); }
};

// 3. ลบหัวข้อ
exports.remove = async (req, res, next) => {
  try {
    await db("evaluation_topics").where({ id: req.params.id }).del();
    res.json({ success: true });
  } catch (e) { next(e); }
};
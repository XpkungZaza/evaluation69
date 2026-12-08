const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const dotenv = require("dotenv");
const attachmentsApi = require("./routes/attachments");   // << เพิ่มบรรทัดนี้
// Swagger
const swaggerUi = require("swagger-ui-express");
const fs = require("fs");

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*' }));
// app.use(cors());
app.use(express.urlencoded({ extended: true }));  // ใส่คู่กับ express.json()
app.use(express.json());
app.use(morgan("dev"));
app.get('/oak',function(req,res){ 
  console.log("req=",req.query)
    res.send({
      status: 'Hello World oak!',
      data: req.query
      })
});
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/public", express.static(path.join(__dirname, "public")));

// Health
//http://localhost:7000/health
app.get("/health", (req, res) => {
  res.json({ service: "okoak", time: new Date().toISOString() });
});

// ให้ /openapi.json ส่งไฟล์จริงแบบ no-store เพื่อไม่ให้แคช
app.get("/openapi.json", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(__dirname, "openapi.json"));
});

// ให้ Swagger UI ไปดึงสเปกจาก URL ด้านบน (สดใหม่เสมอ)
app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(null, {
    swaggerOptions: { url: "/openapi.json" },
  })
);
const userRoutes = require("./routes/users.routes");
const authRoutes = require("./routes/auth.routes");
const uploadRoutes = require("./routes/upload.routes");

// http://localhost:7000/api/auth/login
// app.use('/api/auth', require('./routes/auth.routes'));
app.use("/api/auth", authRoutes);
// http://localhost:7000/api/users
app.use("/api/users", userRoutes);
// http://localhost:7000/api/upload
app.use("/api/upload", uploadRoutes);
// จะได้ /api/periods/active, /api/indicators, ...

// << เส้นทางสำหรับ Period/Indicator/EvidenceType และ POST /attachments
app.use("/api", attachmentsApi);           // จะได้ /api/periods/active, /api/indicators, ...

// =====================================================================
// ส่วนที่เพิ่มตาม Roadmap (เขียนใน app.js ไฟล์เดียว + Global makeCrud)
// =====================================================================
const db = require("./db/knex");

// 1) Custom POST Routes ที่ต้องตรวจ Validation (400) และ FK ก่อน makeCrud
app.post("/api/topics", async (req, res) => {
  try {
    const { code, title_th, weight } = req.body || {};
    if (!title_th) return res.status(400).json({ success: false, message: "กรุณากรอกชื่อหัวข้อ" });
    await db("evaluation_topics").insert({
      code: code || "TOP-" + Date.now().toString().slice(-4),
      title_th,
      weight: weight || 0.25,
    });
    res.status(201).json({ success: true, message: "เพิ่มหัวข้อสำเร็จ" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/periods", async (req, res) => {
  try {
    const { name_th, start_date, end_date, is_active } = req.body || {};
    if (!name_th || !start_date || !end_date) {
      return res.status(400).json({ success: false, message: "กรุณากรอกชื่อรอบและวันเริ่ม-สิ้นสุด" });
    }
    await db("evaluation_periods").insert({
      code: "P-" + Date.now().toString().slice(-4),
      name_th,
      buddhist_year: 2569,
      start_date,
      end_date,
      is_active: is_active ?? 1,
    });
    res.status(201).json({ success: true, message: "บันทึกรอบประเมินสำเร็จ" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/my-indicators", async (req, res) => {
  try {
    const { topic_id, name_th, description, type, weight } = req.body || {};
    if (!name_th) return res.status(400).json({ success: false, message: "กรุณากรอกชื่อตัวชี้วัด" });
    const topicRow = topic_id
      ? await db("evaluation_topics").where({ id: topic_id }).first()
      : await db("evaluation_topics").first();
    const realTopicId = topicRow ? topicRow.id : (await db("evaluation_topics").first())?.id;
    if (!realTopicId) {
      return res.status(400).json({ success: false, message: "ยังไม่มีหัวข้อการประเมิน กรุณาเพิ่มหัวข้อก่อน" });
    }
    await db("indicators").insert({
      topic_id: realTopicId,
      code: "IND-" + Date.now().toString().slice(-4),
      name_th,
      description: description || "",
      type: type || "score_1_4",
      weight: weight || 1.0,
    });
    res.status(201).json({ success: true, message: "เพิ่มตัวชี้วัดสำเร็จ" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/api/assignments", async (req, res) => {
  try {
    const data = await db("assignments as a")
      .join("users as er", "er.id", "a.evaluator_id")
      .join("users as ee", "ee.id", "a.evaluatee_id")
      .select("a.id", "er.name_th as evaluator_name", "ee.name_th as evaluatee_name")
      .orderBy("a.id", "desc");
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/assignments", async (req, res) => {
  try {
    const { period_id, evaluator_id, evaluatee_id } = req.body || {};
    if (!evaluator_id || !evaluatee_id) {
      return res.status(400).json({ success: false, message: "เลือกกรรมการและผู้รับการประเมินให้ครบ" });
    }
    const per = period_id
      ? await db("evaluation_periods").where({ id: period_id }).first()
      : await db("evaluation_periods").orderBy("id", "desc").first();
    if (!per) return res.status(400).json({ success: false, message: "ยังไม่มีรอบการประเมิน" });
    const dup = await db("assignments").where({ period_id: per.id, evaluator_id, evaluatee_id }).first();
    if (dup) return res.status(400).json({ success: false, message: "คู่นี้ถูกมอบหมายไว้แล้ว" });
    await db("assignments").insert({ period_id: per.id, evaluator_id, evaluatee_id });
    res.status(201).json({ success: true, message: "มอบหมายสำเร็จ" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/results", async (req, res) => {
  try {
    const { indicator_id, score, notes, status } = req.body || {};
    const numScore = Number(score);
    if (!numScore || numScore < 1 || numScore > 4) {
      return res.status(400).json({ success: false, message: "คะแนนต้องอยู่ระหว่าง 1 ถึง 4 เท่านั้น" });
    }
    const period = await db("evaluation_periods").orderBy("id", "desc").first();
    const evaluatee = (await db("users").where({ role: "evaluatee" }).first()) || (await db("users").first());
    const evaluator = (await db("users").where({ role: "evaluator" }).first()) || (await db("users").first());
    const indicator = indicator_id
      ? await db("indicators").where({ id: indicator_id }).first()
      : await db("indicators").first();
    if (!period || !evaluatee || !evaluator || !indicator) {
      return res.status(400).json({ success: false, message: "ข้อมูลตั้งต้นใน DB ยังไม่ครบ" });
    }
    await db("evaluation_results").insert({
      period_id: period.id,
      evaluatee_id: evaluatee.id,
      evaluator_id: evaluator.id,
      topic_id: indicator.topic_id,
      indicator_id: indicator.id,
      score: numScore,
      notes: notes || "",
      status: status === "draft" ? "draft" : "submitted",
    });
    res.status(201).json({ success: true, message: "บันทึกผลการประเมินสำเร็จ" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2) Dashboard, Monitor, Download, Backup/Restore
app.get("/api/dashboard", async (req, res) => {
  try {
    const [u] = await db("users").count("id as total");
    const [i] = await db("indicators").count("id as total");
    const [r] = await db("evaluation_results").count("id as total");
    res.json({ success: true, data: { users: u.total, indicators: i.total, results: r.total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/api/admin/monitor", async (req, res) => {
  try {
    const results = await db("evaluation_results as r")
      .leftJoin("users as ee", "ee.id", "r.evaluatee_id")
      .leftJoin("users as er", "er.id", "r.evaluator_id")
      .leftJoin("indicators as ind", "ind.id", "r.indicator_id")
      .select(
        "r.id", "r.score", "r.status", "r.notes",
        "ee.name_th as evaluatee_name",
        "er.name_th as evaluator_name",
        "ind.name_th as indicator_name"
      )
      .orderBy("r.id", "desc");
    const [cnt] = await db("indicators").count("id as total");
    res.json({ success: true, totalIndicators: cnt.total, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/api/files", async (req, res) => {
  try {
    const files = await db("attachments").select("id", "file_name", "storage_path").orderBy("id", "desc");
    res.json({ success: true, data: files });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/api/download/:id", async (req, res) => {
  try {
    const row = await db("attachments").where({ id: req.params.id }).first();
    if (!row) return res.status(404).json({ success: false, message: "ไม่พบไฟล์" });
    res.download(path.join(__dirname, "uploads", row.storage_path), row.file_name);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/api/backup", async (req, res) => {
  try {
    const results = await db("evaluation_results").select("*");
    res.setHeader("Content-Disposition", "attachment; filename=backup.json");
    res.json(results);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/restore", async (req, res) => {
  try {
    const rows = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ success: false, message: "ไฟล์สำรองข้อมูลไม่ถูกต้อง" });
    }
    await db("evaluation_results").insert(rows).onConflict("id").ignore();
    res.json({ success: true, message: `กู้คืนข้อมูลสำเร็จ ${rows.length} รายการ` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3) Global CRUD Function (1 บรรทัด = GET/POST/PUT/:id/DELETE/:id)
function makeCrud(url, table) {
  app.get(url, async (req, res) => {
    try {
      const data = await db(table).select("*").orderBy("id", "desc");
      res.json({ success: true, data });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  });
  app.post(url, async (req, res) => {
    try {
      await db(table).insert(req.body);
      res.status(201).json({ success: true, message: "บันทึกสำเร็จ" });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  });
  app.put(`${url}/:id`, async (req, res) => {
    try {
      const affected = await db(table).where({ id: req.params.id }).update(req.body);
      if (!affected) return res.status(404).json({ success: false, message: "ไม่พบข้อมูล" });
      res.json({ success: true, message: "แก้ไขสำเร็จ" });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  });
  app.delete(`${url}/:id`, async (req, res) => {
    try {
      const affected = await db(table).where({ id: req.params.id }).del();
      if (!affected) return res.status(404).json({ success: false, message: "ไม่พบข้อมูล" });
      res.json({ success: true, message: "ลบสำเร็จ" });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  });
}

makeCrud("/api/topics", "evaluation_topics");
makeCrud("/api/periods", "evaluation_periods");
makeCrud("/api/my-indicators", "indicators");
makeCrud("/api/assignments", "assignments");
makeCrud("/api/results", "evaluation_results");


app.use((req, res, next) => {
  res.status(404).json({ success: false, message: "ไม่พบหน้านี้" });
});

// Error handler
const error = require("./middlewares/error");
app.use(error);
// console.log(module);// Debug: log the module object to see its properties

module.exports = app;

const router = require('express').Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/periods.controller');
router.get('/',  auth('admin', 'evaluator', 'evaluatee'), ctrl.list);
router.post('/', auth('admin'), ctrl.create);
module.exports = router;
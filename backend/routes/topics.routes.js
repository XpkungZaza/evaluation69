const router = require('express').Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/topics.controller');

router.get('/',       auth('admin','evaluator','evaluatee'), ctrl.list);
router.post('/',      auth('admin'), ctrl.create);
router.delete('/:id', auth('admin'), ctrl.remove);
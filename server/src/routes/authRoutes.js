const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { registerValidation, loginValidation } = require('../validators/authValidators');

const router = express.Router();

router.post('/register', registerValidation, validateMiddleware, authController.register);
router.post('/login', loginValidation, validateMiddleware, authController.login);
router.get('/me', authMiddleware, authController.getCurrentUser);

module.exports = router;

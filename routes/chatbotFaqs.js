const express = require("express");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const {
  getChatbotFaqs,
  getAdminChatbotFaqs,
  createChatbotFaq,
  updateChatbotFaq,
  deleteChatbotFaq,
} = require("../controllers/chatbotFaqsController");

const router = express.Router();

router.get("/", getChatbotFaqs);
router.get("/admin/all", authMiddleware, getAdminChatbotFaqs);
router.post("/", authMiddleware, requireAdminOrModerator, createChatbotFaq);
router.put("/:id", authMiddleware, requireAdminOrModerator, updateChatbotFaq);
router.delete("/:id", authMiddleware, adminMiddleware, deleteChatbotFaq);

module.exports = router;

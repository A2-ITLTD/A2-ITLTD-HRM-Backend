const ChatbotFaq = require("../models/ChatbotFaq");

const getChatbotFaqs = async (req, res) => {
  try {
    const faqs = await ChatbotFaq.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return res.json({ success: true, faqs });
  } catch (error) {
    console.error("Error listing chatbot FAQs:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to load chatbot FAQs" });
  }
};

const getAdminChatbotFaqs = async (req, res) => {
  try {
    const faqs = await ChatbotFaq.find().sort({ order: 1, createdAt: 1 }).lean();
    return res.json({ success: true, faqs });
  } catch (error) {
    console.error("Error listing chatbot FAQs:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to load chatbot FAQs" });
  }
};

const createChatbotFaq = async (req, res) => {
  try {
    const { question, answer, order, isActive } = req.body;
    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        error: "Question and answer are required",
      });
    }

    const faq = await ChatbotFaq.create({
      question: String(question).trim(),
      answer: String(answer).trim(),
      order: order === undefined ? 0 : Number(order) || 0,
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    return res.status(201).json({ success: true, faq });
  } catch (error) {
    console.error("Error creating chatbot FAQ:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to create chatbot FAQ" });
  }
};

const updateChatbotFaq = async (req, res) => {
  try {
    const faq = await ChatbotFaq.findById(req.params.id);
    if (!faq) {
      return res.status(404).json({ success: false, error: "FAQ not found" });
    }

    const { question, answer, order, isActive } = req.body;
    if (question !== undefined) faq.question = String(question).trim();
    if (answer !== undefined) faq.answer = String(answer).trim();
    if (order !== undefined) faq.order = Number(order) || 0;
    if (isActive !== undefined) faq.isActive = Boolean(isActive);

    await faq.save();
    return res.json({ success: true, faq });
  } catch (error) {
    console.error("Error updating chatbot FAQ:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to update chatbot FAQ" });
  }
};

const deleteChatbotFaq = async (req, res) => {
  try {
    const faq = await ChatbotFaq.findByIdAndDelete(req.params.id);
    if (!faq) {
      return res.status(404).json({ success: false, error: "FAQ not found" });
    }
    return res.json({ success: true });
  } catch (error) {
    console.error("Error deleting chatbot FAQ:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to delete chatbot FAQ" });
  }
};

module.exports = {
  getChatbotFaqs,
  getAdminChatbotFaqs,
  createChatbotFaq,
  updateChatbotFaq,
  deleteChatbotFaq,
};

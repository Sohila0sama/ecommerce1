const router = require("express").Router();
const c = require("../controllers/messages.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/", c.createMessage);
router.use(authenticate, authorize("admin"));
router.get("/", c.getMessages);
router.patch("/:id", c.updateMessage);
router.delete("/:id", c.softDeleteMessage);

module.exports = router;

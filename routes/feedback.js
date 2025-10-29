// backend/routes/feedback.js
const express = require("express");

module.exports = (transporter, db) => {
  const router = express.Router();

  // POST feedback
  router.post("/", async (req, res) => {
    try {
      const { name, email, subject, rating, message } = req.body;

      if (!name || !email || !subject || !rating || !message) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      // Save to DB
      const insertQuery = `
        INSERT INTO feedback (fullname, email, subject, rating, message, submitted_at)
        VALUES (?, ?, ?, ?, ?, NOW())
      `;
      await db.query(insertQuery, [name, email, subject, rating, message]);

      // Send email to admin
      const mailOptions = {
        from: `"Royal Shine Feedback" <${email}>`,
        to: "maniselvisrini@gmail.com", // Admin email
        subject: `New Feedback: ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif;">
            <h2 style="color:#6c63ff;">New Feedback Received</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Rating:</strong> ${"⭐".repeat(rating)} (${rating}/5)</p>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, "<br>")}</p>
            <hr/>
            <p style="font-size:12px;color:#888;">Sent on ${new Date().toLocaleString()}</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log("✅ Feedback email sent to admin");

      res.json({ success: true, message: "Feedback submitted successfully!" });
    } catch (error) {
      console.error("❌ Feedback submission error:", error);
      res.status(500).json({ success: false, message: "Failed to submit feedback. Please try again." });
    }
  });

  // GET all feedback (for admin)
  router.get("/", async (req, res) => {
    try {
      const [results] = await db.query("SELECT * FROM feedback ORDER BY submitted_at DESC");
      res.json({ success: true, feedback: results });
    } catch (error) {
      console.error("❌ Error fetching feedback:", error);
      res.status(500).json({ success: false, message: "Failed to fetch feedback" });
    }
  });

  return router;
};

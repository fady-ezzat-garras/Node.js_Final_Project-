const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, text }) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: "fadyezzat321@gmail.com",
      pass:"notf pgqw vgna cdit"
    },
  });

await transporter.sendMail({
  from: `"E-Commerce Support" <fadyezzat321@gmail.com>`,
  to,
  subject,
  text,
});
}

module.exports = sendEmail;

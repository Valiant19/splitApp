import Mailgen from "mailgen";

const sendEmail = async (options) => {
  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "SplitApp",
      link: process.env.CLIENT_URL,
    },
  });

  const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent);
  const emailHtml = mailGenerator.generate(options.mailgenContent);

  try {
    console.log("secret is:", JSON.stringify(process.env.MAIL_SECRET));
    
    const response = await fetch(process.env.MAIL_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        secret: process.env.MAIL_SECRET,
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHtml,
      }),
    });

    const result = await response.text();

    // the script replies "ok" only when the mail was sent
    if (result !== "ok") {
      throw new Error("Email not sent: " + result);
    }
  } catch (error) {
    console.error("email service failed", error);
    throw error;
  }
};

const emailVerificationMailgenContent = (username, verificationUrl) => {
  return {
    body: {
      name: username,
      intro: "Email Verification",
      action: {
        instructions: "To verify your email, please click here:",
        button: {
          color: "#22BC66", // Optional action button color
          text: "Confirm your account",
          link: verificationUrl,
        },
      },
      outro:
        "Need help, or have questions? Just reply to this email, we'd love to help.",
    },
  };
};

export { emailVerificationMailgenContent, sendEmail };
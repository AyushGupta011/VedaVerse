import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
export const sendResetSMS = async (phone, code) => {
  await axios.post(
    "https://www.fast2sms.com/dev/bulkV2",
    {
      route: "otp",
      variables_values: code,
      numbers: phone,
    },
    {
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        "Content-Type": "application/json",
      },
    }
  );
};
export const sendWelcomeSMS = async (phone, name) => {
  const message = `Welcome to VedaVerse, ${name}! We're thrilled to have you on board. Explore your personalized astrology insights today!`;
  await axios.post(
    "https://www.fast2sms.com/dev/bulkV2",
    {
      route: "v3",
      message: message,
      numbers: phone,
    },
    {
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        "Content-Type": "application/json",
      },
    }
  );
};
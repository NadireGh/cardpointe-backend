import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const {
  CARDPOINTE_API_URL,
  CARDPOINTE_USERNAME,
  CARDPOINTE_PASSWORD,
  CARDPOINTE_MID,
  PORT
} = process.env;

if (!CARDPOINTE_API_URL || !CARDPOINTE_USERNAME || !CARDPOINTE_PASSWORD || !CARDPOINTE_MID) {
  throw new Error("Missing CardPointe environment variables");
}

/**
 * POST /api/purchase
 * Body: { token: string, amount: number }
 */
app.post("/api/purchase", async (req, res) => {
  const { token, amount } = req.body;

  if (!token || !amount) {
    return res.status(400).json({ success: false, message: "Missing token or amount" });
  }

  try {
    const response = await axios.post(
      `${CARDPOINTE_API_URL}/auth`,
      {
        merchid: CARDPOINTE_MID,
        account: token,        // tokenized card
        amount: Math.round(amount * 100), // cents
        currency: "USD",
        capture: "y",
        orderid: `ORDER-${Date.now()}`
      },
      {
        auth: {
          username: CARDPOINTE_USERNAME,
          password: CARDPOINTE_PASSWORD
        }
      }
    );

    res.json({
      success: response.data.respstat === "A",
      cardpointeResponse: response.data
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error?.response?.data || error.message
    });
  }
});

app.listen(PORT || 3000, () => {
  console.log(`Backend running on port ${PORT}`);
});

import express from "express";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
const app = express();
app.use(express.json());
const EMAIL = "bhumika1555.be23@chitkara.edu.in";
const PORT = 3000;

app.get("/health", (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: EMAIL
    });
});

app.post("/bfhl", async (req, res) => {
    try {
        const body = req.body;
        if (!body || Object.keys(body).length !== 1) {
            return res.status(400).json({
                is_success: false,
                error: "Exactly one key required"
            });
        }
        const key = Object.keys(body)[0];
        const value = body[key];
        let data;
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const lcm = (a, b) => (a * b) / gcd(a, b); // FIXED

        switch (key) {
            case "fibonacci":
                if (!Number.isInteger(value) || value < 0) throw new Error("Invalid Fibonacci input");
                data = [];
                let a = 0, b = 1;
                for (let i = 0; i < value; i++) {
                    data.push(a);
                    [a, b] = [b, a + b];
                }
                break;
            case "prime":
                if (!Array.isArray(value)) throw new Error("Invalid Prime input");
                data = value.filter(n =>
                    n > 1 && [...Array(n - 2)].every((_, i) => n % (i + 2) !== 0)
                );
                break;
            case "lcm":
                if (!Array.isArray(value)) throw new Error("Invalid LCM input");
                data = value.reduce(lcm);
                break;
            case "hcf":
                if (!Array.isArray(value)) throw new Error("Invalid HCF input");
                data = value.reduce(gcd);
                break;
            case "AI":
                const aiRes = await axios.post(
                    "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent",
                    { contents: [{ parts: [{ text: value }] }] },
                    { params: { key: process.env.GEMINI_API_KEY } }
                );
                // Use the full response text, not just the first word
                data = aiRes.data.candidates[0].content.parts[0].text.trim();
                break;
            default:
                throw new Error("Invalid Key");
        }
        res.status(200).json({
            is_success: true,
            official_email: EMAIL,
            data
        });
    } catch (err) {
        res.status(422).json({
            is_success: false,
            error: err instanceof Error ? err.message : err.toString()
        });
    }
});

app.listen(PORT, () => {
    console.log('Server running on port 3000');
});
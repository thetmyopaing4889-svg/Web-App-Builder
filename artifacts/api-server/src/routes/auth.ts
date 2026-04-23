import { Router, type IRouter } from "express";
import { LoginBody, LoginResponse, LogoutResponse, GetMeResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const appPassword = process.env.APP_PASSWORD;
  if (!appPassword) {
    res.status(500).json({ error: "APP_PASSWORD not configured" });
    return;
  }

  if (parsed.data.password !== appPassword) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  (req.session as Record<string, unknown>).authenticated = true;
  res.json(LoginResponse.parse({ success: true, message: "Logged in" }));
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  req.session = null;
  res.json(LogoutResponse.parse({ message: "Logged out" }));
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const authenticated = !!(req.session as Record<string, unknown>)?.authenticated;
  res.json(GetMeResponse.parse({ authenticated }));
});

export default router;

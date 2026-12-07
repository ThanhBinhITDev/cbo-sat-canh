type TurnstileVerifyResponse = {
  success: boolean;
  "error-codes"?: string[];
};

export type TurnstileVerification = {
  success: boolean;
  errorCodes: string[];
};

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(
  token: string,
  remoteIp: string,
): Promise<TurnstileVerification> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return { success: false, errorCodes: ["missing-secret"] };

  const form = new URLSearchParams({
    secret,
    response: token,
  });
  if (remoteIp && remoteIp !== "unknown") form.set("remoteip", remoteIp);

  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body: form,
      cache: "no-store",
    });
    if (!response.ok) {
      return { success: false, errorCodes: [`http-${response.status}`] };
    }
    const data = (await response.json()) as TurnstileVerifyResponse;
    return { success: data.success === true, errorCodes: data["error-codes"] ?? [] };
  } catch {
    return { success: false, errorCodes: ["verify-failed"] };
  }
}

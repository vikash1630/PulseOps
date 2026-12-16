import crypto from "crypto";

export const generateWebhookSecret = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashWebhookSecret = (secret) => {
  return crypto
    .createHash("sha256")
    .update(secret)
    .digest("hex");
};
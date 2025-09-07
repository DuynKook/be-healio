export const vnpayConfig = {
  vnp_Url: process.env.VNP_URL!,
  vnp_TmnCode: process.env.VNP_TMN_CODE!,
  vnp_HashSecret: process.env.VNP_HASH_SECRET!,
  vnp_ReturnUrl: process.env.VNP_RETURN_URL!,
};

export const momoConfig = {
  partnerCode: process.env.MOMO_PARTNER_CODE,
  accessKey: process.env.MOMO_ACCESS_KEY,
  secretKey: process.env.MOMO_SECRET_KEY,
  endpoint: process.env.MOMO_ENDPOINT,
  redirectUrl: process.env.MOMO_REDIRECT_URL,
  ipnUrl: process.env.MOMO_IPN_URL,
  requestType: process.env.MOMO_REQUEST_TYPE,                   // Loại request MoMo (captureWallet hoặc payWithATM)
};
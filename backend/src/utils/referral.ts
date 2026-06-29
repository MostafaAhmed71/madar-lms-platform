import { prisma } from "../lib/prisma";
import { getSetting } from "../lib/settings";

export function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function applyReferral(newUserId: string, referralCode?: string): Promise<void> {
  if (!referralCode) return;

  const referrer = await prisma.user.findUnique({ where: { referralCode } });
  if (!referrer || referrer.id === newUserId) return;

  const discountValue = parseFloat(await getSetting("referral_discount"));

  await prisma.referral.create({
    data: {
      referrerId: referrer.id,
      referredId: newUserId,
      discountValue,
    },
  });

  await prisma.user.update({
    where: { id: newUserId },
    data: { referredBy: referrer.id },
  });
}

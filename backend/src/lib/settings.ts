import { prisma } from "./prisma";

const DEFAULTS: Record<string, string> = {
  commission_rate: "70",
  referral_discount: "10",
  trial_duration_days: "21",
  exam_pass_score: "85",
};

export async function getSetting(key: string): Promise<string> {
  const setting = await prisma.setting.findUnique({ where: { key } });
  return setting?.value ?? DEFAULTS[key] ?? "";
}

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  const map = { ...DEFAULTS };
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

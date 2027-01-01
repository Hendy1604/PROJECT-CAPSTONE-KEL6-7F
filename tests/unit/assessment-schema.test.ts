import { describe, expect, it } from "vitest";
import { profileSchema } from "@/lib/validation/assessment";

const valid = {
  name: "Siti Aminah",
  age: 52,
  heightCm: 158,
  weightKg: 60,
  menopausePhase: "menopause",
};

describe("profileSchema (FR-01 validasi input)", () => {
  it("menerima profil valid", () => {
    expect(profileSchema.safeParse(valid).success).toBe(true);
  });

  it("menolak usia 16 dengan pesan jelas", () => {
    const r = profileSchema.safeParse({ ...valid, age: 16 });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Usia minimal 40");
  });

  it("menolak tinggi kosong", () => {
    const r = profileSchema.safeParse({ ...valid, heightCm: undefined });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Tinggi wajib diisi dengan angka");
  });

  it("menolak fase menopause yang tidak dikenal", () => {
    expect(profileSchema.safeParse({ ...valid, menopausePhase: "lainnya" }).success).toBe(false);
  });
});

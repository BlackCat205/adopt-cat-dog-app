export type Platform = "douyin" | "xiaohongshu" | "other";
export type HotspotStatus = "new" | "picked" | "archived";
export type Species = "cat" | "dog";
export type Gender = "male" | "female" | "unknown";
export type PetStatus = "available" | "adopted";

export interface Hotspot {
  id: string;
  platform: Platform;
  source_url: string;
  title: string;
  idea: string;
  submitter: string;
  status: HotspotStatus;
  created_at: string;
}

export interface Pet {
  id: string;
  name: string;
  species: Species;
  gender: Gender;
  age: string;
  health: string;
  personality: string;
  adopt_requirements: string;
  status: PetStatus;
  photo_urls: string[];
  created_at: string;
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  douyin: "抖音",
  xiaohongshu: "小红书",
  other: "其他",
};

export const HOTSPOT_STATUS_LABELS: Record<HotspotStatus, string> = {
  new: "待处理",
  picked: "已采用",
  archived: "已归档",
};

export const SPECIES_LABELS: Record<Species, string> = {
  cat: "猫",
  dog: "狗",
};

export const GENDER_LABELS: Record<Gender, string> = {
  male: "公",
  female: "母",
  unknown: "未知",
};

export const PET_STATUS_LABELS: Record<PetStatus, string> = {
  available: "找领养中",
  adopted: "已领养",
};

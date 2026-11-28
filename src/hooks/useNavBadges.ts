import type { BadgeKey } from "@/types/navigation.types";

const BADGES: Readonly<Partial<Record<BadgeKey, number>>> = {
  tasks: 4,
  rfqs: 2,
};

export const useNavBadges = () => {
  return BADGES;
};

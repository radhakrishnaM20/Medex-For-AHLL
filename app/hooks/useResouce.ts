import { useEffect, useState } from "react";
import iamService from "../services/iam.service";

export function useUserNames(userIds: string[] = []) {
  const [nameMap, setNameMap] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!userIds?.length) return;

    const uniqueIds = Array.from(new Set(userIds)); // Avoid duplicates
    let isMounted = true;

    const fetchNames = async () => {
      try {
        const map: Record<string, string> = {};

        for (const userId of uniqueIds) {
          if (userId.includes('auth0|')) {
            const response = await iamService.getSignature(userId);
            if (response?.data?.resource) {
              map[
                userId
              ] = `${response?.data?.resource?.username} (${response?.data?.resource?.user_metadata?.fullName})`;
            }
          } else {
            map[userId] = userId;
          }
        }

        if (isMounted) setNameMap(map);
      } catch (err) {
        console.error("Failed to fetch usernames", err);
      }
    };

    fetchNames();

    return () => {
      isMounted = false;
    };
  }, []);

  return nameMap;
}

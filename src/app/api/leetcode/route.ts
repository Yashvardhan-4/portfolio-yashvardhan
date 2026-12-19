import { NextResponse } from "next/server";

export const revalidate = 3600;

const LEETCODE_USERNAME = "yashvardhan_4";
const PROFILE_URL = `https://leetcode.com/u/${LEETCODE_USERNAME}/`;

const FALLBACK_STATS = {
  username: LEETCODE_USERNAME,
  totalSolved: 371,
  easy: 179,
  medium: 153,
  hard: 39,
  live: false,
  profileUrl: PROFILE_URL,
};

interface AcSubmission {
  difficulty: string;
  count: number;
}

export async function GET() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: PROFILE_URL,
        "User-Agent": "Mozilla/5.0",
      },
      body: JSON.stringify({
        query:
          "query ($username: String!) { matchedUser(username: $username) { submitStatsGlobal { acSubmissionNum { difficulty count } } } }",
        variables: { username: LEETCODE_USERNAME },
      }),
      signal: controller.signal,
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`LeetCode API returned ${res.status}`);
    }

    const json = (await res.json()) as {
      data?: {
        matchedUser?: {
          submitStatsGlobal?: {
            acSubmissionNum?: AcSubmission[];
          };
        };
      };
    };

    const nums = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
    if (!Array.isArray(nums) || nums.length === 0) {
      throw new Error("Invalid LeetCode response payload");
    }

    const findCount = (diff: string, fallback: number) => {
      const match = nums.find((entry) => entry.difficulty === diff);
      return typeof match?.count === "number" ? match.count : fallback;
    };

    const payload = {
      username: LEETCODE_USERNAME,
      totalSolved: findCount("All", FALLBACK_STATS.totalSolved),
      easy: findCount("Easy", FALLBACK_STATS.easy),
      medium: findCount("Medium", FALLBACK_STATS.medium),
      hard: findCount("Hard", FALLBACK_STATS.hard),
      live: true,
      profileUrl: PROFILE_URL,
    };

    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return NextResponse.json(FALLBACK_STATS, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    });
  } finally {
    clearTimeout(timeout);
  }
}

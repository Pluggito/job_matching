import { db, employerProfiles, eq, workerProfiles } from "@repo/db";
import { getSession } from "./auth";

export async function getOnboardingStatus() {
  const session = await getSession();
  if (!session) {
    return { session: null, complete: false };
  }

  if (session.role === "EMPLOYER") {
    const [profile] = await db
      .select()
      .from(employerProfiles)
      .where(eq(employerProfiles.userId, session.userId))
      .limit(1);

    if (!profile) {
      return { session, complete: false };
    }

    const profileData = (profile.profileData as Record<string, unknown> | null) || {};
    const complete =
      profile.businessName !== "Pending" &&
      profile.location !== "Pending" &&
      profile.hiringNeeds !== "Pending" &&
      typeof profileData.fullName === "string" &&
      profileData.fullName.trim().length > 0 &&
      typeof profileData.businessName === "string" &&
      profileData.businessName.trim().length > 0 &&
      typeof profileData.location === "string" &&
      profileData.location.trim().length > 0 &&
      typeof profileData.staffType === "string" &&
      profileData.staffType.trim().length > 0;

    return { session, complete };
  }

  const [profile] = await db
    .select()
    .from(workerProfiles)
    .where(eq(workerProfiles.userId, session.userId))
    .limit(1);

  if (!profile) {
    return { session, complete: false };
  }

  const profileData = (profile.profileData as Record<string, unknown> | null) || {};
  const complete =
    profile.category !== "Pending" &&
    profile.location !== "Pending" &&
    typeof profileData.fullName === "string" &&
    profileData.fullName.trim().length > 0 &&
    typeof profileData.phone === "string" &&
    profileData.phone.trim().length > 0 &&
    typeof profileData.address === "string" &&
    profileData.address.trim().length > 0 &&
    typeof profileData.jobType === "string" &&
    profileData.jobType.trim().length > 0 &&
    typeof profileData.experience === "string" &&
    profileData.experience.trim().length > 0;

  return { session, complete };
}

export async function requireCompleteOnboarding() {
  const status = await getOnboardingStatus();
  if (!status.session) {
    throw new Error("Unauthorized");
  }
  if (!status.complete) {
    throw new Error("Please complete onboarding before using this feature.");
  }
  return status.session;
}


import { redirect } from "next/navigation";

export default async function OldSignupPage({
  searchParams,
}: {
  searchParams: Promise<{
    redirect?: string | string[];
    mode?: string | string[];
    audience?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();

  if (typeof params.redirect === "string") {
    query.set("redirect", params.redirect);
  }

  if (params.mode === "batman") {
    query.set("mode", "batman");
  }

  if (
    params.audience === "doctor" ||
    params.audience === "intern" ||
    params.audience === "exam" ||
    params.audience === "explorer"
  ) {
    query.set("audience", params.audience);
  }

  const suffix = query.toString();

  redirect(
    `/account/signup${suffix ? `?${suffix}` : ""}`
  );
}

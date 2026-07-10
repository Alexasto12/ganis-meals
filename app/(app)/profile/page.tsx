import { auth } from "@/auth";
import ProfileClient from "./profile-client";

export default async function ProfilePage() {
  const session = await auth();
  return (
    <ProfileClient
      user={{
        name: session?.user?.name ?? "atleta",
        email: session?.user?.email ?? "",
        image: session?.user?.image ?? null,
      }}
    />
  );
}

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Workspace from "./workspace";
export default async function Home() {
 const supabase=createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/login");
 return <Workspace email={user.email ?? "Signed in"} />;
}

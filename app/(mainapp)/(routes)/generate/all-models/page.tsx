import { redirect } from "next/navigation";

export default function AllModelsRedirect() {
  redirect("/generate/models");
}

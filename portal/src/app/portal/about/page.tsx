import { permanentRedirect } from "next/navigation";
import { LINKS } from "@/constants/routes.const";

export default function AboutPage() {
  permanentRedirect(LINKS.support);
}

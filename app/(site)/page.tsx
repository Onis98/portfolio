import { WorkList } from "@/components/WorkList";
import { work } from "@/lib/site";

export default function HomePage() {
  return <WorkList years={work} />;
}

import { PlaceholderRoomView } from "@/components/home/PlaceholderRoomView";

export const dynamic = "force-dynamic";

export default function CinemaRoomPage() {
  return (
    <PlaceholderRoomView
      code="04"
      title="放映室"
      englishTag="LIGHTS OUT, EYES OPEN"
      description="灯暗下来以后留给电影、胶片片段与台词摘录的角落，正在贴票根布置中。"
    />
  );
}

import CommunityBoard from "@/components/CommunityBoard";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Community Messages — Game Ideas, Bugs & Feedback",
  description:
    "Suggest new 3D browser games, share high-score or control feedback, or report bugs on games.codelove.in.",
  path: "/community/",
});

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
      <CommunityBoard
        site="games.codelove.in"
        siteName="3D Games"
        subtitle="Suggest new 3D browser games, ask for mobile touch controls or difficulty tweaks, or report bugs. Replies from Gowtham appear right here."
        topics={["New Game Idea", "Controls & Touch", "Performance / FPS", "Bug Report", "Android App"]}
        placeholder="Which 3D game do you enjoy most, or what new game or level should we build next?"
        theme="auto"
        accent="#e03a12"
        accentInk="#ffffff"
      />
    </div>
  );
}

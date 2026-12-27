import type { Route } from "./+types/home";
import { StoryExperience } from "~/components/story";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Bakudieee" },
    {
      name: "description",
      content: "An interactive friendship story for Bakudieee.",
    },
  ];
}

export default function Home() {
  return <StoryExperience />;
}

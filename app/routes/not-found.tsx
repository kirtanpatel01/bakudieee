import { Link } from "react-router";
import type { Route } from "./+types/not-found";
import { AppShell, StoryContainer } from "~/components/layout";
import { FadeIn, SceneTransition } from "~/components/motion";
import {
  CircleAnnotation,
  DisplayText,
  Underline,
} from "~/components/typography";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Not Found — Bakudieee" }];
}

export default function NotFound() {
  return (
    <AppShell>
      <SceneTransition sceneKey="not-found" className="flex flex-1 flex-col">
        <StoryContainer>
          <DisplayText variant="label">404 · Unwritten page</DisplayText>
          <DisplayText variant="xl" as="h1" className="max-w-[14ch]">
            Nothing is{" "}
            <CircleAnnotation immediate color="orange" delay={0.28}>
              here
            </CircleAnnotation>{" "}
            yet.
          </DisplayText>
          <DisplayText variant="body" as="p" className="max-w-[38ch]">
            That link doesn&apos;t lead anywhere right now. Head back to the
            opening canvas to keep exploring.
          </DisplayText>
          <FadeIn immediate delay={0.3}>
            <Link
              to="/"
              className="type-display-md inline-block text-[var(--color-primary)] transition-opacity hover:opacity-80"
            >
              <Underline immediate variant="wavy" color="blue" delay={0.42}>
                Return to start
              </Underline>
            </Link>
          </FadeIn>
        </StoryContainer>
      </SceneTransition>
    </AppShell>
  );
}

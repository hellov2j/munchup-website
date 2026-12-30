import { useEffect } from 'react';
import { Hero } from '../components/hero/Hero.tsx';
import { BowlStory } from '../components/story/BowlStory.tsx';
import { MenuPreview, PickYourSide, HowSection, PuneLoading, GroupOrder, FinalCta } from '../components/sections/HomeSections.tsx';
import { track } from '../lib/analytics.ts';

export default function Home() {
  useEffect(() => track('view_home'), []);
  return (
    <>
      <Hero />
      <BowlStory />
      <MenuPreview />
      <PickYourSide />
      <HowSection />
      <PuneLoading />
      <GroupOrder />
      <FinalCta />
    </>
  );
}

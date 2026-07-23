import { ContentPage } from '@/components/ContentPage';

export const metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <ContentPage title="About DAForGames" subtitle="A home for the games worth discovering.">
      <p>
        DAForGames started as a simple idea: independent developers and small studios needed a
        place to publish their work without fighting an algorithm, and players needed a way to
        find genuinely good games without wading through noise.
      </p>
      <p>
        Today the platform hosts action, RPG, strategy, and indie titles from developers around
        the world — from solo creators shipping their first pixel-art project to established
        studios launching their next big release.
      </p>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">What we care about</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>Fair, transparent listings — real system requirements, real file sizes, real reviews.</li>
        <li>A fast, ad-free browsing and download experience.</li>
        <li>Direct support for the developers who publish here.</li>
      </ul>
      <p>
        Have a game you'd like to publish, or feedback on the platform? Reach out through our{' '}
        <a href="/contact" className="text-signal-glow hover:underline">contact page</a>.
      </p>
    </ContentPage>
  );
}

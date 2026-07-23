import { ContentPage } from '@/components/ContentPage';

export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <ContentPage title="Privacy Policy" subtitle="Last updated: January 2026">
      <p>
        This policy explains what information DAForGames collects when you use the platform, and
        how it's used. It's written in plain language on purpose — replace this sample copy with
        your own legal review before launch.
      </p>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">Information we collect</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>Account details you provide: username, email address, and password (stored hashed).</li>
        <li>Usage data: games you download, wishlist, favorite, or review.</li>
        <li>Technical data: IP address and browser information, used for security and analytics.</li>
      </ul>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">How we use it</h2>
      <p>
        We use your information to operate your account, secure the platform against abuse, and
        improve recommendations and site performance. We do not sell personal data to third parties.
      </p>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">Your controls</h2>
      <p>
        You can update your profile at any time, and request account deletion by contacting support.
      </p>
    </ContentPage>
  );
}

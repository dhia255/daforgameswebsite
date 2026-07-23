import { ContentPage } from '@/components/ContentPage';

export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <ContentPage title="Terms of Service" subtitle="Last updated: January 2026">
      <p>
        By creating an account or downloading a game on DAForGames, you agree to these terms.
        Sample terms are provided below — have them reviewed by counsel before launch.
      </p>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">Account responsibilities</h2>
      <p>
        You're responsible for maintaining the confidentiality of your account credentials and for
        all activity under your account. Accounts found to violate these terms — including abusive
        reviews, fraudulent pre-orders, or attempts to bypass security controls — may be suspended.
      </p>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">Content and downloads</h2>
      <p>
        Games listed on DAForGames remain the property of their respective developers. Downloading
        a game grants you a license to use it under the terms set by its developer, not ownership
        of the underlying software.
      </p>
      <h2 className="font-display text-xl font-semibold text-ink pt-4">Pre-orders</h2>
      <p>
        Pre-ordering reserves access to a title at its announced release date. Pre-orders can be
        cancelled any time before release from your profile.
      </p>
    </ContentPage>
  );
}

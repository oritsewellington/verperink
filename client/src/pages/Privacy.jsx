import LegalPage from '../components/ui/LegalPage.jsx';
import { privacy } from '../legal.js';

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy"
      description="What personal information we collect when you book or chat, how we use it, who we share it with, and your rights."
      sections={privacy}
      other={{ to: '/terms', label: 'Terms of Service' }}
    />
  );
}

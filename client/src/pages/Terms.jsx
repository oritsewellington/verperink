import LegalPage from '../components/ui/LegalPage.jsx';
import { terms } from '../legal.js';

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      path="/terms"
      description="The terms for booking a tattoo and using this website: age, deposits, cancellations, health, designs and liability."
      sections={terms}
      other={{ to: '/privacy', label: 'Privacy Policy' }}
    />
  );
}


import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Mail } from "lucide-react";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1 container mx-auto px-4 py-8 pt-24">
        <div className="max-w-3xl mx-auto">
          <div className="mb-10">
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <span className="mr-2">🔒</span> Privacy Policy
            </h1>
            <div className="h-1 w-20 bg-primary mb-6"></div>
            <p className="text-gray-500">Last updated: November 7, 2026</p>
            
            <div className="prose max-w-none mt-6">
              <p className="text-lg">Your privacy matters to us. RelianceHQ ("we," "us," or "our") is committed to protecting any personal information you share with us.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">1. Information We Collect</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>Your Google account name, email address, profile image, and stable Google account identifier when you sign in</li>
                <li>Household-profile data and information you submit for kits, food and water storage, inventories, or reports</li>
                <li>Emergency-plan details, maintenance tasks, and inventory rotation dates you choose to save</li>
                <li>Private self-reliance pathway assessments, goals, course interests, format and language preferences, and consent choices</li>
                <li>Public organization or program details you add to your local resource directory</li>
                <li>Survey campaigns you create and answers you submit to public surveys</li>
                <li>Optional source or channel labels attached to a survey link, such as “newsletter” or “QR code”</li>
              </ul>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">2. How We Use Your Information</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>To provide personalized content and resources</li>
                <li>To save and retrieve your preparedness and self-reliance planning data</li>
                <li>To let campaign owners collect responses and view summaries, written answers, and source-channel totals</li>
                <li>To improve our site and develop future features</li>
              </ul>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">3. Data Security</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>Authentication is provided by Google; RelianceHQ does not receive or store your Google password</li>
                <li>We do not sell your personal data. Service providers process it to run the app; organization members and household helpers can see only information available through their authorized access, described below.</li>
                <li>Access to production data is limited to people and service providers who need it to operate and secure the service</li>
              </ul>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">4. Cookies & Tracking</h2>
              <p>We use browser storage for local progress, session management, and a reminder that a survey was already submitted from that browser. Signed-in account data is also stored through our Cloudflare-hosted service. Public survey responses may retain a source or channel label contained in the link, but RelianceHQ does not intentionally store an IP address, browser fingerprint, or precise location with the response. Disabling browser storage may prevent saving and sign-in features from working.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">5. Third-Party Services</h2>
              <p>We use Google Identity Services for authentication and Cloudflare services to host the application and save account data. We do not use advertising services. If our service providers or analytics practices change, we will update this policy.</p>
              <p>No advertising pixels or session-replay tools are included in the app. Cloudflare may process technical request information to deliver and secure the service. Survey response summaries are part of the organizer’s workflow, not advertising analytics. We do not send survey answers, contact details, household supplies, or invitation tokens to a product-analytics service.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">6. Your Rights</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>You may request to view, update, or delete your data by contacting us</li>
                <li>Signed-in users may download a portable JSON copy from Account Settings</li>
                <li>You may delete your account at any time</li>
              </ul>

              <h2 className="text-xl font-semibold mt-6 mb-2">7. Ward and Stake Use</h2>
              <p>
                RelianceHQ does not connect to Church membership records or automatically give leaders
                access to household inventories, emergency plans, pathway assessments, or private goals.
                A signed-in organizer may create a voluntary survey and share its public link. Survey
                answers are visible to authorized members of that organization, so respondents should read the campaign's
                purpose and privacy note before submitting. The ward-pilot page uses fictional
                demonstration data.
              </p>
              <p>
                Organizers should collect only information they genuinely need, avoid highly sensitive
                personal, medical, financial, worthiness, immigration, or membership-record information,
                and share results only for the stated purpose. Owners and administrators manage team invitations.
                Coordinators can view survey answers and edit shared activity and communication drafts.
                Household helpers receive only the supplies and maintenance tasks explicitly shared through
                a separate, revocable invitation. Formal privacy and security reviews remain outstanding.
              </p>

              <h2 className="text-xl font-semibold mt-6 mb-2">8. Retention</h2>
              <p>
                Signed-in household data is retained while the account is active and deleted when the
                account is deleted. Organization owners must remove other members before deleting their
                account; contributions to organizations owned by others remain with those organizations.
                Administrators can preview and manually delete survey responses older than their saved
                retention period. This is not automatic scheduled deletion. Guest progress remains in that browser until
                the user clears site data. Backups and operational logs may persist for limited
                periods required for security, recovery, and legal compliance.
              </p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">Contact</h2>
              <p className="flex items-center">
                <Mail className="h-4 w-4 mr-2" /> For privacy-related concerns, email us at: <a href="mailto:rhq@pm.me" className="ml-1 text-blue-600 hover:underline">rhq@pm.me</a>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;

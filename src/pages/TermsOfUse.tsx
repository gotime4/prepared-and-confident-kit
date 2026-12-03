
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Mail } from "lucide-react";

const TermsOfUse = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1 container mx-auto px-4 py-8 pt-24">
        <div className="max-w-3xl mx-auto">
          <div className="mb-10">
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <span className="mr-2">⚖️</span> Terms of Use
            </h1>
            <div className="h-1 w-20 bg-primary mb-6"></div>
            <p className="text-gray-500">Effective Date: July 26, 2026</p>
            
            <div className="prose max-w-none mt-6">
              <p className="text-lg">Welcome to RelianceHQ. By using our website and services, you agree to the following terms:</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">1. Use of Content</h2>
              <p>All materials provided — including checklists, reports, articles, and tools — are for personal, non-commercial use unless otherwise stated. You may not redistribute or resell content without permission.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">2. User Accounts</h2>
              <p>Accounts use Google authentication. You are responsible for protecting access to your Google account and devices. RelianceHQ is also usable without signing in, with progress stored only in that browser.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">3. Data Use</h2>
              <p>We store the information you choose to provide for household preparedness, pathway assessments, private goals, course interests, consent preferences, and local public resources. You may export or delete your account data. Nothing is automatically submitted to a ward, stake, facilitator, or Church system.</p>

              <h2 className="text-xl font-semibold mt-6 mb-2">4. Surveys and Forms</h2>
              <p>Signed-in users may create campaigns and view their responses. Public survey links may be completed without an account. Campaign owners are responsible for stating the purpose of a survey, requesting only appropriate information, protecting exported or printed responses, and using the answers consistently with the notice shown to respondents. Do not use RelianceHQ surveys to collect passwords, payment-card data, government identification numbers, detailed medical records, worthiness information, or other highly sensitive data.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">5. Future Store & Purchases</h2>
              <p>If we introduce a store, additional terms regarding shipping, returns, and payments will apply and be shared at checkout.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">6. Courses and Groups</h2>
              <p>Links to Church courses point to official materials. Recording interest in RelianceHQ does not enroll you, create a group, reserve a place, notify a leader, or represent an official Church record.</p>

              <h2 className="text-xl font-semibold mt-6 mb-2">7. Spiritual Content</h2>
              <p>Any faith-based material on the site is intended to inspire and support — not replace — personal study, prayer, or spiritual counsel.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">8. General Guidance</h2>
              <p>RelianceHQ provides planning and educational tools, not medical, mental-health, legal, financial, emergency, or welfare advice. It does not determine eligibility for Church or community assistance. Verify current official guidance and seek qualified help when appropriate.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">9. Disclaimer</h2>
              <p>We are not liable for any loss, injury, or damage arising from use of the site or resources. Supply estimates and readiness scores are planning aids and cannot guarantee safety, nutrition, availability, or disaster readiness.</p>

              <h2 className="text-xl font-semibold mt-6 mb-2">10. Ward Pilot Demonstration</h2>
              <p>The ward-pilot page contains fictional demonstration data. Real ward or stake roles, leader rosters, household invitations, membership-directory integration, and live aggregated reporting are not enabled.</p>

              <h2 className="text-xl font-semibold mt-6 mb-2">11. Changes to Terms</h2>
              <p>We may update these terms periodically. Continued use of the site implies acceptance of the updated terms.</p>

              <h2 className="text-xl font-semibold mt-6 mb-2">12. Independent Service</h2>
              <p>RelianceHQ is independently produced and is not an official application of, sponsored by, or operated by The Church of Jesus Christ of Latter-day Saints.</p>
              
              <h2 className="text-xl font-semibold mt-6 mb-2">Contact</h2>
              <p className="flex items-center">
                <Mail className="h-4 w-4 mr-2" /> Questions? Reach out to us at: <a href="mailto:rhq@pm.me" className="ml-1 text-blue-600 hover:underline">rhq@pm.me</a>
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default TermsOfUse;

import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { Shield, Mail, FileText, Lock } from "lucide-react";
import { useState } from "react";

const sections = ["terms", "privacy", "dmca"] as const;
type Section = (typeof sections)[number];

export default function Legal() {
  const tabParam = new URLSearchParams(window.location.search).get("tab");
  const initialTab = sections.includes(tabParam as Section) ? (tabParam as Section) : "terms";
  const [active, setActive] = useState<Section>(initialTab);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="Legal" description="Terms of Service, Privacy Policy, and DMCA policy for AIMAPPSTORE." path="/legal" />
      <Navbar />

      <div className="bg-black text-white border-b-4 border-black py-16">
        <div className="container mx-auto px-4">
          <div className="inline-flex items-center gap-2 bg-primary text-white px-3 py-1 font-mono font-bold text-sm mb-6 border-2 border-primary">
            <Shield className="w-4 h-4" />
            LEGAL
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black uppercase mb-4 tracking-tighter">Legal Center</h1>
          <p className="font-mono text-lg text-white/80 max-w-3xl border-l-4 border-primary pl-4">
            Transparency, attribution, and legal compliance are core to our mission.
          </p>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-64 shrink-0">
            <nav className="space-y-2 font-mono">
              <button
                onClick={() => setActive("terms")}
                className={`w-full text-left px-4 py-3 border-2 border-black transition-colors flex items-center gap-2 ${active === "terms" ? "bg-primary text-white font-bold" : "bg-card hover:bg-accent"}`}
              >
                <FileText className="w-4 h-4" /> Terms of Service
              </button>
              <button
                onClick={() => setActive("privacy")}
                className={`w-full text-left px-4 py-3 border-2 border-black transition-colors flex items-center gap-2 ${active === "privacy" ? "bg-primary text-white font-bold" : "bg-card hover:bg-accent"}`}
              >
                <Lock className="w-4 h-4" /> Privacy Policy
              </button>
              <button
                onClick={() => setActive("dmca")}
                className={`w-full text-left px-4 py-3 border-2 border-black transition-colors flex items-center gap-2 ${active === "dmca" ? "bg-primary text-white font-bold" : "bg-card hover:bg-accent"}`}
              >
                <Mail className="w-4 h-4" /> DMCA & Takedown
              </button>
            </nav>
          </div>

          <div className="flex-1 bg-card border-4 border-black p-8 shadow-sm">
            {active === "terms" && <TermsContent />}
            {active === "privacy" && <PrivacyContent />}
            {active === "dmca" && <DmcaContent />}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function TermsContent() {
  return (
    <div className="prose prose-neutral max-w-none font-sans">
      <h2 className="font-display font-black text-3xl uppercase">Terms of Service</h2>
      <p className="font-mono text-sm text-muted-foreground">Last updated: April 2026</p>

      <h3>1. Acceptance of Terms</h3>
      <p>By accessing or using AIMAPPSTORE ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Platform.</p>

      <h3>2. Description of Service</h3>
      <p>AIMAPPSTORE is a marketplace and knowledge base for AI tools, agents, bots, and applications. The Platform aggregates content from multiple data sources, each with its own license terms.</p>

      <h3>3. Content Licenses and Attribution</h3>
      <p>Content on the Platform is redistributed under the terms of its original license. Each piece of content displays its SPDX license identifier, original author, and source URL. Users must respect these license terms when using any content obtained through the Platform.</p>
      <ul>
        <li><strong>MIT / Apache-2.0 / BSD content:</strong> May be used freely with attribution.</li>
        <li><strong>CC-BY-4.0 content:</strong> Requires attribution to the original author.</li>
        <li><strong>CC-BY-SA content (Stack Exchange, Wikipedia):</strong> Share-alike clause applies. Derivative works must be released under the same license. Attribution and link-back to the original source are required.</li>
      </ul>

      <h3>4. User Submissions</h3>
      <p>By submitting a tool or listing to the Platform, you represent that you have the right to distribute the described software and that the information provided is accurate.</p>

      <h3>5. Acceptable Use</h3>
      <p>You may not use the Platform to distribute malware, violate intellectual property rights, or engage in any activity that violates applicable law.</p>

      <h3>6. Disclaimer of Warranty</h3>
      <p>Content on the Platform is sourced from third parties. AIMAPPSTORE does not warrant the accuracy, completeness, or suitability of any code, documentation, or information provided. Use at your own risk.</p>

      <h3>7. Limitation of Liability</h3>
      <p>AIMAPPSTORE shall not be liable for any damages arising from your use of the Platform or any content obtained through it.</p>

      <h3>8. Changes to Terms</h3>
      <p>We reserve the right to modify these terms at any time. Continued use of the Platform after changes constitutes acceptance of the new terms.</p>
    </div>
  );
}

function PrivacyContent() {
  return (
    <div className="prose prose-neutral max-w-none font-sans">
      <h2 className="font-display font-black text-3xl uppercase">Privacy Policy</h2>
      <p className="font-mono text-sm text-muted-foreground">Last updated: April 2026</p>

      <h3>1. Information We Collect</h3>
      <p>We collect information you provide when creating an account (email, display name) and usage data (pages visited, searches performed, listings viewed).</p>

      <h3>2. How We Use Your Information</h3>
      <ul>
        <li>To provide and improve the Platform</li>
        <li>To personalize your experience (starred listings, search history)</li>
        <li>To communicate service updates</li>
        <li>To analyze usage patterns and improve search quality</li>
      </ul>

      <h3>3. Data Sharing</h3>
      <p>We do not sell your personal information. We may share anonymized, aggregated usage data for analytical purposes.</p>

      <h3>4. Authentication</h3>
      <p>Authentication is handled by Clerk, a third-party identity provider. Please review Clerk's privacy policy for information on how they handle your credentials.</p>

      <h3>5. Cookies</h3>
      <p>We use essential cookies for authentication and session management. No tracking cookies are used for advertising purposes.</p>

      <h3>6. Data Retention</h3>
      <p>Account data is retained as long as your account is active. You may request deletion of your account and associated data at any time.</p>

      <h3>7. Contact</h3>
      <p>For privacy-related inquiries, contact us at <strong>privacy@aimappstore.com</strong>.</p>
    </div>
  );
}

function DmcaContent() {
  return (
    <div className="prose prose-neutral max-w-none font-sans">
      <h2 className="font-display font-black text-3xl uppercase">DMCA & Content Takedown</h2>
      <p className="font-mono text-sm text-muted-foreground">Last updated: April 2026</p>

      <h3>Our Commitment</h3>
      <p>AIMAPPSTORE respects intellectual property rights. We respond promptly to valid takedown requests and maintain a log of every source URL ingested so takedowns can propagate across re-ingestions.</p>

      <h3>How to Submit a Takedown Request</h3>
      <p>If you believe content on the Platform infringes your copyright or other intellectual property rights, please send a written notice to:</p>

      <div className="bg-accent border-2 border-black p-6 not-prose font-mono text-sm my-6">
        <p className="font-bold mb-2">DMCA Agent</p>
        <p>Email: <strong>dmca@aimappstore.com</strong></p>
        <p className="mt-4 text-muted-foreground">Please include:</p>
        <ul className="list-disc list-inside mt-2 space-y-1">
          <li>Identification of the copyrighted work</li>
          <li>URL(s) of the infringing content on our Platform</li>
          <li>Your contact information</li>
          <li>A statement of good faith belief</li>
          <li>A statement under penalty of perjury that the information is accurate</li>
          <li>Your physical or electronic signature</li>
        </ul>
      </div>

      <h3>Response Timeline</h3>
      <p>We aim to acknowledge takedown requests within 48 hours and remove or disable access to the identified content within 5 business days of receiving a valid notice.</p>

      <h3>Counter-Notification</h3>
      <p>If you believe content was removed in error, you may submit a counter-notification with the required information under 17 U.S.C. 512(g).</p>

      <h3>Reporting Content</h3>
      <p>Every listing on the Platform includes a "Report Content" link. You can use this to flag content that may violate our terms or infringe on rights. Reports are reviewed by our team within 48 hours.</p>
    </div>
  );
}

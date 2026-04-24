import { MobileLayout } from "@/components/MobileLayout";
import { MobileCard } from "@/components/ui/MobileCard";
import { AlertTriangle } from "lucide-react";

// ==========================================================================
// PLACEHOLDER LEGAL PAGE — FOUNDER TO REPLACE BEFORE PUBLIC LAUNCH
// ==========================================================================
// This file contains lorem ipsum placeholder content. It exists so the app
// has a working URL for:
//   (1) OAuth provider registration (Google, Apple, LinkedIn, Meta, GitHub
//       all require a public Privacy Policy URL to register the app)
//   (2) The in-app Privacy Policy link in the check-in consent step
//   (3) App Store and Google Play Store listings (both require a PP URL)
//
// DO NOT SHIP TO PRODUCTION WITHOUT A REAL, LAWYER-REVIEWED PRIVACY POLICY.
// For Radius specifically, the real document needs to cover: continuous
// location sharing, BLE proximity identifiers, cross-user data visibility,
// AI-generated profile inferences from public web search, consent ledger
// retention, event-scoped ephemeral data, and GDPR/CCPA user rights.
// ==========================================================================

export default function LegalPrivacy() {
  return (
    <MobileLayout>
      <div className="px-5 py-6 space-y-6 max-w-lg mx-auto">
        <MobileCard className="p-4 border-2 border-destructive bg-destructive/10">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-bold text-destructive">
                PLACEHOLDER — NOT A REAL PRIVACY POLICY
              </h2>
              <p className="text-sm text-foreground mt-1">
                This page contains lorem ipsum placeholder text. It exists so
                the app has a working URL for OAuth provider registration and
                the check-in consent link. Before public launch, a real
                Privacy Policy must be drafted by qualified legal counsel and
                this placeholder replaced.
              </p>
            </div>
          </div>
        </MobileCard>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">
            Privacy Policy (Placeholder)
          </h1>
          <p className="text-muted-foreground text-sm">
            Last updated: [FOUNDER TO REPLACE BEFORE LAUNCH]
          </p>
        </div>

        <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              1. Introduction (Placeholder)
            </h2>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris
              nisi ut aliquip ex ea commodo consequat.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              2. Information We Collect (Placeholder)
            </h2>
            <p>
              Duis aute irure dolor in reprehenderit in voluptate velit esse
              cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
              cupidatat non proident, sunt in culpa qui officia deserunt
              mollit anim id est laborum.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              3. How We Use Your Information (Placeholder)
            </h2>
            <p>
              Sed ut perspiciatis unde omnis iste natus error sit voluptatem
              accusantium doloremque laudantium, totam rem aperiam, eaque ipsa
              quae ab illo inventore veritatis et quasi architecto beatae
              vitae dicta sunt explicabo.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              4. Location and Proximity Data (Placeholder)
            </h2>
            <p>
              Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit
              aut fugit, sed quia consequuntur magni dolores eos qui ratione
              voluptatem sequi nesciunt. Real text here must cover continuous
              GPS broadcast, BLE proximity identifiers, and user controls.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              5. Data Sharing with Other Users (Placeholder)
            </h2>
            <p>
              At vero eos et accusamus et iusto odio dignissimos ducimus qui
              blanditiis praesentium voluptatum deleniti atque corrupti quos
              dolores et quas molestias excepturi sint occaecati cupiditate
              non provident. Real text here must cover cross-user visibility
              within events.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              6. AI-Generated Profile Content (Placeholder)
            </h2>
            <p>
              Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet,
              consectetur, adipisci velit, sed quia non numquam eius modi
              tempora incidunt ut labore et dolore magnam aliquam quaerat
              voluptatem. Real text here must disclose Perplexity/AI use for
              public web search during profile creation.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              7. Your Rights (Placeholder)
            </h2>
            <p>
              Quis autem vel eum iure reprehenderit qui in ea voluptate velit
              esse quam nihil molestiae consequatur, vel illum qui dolorem eum
              fugiat quo voluptas nulla pariatur. Real text here must cover
              GDPR and CCPA user rights.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-foreground mb-2">
              8. Contact (Placeholder)
            </h2>
            <p>
              Ut enim ad minima veniam, quis nostrum exercitationem ullam
              corporis suscipit laboriosam, nisi ut aliquid ex ea commodi
              consequatur. Real text here must include a contact address for
              privacy inquiries.
            </p>
          </section>
        </div>

        <MobileCard className="p-4 border-2 border-destructive bg-destructive/10">
          <p className="text-sm font-semibold text-destructive text-center">
            END OF PLACEHOLDER — REPLACE BEFORE PUBLIC LAUNCH
          </p>
        </MobileCard>
      </div>
    </MobileLayout>
  );
}

import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import Conversation from "@/components/conversation";

export default async function ConversationPage({
  params,
}: PageProps<"/messages/[matchId]">) {
  const { matchId } = await params;
  return (
    <>
      <SiteHeader />
      <main className="inner-page messages-page">
        <section className="page-shell">
          <Conversation matchId={matchId} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

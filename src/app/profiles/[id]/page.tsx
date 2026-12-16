import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { members } from "@/lib/members";
import RemoteProfile from "@/components/remote-profile";

export function generateStaticParams() {
  return members.map((member) => ({ id: member.id }));
}

export default async function MemberProfilePage({ params }: PageProps<"/profiles/[id]">) {
  const { id } = await params;
  const member = members.find((profile) => profile.id === id);
  if (!member) {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return (
        <>
          <SiteHeader />
          <main className="profile-page page-shell"><RemoteProfile id={id} /></main>
          <SiteFooter />
        </>
      );
    }
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="profile-page page-shell">
        <Link href="/discover" className="back-link">← Back to discover</Link>
        <div className="profile-layout">
          <div className="profile-main-photo">
            <Image src={member.image} alt={`${member.name}, ${member.age}`} fill priority sizes="(max-width: 760px) 100vw, 48vw" style={{ objectPosition: member.imagePosition ?? "center" }} />
            <span className="profile-photo-label">A little glimpse of {member.name}</span>
          </div>
          <section className="profile-details">
            <span className="eyebrow">Someone worth knowing</span>
            <h1>{member.name}<span>, {member.age}</span></h1>
            <p className="profile-location">⌖ {member.city} <i>·</i> {member.occupation}</p>
            <span className="request-intention profile-intention">{member.intention}</span>
            <div className="profile-divider" />
            <h2>A little about me</h2>
            <p className="profile-bio">{member.bio}</p>
            <h2>Things I love</h2>
            <div className="member-tags profile-tags">{member.interests.map((interest) => <span key={interest}>{interest}</span>)}</div>
            <div className="profile-privacy-note"><span aria-hidden="true">♡</span><p>Personal contact details are private. Everly lets you choose what you share and when.</p></div>
            <Link href="/register" className="button button-plum profile-interest">Send interest <span aria-hidden="true">♡</span></Link>
            <p className="profile-demo-note">Preview profile · Example member data</p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

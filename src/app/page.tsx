import Image from "next/image";
import Link from "next/link";
import MemberCard from "@/components/member-card";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { members, requests } from "@/lib/members";

const steps = [
  { number: "01", title: "Show up as yourself", text: "Create a profile that feels like you. Share what matters, keep what’s private." },
  { number: "02", title: "Find your kind of person", text: "Explore thoughtful profiles and real intentions, not endless swiping." },
  { number: "03", title: "Let something grow", text: "Send interest, match when it’s mutual, and start a conversation." },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-backdrop" />
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow hero-eyebrow"><span className="eyebrow-star">✦</span> A more intentional way to meet</span>
              <h1>Find Someone Special.<br />Build Something <em>Beautiful.</em></h1>
              <p>For the people who are ready for a real connection. Meet with intention, be known for who you are, and see what can grow.</p>
              <div className="hero-actions">
                <Link className="button button-plum" href="/register">Find your person <span aria-hidden="true">↗</span></Link>
                <Link className="button button-glass" href="/discover"><span className="play-icon" aria-hidden="true">▷</span> Explore profiles</Link>
              </div>
              <div className="hero-social-proof">
                <div className="avatar-stack" aria-hidden="true">
                  {members.slice(0, 4).map((member) => <Image key={member.id} src={member.image} alt="" width={38} height={38} />)}
                  <span className="avatar-plus">+</span>
                </div>
                <div><strong>Good people, great intentions.</strong><span>Make room for something real.</span></div>
              </div>
            </div>
            <div className="hero-photo-wrap">
              <div className="hero-photo">
                <Image
                  src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1400&q=90"
                  alt="A couple sharing a joyful moment outdoors"
                  fill
                  priority
                  sizes="(max-width: 860px) 90vw, 48vw"
                />
              </div>
              <div className="hero-note">
                <span className="hero-note-icon">♡</span>
                <span><strong>Make it meaningful</strong><small>One good connection at a time</small></span>
              </div>
              <span className="hero-orbit orbit-one" />
              <span className="hero-orbit orbit-two" />
            </div>
          </div>
          <div className="hero-bottom-line"><span>MADE FOR MEANINGFUL CONNECTIONS</span><span className="hero-bottom-heart">♡</span><span>EST. FOR THE NEXT CHAPTER</span></div>
        </section>

        <section className="featured-section section-wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A few lovely people</span>
              <h2>Meet your <em>possibilities.</em></h2>
              <p>Real stories start with a first hello.</p>
            </div>
            <Link href="/discover" className="text-link">Explore all profiles <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="member-grid">
            {members.slice(0, 4).map((member) => <MemberCard key={member.id} member={member} />)}
          </div>
        </section>

        <section className="intention-strip">
          <div className="intention-inner">
            <span className="intention-icon" aria-hidden="true">✦</span>
            <p>Dating with purpose. <em>Connection without the noise.</em></p>
            <Link href="/discover" className="intention-link">Find your rhythm <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <section className="requests-section section-wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Words from the heart</span>
              <h2>Looking for <em>something real.</em></h2>
              <p>Thoughtful relationship requests, shared by people ready to connect.</p>
            </div>
            <Link href="/requests" className="text-link">See all requests <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="request-grid">
            {requests.slice(0, 2).map((request) => (
              <article className="request-card" key={request.id}>
                <div className="request-card-top">
                  <div className="request-avatar"><Image src={request.image} alt="" fill sizes="52px" /></div>
                  <div><strong>{request.name}</strong><span>{request.city} <i>·</i> {request.time}</span></div>
                  <span className="request-heart" aria-hidden="true">♡</span>
                </div>
                <span className="request-intention">{request.intention}</span>
                <p>“{request.text}”</p>
                <Link href="/register" className="request-reply">Send a little interest <span aria-hidden="true">↗</span></Link>
              </article>
            ))}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-inner">
            <div className="how-heading">
              <span className="eyebrow">The Everly way</span>
              <h2>Less swiping.<br /><em>More feeling.</em></h2>
              <p>A beautiful connection doesn’t happen by accident. We make more space for the things that matter.</p>
              <Link className="button button-plum" href="/register">Start your story <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="how-steps">
              {steps.map((step) => (
                <article className="how-step" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <div><h3>{step.title}</h3><p>{step.text}</p></div>
                  <span className="step-sparkle" aria-hidden="true">✳</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="safety-section section-wrap" id="our-story">
          <div className="safety-art" aria-hidden="true">
            <div className="safety-art-circle"><span>♡</span></div>
            <span className="safety-star safety-star-one">✦</span><span className="safety-star safety-star-two">✳</span>
          </div>
          <div className="safety-copy">
            <span className="eyebrow">A little more peace of mind</span>
            <h2>Safe hearts.<br /><em>Clear boundaries.</em></h2>
            <p>Getting to know someone should feel exciting, not uncertain. Your privacy matters, your boundaries are yours, and you decide what to share.</p>
            <div className="safety-points">
              <span><b>✓</b> Your contact details stay private</span>
              <span><b>✓</b> Share photos on your terms</span>
              <span><b>✓</b> Block or report whenever you need</span>
            </div>
            <Link className="text-link" href="/privacy">Our approach to privacy <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section className="closing-cta">
          <div className="closing-decoration closing-decoration-left">✳</div>
          <div className="closing-content">
            <span className="eyebrow">Your next chapter could start here</span>
            <h2>Make room for <em>something beautiful.</em></h2>
            <p>Come as you are. Meet someone who’s ready for the same.</p>
            <Link className="button button-white" href="/register">Join Everly — it’s free <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="closing-decoration closing-decoration-right">✦</div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

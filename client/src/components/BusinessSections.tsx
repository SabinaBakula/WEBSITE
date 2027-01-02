import { sitePath } from "@/lib/routes";
import { ArrowUpRight, ArrowRight, Check, Play, Workflow } from "lucide-react";
import "./business.css";

export function IntroductionVideo() {
  return (
    <section className="introduction-section page-width" id="meet-sabina" aria-labelledby="introduction-title">
      <div className="introduction-copy">
        <span className="eyebrow">THE HUMAN BEHIND TECHDOCS</span>
        <h2 id="introduction-title">Meet Sabina.<br /><em>Let’s make it clear.</em></h2>
        <p><strong>Bridging Technology, Languages and Human Understanding</strong></p>
        <p>With an academic background in Physics, research experience in Surface Physics, studies in Visual Communications, and a strong passion for languages, I have always been drawn to exploring the world from different perspectives.</p>
        <p>I decided to bring these three passions together – <strong>Technology, Languages and Multimedia</strong> – and turn them into my professional mission: becoming a Technical Writer who goes beyond simply documenting technology.</p>
        <p>What makes me unique? My interdisciplinary mindset.</p>
        <p>By combining analytical thinking, linguistic precision and visual communication skills, I act as a bridge between complex technical concepts and the people who need to understand them. I translate technical complexity into clear, meaningful and accessible content, always keeping the target audience in mind.</p>
        <p>Because great technical writing is not just about explaining how technology works. It's about making technology understandable.</p>
        <div className="video-label"><Play size={14} /> A short personal introduction <span>0:44</span></div>
      </div>
      <div className="video-frame">
        <video controls playsInline preload="none" poster={sitePath("/media/presentation-poster.jpg")} aria-label="Sabina Bakula — personal video introduction">
          <source src={sitePath("/media/presentation.mp4")} type="video/mp4" />
          Your browser does not support embedded video. <a href={sitePath("/media/presentation.mp4")}>Watch Sabina’s introduction</a>.
        </video>
        <div className="video-caption"><span>SABINA BAKULA</span><span>Made by Humans for Humans</span></div>
      </div>
    </section>
  );
}

const aiSteps = [
  { number: "01", title: "Understand the processes", text: "Map workflows, roles, responsibilities, inputs and expected outputs. Identify where knowledge gets lost and where too much work is manual." },
  { number: "02", title: "Identify valuable opportunities", text: "Define tasks where AI could help, the quality of data required, potential risks and success metrics. Technology should support a process, not hide its problems." },
  { number: "03", title: "Set responsible-use rules", text: "Prepare employee guidance, a responsible AI use policy and rules for handling information. Define human oversight, output checks and accountable owners." },
  { number: "04", title: "Prepare for implementation", text: "Develop a documented pilot plan, an approach to tracking results and a process for updating workflows. Give your team a clear basis for coordinating with AI solution providers." },
];

export function AIImplementation({ onContact }: { onContact: (topic: string) => void }) {
  return (
    <section className="ai-section" id="ai-implementation" lang="en" aria-labelledby="ai-title">
      <div className="page-width ai-layout">
        <div className="ai-intro">
          <span className="eyebrow">GOOD PROCESSES. MEANINGFUL TECHNOLOGY.</span>
          <h2 id="ai-title">Successful AI adoption<br />starts with <em>clear processes.</em></h2>
          <p className="ai-lead">AI implementation in companies requires clearly defined, documented processes.</p>
          <p>I help you organize knowledge, document how work gets done and prepare documentation that connects your people, processes and technology. This gives AI a clear role in your business—and your team guidance on using it responsibly.</p>
          <button className="button button-primary" onClick={() => onContact("AI implementation")}>Let’s discuss your processes <ArrowUpRight size={17} /></button>
          <a className="text-link policy-crosslink" href={sitePath("/company-policies")}>Company Policies & Cybersecurity <ArrowRight size={16} /></a>
          <div className="ai-output"><Workflow size={20} /><span><strong>Clear outcomes</strong>Process documentation, work instructions, use policies and a plan for next steps.</span></div>
        </div>
        <div className="ai-steps">
          {aiSteps.map(step => <div className="ai-step" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><Check size={17} /></div>)}
          <p className="ai-scope">The work focuses on processes, documentation and organizational readiness. Technical implementation of AI solutions is coordinated with your team or chosen provider.</p>
        </div>
      </div>
    </section>
  );
}

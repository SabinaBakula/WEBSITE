export type PodcastEpisode = {
  id: string;
  title: string;
  category: string;
  description: string;
  durationSeconds: number;
  mediaPath: string;
  posterPath: string;
};

// Titles and topics are taken from the five recordings supplied by Sabina.
// Keep media in client/public/media/podcasts; no external player is required.
export const podcastEpisodes: PodcastEpisode[] = [
  {
    id: "ai-agents-identities",
    title: "AI Agents & Identities",
    category: "AI agents",
    description: "A conversation about AI agents and identity.",
    durationSeconds: 1253.375,
    mediaPath: "/media/podcasts/ai-agents-identities.mp4",
    posterPath: "/media/podcasts/ai-agents-identities.jpg",
  },
  {
    id: "runaway-agents",
    title: "Runaway Agents",
    category: "AI agents",
    description: "A podcast conversation on runaway AI agents.",
    durationSeconds: 1444.31,
    mediaPath: "/media/podcasts/runaway-agents.mp4",
    posterPath: "/media/podcasts/runaway-agents.jpg",
  },
  {
    id: "cyber-snacks",
    title: "Cyber Snacks",
    category: "Cybersecurity",
    description: "A Cyber Snacks podcast episode on cybersecurity.",
    durationSeconds: 835.891995,
    mediaPath: "/media/podcasts/cyber-snacks.mp4",
    posterPath: "/media/podcasts/cyber-snacks.jpg",
  },
  {
    id: "supply-chain-security",
    title: "Why Is Supply Chain Security So Important Today?",
    category: "Supply chain security",
    description: "A conversation about the importance of supply chain security.",
    durationSeconds: 426.892993,
    mediaPath: "/media/podcasts/supply-chain-security.mp4",
    posterPath: "/media/podcasts/supply-chain-security.jpg",
  },
  {
    id: "ciso-supply-chain-risk",
    title: "What Should CISOs Do to Reduce Supply Chain Risk?",
    category: "Supply chain security",
    description: "A podcast conversation on CISOs and supply chain risk.",
    durationSeconds: 440.868005,
    mediaPath: "/media/podcasts/ciso-supply-chain-risk.mp4",
    posterPath: "/media/podcasts/ciso-supply-chain-risk.jpg",
  },
];

export function formatEpisodeDuration(durationSeconds: number): string {
  const seconds = Math.floor(durationSeconds);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

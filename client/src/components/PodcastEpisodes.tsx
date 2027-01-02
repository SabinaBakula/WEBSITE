import { useState } from "react";
import { ArrowUpRight, Clock3, Headphones, Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { podcastEpisodes, formatEpisodeDuration, type PodcastEpisode } from "@/data/podcast-episodes";
import { sitePath } from "@/lib/routes";
import "./podcasts.css";

export default function PodcastEpisodes() {
  const [selectedEpisode, setSelectedEpisode] = useState<PodcastEpisode | null>(null);
  const [mediaError, setMediaError] = useState(false);

  const openEpisode = (episode: PodcastEpisode) => {
    setMediaError(false);
    setSelectedEpisode(episode);
  };

  return (
    <section className="podcast-episodes" id="podcast-episodes" aria-labelledby="podcast-episodes-title">
      <div className="page-width">
        <div className="section-heading podcast-heading">
          <div>
            <span className="eyebrow">CONVERSATIONS THAT MAKE IT CLEAR</span>
            <h2 id="podcast-episodes-title">Complex topics.<br /><em>Worth a listen.</em></h2>
          </div>
          <div className="podcast-heading-note">
            <p>I interview Jakob Premrn, an experienced cybersecurity analyst, about AI agents, cybersecurity, and supply chain security.</p>
            <div className="podcast-guest-links">
              <a className="text-link" href="https://www.linkedin.com/in/jakob-premrn-594842121" target="_blank" rel="noopener noreferrer" aria-label="Jakob Premrn on LinkedIn (opens in a new tab)">Jakob on LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
              <a className="text-link" href="https://www.premrn-security.com/" target="_blank" rel="noopener noreferrer" aria-label="Visit Jakob Premrn’s website, Premrn Security (opens in a new tab)">Premrn Security <ArrowUpRight size={13} aria-hidden="true" /></a>
            </div>
            <span><Headphones size={15} aria-hidden="true" /> 5 episodes · Video podcasts</span>
          </div>
        </div>

        <div className="podcast-grid">
          {podcastEpisodes.map((episode, index) => (
            <article className={`podcast-card ${index === 0 ? "podcast-featured" : ""}`} key={episode.id} id={`episode-${episode.id}`}>
              <button className="podcast-cover" onClick={() => openEpisode(episode)} aria-label={`Play ${episode.title}`}>
                <img src={sitePath(episode.posterPath)} alt="" loading="lazy" decoding="async" width="1280" height="720" />
                <span className="podcast-play"><Play size={21} fill="currentColor" aria-hidden="true" /></span>
                <span className="podcast-duration">{formatEpisodeDuration(episode.durationSeconds)}</span>
              </button>
              <div className="podcast-card-copy">
                <div className="podcast-card-meta">
                  <span>{episode.category}</span>
                  <span className="podcast-number" aria-hidden="true">/ {String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3>{episode.title}</h3>
                <p>{episode.description}</p>
                <div className="podcast-card-actions">
                  <button className="text-link" onClick={() => openEpisode(episode)}>Play episode <ArrowUpRight size={16} aria-hidden="true" /></button>
                  <span><Clock3 size={13} aria-hidden="true" /> {formatEpisodeDuration(episode.durationSeconds)}</span>
                </div>
                <a className="podcast-file-link" href={sitePath(episode.mediaPath)} target="_blank" rel="noopener noreferrer">Open video file <span className="podcast-sr-only">for {episode.title} in a new tab</span></a>
              </div>
            </article>
          ))}
        </div>
        <p className="podcast-section-note">Choose an episode to watch or listen. Videos load only when you open them.</p>
      </div>

      <Dialog open={selectedEpisode !== null} onOpenChange={open => { if (!open) setSelectedEpisode(null); }}>
        <DialogContent className="podcast-dialog">
          <span className="eyebrow">{selectedEpisode?.category}</span>
          <DialogTitle className="podcast-dialog-title">{selectedEpisode?.title}</DialogTitle>
          <DialogDescription className="podcast-dialog-description">{selectedEpisode?.description}</DialogDescription>
          {selectedEpisode && (
            <>
              <video key={selectedEpisode.id} className="podcast-video" controls playsInline autoPlay preload="none" poster={sitePath(selectedEpisode.posterPath)} aria-label={selectedEpisode.title} onError={() => setMediaError(true)}>
                <source src={sitePath(selectedEpisode.mediaPath)} type="video/mp4" />
                Your browser does not support embedded video. Open the video file below.
              </video>
              {mediaError && <p className="podcast-error" role="alert">This video could not be loaded. Try opening the video file below, or check your connection.</p>}
              <div className="podcast-player-footer">
                <span><Clock3 size={14} aria-hidden="true" /> {formatEpisodeDuration(selectedEpisode.durationSeconds)}</span>
                <a className="text-link" href={sitePath(selectedEpisode.mediaPath)} target="_blank" rel="noopener noreferrer">Open video file <ArrowUpRight size={15} aria-hidden="true" /><span className="podcast-sr-only"> in a new tab</span></a>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

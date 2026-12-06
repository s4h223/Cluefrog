import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from './audio/sfx';
import { getSkin } from './game/skins';
import { loadSettings, saveSettings, type Settings } from './game/storage';
import { useGame } from './hooks/useGame';
import type { PondEngine } from './render/pond';
import { Header, Toasts } from './components/Chrome';
import { HelpModal, LeaderboardModal, SettingsModal, StatsModal } from './components/Modals';
import { OverPanel, ReadyPanel, RiddlePanel, SummaryPanel } from './components/Panels';
import { PondStage } from './components/PondStage';
import { ResultsScreen } from './components/Results';

type ModalId = 'help' | 'stats' | 'board' | 'settings' | 'results' | null;

function usePrefersReducedMotion() {
  const [v, setV] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setV(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return v;
}

export default function App() {
  const engineRef = useRef<PondEngine | null>(null);
  const game = useGame(engineRef);
  const { run, mode, stats, profile, actions } = game;
  const [settings, setSettingsState] = useState<Settings>(() => loadSettings());
  const [modal, setModal] = useState<ModalId>(() => (loadSettings().seenHelp ? null : 'help'));
  const systemReduced = usePrefersReducedMotion();
  const reduced = settings.motion === 'reduce' || (settings.motion === 'system' && systemReduced);

  const setSettings = useCallback((s: Settings) => {
    saveSettings(s);
    setSettingsState(s);
  }, []);

  useEffect(() => {
    sfx.muted = settings.muted;
  }, [settings.muted]);

  // first visit: mark help as seen once closed
  const closeModal = useCallback(() => {
    if (modal === 'help' && !settings.seenHelp) setSettings({ ...settings, seenHelp: true });
    setModal(null);
  }, [modal, settings, setSettings]);

  // show results automatically when a run finishes
  const prevPhase = useRef<string>(run.phase);
  useEffect(() => {
    if (prevPhase.current !== 'over' && run.phase === 'over') {
      const t = setTimeout(() => setModal('results'), reduced ? 100 : 1300);
      prevPhase.current = run.phase;
      return () => clearTimeout(t);
    }
    prevPhase.current = run.phase;
  }, [run.phase, reduced]);

  // achievement toasts
  useEffect(() => {
    if (!game.newUnlocks.length) return;
    const t = setTimeout(() => sfx.unlock_fanfare(), 1900);
    return () => clearTimeout(t);
  }, [game.newUnlocks]);

  useEffect(() => {
    if (game.expiredNotice) {
      game.pushToast({ kind: 'warn', title: "TIME RAN OUT WHILE YOU WERE AWAY", body: 'The clock keeps running when the tab is closed.' });
      game.dismissExpired();
    }
  }, [game]);

  // global keyboard: unlock audio on first interaction
  useEffect(() => {
    const unlock = () => sfx.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const pbM = mode === 'daily' && stats.best > 0 ? stats.best : null;
  const locked = run.phase === 'playing' || run.phase === 'leaping' || game.animating;

  return (
    <div className={`flex h-dvh flex-col overflow-hidden bg-night ${reduced ? 'reduce-motion' : ''}`}>
      <Header
        puzzle={game.daily.puzzleNumber}
        mode={mode}
        muted={settings.muted}
        onMode={actions.switchMode}
        onOpen={(m) => setModal(m)}
        onToggleMute={() => {
          const muted = !settings.muted;
          sfx.muted = muted;
          setSettings({ ...settings, muted });
          if (!muted) {
            sfx.unlock();
            sfx.click();
          }
        }}
        locked={locked}
      />

      <main className="flex min-h-0 flex-1 flex-col">
        <div className={`relative min-h-[180px] flex-1 border-b-2 ${game.urgent ? 'border-danger' : 'border-line'}`}>
          <PondStage
            run={run}
            potential={game.potential}
            timeLeft={game.timeLeft}
            skin={getSkin(profile.skin)}
            reduced={reduced}
            pbM={pbM}
            engineRef={engineRef}
            onStart={actions.start}
          />
        </div>
        <div className="shrink-0 bg-panel">
          <div className="mx-auto h-[min(430px,56dvh)] max-w-5xl px-3 py-3 md:h-[268px] md:px-5 md:py-4">
            {run.phase === 'ready' && <ReadyPanel game={game} onHelp={() => setModal('help')} />}
            {run.phase === 'playing' && <RiddlePanel game={game} />}
            {(run.phase === 'leaping' || run.phase === 'summary') &&
              (run.phase === 'leaping' ? <RiddlePanel game={game} /> : <SummaryPanel game={game} />)}
            {run.phase === 'over' && <OverPanel game={game} onResults={() => setModal('results')} />}
          </div>
        </div>
      </main>

      <Toasts toasts={game.toasts} />

      {modal === 'help' && <HelpModal onClose={closeModal} />}
      {modal === 'stats' && <StatsModal game={game} onClose={closeModal} />}
      {modal === 'board' && <LeaderboardModal game={game} onClose={closeModal} />}
      {modal === 'settings' && <SettingsModal game={game} settings={settings} onSettings={setSettings} onClose={closeModal} />}
      {modal === 'results' && run.phase === 'over' && <ResultsScreen game={game} reduced={reduced} onClose={closeModal} />}
    </div>
  );
}

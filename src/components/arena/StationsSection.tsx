import React, { useMemo } from 'react';
import { useAppContext } from '../../context/StoreContext';
import { StationId } from '../../types/models';
import { getPosterUrl, STATION_THEME } from '../../data/gameMedia';
import { formatCurrency } from '../../utils/priceCalculator';
import { isGameBookable, isGameComingSoon } from '../../utils/gameStatus';

interface StationsSectionProps {
  onExplore: (id: StationId) => void;
  onBook: (id: StationId) => void;
}

const LAYOUT: Record<StationId, string> = {
  ps5: 'lg:col-span-7 lg:row-span-2 min-h-[380px] lg:min-h-[560px]',
  ps4: 'lg:col-span-5 min-h-[300px]',
  system: 'lg:col-span-5 min-h-[300px]',
  'jcb-sand': 'lg:col-span-12 min-h-[380px]',
};

function handleMove(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
  el.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 4}deg`);
  el.style.setProperty('--px', `${(0.5 - x) * 18}px`);
  el.style.setProperty('--py', `${(0.5 - y) * 14}px`);
}

function handleLeave(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--px', '0px');
  el.style.setProperty('--py', '0px');
}

export const StationsSection: React.FC<StationsSectionProps> = ({ onExplore, onBook }) => {
  const { store } = useAppContext();

  const cards = useMemo(
    () =>
      store.stations
        .filter((s) => s.enabled)
        .map((station) => {
          const allGames = store.games.filter((g) => g.stationId === station.id && !g.archived && g.status !== 'Hidden');
          const games = allGames.filter(isGameBookable);
          const comingSoonCount = allGames.filter(isGameComingSoon).length;
          const startingPrice = games.length ? Math.min(...games.map((g) => g.pricePer30Min)) : null;
          const heroGame = games[0] || allGames[0];
          return {
            station,
            games,
            comingSoonCount,
            startingPrice,
            image: heroGame ? getPosterUrl(store, heroGame.id) : '',
          };
        }),
    [store]
  );

  return (
    <section id="stations" className="mm-section-stations relative px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-[1360px]">
        <div className="mb-10 max-w-2xl">
          <h2 className="mm-display text-[clamp(2.5rem,6vw,4.75rem)]">Four stations. One arena.</h2>
          <p className="mm-muted mt-4 text-base leading-relaxed">
            Each station is a separate physical setup, so a booking on one never blocks another. Pick where you want to play.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {cards.map(({ station, games, comingSoonCount, startingPrice, image }) => {
            const theme = STATION_THEME[station.id];
            return (
              <article
                key={station.id}
                id={`station-${station.id}`}
                className={`mm-station group flex flex-col justify-end p-5 sm:p-7 ${LAYOUT[station.id]}`}
                style={{ '--glow': theme.glow } as React.CSSProperties}
                onPointerMove={handleMove}
                onPointerDown={handleMove}
                onPointerLeave={handleLeave}
              >
                <div className="mm-station__visual" aria-hidden="true">
                  {image && <img className="mm-station__bg" src={image} alt="" loading="lazy" />}
                  <div className="mm-station__shade" />
                  <div className="mm-station__light" />
                </div>

                <div className="mm-station__content mm-station__caption flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold">{station.name}</p>
                    <h3 className="mm-display mt-1 text-[clamp(2rem,4vw,3.25rem)]">{theme.title}</h3>
                    <p className="mm-muted mt-2 max-w-sm text-base leading-relaxed">{station.description}</p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="mm-display text-4xl">{games.length}</p>
                    <p className="text-sm">{games.length === 1 ? 'game' : 'games'}</p>
                    {comingSoonCount > 0 && <p className="mt-1 text-xs">+{comingSoonCount} coming soon</p>}
                  </div>
                </div>

                <div className="mm-station__content mm-station__caption mm-reveal mt-5 flex flex-wrap items-center gap-3">
                  {startingPrice !== null && (
                    <span className="text-base">
                      From{' '}
                      <strong>{formatCurrency(startingPrice, store.settings.currencySymbol)}</strong> / 30 min
                    </span>
                  )}
                  <span className="text-sm sm:hidden">
                    {games.length} {games.length === 1 ? 'game' : 'games'}
                    {comingSoonCount > 0 && ` · +${comingSoonCount} coming soon`}
                  </span>
                  <div className="flex gap-2 sm:ml-auto">
                    <button type="button" onClick={() => onExplore(station.id)} className="mm-btn mm-btn-ghost mm-btn-sm">
                      Explore station
                    </button>
                    <button type="button" onClick={() => onBook(station.id)} className="mm-btn mm-btn-primary mm-btn-sm">
                      Book now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

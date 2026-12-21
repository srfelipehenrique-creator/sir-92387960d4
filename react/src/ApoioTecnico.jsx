// Parte 13a da migração: Apoio técnico (js/apoio-tecnico.js) — atalhos de grupo e fileiras de cartões em React,
// com o mesmo HTML de antes. Os cliques, o arrastar dos favoritos, o efeito 3D e a aura continuam em
// apoio-tecnico.js, que liga cada elemento uma vez só.
import { Star, Copy, ChevronLeft, ChevronRight } from 'lucide-react';

const ic = (C, nome) => <C className={`lucide lucide-${nome}`} aria-hidden="true" />;

function Cartao({ g, it, i, isFav, inFavRow, favIdx, favTotal }) {
  const num = String(i + 1).padStart(2, '0');
  const favAcoes = (
    <div className="at-card-fav-actions">
      {inFavRow ? (
        <>
          <button type="button" className="at-reorder-btn" data-move-id={it.id} data-move-dir="-1" title="Mover para a esquerda" aria-label={`Mover ${it.titulo} para a esquerda`} disabled={favIdx <= 0}>◀</button>
          <button type="button" className="at-reorder-btn" data-move-id={it.id} data-move-dir="1" title="Mover para a direita" aria-label={`Mover ${it.titulo} para a direita`} disabled={favIdx >= favTotal - 1}>▶</button>
        </>
      ) : null}
      <button type="button" className={`at-fav-btn${isFav ? ' is-fav' : ''}`} data-fav-id={it.id} title={isFav ? 'Remover dos favoritos' : 'Favoritar card'}
        aria-label={`${isFav ? 'Remover dos favoritos' : 'Favoritar card'} ${it.titulo}`} aria-pressed={isFav ? 'true' : 'false'}>{ic(Star, 'star')}</button>
    </div>
  );
  const topo = <><span className="at-card-badge">{g.nome}</span><span className="at-card-index">{num}</span>{favAcoes}</>;
  const carimbo = it.stamp ? <span className={`at-plaque-stamp${it.stampNum ? ' is-num' : ''}`}>{it.stamp}</span> : null;
  const midia = (it.mode === 'logo' || it.mode === 'dark-logo') ? (
    <div className={`at-card-media ${it.mode === 'dark-logo' ? 'is-dark-logo' : 'is-logo'}`}>
      {topo}
      <div className="at-logo-plaque" style={it.plaqueBg ? { '--plaque-bg': it.plaqueBg } : undefined}><img src={it.img} alt={it.titulo} loading="lazy" />{carimbo}</div>
    </div>
  ) : it.mode === 'emblem' ? (
    <div className="at-card-media is-emblem">
      {topo}
      <div className="at-emblem-plaque">
        <span className="at-emblem-title">{it.emblemText || it.titulo}</span>
        {it.emblemSub ? <span className="at-emblem-sub">{it.emblemSub}</span> : null}
      </div>
    </div>
  ) : (
    <div className="at-card-media is-cover">{topo}<img src={it.img} alt={it.titulo} loading="lazy" /></div>
  );
  return (
    <article className="at-card" tabIndex={0} role="button" {...(inFavRow ? { draggable: 'true', 'data-fav-card-id': it.id } : {})}
      aria-label={`${it.titulo} — ${it.subtitulo}`} data-url={it.url} data-accent={it.accent || '#2563eb'} data-accent2={it.accent2 || '#14b8a6'}
      style={{ '--card-accent': it.accent, '--card-accent-2': it.accent2 }}>
      {midia}
      <div className="at-card-body">
        <h3 className="at-card-title">{it.titulo}</h3>
        <p className="at-card-sub">{it.subtitulo}</p>
        <div className="at-card-foot">
          <button type="button" className="at-card-copy" data-copy-url={it.url} title={`Copiar link: ${it.url}`}>{ic(Copy, 'copy')}<span>Copiar link</span></button>
          <span className="at-card-cta">Acessar ↗</span>
        </div>
      </div>
    </article>
  );
}

function Fileira({ id, cls, rotulo, titulo, badge, desc, nomeNav, children }) {
  return (
    <section className={cls} id={id} aria-label={rotulo}>
      <div className="at-row-head">
        <div className="at-row-title-wrap"><h2 className="at-row-title">{titulo}</h2><span className="at-row-badge">{badge}</span></div>
        <span className="at-row-desc">{desc}</span>
      </div>
      <div className="at-stage">
        <button type="button" className="at-nav-btn at-nav-prev" data-dir="-1" aria-label={`Anterior em ${nomeNav}`}>{ic(ChevronLeft, 'chevron-left')}</button>
        <div className="at-track" role="region" aria-label={`Carrossel ${nomeNav}`}>{children}</div>
        <button type="button" className="at-nav-btn at-nav-next" data-dir="1" aria-label={`Próximo em ${nomeNav}`}>{ic(ChevronRight, 'chevron-right')}</button>
      </div>
    </section>
  );
}

export function AtalhosApoio({ favItens, grupos }) {
  return (
    <>
      {favItens.length ? <button type="button" className="at-group-pill is-fav-pill is-active" data-jump="favoritos"><span>★ Favoritos</span><span className="at-group-count">{favItens.length}</span></button> : null}
      {grupos.map((g, idx) => (
        <button key={g.id} type="button" className={`at-group-pill ${!favItens.length && idx === 0 ? 'is-active' : ''}`} data-jump={g.id}><span>{g.nome}</span><span className="at-group-count">{g.itens.length}</span></button>
      ))}
    </>
  );
}

export function FileirasApoio({ favItens, grupos, favSet, busca }) {
  if (!grupos.length && !favItens.length) return <div className="at-empty">Nenhum link corresponde ao filtro digitado.</div>;
  return (
    <>
      {favItens.length ? (
        <Fileira id="at-row-favoritos" cls="at-row at-row-fav" rotulo="Favoritos" titulo="★ Favoritos" badge={favItens.length} nomeNav="Favoritos"
          desc="Sua linha principal personalizada — arraste ou use ◀ ▶ para reordenar">
          {favItens.map((e, i) => <Cartao key={'f:' + e.item.id} g={e.grupo} it={e.item} i={i} isFav inFavRow favIdx={i} favTotal={favItens.length} />)}
        </Fileira>
      ) : !busca ? (
        <div className="at-fav-empty" id="at-row-favoritos">
          <span>★</span>
          <span><b>Sua linha principal de Favoritos está vazia:</b> clique na estrela em qualquer card abaixo para fixá-lo aqui e reordenar como preferir.</span>
        </div>
      ) : null}
      {grupos.map((g) => (
        <Fileira key={g.id} id={`at-row-${g.id}`} cls="at-row" rotulo={g.nome} titulo={g.nome} badge={g.itens.length} desc={g.descricao} nomeNav={g.nome}>
          {g.itens.map((it, i) => <Cartao key={it.id} g={g} it={it} i={i} isFav={favSet.has(it.id)} />)}
        </Fileira>
      ))}
    </>
  );
}

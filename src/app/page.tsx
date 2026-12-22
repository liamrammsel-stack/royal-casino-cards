"use client";

import { useMemo, useState } from "react";

type Card = { rank: string; suit: string; value: number };
type Round = { deck: Card[]; player: Card[]; dealer: Card[] };

const suits = ["♠", "♥", "♦", "♣"];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const makeDeck = (): Card[] => {
  const cards = suits.flatMap((suit) => ranks.map((rank) => ({
    rank, suit, value: rank === "A" ? 11 : ["J", "Q", "K"].includes(rank) ? 10 : Number(rank)
  })));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
};
const total = (cards: Card[]) => {
  let score = cards.reduce((sum, card) => sum + card.value, 0);
  let aces = cards.filter((card) => card.rank === "A").length;
  while (score > 21 && aces > 0) { score -= 10; aces--; }
  return score;
};
const draw = (deck: Card[]) => ({ card: deck[0], rest: deck.slice(1) });
const newRound = (): Round => {
  const deck = makeDeck();
  return { deck: deck.slice(4), player: [deck[0], deck[2]], dealer: [deck[1], deck[3]] };
};

function PlayingCard({ card, hidden = false }: { card?: Card; hidden?: boolean }) {
  if (hidden) return <div className="playing-card back">♛<small>ROYAL</small></div>;
  if (!card) return null;
  const red = card.suit === "♥" || card.suit === "♦";
  return <div className={"playing-card " + (red ? "red" : "black")}><span>{card.rank}</span><b>{card.suit}</b><small>{card.suit}</small></div>;
}

export default function Home() {
  const [round, setRound] = useState<Round>(() => newRound());
  const [chips, setChips] = useState(1000);
  const [bet, setBet] = useState(50);
  const [phase, setPhase] = useState<"playing" | "dealer" | "done">("playing");
  const [message, setMessage] = useState("À toi de jouer : pioche ou reste.");
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const playerTotal = useMemo(() => total(round.player), [round.player]);
  const dealerTotal = useMemo(() => total(round.dealer), [round.dealer]);

  function finish(player: Card[], dealer: Card[], remaining: Card[], currentChips: number, currentBet: number) {
    let d = [...dealer], deck = [...remaining];
    while (total(d) < 17 && deck.length) { const next = draw(deck); d.push(next.card); deck = next.rest; }
    const p = total(player), dt = total(d);
    let text = "";
    if (p > 21) { text = "Tu dépasses 21. Le croupier gagne."; setChips(Math.max(0, currentChips - currentBet)); setLosses((n) => n + 1); }
    else if (dt > 21 || p > dt) { text = "Gagné ! Ta mise est créditée."; setChips(currentChips + currentBet); setWins((n) => n + 1); }
    else if (p === dt) { text = "Égalité : ta mise est rendue."; }
    else { text = "Le croupier gagne cette manche."; setChips(Math.max(0, currentChips - currentBet)); setLosses((n) => n + 1); }
    setRound({ deck, player, dealer: d }); setMessage(text); setPhase("done");
  }
  function start() {
    if (chips <= 0) { setMessage("Plus de crédits virtuels. Recharge gratuite disponible."); return; }
    const stake = Math.min(bet, chips);
    const fresh = newRound();
    setBet(stake); setRound(fresh); setPhase("playing"); setMessage("Nouvelle manche : bonne chance !");
    if (total(fresh.player) === 21) finish(fresh.player, fresh.dealer, fresh.deck, chips, stake);
  }
  function hit() {
    if (phase !== "playing") return;
    const next = draw(round.deck);
    const player = [...round.player, next.card];
    if (total(player) >= 21) finish(player, round.dealer, next.rest, chips, bet);
    else { setRound({ ...round, player, deck: next.rest }); setMessage("Tu as pioché. Tu peux encore tirer ou rester."); }
  }
  function stand() { if (phase === "playing") finish(round.player, round.dealer, round.deck, chips, bet); }
  function refill() { setChips(1000); setBet(50); setRound(newRound()); setPhase("playing"); setMessage("Crédits virtuels rechargés gratuitement."); }

  return <main className="shell">
    <section className="game-head">
      <div><p className="gold eyebrow">TABLE PRIVÉE · JEU GRATUIT</p><h1>ROYAL BLACKJACK</h1><p className="muted">Approche-toi de 21 sans le dépasser. Battre le croupier pour gagner des crédits virtuels.</p></div>
      <div className="wallet"><span>TON SOLDE</span><strong>♛ {chips.toLocaleString("fr-FR")}</strong><small>crédits virtuels</small></div>
    </section>
    <section className="table">
      <div className="table-label">LE CROUPIER <span>{phase === "playing" ? "CARTE CACHÉE" : "TOTAL : " + dealerTotal}</span></div>
      <div className="cards">{round.dealer.map((card, i) => <PlayingCard key={i} card={card} hidden={phase === "playing" && i === 1} />)}</div>
      <div className="table-center"><div className="royal-mark">♛</div><div className="message">{message}</div></div>
      <div className="table-label">TES CARTES <span>TOTAL : {playerTotal}</span></div>
      <div className="cards">{round.player.map((card, i) => <PlayingCard key={i} card={card} />)}</div>
    </section>
    <section className="controls">
      <div className="bet-control"><label htmlFor="bet">MISE VIRTUELLE</label><div className="bet-row"><button onClick={() => setBet((n) => Math.max(10, n - 10))} disabled={phase === "playing"}>−</button><strong>{bet}</strong><button onClick={() => setBet((n) => Math.min(500, n + 10, chips || 500))} disabled={phase === "playing"}>+</button></div></div>
      {phase === "playing" ? <><button className="action secondary" onClick={hit}>PIOCHER</button><button className="action primary" onClick={stand}>RESTER</button></> : <button className="action primary" onClick={start}>NOUVELLE MANCHE</button>}
      {chips === 0 && <button className="action secondary" onClick={refill}>RECHARGE GRATUITE</button>}
    </section>
    <section className="stats"><div><strong>{wins}</strong><span>VICTOIRES</span></div><div><strong>{losses}</strong><span>DÉFAITES</span></div><div><strong>{wins + losses}</strong><span>MANCHES TERMINÉES</span></div></section>
    <p className="disclaimer">Jeu de démonstration avec crédits fictifs uniquement. Aucun dépôt, retrait ou gain d'argent réel.</p>
  </main>;
}

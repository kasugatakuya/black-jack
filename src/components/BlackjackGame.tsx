"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";

interface Card {
  mark: string;
  num: number;
}

type GameResult =
  | "win"
  | "lose"
  | "draw"
  | "insurance_ok"
  | "insurance_miss"
  | null;

const WIN_IMAGES = [
  "win1.jpg",
  "win2.jpg",
  "win3.jpg",
  "win4.jpg",
  "win5.jpg",
  "win6.jpg",
  "win7.jpg",
  "win8.jpg",
  "win9.jpg",
  "win10.jpg",
];
const LOSE_IMAGES = [
  "lose1.jpg",
  "lose2.jpg",
  "lose3.jpg",
  "lose4.jpg",
  "lose5.jpg",
  "lose6.jpg",
  "lose7.jpg",
  "lose8.jpg",
  "lose9.jpg",
  "lose10.jpg",
  "lose11.jpg",
];
const DRAW_IMAGES = ["draw1.jpg", "draw2.jpg", "draw3.jpg", "draw4.jpg"];
const INS_IMAGES = ["ins1.jpg", "ins2.jpg", "ins3.jpg"];

function createDeck(): Card[] {
  const cards: Card[] = [];
  for (let n = 0; n < 8; n++) {
    for (let i = 1; i <= 13; i++) {
      cards.push({ mark: "♦", num: i });
      cards.push({ mark: "♥", num: i });
      cards.push({ mark: "♠", num: i });
      cards.push({ mark: "♣", num: i });
    }
  }
  return cards;
}

function getCardValue(num: number): number {
  if (num >= 10) return 10;
  return num;
}

function calculateSum(cards: Card[]): { sum1: number; sum11: number } {
  let sum1 = 0;
  let sum11 = 0;
  let aceCount = 0;

  for (const card of cards) {
    if (card.num === 1) {
      aceCount++;
      sum1 += 1;
    } else {
      const value = getCardValue(card.num);
      sum1 += value;
      sum11 += value;
    }
  }

  // Aceの処理
  for (let i = 0; i < aceCount; i++) {
    if (sum11 + 11 <= 21) {
      sum11 += 11;
    } else {
      sum11 += 1;
    }
  }

  return { sum1, sum11 };
}

function getCountingValue(num: number): number {
  if (num >= 2 && num <= 6) return 1;
  if (num >= 10 || num === 1) return -1;
  return 0;
}

export default function BlackjackGame() {
  const [deck, setDeck] = useState<Card[]>(() => createDeck());
  const [cpCards, setCpCards] = useState<Card[]>([]);
  const [userCards, setUserCards] = useState<Card[]>([]);
  const [splitUserCards, setSplitUserCards] = useState<Card[]>([]);
  const [totalMoney, setTotalMoney] = useState(1000);
  const [betMoney, setBetMoney] = useState(0);
  const [split1Money, setSplit1Money] = useState(0);
  const [split2Money, setSplit2Money] = useState(0);
  const [counting, setCounting] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [canBet, setCanBet] = useState(true);
  const [showCpSecondCard, setShowCpSecondCard] = useState(false);
  const [result, setResult] = useState<GameResult>(null);
  const [resultImage, setResultImage] = useState<string>("");
  const [isBlackjack, setIsBlackjack] = useState(false);
  const [insuranceUsed, setInsuranceUsed] = useState(false);
  const [splitMode, setSplitMode] = useState(false);
  const [splitPhase, setSplitPhase] = useState<"split" | "main" | null>(null);
  const [showDeckInfo, setShowDeckInfo] = useState(true);
  const [showStrategy, setShowStrategy] = useState(true);
  const [gameEnded, setGameEnded] = useState(false);

  // デッキの残り枚数を計算
  const getDeckStats = useCallback(() => {
    const stats: { [key: number]: number } = {};
    let total = 0;
    let pictureCount = 0;

    for (let i = 1; i <= 13; i++) {
      stats[i] = deck.filter((c) => c.num === i).length;
      total += stats[i];
      if (i >= 10) pictureCount += stats[i];
    }

    return { stats, total, pictureCount };
  }, [deck]);

  const drawCard = useCallback((): Card | null => {
    if (deck.length === 0) return null;
    const index = Math.floor(Math.random() * deck.length);
    const card = deck[index];
    setDeck((prev) => prev.filter((_, i) => i !== index));
    setCounting((prev) => prev + getCountingValue(card.num));
    return card;
  }, [deck]);

  const handleBet = (amount: number) => {
    if (!canBet || totalMoney < amount) {
      if (totalMoney < amount) alert("これ以上BETできません。");
      return;
    }
    setTotalMoney((prev) => prev - amount);
    setBetMoney((prev) => prev + amount);
  };

  const startGame = () => {
    if (gameStarted) return;
    if (deck.length <= 10) {
      alert("デッキ枚数が少なくなりましたので、デッキ交換します。");
      exchangeDeck();
      return;
    }

    setResult(null);
    setResultImage("");
    setGameStarted(true);
    setCanBet(false);
    setGameEnded(false);
    setIsBlackjack(false);
    setInsuranceUsed(false);
    setSplitMode(false);
    setSplitPhase(null);
    setShowCpSecondCard(false);

    // CPの最初のカード
    const cpCard = drawCard();
    if (!cpCard) return;
    setCpCards([cpCard]);

    // ユーザーの最初の2枚
    const userCard1 = drawCard();
    const userCard2 = drawCard();
    if (!userCard1 || !userCard2) return;
    setUserCards([userCard1, userCard2]);

    // ブラックジャックチェック
    const userSum = calculateSum([userCard1, userCard2]);
    if (userSum.sum11 === 21) {
      setIsBlackjack(true);
    }

    // インシュランスチェック（CPの最初のカードがAの場合）
    if (cpCard.num === 1) {
      setTimeout(() => {
        const insurance = window.confirm("インシュランスしますか？");
        if (insurance) {
          handleInsurance(cpCard);
        }
      }, 600);
    }
  };

  const handleInsurance = (firstCpCard: Card) => {
    setInsuranceUsed(true);
    const cpCard2 = drawCard();
    if (!cpCard2) return;
    setCpCards([firstCpCard, cpCard2]);
    setShowCpSecondCard(true);

    const cpSum = calculateSum([firstCpCard, cpCard2]);
    if (cpSum.sum11 === 21) {
      setResult("insurance_ok");
      setResultImage(INS_IMAGES[Math.floor(Math.random() * INS_IMAGES.length)]);
      setTotalMoney((prev) => prev + betMoney / 2);
      setBetMoney(0);
      setGameEnded(true);
    } else {
      setResult("insurance_miss");
      setResultImage(
        LOSE_IMAGES[Math.floor(Math.random() * LOSE_IMAGES.length)],
      );
      setBetMoney(0);
      setGameEnded(true);
    }
  };

  const hit = () => {
    if (!gameStarted || gameEnded || insuranceUsed) return;
    const userSum = calculateSum(userCards);
    if (userSum.sum1 >= 21 || isBlackjack) return;

    const card = drawCard();
    if (!card) return;
    const newCards = [...userCards, card];
    setUserCards(newCards);

    const newSum = calculateSum(newCards);
    if (newSum.sum1 > 21) {
      cpPlay(newCards);
    }
  };

  const splitHit = () => {
    if (!splitMode || splitPhase !== "split" || gameEnded) return;
    const splitSum = calculateSum(splitUserCards);
    if (splitSum.sum1 >= 21) return;

    const card = drawCard();
    if (!card) return;
    const newCards = [...splitUserCards, card];
    setSplitUserCards(newCards);

    const newSum = calculateSum(newCards);
    if (newSum.sum1 > 21) {
      setSplitPhase("main");
    }
  };

  const stand = () => {
    if (!gameStarted || gameEnded || insuranceUsed) return;
    cpPlay(userCards);
  };

  const splitStand = () => {
    if (!splitMode || splitPhase !== "split") return;
    setSplitPhase("main");
  };

  const doubleDown = () => {
    if (!gameStarted || gameEnded || insuranceUsed) return;
    const userSum = calculateSum(userCards);
    if (userSum.sum1 >= 21 || isBlackjack) return;
    if (totalMoney < betMoney) return;

    setTotalMoney((prev) => prev - betMoney);
    setBetMoney((prev) => prev * 2);

    const card = drawCard();
    if (!card) return;
    const newCards = [...userCards, card];
    setUserCards(newCards);
    cpPlay(newCards);
  };

  const canSplit = () => {
    if (userCards.length !== 2) return false;
    const val1 = getCardValue(userCards[0].num);
    const val2 = getCardValue(userCards[1].num);
    return val1 === val2 && totalMoney >= betMoney;
  };

  const handleSplit = () => {
    if (!canSplit() || splitMode) return;

    // 最初のカードをスプリットに移動
    const firstCard = userCards[0];
    const secondCard = userCards[1];

    // スプリット側に新しいカードを配る
    const splitNewCard = drawCard();
    if (!splitNewCard) return;

    // メイン側に新しいカードを配る
    const mainNewCard = drawCard();
    if (!mainNewCard) return;

    setSplit1Money(betMoney);
    setSplit2Money(betMoney);
    setTotalMoney((prev) => prev - betMoney);
    setSplitMode(true);
    setSplitPhase("split");
    setSplitUserCards([firstCard, splitNewCard]);
    setUserCards([secondCard, mainNewCard]);
  };

  const cpPlay = (finalUserCards: Card[]) => {
    setShowCpSecondCard(true);
    let currentCpCards = [...cpCards];

    // CPが17以上になるまで引く
    let cpSum = calculateSum(currentCpCards);
    while (cpSum.sum11 <= 16 || (cpSum.sum11 > 21 && cpSum.sum1 <= 16)) {
      const card = drawCard();
      if (!card) break;
      currentCpCards = [...currentCpCards, card];
      cpSum = calculateSum(currentCpCards);
    }

    setCpCards(currentCpCards);

    // 結果判定
    setTimeout(() => {
      determineResult(finalUserCards, currentCpCards);
    }, 500);
  };

  const judgeHand = (
    handSum: { sum1: number; sum11: number },
    cpBest: number,
    bet: number,
  ): { result: "win" | "lose" | "draw"; amount: number } => {
    const handBest = handSum.sum11 <= 21 ? handSum.sum11 : handSum.sum1;

    if (handBest > 21) {
      return { result: "lose", amount: 0 };
    } else if (cpBest > 21 || handBest > cpBest) {
      return { result: "win", amount: bet * 2 };
    } else if (handBest < cpBest) {
      return { result: "lose", amount: 0 };
    } else {
      return { result: "draw", amount: bet };
    }
  };

  const determineResult = (finalUserCards: Card[], finalCpCards: Card[]) => {
    const cpSum = calculateSum(finalCpCards);
    const cpBest = cpSum.sum11 <= 21 ? cpSum.sum11 : cpSum.sum1;

    let totalWinAmount = 0;
    let finalResult: GameResult;

    if (splitMode) {
      // スプリット時は両方のハンドを判定
      const splitResult = judgeHand(
        calculateSum(splitUserCards),
        cpBest,
        split1Money,
      );
      const mainResult = judgeHand(
        calculateSum(finalUserCards),
        cpBest,
        split2Money,
      );

      totalWinAmount = splitResult.amount + mainResult.amount;

      // 結果表示は総合的に判断
      if (splitResult.result === "win" && mainResult.result === "win") {
        finalResult = "win";
      } else if (splitResult.result === "lose" && mainResult.result === "lose") {
        finalResult = "lose";
      } else {
        finalResult = "draw";
      }
    } else {
      // 通常時
      const userSum = calculateSum(finalUserCards);
      const userBest = userSum.sum11 <= 21 ? userSum.sum11 : userSum.sum1;

      if (userBest > 21) {
        finalResult = "lose";
        totalWinAmount = 0;
      } else if (cpBest > 21 || userBest > cpBest) {
        finalResult = "win";
        totalWinAmount = isBlackjack ? betMoney * 2.5 : betMoney * 2;
      } else if (userBest < cpBest) {
        finalResult = "lose";
        totalWinAmount = 0;
      } else {
        finalResult = "draw";
        totalWinAmount = betMoney;
      }
    }

    setResult(finalResult);
    if (finalResult === "win") {
      setResultImage(WIN_IMAGES[Math.floor(Math.random() * WIN_IMAGES.length)]);
    } else if (finalResult === "lose") {
      setResultImage(
        LOSE_IMAGES[Math.floor(Math.random() * LOSE_IMAGES.length)],
      );
    } else {
      setResultImage(
        DRAW_IMAGES[Math.floor(Math.random() * DRAW_IMAGES.length)],
      );
    }

    setTotalMoney((prev) => prev + totalWinAmount);
    setBetMoney(0);
    setSplit1Money(0);
    setSplit2Money(0);
    setGameEnded(true);
  };

  const nextGame = () => {
    if (!gameEnded) return;
    setCpCards([]);
    setUserCards([]);
    setSplitUserCards([]);
    setResult(null);
    setResultImage("");
    setGameStarted(false);
    setCanBet(true);
    setShowCpSecondCard(false);
    setIsBlackjack(false);
    setInsuranceUsed(false);
    setSplitMode(false);
    setSplitPhase(null);
    setGameEnded(false);
    setBetMoney(0);
    setSplit1Money(0);
    setSplit2Money(0);
  };

  const reset = () => {
    setDeck(createDeck());
    setCpCards([]);
    setUserCards([]);
    setSplitUserCards([]);
    setTotalMoney(1000);
    setBetMoney(0);
    setSplit1Money(0);
    setSplit2Money(0);
    setCounting(0);
    setGameStarted(false);
    setCanBet(true);
    setShowCpSecondCard(false);
    setResult(null);
    setResultImage("");
    setIsBlackjack(false);
    setInsuranceUsed(false);
    setSplitMode(false);
    setSplitPhase(null);
    setGameEnded(false);
  };

  const exchangeDeck = () => {
    setDeck(createDeck());
    setCounting(0);
  };

  const userSum = calculateSum(userCards);
  const splitSum = calculateSum(splitUserCards);
  const cpSum = calculateSum(cpCards);
  const deckStats = getDeckStats();

  const getResultText = () => {
    switch (result) {
      case "win":
        return "YOU WIN!";
      case "lose":
        return "YOU LOSE!";
      case "draw":
        return "DRAW!";
      case "insurance_ok":
        return "インシュランス成功";
      case "insurance_miss":
        return "インシュランス失敗";
      default:
        return "";
    }
  };

  const getResultClass = () => {
    switch (result) {
      case "win":
      case "insurance_ok":
        return "result-win";
      case "lose":
      case "insurance_miss":
        return "result-lose";
      case "draw":
        return "result-draw";
      default:
        return "";
    }
  };

  const isRedCard = (mark: string) => mark === "♦" || mark === "♥";

  const getCardDisplay = (num: number) => {
    if (num === 1) return "A";
    if (num === 11) return "J";
    if (num === 12) return "Q";
    if (num === 13) return "K";
    return num.toString();
  };

  return (
    <div>
      <h1 className="my-4">BLACK JACK</h1>
      <div className="field">
        {/* カウント情報 */}
        <div className="cont-area">
          <div className="cont">
            <span>カウント</span>
            <div
              className="cont-text"
              style={{ opacity: showDeckInfo ? 1 : 0.2 }}
            >
              {counting}
            </div>
          </div>
          <div className="probability">
            <span>10〜K 確率</span>
            <div
              className="cont-text"
              style={{ opacity: showDeckInfo ? 1 : 0.2 }}
            >
              {deckStats.total > 0
                ? ((deckStats.pictureCount / deckStats.total) * 100).toFixed(1)
                : 0}
              %
            </div>
          </div>
          <div className="content" style={{ opacity: showDeckInfo ? 1 : 0.2 }}>
            <table>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (
                  <tr key={i}>
                    <th>{getCardDisplay(i)}:</th>
                    <td>
                      {deckStats.stats[i]}枚 (
                      {deckStats.total > 0
                        ? (
                            (deckStats.stats[i] / deckStats.total) *
                            100
                          ).toFixed(1)
                        : 0}
                      %)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className="switch-btn"
            onClick={() => setShowDeckInfo(!showDeckInfo)}
          >
            {showDeckInfo ? "非表示" : "表示"}
          </button>
        </div>

        {/* メインゲームエリア */}
        <div className="container">
          <div className="top-buttons">
            <button
              className={`btn ${gameStarted ? "invalid" : ""}`}
              onClick={startGame}
              disabled={gameStarted}
            >
              Start
            </button>
            <button className="reset-btn" onClick={reset}>
              リセット
            </button>
            <button className="reset-btn" onClick={exchangeDeck}>
              デッキ交換
            </button>
            <button
              className={`btn ${!gameEnded ? "invalid" : ""}`}
              onClick={nextGame}
              disabled={!gameEnded}
            >
              Next
            </button>
          </div>

          {/* CP エリア */}
          <div className="cp-area">
            <p>
              【DEALER】 TOTAL：
              <span className={cpSum.sum1 > 21 ? "bust" : "fade-in"}>
                {showCpSecondCard || cpCards.length <= 1 ? cpSum.sum1 : "?"}
              </span>
              {" / "}
              <span className={cpSum.sum11 > 21 ? "bust" : "fade-in"}>
                {showCpSecondCard || cpCards.length <= 1 ? cpSum.sum11 : "?"}
              </span>
            </p>
            <div>
              {cpCards.map((card, i) =>
                i === 1 && !showCpSecondCard ? (
                  <span key={i} className="card-hidden"></span>
                ) : (
                  <span
                    key={i}
                    className={`card-box ${isRedCard(card.mark) ? "red" : ""}`}
                  >
                    {card.mark}
                    {getCardDisplay(card.num)}
                  </span>
                ),
              )}
              {cpCards.length === 1 && <span className="card-hidden"></span>}
              {showCpSecondCard && cpSum.sum1 > 21 && (
                <p className="bust-text">BUST</p>
              )}
            </div>
          </div>

          {/* 結果表示 */}
          <div className="result-area-wrapper">
            {result && (
              <div className="result-area">
                <p className={getResultClass()}>{getResultText()}</p>
                <div className="result-image">
                  <Image src="/img/zawa.jpg" alt="ざわ" width={20} height={8} className="zawa" />
                  <Image src="/img/zawa.jpg" alt="ざわ" width={20} height={8} className="zawa2" />
                  <Image src="/img/zawa.jpg" alt="ざわ" width={20} height={8} className="zawa3" />
                  <Image
                    src={`/img/${resultImage}`}
                    alt={getResultText()}
                    width={100}
                    height={80}
                  />
                  <Image src="/img/zawa.jpg" alt="ざわ" width={20} height={8} className="zawa4" />
                  <Image src="/img/zawa.jpg" alt="ざわ" width={20} height={8} className="zawa5" />
                  <Image src="/img/zawa.jpg" alt="ざわ" width={20} height={8} className="zawa6" />
                </div>
              </div>
            )}
          </div>

          {/* スプリットユーザーエリア */}
          {splitMode && (
            <>
              <div className="split-user-area">
                <p>
                  【YOU - Split】 TOTAL：
                  <span className={splitSum.sum1 > 21 ? "bust" : "fade-in"}>
                    {splitSum.sum1}
                  </span>
                  {" / "}
                  <span className={splitSum.sum11 > 21 ? "bust" : "fade-in"}>
                    {splitSum.sum11}
                  </span>
                </p>
                <div>
                  {splitUserCards.map((card, i) => (
                    <span
                      key={i}
                      className={`card-box ${isRedCard(card.mark) ? "red" : ""}`}
                    >
                      {card.mark}
                      {getCardDisplay(card.num)}
                    </span>
                  ))}
                  {splitSum.sum1 > 21 && <p className="bust-text">BUST</p>}
                </div>
              </div>
              <div>
                <button
                  className={`btn ${splitPhase !== "split" || splitSum.sum1 >= 21 ? "invalid" : ""}`}
                  onClick={splitHit}
                  disabled={splitPhase !== "split" || splitSum.sum1 >= 21}
                >
                  Hit
                </button>
                <button
                  className={`btn ${splitPhase !== "split" ? "invalid" : ""}`}
                  onClick={splitStand}
                  disabled={splitPhase !== "split"}
                >
                  Stand
                </button>
              </div>
            </>
          )}

          {/* ユーザーエリア */}
          <div className="user-area">
            <p>
              【YOU】 TOTAL：
              <span className={userSum.sum1 > 21 ? "bust" : "fade-in"}>
                {userSum.sum1}
              </span>
              {" / "}
              <span className={userSum.sum11 > 21 ? "bust" : "fade-in"}>
                {userSum.sum11}
              </span>
            </p>
            <div>
              {userCards.map((card, i) => (
                <span
                  key={i}
                  className={`card-box ${isRedCard(card.mark) ? "red" : ""}`}
                >
                  {card.mark}
                  {getCardDisplay(card.num)}
                </span>
              ))}
              {userSum.sum11 === 21 && userCards.length === 2 && (
                <p className="bust-text">BLACKJACK!</p>
              )}
              {userSum.sum1 > 21 && <p className="bust-text">BUST</p>}
            </div>
          </div>

          {/* アクションボタン */}
          <div className="action-buttons">
            <button
              className={`btn ${!gameStarted || gameEnded || insuranceUsed || isBlackjack ? "invalid" : ""}`}
              onClick={doubleDown}
              disabled={
                !gameStarted || gameEnded || insuranceUsed || isBlackjack
              }
            >
              Double
            </button>
            <button
              className={`btn ${!gameStarted || gameEnded || insuranceUsed || isBlackjack || userSum.sum1 >= 21 ? "invalid" : ""}`}
              onClick={hit}
              disabled={
                !gameStarted ||
                gameEnded ||
                insuranceUsed ||
                isBlackjack ||
                userSum.sum1 >= 21
              }
            >
              Hit
            </button>
            <button
              className={`btn ${!gameStarted || gameEnded || insuranceUsed ? "invalid" : ""}`}
              onClick={stand}
              disabled={!gameStarted || gameEnded || insuranceUsed}
            >
              Stand
            </button>
            <button
              className={`btn ${!canSplit() || splitMode ? "invalid" : ""}`}
              onClick={handleSplit}
              disabled={!canSplit() || splitMode}
            >
              Split
            </button>
          </div>

          {/* ベットボタン */}
          <div className="bet-box">
            {[1, 5, 25, 50, 100].map((amount) => (
              <button
                key={amount}
                className={`btn ${!canBet ? "invalid" : ""}`}
                onClick={() => handleBet(amount)}
                disabled={!canBet}
              >
                ${amount}
              </button>
            ))}
          </div>

          <div className="money-display">
            <p>
              持ち金：<span>${totalMoney}</span>
            </p>
            <p>
              掛け金：
              <span>${splitMode ? split1Money + split2Money : betMoney}</span>
            </p>
          </div>
        </div>

        {/* ストラテジー */}
        <div className="strategy-area">
          <Image
            src={showStrategy ? "/img/strategy.gif" : "/img/gray.jpg"}
            alt="ベーシックストラテジー"
            width={263}
            height={440}
            className="strategy-img"
          />
          <div>
            <button
              className="switch-btn"
              onClick={() => setShowStrategy(!showStrategy)}
            >
              {showStrategy ? "非表示" : "表示"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

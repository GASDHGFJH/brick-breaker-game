// ====== 게임 상태 및 주요 변수 ======
let gameState = 'menu'; // 'menu', 'shop', 'playing', 'gameOver', 'explanation' [수정]
let money = 0; // 게임 재화 (누적 점수)

// ====== 게임 플레이 관련 변수 ======
let balls = [];
let paddle;
let bricks = [];
let items = [];
let arrows = [];
let score = 0;
let stage = 0;
let safetyNetActive = false; 
let safetyNetTimer = 0;

// ====== 스킬 관련 변수 ======
const ABILITY_COOLDOWN = 300; 
let abilityCooldownTimer = 0;
let stageAbilityUsed = false; 
let abilityVisualEffect = { type: null, timer: 0 }; 

// ====== 상점 관련 변수 ======
let selectedBallIndex = 0;
let shopScrollY = 0; 

let ballTypes = [
  { name: "기본 공", description: "특별한 능력이 없는 평범한 공입니다.", cost: 0, purchased: true },
  { name: "파워 볼", description: "벽돌에 2배의 데미지를 줍니다.", cost: 50, purchased: false },
  { name: "자이언트 볼", description: "공의 크기가 1.5배 커져 벽돌을 맞추기 쉬워집니다.", cost: 80, purchased: false },
  { name: "트리플 볼", description: "게임 시작 시 3개의 공을 가지고 시작합니다.", cost: 120, purchased: false },
  { name: "골든 볼", description: "벽돌 파괴 시 점수를 5점씩 얻습니다.", cost: 100, purchased: false },
  { name: "가속 볼", description: "벽돌과 충돌할 때마다 속도가 5%씩 증가합니다.", cost: 150, purchased: false },
  { name: "분열 볼", description: "벽돌과 처음 충돌 시 2개로 분열합니다.", cost: 180, purchased: false },
  { name: "고스트 볼", description: "패들에 닿으면 4초간 벽돌을 통과합니다.", cost: 300, purchased: false },
  { name: "쉴드 볼", description: "공이 바닥에 한번 떨어져도 막아주는 쉴드를 가집니다.", cost: 130, purchased: false},
  { name: "스티키 볼", description: "패들에 공이 붙습니다. 클릭해서 발사하세요.", cost: 160, purchased: false},
  { name: "체인 라이트닝 볼", description: "벽돌 파괴 시, 주변 다른 벽돌에 연쇄 피해를 줍니다.", cost: 220, purchased: false},
  { name: "루터 볼", description: "벽돌 파괴 시 아이템 드랍 확률이 증가합니다.", cost: 90, purchased: false},
  { name: "웨이비 볼", description: "공이 물결치며 움직입니다.", cost: 110, purchased: false},
  { name: "세이프티 넷 볼", description: "벽돌 파괴 시, 확률적으로 바닥에 안전망을 생성합니다.", cost: 190, purchased: false},
  { name: "콤보 킹 볼", description: "연속으로 벽돌을 맞추면 데미지가 증가합니다.", cost: 260, purchased: false},
  { name: "페이즈 볼", description: "일정 확률로 벽돌을 그대로 통과합니다.", cost: 140, purchased: false},
  { name: "어나힐레이터 볼", description: "속도가 느린 대신, 모든 벽돌을 한 방에 파괴합니다.", cost: 400, purchased: false},
  { name: "궁수 볼", description: "[F] 키를 눌러 전방으로 화살을 발사합니다. (시간 쿨다운)", cost: 230, purchased: false},
  { name: "해일 볼", description: "[F] 키를 눌러 모든 벽돌에 1의 피해를 줍니다. (스테이지당 1회)", cost: 450, purchased: false},
  { name: "유성 볼", description: "[F] 키를 눌러 모든 벽돌에 1의 피해를 줍니다. (스테이지당 1회)", cost: 500, purchased: false}
];

const stages = [
  [[0,1,1,1,1,1,1,0],[0,1,0,0,0,0,1,0],[0,1,0,0,0,0,1,0],[0,1,0,0,0,0,1,0],[0,0,0,0,0,0,0,0]],[[1,0,1,0,1,0,1,0],[0,1,0,1,0,1,0,1],[1,0,1,0,1,0,1,0],[0,1,0,1,0,1,0,1],[1,0,1,0,1,0,1,0]],[[1,1,1,1,1,1,1,1],[1,0,0,0,0,0,0,1],[1,0,1,1,1,1,0,1],[1,0,0,0,0,0,0,1],[1,1,1,0,1,1,1,1]],[[0,0,0,0,0,0,0,0],[1,1,1,1,1,1,1,1],[0,0,1,1,1,1,0,0],[0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0]],[[1,0,0,0,0,0,0,0],[1,1,0,0,0,0,0,0],[1,1,1,0,0,0,0,0],[1,1,1,1,0,0,0,0],[1,1,1,1,1,0,0,0]],[[1,1,1,0,0,1,1,1],[1,1,0,0,0,0,1,1],[1,0,0,0,0,0,0,1],[1,1,0,0,0,0,1,1],[1,1,1,0,0,1,1,1]],[[0,1,1,0,0,1,1,0],[1,0,0,1,1,0,0,1],[1,0,0,0,0,0,0,1],[0,1,0,0,0,0,1,0],[0,0,1,0,0,1,0,0]]
];

const ballColors = [
    [255, 255, 0], [255, 100, 0], [0, 200, 50], [150, 100, 255], 
    [255, 215, 0], [255, 0, 0], [200, 200, 200], [220, 220, 255], 
    [173, 216, 230], [218, 112, 214], [75, 0, 130], [46, 139, 87], [255, 105, 180], 
    [0, 255, 127], [255, 99, 71], [128, 128, 128], [64, 224, 208],
    [139, 69, 19], [65, 105, 225], [178, 34, 34]
];

ballTypes.forEach((ball, i) => ball.color = ballColors[i]);

function setup() {
  createCanvas(400, 600);
  paddle = new Paddle();
  ballTypes.forEach(ball => {
    if (!ball.applyAbility) {
        ball.applyAbility = (game) => {
            if (ball.name === '트리플 볼') {
                game.balls.push(new Ball(game.paddle.x + game.paddle.w / 2, game.paddle.y - 20, 0, -4));
                game.balls.push(new Ball(game.paddle.x + game.paddle.w / 2, game.paddle.y - 20, -2, -3.5));
                game.balls.push(new Ball(game.paddle.x + game.paddle.w / 2, game.paddle.y - 20, 2, -3.5));
            } else {
                 game.balls.push(new Ball(game.paddle.x + game.paddle.w / 2, game.paddle.y - 20, 0));
            }
        };
    }
  });
}

function draw() {
  background(51);
  switch (gameState) {
    case 'menu': showStartMenu(); break;
    case 'shop': showShop(); break;
    case 'playing': runGame(); break;
    case 'gameOver': showGameOverScreen(); break;
    case 'explanation': showExplanationScreen(); break; // [추가] 설명 화면 case
  }
  
  if (safetyNetActive) {
      safetyNetTimer--;
      if (safetyNetTimer <= 0) safetyNetActive = false;
      let alpha = map(safetyNetTimer, 0, 300, 0, 100);
      fill(0, 255, 127, alpha);
      rect(0, height - 10, width, 10);
  }
}

function mouseWheel(event) {
    if (gameState === 'shop') {
        const itemHeight = 65;
        const listHeight = ballTypes.length * itemHeight;
        const viewHeight = height - 100 - 80;
        const maxScroll = listHeight > viewHeight ? listHeight - viewHeight : 0;
        shopScrollY += event.delta;
        shopScrollY = constrain(shopScrollY, 0, maxScroll);
        return false;
    }
}

function keyPressed() {
    if (keyCode === 70 && gameState === 'playing') { // F key
        if (frameCount > abilityCooldownTimer) {
            const currentBallType = ballTypes[selectedBallIndex];
            if (!currentBallType.purchased) return;
            
            let skillUsed = false;
            switch(currentBallType.name) {
                case "궁수 볼":
                    arrows.push(new Arrow(paddle.x + paddle.w/2, paddle.y));
                    skillUsed = true;
                    break;
                case "해일 볼":
                    bricks.forEach(b => { if(!b.destroyed) { b.health--; if(b.health <= 0) {b.destroyed=true; score++;} } });
                    abilityVisualEffect = { type: 'wave', timer: 60 };
                    skillUsed = true;
                    break;
                case "유성 볼":
                    bricks.forEach(b => { if(!b.destroyed) { b.health--; if(b.health <= 0) {b.destroyed=true; score++;} } });
                    abilityVisualEffect = { type: 'meteor', timer: 60, x: random(width), y: -20 };
                    skillUsed = true;
                    break;
            }

            if (skillUsed) {
                abilityCooldownTimer = frameCount + ABILITY_COOLDOWN;
            }
        }
    }
    
    if (keyCode === 49 && gameState === 'playing') { // 1 key
        gameState = 'menu';
    }
}

/**********************************************************/
/*           [수정] 'explanation' 상태 클릭 처리 추가      */
/**********************************************************/
function mousePressed() {
  switch (gameState) {
    case 'menu': handleMenuClicks(); break;
    case 'shop': handleShopClicks(); break;
    case 'playing': for (let ball of balls) { if (ball.stuckToPaddle) ball.launch(); } break;
    case 'gameOver': handleGameOverClicks(); break;
    case 'explanation': handleExplanationClicks(); break;
  }
}

function runGame() {
  for (let i = arrows.length - 1; i >= 0; i--) {
      arrows[i].update();
      arrows[i].show();
      for (let j = bricks.length - 1; j >= 0; j--) {
          if (!bricks[j].destroyed && arrows[i].hits(bricks[j])) {
              bricks[j].health--;
              if (bricks[j].health <= 0) {
                  bricks[j].destroyed = true;
                  score++;
              }
              arrows.splice(i, 1);
              break; 
          }
      }
      if (arrows[i] && arrows[i].isOffScreen()) {
          arrows.splice(i, 1);
      }
  }

  for (let i = balls.length - 1; i >= 0; i--) {
    let ball = balls[i];
    ball.update();
    ball.checkEdges();
    ball.checkPaddle(paddle);
    ball.checkBricks(bricks);
    ball.show();
    if (ball.isOffScreen()) {
        if (ball.shieldActive) {
            ball.shieldActive = false;
            ball.y = paddle.y - ball.r;
            ball.yspeed *= -1;
        } else if (safetyNetActive && ball.y > height - 10 - ball.r) {
            ball.y = height - 10 - ball.r;
            ball.yspeed *= -1;
        }
        else {
             balls.splice(i, 1);
        }
    }
  }

  if (balls.length === 0 && arrows.length === 0) {
    money += score;
    gameState = 'gameOver';
  }

  paddle.update();
  paddle.show();
  paddle.updateEffect();

  for (let i = items.length - 1; i >= 0; i--) {
    items[i].update();
    items[i].show();
    if (items[i].hits(paddle)) {
      items[i].applyEffect(paddle, balls);
      items.splice(i, 1);
    } else if (items[i].y > height) {
      items.splice(i, 1);
    }
  }

  bricks.forEach(brick => {
    if (!brick.destroyed) brick.show();
  });

  drawUI();

  if (bricks.every(b => b.destroyed)) {
    stage++;
    if (stage >= stages.length) {
      money += score;
      gameState = 'gameOver';
    } else {
      balls = []; items = []; arrows = [];
      stageAbilityUsed = false; 
      loadStage(stage);
      paddle.reset();
      ballTypes[selectedBallIndex].applyAbility({ balls, paddle });
    }
  }
}

function startGame() {
  gameState = 'playing';
  score = 0;
  stage = 0;
  balls = []; items = []; arrows = [];
  paddle.reset();
  loadStage(stage);
  abilityCooldownTimer = 0; 
  stageAbilityUsed = false; 
  ballTypes[selectedBallIndex].applyAbility({ balls, paddle });
}

/**********************************************************/
/*           [수정] 메인 메뉴에 '게임 방법' 버튼 추가      */
/**********************************************************/
function showStartMenu() {
  textAlign(CENTER, CENTER);
  fill(255);
  textSize(32);
  text("브릭 브레이커", width / 2, 150);
  textSize(18);
  text(`보유한 돈: ${money} G`, width / 2, 220);
  
  fill(0, 150, 255);
  rect(width / 2 - 100, 300, 200, 50, 10);
  fill(255);
  textSize(24);
  text("게임 시작", width / 2, 325);
  
  fill(150, 150, 150);
  rect(width / 2 - 100, 370, 200, 50, 10);
  fill(255);
  textSize(24);
  text("상점", width / 2, 395);
  
  fill(150, 150, 150);
  rect(width / 2 - 100, 440, 200, 50, 10);
  fill(255);
  textSize(24);
  text("게임 방법", width / 2, 465);
}

/**********************************************************/
/*           [추가] '게임 방법' 화면 그리기 함수           */
/**********************************************************/
function showExplanationScreen() {
    textAlign(CENTER, TOP);
    fill(255);
    textSize(32);
    text("게임 방법", width / 2, 40);

    textAlign(LEFT, TOP);
    textSize(18);
    fill(0, 255, 255);
    text("■ 목표", 40, 100);
    fill(255);
    textSize(14);
    text("공을 튕겨 화면의 모든 벽돌을 파괴하세요!", 60, 130);
    
    textSize(18);
    fill(0, 255, 255);
    text("■ 조작 방법", 40, 180);
    fill(255);
    textSize(14);
    text("A / D : 패들 좌우 이동", 60, 210);
    text("F : 일부 공의 스킬 사용", 60, 235);
    text("1 : 게임 중 메뉴로 돌아가기", 60, 260);
    text("마우스 클릭 : 스티키 볼 발사", 60, 285);

    textSize(18);
    fill(0, 255, 255);
    text("■ 아이템", 40, 335);
    fill(255);
    textSize(14);
    fill(0, 255, 0); text("● 초록색: 패들이 넓어집니다.", 60, 365);
    fill(255, 165, 0); text("● 주황색: 공의 개수가 2배로 늘어납니다.", 60, 390);
    fill(255, 0, 255); text("● 자홍색: 모든 공의 데미지가 1 증가합니다.", 60, 415);
    fill(0, 0, 255); text("● 파란색: 패들이 자석처럼 아이템을 끌어당깁니다.", 60, 440);

    // 메뉴로 돌아가기 버튼
    const menuButtonY = height - 80;
    const menuButtonH = 50;
    fill(150, 150, 150);
    rect(width / 2 - 100, menuButtonY, 200, menuButtonH, 10);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(24);
    text("메뉴로", width / 2, menuButtonY + menuButtonH / 2);
}

function showShop() {
  textAlign(CENTER, CENTER);
  fill(255);
  textSize(32);
  text("상점", width / 2, 40);
  textSize(16);
  fill(200);
  text("마우스 휠로 스크롤하세요", width / 2, 70);

  for (let i = 0; i < ballTypes.length; i++) {
    const ball = ballTypes[i];
    const itemHeight = 65;
    const y = 100 + i * itemHeight - shopScrollY;

    if (y > height - 80 || y < 70) continue;

    fill(40);
    stroke(150);
    rect(20, y, width - 40, itemHeight - 5, 10);
    fill(ball.color);
    noStroke();
    ellipse(55, y + (itemHeight - 5) / 2, 25, 25);
    textAlign(LEFT, TOP);
    fill(255);
    textSize(13);
    text(ball.name, 90, y + 8);
    textSize(10);
    fill(200);
    text(ball.description, 90, y + 26, 170);
    textAlign(CENTER, CENTER);
    const buttonX = width - 100;
    const buttonY = y + (itemHeight - 35) / 2;
    const buttonW = 70;
    const buttonH = 30;
    if (ball.purchased) {
      if (selectedBallIndex === i) {
        fill(0, 150, 0); rect(buttonX, buttonY, buttonW, buttonH, 5); fill(255); textSize(13);
        text("장착중", buttonX + buttonW / 2, buttonY + buttonH / 2);
      } else {
        fill(0, 100, 200); rect(buttonX, buttonY, buttonW, buttonH, 5); fill(255); textSize(13);
        text("선택", buttonX + buttonW / 2, buttonY + buttonH / 2);
      }
    } else {
      fill(money >= ball.cost ? [200, 50, 50] : [100]);
      rect(buttonX, buttonY, buttonW, buttonH, 5); fill(255); textSize(13);
      text(`구매(${ball.cost}G)`, buttonX + buttonW / 2, buttonY + buttonH / 2);
    }
  }
  const menuButtonY = height - 60;
  const menuButtonH = 50;
  fill(150, 150, 150);
  rect(width / 2 - 100, menuButtonY, 200, menuButtonH, 10);
  fill(255);
  textSize(24);
  text("메뉴로", width / 2, menuButtonY + menuButtonH / 2);
}

function showGameOverScreen() {
  textAlign(CENTER, CENTER);
  textSize(48);
  fill(stage >= stages.length ? [60, 255, 60] : [255, 0, 0]);
  text(stage >= stages.length ? "YOU WIN!" : "GAME OVER", width / 2, 150);
  fill(255);
  textSize(20);
  text(`이번 게임 점수: ${score}`, width / 2, 220);
  text(`총 보유한 돈: ${money} G`, width / 2, 250);
  fill(0, 150, 255);
  rect(width / 2 - 100, 320, 200, 50, 10);
  fill(255);
  textSize(24);
  text("재시작", width / 2, 345);
  fill(150, 150, 150);
  rect(width / 2 - 100, 390, 200, 50, 10);
  fill(255);
  textSize(24);
  text("메뉴로", width / 2, 415);
}

function drawUI() {
  fill(255); textSize(16);
  textAlign(LEFT, TOP);
  text("Score: " + score, 10, 20);
  textAlign(RIGHT, TOP);
  text("Stage: " + (stage + 1), width - 10, 20);
  
  const cooldownLeft = abilityCooldownTimer - frameCount;
  const activeBall = ballTypes[selectedBallIndex];
  const hasAbility = ["궁수 볼", "해일 볼", "유성 볼"].includes(activeBall.name);

  if (hasAbility && activeBall.purchased) {
      const barWidth = 100;
      const barX = width / 2 - barWidth / 2;
      const barY = height - 20;

      textAlign(CENTER, BOTTOM);
      
      if (activeBall.name === "궁수 볼") {
          const cooldownLeft = abilityCooldownTimer - frameCount;
          if (cooldownLeft > 0) {
              fill(100); rect(barX, barY, barWidth, 10, 5);
              fill(255, 0, 0); const p = map(cooldownLeft, ABILITY_COOLDOWN, 0, barWidth, 0);
              rect(barX, barY, p, 10, 5); fill(255);
              text(`${(cooldownLeft / 60).toFixed(1)}s`, width / 2, barY - 2);
          } else {
              fill(0, 255, 0); rect(barX, barY, barWidth, 10, 5); fill(0);
              text("스킬 사용 가능 [F]", width / 2, barY + 8);
          }
      } else { 
          if (stageAbilityUsed) {
              fill(100); rect(barX, barY, barWidth, 10, 5);
              fill(255);
              text("이번 스테이지에서 사용함", width / 2, barY - 2);
          } else {
              fill(0, 255, 0); rect(barX, barY, barWidth, 10, 5); fill(0);
              text("스킬 사용 가능 [F]", width / 2, barY + 8);
          }
      }
  }

  if (abilityVisualEffect.timer > 0) {
      abilityVisualEffect.timer--;
      let effect = abilityVisualEffect;
      let progress = 1 - effect.timer / 60;
      if (effect.type === 'wave') {
          let waveY = map(progress, 0, 1, height, -100);
          let alpha = map(progress, 0.5, 1, 200, 0);
          fill(65, 105, 225, alpha); noStroke(); rect(0, waveY, width, 100);
      } else if (effect.type === 'meteor') {
          let meteorY = map(progress, 0, 1, effect.y, height + 100);
          fill(178, 34, 34); ellipse(effect.x, meteorY, 40, 40);
          fill(255, 165, 0, 150); ellipse(effect.x, meteorY, 50, 50);
      }
  }
}

/**********************************************************/
/*           [수정] '게임 방법' 버튼 클릭 처리 추가        */
/**********************************************************/
function handleMenuClicks() {
  if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > 300 && mouseY < 350) startGame();
  if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > 370 && mouseY < 420) {
      gameState = 'shop'; shopScrollY = 0;
  }
  if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > 440 && mouseY < 490) {
      gameState = 'explanation';
  }
}

function handleShopClicks() {
  const menuButtonY = height - 60;
  if (mouseY > menuButtonY && mouseY < menuButtonY + 50 && mouseX > width/2 - 100 && mouseX < width/2 + 100) {
    gameState = 'menu'; return;
  }
  for (let i = 0; i < ballTypes.length; i++) {
    const itemHeight = 65;
    const y = 100 + i * itemHeight - shopScrollY;
    const buttonX = width - 100;
    const buttonY = y + (itemHeight - 35) / 2;
    const buttonW = 70;
    const buttonH = 30;
    if (mouseX > buttonX && mouseX < buttonX + buttonW && mouseY > buttonY && mouseY < buttonY + buttonH) {
      const ball = ballTypes[i];
      if (ball.purchased) { if (selectedBallIndex !== i) selectedBallIndex = i; } 
      else { if (money >= ball.cost) { money -= ball.cost; ball.purchased = true; } }
      return;
    }
  }
}

/**********************************************************/
/*           [추가] '게임 방법' 화면 클릭 처리 함수        */
/**********************************************************/
function handleExplanationClicks() {
    const menuButtonY = height - 80;
    if (mouseY > menuButtonY && mouseY < menuButtonY + 50 && mouseX > width/2-100 && mouseX < width/2+100) {
        gameState = 'menu';
    }
}

function handleGameOverClicks() {
  if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > 320 && mouseY < 370) startGame();
  if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > 390 && mouseY < 440) gameState = 'menu';
}

function loadStage(s) {
  bricks = []; let layout = stages[s]; let brickWidth = width / layout[0].length;
  for (let r = 0; r < layout.length; r++) {
    for (let c = 0; c < layout[r].length; c++) {
      if (layout[r][c] === 1) bricks.push(new Brick(c * brickWidth, r * 30 + 50, brickWidth - 2, 25));
    }
  }
}

// ====== 클래스 정의 ======

class Arrow {
    constructor(x, y) {
        this.x = x; this.y = y; this.w = 4; this.h = 15; this.speed = 7;
    }
    update() { this.y -= this.speed; }
    show() { fill(255, 255, 0); noStroke(); rect(this.x - this.w/2, this.y, this.w, this.h); }
    isOffScreen() { return this.y < -this.h; }
    hits(brick) { return this.x > brick.x && this.x < brick.x + brick.w && this.y > brick.y && this.y < brick.y + brick.h; }
}

class Ball {
  constructor(x, y, xspeed, yspeed) {
    this.ballType = ballTypes[selectedBallIndex];
    this.r = 10; this.x = x || paddle.x + paddle.w / 2; this.y = y || paddle.y - 20;
    this.xspeed = xspeed != null ? xspeed : random(-3, 3); this.yspeed = yspeed || -4;
    this.color = this.ballType.color.slice(); this.damage = 1; this.hasSplit = false;
    this.isGhost = false; this.ghostTimer = 0; this.shieldActive = false;
    this.stuckToPaddle = false; this.waveAngle = 0; this.combo = 0;
    if(this.ballType.purchased) {
        switch(this.ballType.name) {
            case "파워 볼": this.damage = 2; break; case "자이언트 볼": this.r *= 1.5; break;
            case "어나힐레이터 볼": this.damage = 999; this.xspeed *= 0.5; this.yspeed *= 0.5; break;
            case "쉴드 볼": this.shieldActive = true; break; case "스티키 볼": this.stuckToPaddle = true; break;
        }
    }
  }
  isOffScreen() { return this.y > height + this.r; }
  update() {
    if (this.stuckToPaddle) { this.x = paddle.x + paddle.w / 2; this.y = paddle.y - this.r; return; }
    if (this.ballType.name === '웨이비 볼' && this.ballType.purchased) {
        this.waveAngle += 0.1; let p = createVector(this.yspeed, -this.xspeed).normalize();
        this.x += p.x * sin(this.waveAngle) * 2; this.y += p.y * sin(this.waveAngle) * 2;
    }
    this.x += this.xspeed; this.y += this.yspeed;
    if (this.isGhost && frameCount > this.ghostTimer) this.isGhost = false;
  }
  checkEdges() { if (this.x < this.r || this.x > width - this.r) this.xspeed *= -1; if (this.y < this.r) this.yspeed *= -1; }
  checkPaddle(p) {
    if (this.y + this.r > p.y && this.y - this.r < p.y + p.h && this.x > p.x && this.x < p.x + p.w) {
      if(this.yspeed > 0) {
        this.combo = 0; this.damage = (this.ballType.name === '파워 볼' && this.ballType.purchased) ? 2 : 1;
        if (this.ballType.name === '스티키 볼' && this.ballType.purchased) { this.stuckToPaddle = true; return; }
        let angle = map(this.x, p.x, p.x + p.w, -PI / 3, PI / 3);
        const bounceSpeed = sqrt(this.xspeed*this.xspeed + this.yspeed*this.yspeed);
        this.xspeed = bounceSpeed * sin(angle); this.yspeed = -bounceSpeed * cos(angle); this.y = p.y - this.r;
        if (this.ballType.name === '고스트 볼' && this.ballType.purchased) {
            this.isGhost = true;
            this.ghostTimer = frameCount + 240; 
        }
      }
    }
  }
  launch() { this.stuckToPaddle = false; this.yspeed = -5; this.xspeed = random(-3, 3); }
  chainLightning(from) {
      let to=null; let dMin=100;
      for(let b of bricks){if(!b.destroyed&&b!==from){let d=dist(from.x,from.y,b.x,b.y);if(d<dMin){dMin=d; to=b}}}
      if(to){stroke(255,255,0,200);strokeWeight(3);line(from.x+from.w/2,from.y+from.h/2,to.x+to.w/2,to.y+to.h/2);strokeWeight(1);to.health--;if(to.health<=0)to.destroyed=true;score++}
  }
  checkBricks(bricks) {
    for (let b of bricks) {
        if (b.destroyed) continue;
        let cX = constrain(this.x, b.x, b.x + b.w); let cY = constrain(this.y, b.y, b.y + b.h);
        if (dist(this.x, this.y, cX, cY) < this.r) {
            if (this.isGhost) continue;
            if (this.ballType.name === '페이즈 볼' && this.ballType.purchased && random(1) < 0.2) continue;
            
            let oL=(this.x+this.r)-b.x;let oR=(b.x+b.w)-(this.x-this.r);let oT=(this.y+this.r)-b.y;let oB=(b.y+b.h)-(this.y-this.r);
            let mX=min(oL,oR);let mY=min(oT,oB);
            if(mX<mY){this.xspeed*=-1;this.x+=(this.xspeed>0?mX:-mX)}else{this.yspeed*=-1;this.y+=(this.yspeed>0?mY:-mY)}
            
            if (this.ballType.name === '콤보 킹 볼' && this.ballType.purchased) { this.combo++; this.damage = 1 + floor(this.combo / 3); }
            b.health -= this.damage;
            if (this.ballType.name==='분열 볼'&&!this.hasSplit&&this.ballType.purchased){let nB=new Ball(this.x,this.y,-this.xspeed,this.yspeed);nB.hasSplit=true;balls.push(nB);this.hasSplit=true}
            if(this.ballType.name==='가속 볼'&&this.ballType.purchased){this.xspeed*=1.05;this.yspeed*=1.05}
            if (b.health <= 0) {
                b.destroyed=true; score+=(this.ballType.name==='골든 볼'&&this.ballType.purchased)?5:1;
                if(this.ballType.name==='체인 라이트닝 볼'&&this.ballType.purchased)this.chainLightning(b);
                if(this.ballType.name==='세이프티 넷 볼'&&this.ballType.purchased&&random(1)<0.1){safetyNetActive=true;safetyNetTimer=300}
                let iDC=(this.ballType.name==='루터 볼'&&this.ballType.purchased)?0.6:0.4;
                if(random(1)<iDC){let r=random(1);let t;if(r<0.25)t="paddleWide";else if(r<0.5)t="ballDouble";else if(r<0.75)t="ballDamageUp";else t="paddleMagnet";items.push(new Item(b.x+b.w/2,b.y+b.h,t))}
            }
            return; 
        }
    }
  }
  show() {
    let c = color(this.color); if(this.isGhost)c.setAlpha(100);
    if(this.shieldActive){fill(0,150,255,100);ellipse(this.x,this.y,this.r*2+10)}
    fill(c); noStroke(); ellipse(this.x, this.y, this.r * 2);
  }
}
class Paddle {
  constructor() { this.baseWidth = 140; this.h = 15; this.speed = 9; this.reset(); }
  reset() { this.w = this.baseWidth; this.effectActive = false; this.effectTimer = 0; this.magnetActive = false; this.magnetStartTime = 0; this.resetPosition(); }
  resetPosition() { this.x = width / 2 - this.w / 2; this.y = height - 30; }
  update() {
    if (keyIsDown(65)) this.x -= this.speed; if (keyIsDown(68)) this.x += this.speed;
    this.x = constrain(this.x, 0, width - this.w);
    if(this.magnetActive){for(let i of items){let dx=(this.x+this.w/2)-i.x;let dy=this.y-i.y;if(sqrt(dx*dx+dy*dy)<150){i.x+=dx*0.1;i.y+=dy*0.1}}}
  }
  show() { fill(255); rect(this.x, this.y, this.w, this.h, 5); }
  applyItemEffect() { this.w = this.baseWidth * 1.5; this.effectActive = true; this.effectTimer = 500; }
  activateMagnet() { this.magnetActive = true; this.magnetStartTime = frameCount; }
  updateEffect() {
    if (this.effectActive) { this.effectTimer--; if (this.effectTimer <= 0) { this.w = this.baseWidth; this.effectActive = false; } }
    if (this.magnetActive) { if (frameCount - this.magnetStartTime > 500) { this.magnetActive = false; } }
  }
}

class Brick {
  constructor(x, y, w, h) { 
      this.x = x; this.y = y; this.w = w; this.h = h; 
      this.destroyed = false; 
      this.maxHealth = 5 + stage * 2; 
      this.health = this.maxHealth; 
  }
  show() {
    if (this.destroyed) return; 
    const from = color(100, 100, 255); const to = color(255, 100, 100);
    fill(lerpColor(to, from, this.health / this.maxHealth)); 
    stroke(0); rect(this.x, this.y, this.w, this.h);
    fill(255); textSize(12); textAlign(CENTER, CENTER); 
    text(this.health, this.x + this.w / 2, this.y + this.h / 2);
  }
}
class Item {
  constructor(x, y, type) { this.x = x; this.y = y; this.size = 20; this.speed = 3; this.type = type; }
  update() { this.y += this.speed; }
  show() {
    noStroke(); if (this.type === "paddleWide") fill(0, 255, 0); else if (this.type === "ballDouble") fill(255, 165, 0);
    else if (this.type === "ballDamageUp") fill(255, 0, 255); else if (this.type === "paddleMagnet") fill(0, 0, 255);
    ellipse(this.x, this.y, this.size);
  }
  hits(p) { return this.y + this.size/2 > p.y && this.y - this.size/2 < p.y + p.h && this.x > p.x && this.x < p.x + p.w; }
  applyEffect(p, balls) {
    if (this.type === "paddleWide") p.applyItemEffect();
    else if (this.type === "ballDouble") { let c=balls.length;for(let i=0;i<c;i++){let b=balls[i];let nB=new Ball(b.x,b.y,-b.xspeed,b.yspeed);nB.damage=b.damage;balls.push(nB)}}
    else if (this.type === "ballDamageUp") balls.forEach(b => b.damage++);
    else if (this.type === "paddleMagnet") p.activateMagnet();
  }
}
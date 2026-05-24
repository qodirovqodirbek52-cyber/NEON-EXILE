// game.js

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = innerWidth;
canvas.height = innerHeight;

/* UI */

const hpText = document.getElementById("hp");
const heatText = document.getElementById("heat");
const scoreText = document.getElementById("score");
const levelText = document.getElementById("level");
const recordText = document.getElementById("record");

const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");

/* MOBILE */

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");
const shootBtn = document.getElementById("shootBtn");

/* GAME */

let gameStarted = false;

let score = 0;
let level = 1;

let record = localStorage.getItem("neon-record") || 0;

recordText.innerText = record;

/* INPUT */

const keys = {};

window.addEventListener("keydown",(e)=>{
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup",(e)=>{
  keys[e.key.toLowerCase()] = false;
});

/* PLAYER */

class Player{

  constructor(){

    this.x = canvas.width / 2;
    this.y = canvas.height / 2;

    this.radius = 20;

    this.speed = 5;

    this.hp = 100;

    this.heat = 0;

  }

  draw(){

    ctx.save();

    ctx.shadowBlur = 30;
    ctx.shadowColor = "#00f0ff";

    ctx.beginPath();

    ctx.fillStyle = "#00f0ff";

    ctx.arc(
      this.x,
      this.y,
      this.radius,
      0,
      Math.PI*2
    );

    ctx.fill();

    ctx.restore();

  }

  move(){

    if(keys["w"]) this.y -= this.speed;
    if(keys["s"]) this.y += this.speed;
    if(keys["a"]) this.x -= this.speed;
    if(keys["d"]) this.x += this.speed;

    this.x = Math.max(
      this.radius,
      Math.min(canvas.width-this.radius,this.x)
    );

    this.y = Math.max(
      this.radius,
      Math.min(canvas.height-this.radius,this.y)
    );

  }

  update(){

    this.move();

    this.heat -= 0.05;

    if(this.heat < 0){
      this.heat = 0;
    }

    this.draw();

  }

}

const player = new Player();

/* BULLETS */

class Bullet{

  constructor(x,y,angle){

    this.x = x;
    this.y = y;

    this.radius = 5;

    this.speed = 12;

    this.dx = Math.cos(angle) * this.speed;
    this.dy = Math.sin(angle) * this.speed;

  }

  draw(){

    ctx.save();

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#ff00c8";

    ctx.beginPath();

    ctx.fillStyle = "#ff00c8";

    ctx.arc(
      this.x,
      this.y,
      this.radius,
      0,
      Math.PI*2
    );

    ctx.fill();

    ctx.restore();

  }

  update(){

    this.x += this.dx;
    this.y += this.dy;

    this.draw();

  }

}

const bullets = [];

/* ENEMIES */

class Enemy{

  constructor(){

    const side = Math.floor(Math.random()*4);

    if(side === 0){

      this.x = Math.random()*canvas.width;
      this.y = -50;

    }

    if(side === 1){

      this.x = canvas.width + 50;
      this.y = Math.random()*canvas.height;

    }

    if(side === 2){

      this.x = Math.random()*canvas.width;
      this.y = canvas.height + 50;

    }

    if(side === 3){

      this.x = -50;
      this.y = Math.random()*canvas.height;

    }

    this.radius = 20 + Math.random()*20;

    this.speed = 1 + level * 0.3;

  }

  draw(){

    ctx.save();

    ctx.shadowBlur = 30;
    ctx.shadowColor = "red";

    ctx.beginPath();

    ctx.fillStyle = "#ff2a2a";

    ctx.arc(
      this.x,
      this.y,
      this.radius,
      0,
      Math.PI*2
    );

    ctx.fill();

    ctx.restore();

  }

  update(){

    const angle = Math.atan2(
      player.y - this.y,
      player.x - this.x
    );

    this.x += Math.cos(angle) * this.speed;
    this.y += Math.sin(angle) * this.speed;

    this.draw();

  }

}

const enemies = [];

/* SHOOT */

function shoot(targetX,targetY){

  const angle = Math.atan2(
    targetY - player.y,
    targetX - player.x
  );

  bullets.push(
    new Bullet(
      player.x,
      player.y,
      angle
    )
  );

  player.heat += 2;

}

/* MOUSE */

window.addEventListener("click",(e)=>{

  if(!gameStarted) return;

  shoot(
    e.clientX,
    e.clientY
  );

});

/* MOBILE SHOOT */

shootBtn.addEventListener("touchstart",(e)=>{

  e.preventDefault();

  shoot(
    player.x + 100,
    player.y
  );

});

/* SPAWN */

setInterval(()=>{

  if(gameStarted){

    enemies.push(
      new Enemy()
    );

  }

},1000);

/* LEVEL */

function levelSystem(){

  level = Math.floor(score / 100) + 1;

  levelText.innerText = level;

}

/* COLLISION */

function collision(){

  enemies.forEach((enemy,ei)=>{

    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;

    const dist = Math.hypot(dx,dy);

    if(dist < enemy.radius + player.radius){

      player.hp -= 1;

      if(player.hp <= 0){

        gameOver();

      }

    }

    bullets.forEach((bullet,bi)=>{

      const dx = enemy.x - bullet.x;
      const dy = enemy.y - bullet.y;

      const dist = Math.hypot(dx,dy);

      if(dist < enemy.radius + bullet.radius){

        bullets.splice(bi,1);
        enemies.splice(ei,1);

        score += 10;

        if(score > record){

          record = score;

          localStorage.setItem(
            "neon-record",
            record
          );

        }

      }

    });

  });

}

/* GAME OVER */

function gameOver(){

  gameStarted = false;

  overlay.style.display = "flex";

  overlay.innerHTML = `
    <h1>YOU DIED</h1>

    <p>
      SCORE: ${score}<br>
      RECORD: ${record}
    </p>

    <button id="startBtn" onclick="location.reload()">
      RESTART
    </button>
  `;

}

/* BACKGROUND */

function background(){

  ctx.fillStyle = "rgba(5,5,16,0.18)";

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  for(let i=0;i<2;i++){

    ctx.fillStyle = "rgba(255,255,255,0.05)";

    ctx.fillRect(
      Math.random()*canvas.width,
      Math.random()*canvas.height,
      2,
      2
    );

  }

}

/* UI */

function updateUI(){

  hpText.innerText = player.hp;
  heatText.innerText = Math.floor(player.heat);
  scoreText.innerText = score;
  recordText.innerText = record;

}

/* MOBILE MOVE */

let touchActive = false;

let joystickData = {
  x:0,
  y:0
};

joystick.addEventListener("touchstart",()=>{

  touchActive = true;

});

joystick.addEventListener("touchmove",(e)=>{

  e.preventDefault();

  const touch = e.touches[0];

  const rect = joystick.getBoundingClientRect();

  const centerX = rect.left + rect.width/2;
  const centerY = rect.top + rect.height/2;

  const dx = touch.clientX - centerX;
  const dy = touch.clientY - centerY;

  const distance = Math.min(
    40,
    Math.hypot(dx,dy)
  );

  const angle = Math.atan2(dy,dx);

  const moveX = Math.cos(angle)*distance;
  const moveY = Math.sin(angle)*distance;

  stick.style.left = `${35 + moveX}px`;
  stick.style.top = `${35 + moveY}px`;

  joystickData.x = moveX / 40;
  joystickData.y = moveY / 40;

});

joystick.addEventListener("touchend",()=>{

  touchActive = false;

  joystickData.x = 0;
  joystickData.y = 0;

  stick.style.left = "35px";
  stick.style.top = "35px";

});

/* ANIMATE */

function animate(){

  requestAnimationFrame(animate);

  background();

  if(!gameStarted) return;

  player.update();

  if(touchActive){

    player.x += joystickData.x * player.speed;
    player.y += joystickData.y * player.speed;

  }

  bullets.forEach((bullet,index)=>{

    bullet.update();

    if(
      bullet.x < 0 ||
      bullet.x > canvas.width ||
      bullet.y < 0 ||
      bullet.y > canvas.height
    ){

      bullets.splice(index,1);

    }

  });

  enemies.forEach((enemy)=>{

    enemy.update();

  });

  collision();

  levelSystem();

  updateUI();

}

animate();

/* START */

startBtn.addEventListener("click",()=>{

  overlay.style.display = "none";

  gameStarted = true;

});

/* RESIZE */

window.addEventListener("resize",()=>{

  canvas.width = innerWidth;
  canvas.height = innerHeight;

});
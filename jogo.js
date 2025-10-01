console.log("Inicializando jogo...");

let playerHealth = 100;
let maxPlayerHealth = 100;
let playerMana = 100;
let maxPlayerMana = 100;
let playerDefenseBuff = 0; 
let playerDefenseDebuff = 0;

class Player {
    constructor(playerType, damage, manaCost, special = null) {
        this.playerType = playerType;
        this.damage = damage;
        this.manaCost = manaCost;
        this.special = special; 
        this.observers = [];
        console.log(`Jogador ${playerType} criado com dano ${damage}, custo de mana ${manaCost}`);
    }

    attack() {
        if (playerMana < this.manaCost) {
            logAction(`Mana insuficiente para ${this.playerType}!`);
            return false;
        }
        playerMana -= this.manaCost;
        updatePlayerManaDisplay(playerMana);
        console.log(`${this.playerType} atacando...`);
        let action = "";
        let effectiveDamage = this.damage;
        if (this.playerType === "Cavaleiro") {
            action = "Golpeia com espada";
            playerDefenseBuff = 0.2; 
            logAction(`Cavaleiro aplica buff de defesa: dano recebido reduzido em 20% no próximo turno.`);
        } else if (this.playerType === "Arqueiro") {
            action = "Dispara flecha";
            if (Math.random() < 0.3) { 
                effectiveDamage = Math.round(effectiveDamage * 1.5);
                logAction(`Crítico! Dano aumentado para ${effectiveDamage}.`);
            }
        } else if (this.playerType === "Mago") {
            action = "Lança feitiço";
        } else if (this.playerType === "Bárbaro") {
            action = "Ataca com fúria";
            playerDefenseDebuff = 0.2; 
            logAction(`Bárbaro entra em fúria: dano recebido aumentado em 20% no próximo turno.`);
        } else if (this.playerType === "Sacerdote") {
            action = "Invoca luz divina";
            playerHealth = Math.min(maxPlayerHealth, playerHealth + 8);
            logAction(`Sacerdote cura 8 de vida! Vida do jogador agora: ${playerHealth}`);
            updatePlayerHealthDisplay(playerHealth);
        }
        logAction(`${this.playerType}: ${action}`);
        enemy.takeDamage(effectiveDamage);
        this.notifyObservers();
        return true;
    }

    registerObserver(observer) {
        this.observers.push(observer);
    }

    notifyObservers() {
        this.observers.forEach(observer => observer.update());
    }

    getPlayerType() {
        return this.playerType;
    }
}

class PlayerObserver {
    constructor(player) {
        this.player = player;
        player.registerObserver(this);
        console.log(`Observador registrado para ${player.getPlayerType()}`);
    }

    update() {
        logAction(`${this.player.getPlayerType()} atacou.`);
    }
}

class Enemy {
    constructor(health, minDamage, maxDamage) {
        this.health = health;
        this.maxHealth = health;
        this.minDamage = minDamage;
        this.maxDamage = maxDamage;
        this.blockAmount = 0; 
        this.observers = [];
        console.log(`Inimigo criado com ${health} de vida e dano entre ${minDamage}-${maxDamage}`);
    }

    takeDamage(damage) {
        let effectiveDamage = Math.round(damage - this.blockAmount);
        effectiveDamage = Math.max(0, effectiveDamage);
        this.health = Math.max(0, this.health - effectiveDamage);
        updateHealthDisplay(this.health);
        logAction(`Inimigo recebe ${effectiveDamage} de dano (após bloqueio de ${this.blockAmount})! Vida atual: ${this.health}`);
        this.blockAmount = 0; 
        if (this.health <= 0) {
            logAction("Inimigo derrotado! Você venceu!");
            disableButtons();
        } else {
            this.act();
        }
        this.notifyObservers();
    }

    act() {
       
        playerMana = Math.min(maxPlayerMana, playerMana + 15);
        updatePlayerManaDisplay(playerMana);
        logAction(`Mana regenerada: +15. Mana atual: ${playerMana}`);

     
        const random = Math.random();
        if (random < 0.6) { 
            let damageDealt = Math.round(Math.random() * (this.maxDamage - this.minDamage) + this.minDamage);
            damageDealt = Math.round(damageDealt + (playerDefenseDebuff * damageDealt)); 
            damageDealt = Math.round(damageDealt - (playerDefenseBuff * damageDealt)); 
            damageDealt = Math.max(0, damageDealt);
            playerHealth = Math.max(0, playerHealth - damageDealt);
            logAction(`Inimigo ataca e causa ${damageDealt} de dano! Vida do jogador agora: ${playerHealth}`);
            updatePlayerHealthDisplay(playerHealth);
            if (playerHealth <= 0) {
                logAction("Você foi derrotado! Game Over.");
                disableButtons();
            }
        } else if (random < 0.8) { 
            const healAmount = Math.round(Math.random() * (20 - 8) + 8); 
            this.health = Math.min(this.maxHealth, this.health + healAmount);
            logAction(`Inimigo se cura em ${healAmount}! Vida atual: ${this.health}`);
            updateHealthDisplay(this.health);
        } else { 
            this.blockAmount = Math.round(Math.random() * (15 - 8) + 8); 
            logAction(`Inimigo bloqueia, reduzindo o próximo dano em ${this.blockAmount}!`);
        }
        
        playerDefenseBuff = 0;
        playerDefenseDebuff = 0;
    }

    registerObserver(observer) {
        this.observers.push(observer);
    }

    notifyObservers() {
        this.observers.forEach(observer => observer.update());
    }

    reset() {
        this.health = this.maxHealth;
        this.blockAmount = 0;
        updateHealthDisplay(this.health);
        console.log("Inimigo reiniciado");
    }
}

class EnemyObserver {
    constructor(enemy) {
        this.enemy = enemy;
        enemy.registerObserver(this);
        console.log("Observador de inimigo registrado");
    }

    update() {
        if (this.enemy.health <= 0) {
            logAction("O inimigo foi aniquilado!");
        } else {
            logAction("O inimigo ainda está lutando!");
        }
    }
}


const enemy = new Enemy(100, 12, 25);
new EnemyObserver(enemy);


const knight = new Player("Cavaleiro", 10, 12, "defesa");
const archer = new Player("Arqueiro", 15, 18, "critico");
const wizard = new Player("Mago", 20, 30);
const barbarian = new Player("Bárbaro", 25, 35, "furia");
const priest = new Player("Sacerdote", 12, 25, "cura");
new PlayerObserver(knight);
new PlayerObserver(archer);
new PlayerObserver(wizard);
new PlayerObserver(barbarian);
new PlayerObserver(priest);


function logAction(message) {
    const log = document.getElementById("log");
    if (log) {
        log.value += message + "\n";
        log.scrollTop = log.scrollHeight; 
        console.log("Log: ", message);
    } else {
        console.error("Elemento de log não encontrado!");
    }
}


function updatePlayerManaDisplay(mana) {
    const manaDisplay = document.getElementById("playerMana");
    if (manaDisplay) {
        manaDisplay.textContent = Math.round(mana);
        console.log(`Mana atualizada: ${mana}`);
    } else {
        console.error("Elemento de mana não encontrado!");
    }
}


function updatePlayerHealthDisplay(health) {
    const healthDisplay = document.getElementById("playerHealth");
    const healthBar = document.getElementById("playerHealthBar");
    if (healthDisplay && healthBar) {
        healthDisplay.textContent = Math.round(health);
        const percentage = (health / maxPlayerHealth) * 100;
        healthBar.style.width = `${percentage}%`;
        healthBar.className = "h-6 rounded-full transition-all duration-500";
        if (percentage > 50) {
            healthBar.classList.add("bg-blue-500");
        } else if (percentage > 20) {
            healthBar.classList.add("bg-yellow-500");
        } else {
            healthBar.classList.add("bg-red-500");
        }
        console.log(`Vida do jogador atualizada: ${health}, ${percentage}%, classe: ${healthBar.className}`);
    } else {
        console.error("Elementos de vida do jogador não encontrados!");
    }
}


function updateHealthDisplay(health) {
    const healthDisplay = document.getElementById("enemyHealth");
    const healthBar = document.getElementById("healthBar");
    if (healthDisplay && healthBar) {
        healthDisplay.textContent = Math.round(health);
        const percentage = (health / enemy.maxHealth) * 100;
        healthBar.style.width = `${percentage}%`;
        healthBar.className = "h-6 rounded-full transition-all duration-500";
        if (percentage > 50) {
            healthBar.classList.add("bg-green-500");
        } else if (percentage > 20) {
            healthBar.classList.add("bg-yellow-500");
        } else {
            healthBar.classList.add("bg-red-500");
        }
        console.log(`Vida do inimigo atualizada: ${health}, ${percentage}%, classe: ${healthBar.className}`);
    } else {
        console.error("Elementos de vida do inimigo não encontrados!");
    }
}


function triggerAttack(playerType) {
    console.log(`Botão de ataque clicado: ${playerType}`);
    if (playerHealth <= 0 || enemy.health <= 0) {
        console.log("Jogo terminado");
        return;
    }
    let attacked = false;
    if (playerType === "Cavaleiro") {
        attacked = knight.attack();
    } else if (playerType === "Arqueiro") {
        attacked = archer.attack();
    } else if (playerType === "Mago") {
        attacked = wizard.attack();
    } else if (playerType === "Bárbaro") {
        attacked = barbarian.attack();
    } else if (playerType === "Sacerdote") {
        attacked = priest.attack();
    } else {
        console.error(`Tipo de jogador desconhecido: ${playerType}`);
    }
    if (!attacked) {
        
        return;
    }
}


function disableButtons() {
    const buttons = document.querySelectorAll('button:not([onclick="resetGame()"])');
    buttons.forEach(button => {
        button.disabled = true;
        console.log(`Botão ${button.textContent} desabilitado`);
    });
}


function resetGame() {
    console.log("Reiniciando jogo...");
    enemy.reset();
    playerHealth = maxPlayerHealth;
    playerMana = maxPlayerMana;
    playerDefenseBuff = 0;
    playerDefenseDebuff = 0;
    updatePlayerHealthDisplay(playerHealth);
    updatePlayerManaDisplay(playerMana);
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.disabled = false;
        console.log(`Botão ${button.textContent} habilitado`);
    });
    const log = document.getElementById("log");
    if (log) {
        log.value = "";
        logAction("Jogo reiniciado. Vida e mana restaurados.");
    } else {
        console.error("Elemento de log não encontrado ao reiniciar!");
    }
}


console.log("Jogo inicializado com sucesso!");
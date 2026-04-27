/**
 * CodeQuest — Quest Logic & Audio Engine
 */

// 1. Audio Configuration
const SOUNDS = {
  hover: new Audio('assets/sounds/ui-hover.mp3'),
  click: new Audio('assets/sounds/ui-click.mp3'),
  unlock: new Audio('assets/sounds/quest-unlock.mp3'),
  success: new Audio('assets/sounds/success-fanfare.mp3')
};

// Adjust volumes to keep it professional
Object.values(SOUNDS).forEach(s => s.volume = 0.4);

// 2. Quest State Management
const QuestApp = {
  currentXP: 0,
  completedQuests: [],

  init() {
    this.bindEvents();
    this.refreshQuestStates();
    console.log("⚔️ Quest System Online");
  },

  bindEvents() {
    const cards = document.querySelectorAll('.quest-card');
    
    cards.forEach(card => {
      // Sound on Hover
      card.addEventListener('mouseenter', () => {
        if (!card.classList.contains('locked')) {
          this.playSound('hover');
        }
      });

      // Interaction on Click
      card.addEventListener('click', (e) => {
        const questId = card.closest('.quest-item').dataset.id;
        this.handleQuestClick(card, questId);
      });
    });
  },

  handleQuestClick(el, id) {
    if (el.classList.contains('locked')) {
      this.shakeElement(el);
      return;
    }

    this.playSound('click');
    
    // Example: Logic for starting a quest
    el.style.borderColor = 'var(--teal)';
    this.showQuestPopup(id);
  },

  playSound(key) {
    // Reset sound to start if clicked rapidly
    SOUNDS[key].currentTime = 0;
    SOUNDS[key].play().catch(e => console.log("Audio play blocked by browser."));
  },

  shakeElement(el) {
    el.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-5px)' },
      { transform: 'translateX(5px)' },
      { transform: 'translateX(0)' }
    ], { duration: 200, iterations: 2 });
  },

  showQuestPopup(id) {
    // Sync with your existing popup function in base.html
    if (typeof popup === "function") {
      popup(`Initializing Quest ${id}...`);
    }
  },

  refreshQuestStates() {
    // This connects the 'wirings' visually
    const items = document.querySelectorAll('.quest-item');
    items.forEach((item, index) => {
      if (item.classList.contains('active')) {
        item.querySelector('.quest-node').style.backgroundColor = 'var(--teal)';
      }
    });
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => QuestApp.init());
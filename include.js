document.addEventListener("DOMContentLoaded", () => {
  // Load header
  fetch("/includes/header.html")
    .then(res => res.text())
    .then(html => {
      document.getElementById("header").innerHTML = html;
      // Initialize header components after loading
      initializeHeaderComponents();
    });

  // Load footer
  fetch("/includes/footer.html")
    .then(res => res.text())
    .then(html => {
      document.getElementById("footer").innerHTML = html;
      // Initialize footer components after loading
      initializeFooterComponents();
    });

  // Initialize category card animations (if they exist)
  initializeCategoryCards();
});

// Initialize header components
function initializeHeaderComponents() {
  // Any header-specific initialization here
  console.log("Header loaded");
}

// Initialize footer components
function initializeFooterComponents() {
  const footerLink = document.getElementById("footerModulesLink");
  const dropdownTrigger = document.getElementById("modulesDropdown");
  
  // Only run if both elements exist
  if (footerLink && dropdownTrigger) {
    // Remove any existing event listeners
    const newFooterLink = footerLink.cloneNode(true);
    footerLink.parentNode.replaceChild(newFooterLink, footerLink);
    
    // Add new event listener
    newFooterLink.addEventListener("click", function(e) {
      e.preventDefault();
      
      // Scroll to top smoothly
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
      
      // Small delay before opening dropdown
      setTimeout(function() {
        try {
          const dropdown = new bootstrap.Dropdown(dropdownTrigger);
          dropdown.show();
        } catch (error) {
          console.log("Dropdown error:", error);
        }
      }, 400);
    });
  }
}

// Initialize category card animations
function initializeCategoryCards() {
  // Check if category cards exist
  const categoryCards = document.querySelectorAll('.category-card');
  
  categoryCards.forEach(card => {
    // Remove existing listeners to prevent duplicates
    card.removeEventListener('mouseenter', handleCardMouseEnter);
    card.removeEventListener('mouseleave', handleCardMouseLeave);
    
    // Add listeners
    card.addEventListener('mouseenter', handleCardMouseEnter);
    card.addEventListener('mouseleave', handleCardMouseLeave);
  });
}

// Separate handler functions
function handleCardMouseEnter() {
  const icon = this.querySelector('.category-icon');
  if (icon) {
    icon.style.transform = 'scale(1.1)';
  }
}

function handleCardMouseLeave() {
  const icon = this.querySelector('.category-icon');
  if (icon) {
    icon.style.transform = 'scale(1)';
  }
}

// Also initialize after any dynamic content changes
const observer = new MutationObserver(function(mutations) {
  mutations.forEach(function(mutation) {
    if (mutation.type === 'childList' && mutation.addedNodes.length) {
      // Re-initialize category cards when new ones are added
      initializeCategoryCards();
    }
  });
});

// Start observing
observer.observe(document.body, {
  childList: true,
  subtree: true
});
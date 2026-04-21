'use strict';

/* Header navigation: mobile/tablet drawer toggle plus accessibility helpers for the top menu. */
const header = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelectorAll('.site-nav a');
const pageSections = document.querySelectorAll('main section[id]');
const testimonialSlides = document.querySelectorAll('.testimonial-slide');
const testimonialDots = document.querySelectorAll('.testimonial-dot');

const syncHeaderToggleState = (isOpen) => {
  if (!header || !navToggle) {
    return;
  }

  header.classList.toggle('nav-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
};

if (navToggle && header) {
  navToggle.addEventListener('click', () => {
    const isOpen = !header.classList.contains('nav-open');
    syncHeaderToggleState(isOpen);
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) {
      syncHeaderToggleState(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      syncHeaderToggleState(false);
    }
  });
}

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    syncHeaderToggleState(false);
  });
});

/* Header navigation active state: keep the current menu item highlighted while clicking or scrolling. */
const setActiveNavLink = (targetId) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${targetId}`;
    link.classList.toggle('is-active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
};

const syncActiveNavFromScroll = () => {
  let activeSectionId = '';

  pageSections.forEach((section) => {
    const sectionTop = section.offsetTop - 140;
    const sectionBottom = sectionTop + section.offsetHeight;

    if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
      activeSectionId = section.id;
    }
  });

  if (!activeSectionId && pageSections.length > 0) {
    activeSectionId = pageSections[0].id;
  }

  if (activeSectionId) {
    setActiveNavLink(activeSectionId);
  }
};

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const targetId = link.getAttribute('href')?.replace('#', '');
    if (targetId) {
      setActiveNavLink(targetId);
    }
  });
});

/* Header navigation: reset drawer state when moving back to large-screen desktop layout. */
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) {
    syncHeaderToggleState(false);
  }
});

window.addEventListener('scroll', syncActiveNavFromScroll, { passive: true });

syncHeaderToggleState(false);
syncActiveNavFromScroll();

/* Testimonial carousel: auto-rotate client stories and keep dot navigation in sync. */
if (testimonialSlides.length > 0 && testimonialDots.length > 0) {
  let activeTestimonialIndex = 0;
  let testimonialTimerId = null;

  const showTestimonialSlide = (index) => {
    activeTestimonialIndex = index;

    testimonialSlides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === index;
      slide.classList.toggle('is-active', isActive);
      slide.hidden = !isActive;
    });

    testimonialDots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-pressed', String(isActive));
    });
  };

  const startTestimonialAutoplay = () => {
    window.clearInterval(testimonialTimerId);
    testimonialTimerId = window.setInterval(() => {
      const nextIndex = (activeTestimonialIndex + 1) % testimonialSlides.length;
      showTestimonialSlide(nextIndex);
    }, 4500);
  };

  testimonialDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = Number(dot.getAttribute('data-slide-target'));
      if (!Number.isNaN(targetIndex)) {
        showTestimonialSlide(targetIndex);
        startTestimonialAutoplay();
      }
    });
  });

  showTestimonialSlide(0);
  startTestimonialAutoplay();
}

/* FAQ: Only one answer stays open at a time so the section remains compact on smaller screens. */
const faqTriggers = document.querySelectorAll('.faq-trigger');

faqTriggers.forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const panel = trigger.nextElementSibling;
    const willOpen = trigger.getAttribute('aria-expanded') !== 'true';

    faqTriggers.forEach((item) => {
      item.setAttribute('aria-expanded', 'false');
      if (item.nextElementSibling) {
        item.nextElementSibling.hidden = true;
      }
    });

    trigger.setAttribute('aria-expanded', String(willOpen));
    if (panel) {
      panel.hidden = !willOpen;
    }
  });
});

/* Savings calculator: Lightweight front-end estimate to make the page feel useful before the sales call. */
const monthlyBillInput = document.querySelector('#monthly-bill');
const systemSizeInput = document.querySelector('#system-size');
const monthlySavingsOutput = document.querySelector('#monthly-savings');
const annualSavingsOutput = document.querySelector('#annual-savings');

const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
}).format(value);

const updateSavingsEstimate = () => {
  if (!monthlyBillInput || !systemSizeInput || !monthlySavingsOutput || !annualSavingsOutput) {
    return;
  }

  const monthlyBill = Math.max(Number(monthlyBillInput.value) || 0, 0);
  const systemSize = Number(systemSizeInput.value) || 0;
  const savingsFactor = Math.min(0.35 + systemSize * 0.06, 0.8);
  const monthlySavings = Math.round(monthlyBill * savingsFactor);
  const annualSavings = monthlySavings * 12;

  monthlySavingsOutput.textContent = formatCurrency(monthlySavings);
  annualSavingsOutput.textContent = `Yearly savings: ${formatCurrency(annualSavings)}`;
};

[monthlyBillInput, systemSizeInput].forEach((field) => {
  if (field) {
    field.addEventListener('input', updateSavingsEstimate);
    field.addEventListener('change', updateSavingsEstimate);
  }
});

updateSavingsEstimate();

/* Scroll animations: Trigger slide-up animation when benefits section comes into view. */
const benefitsSection = document.querySelector('#benefits');

if (benefitsSection && 'IntersectionObserver' in window) {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-animate');
        
        // Animate individual benefit cards with stagger
        const benefitCards = entry.target.querySelectorAll('.benefit-card');
        benefitCards.forEach((card, index) => {
          card.style.setProperty('--delay', `${index * 0.1}s`);
          card.classList.add('scroll-animate');
          
          // Remove animation after it completes to allow hover effects
          card.addEventListener('animationend', () => {
            card.style.animation = 'none';
          }, { once: true });
        });
        
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  observer.observe(benefitsSection);
}

/* Scroll animations: Trigger slide-up animation for How It Works section. */
const howItWorksSection = document.querySelector('#how-it-works');

if (howItWorksSection && 'IntersectionObserver' in window) {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Animate individual process cards with stagger
        const processCards = entry.target.querySelectorAll('.process-card');
        processCards.forEach((card, index) => {
          card.style.setProperty('--delay', `${index * 0.1}s`);
          card.classList.add('scroll-animate');
          
          // Remove animation after it completes to allow hover effects
          card.addEventListener('animationend', () => {
            card.style.animation = 'none';
          }, { once: true });
        });
        
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  observer.observe(howItWorksSection);
}

/* Form submission: Show success modal after form submission */
const contactForm = document.querySelector('.contact-form');
const quoteForm = document.getElementById('quote-form');
const successModal = document.getElementById('successModal');

const handleFormSubmit = (e) => {
  e.preventDefault();
  
  // Show success modal
  if (successModal) {
    successModal.hidden = false;
  }
  
  // Reset form
  e.target.reset();
};

if (contactForm && successModal) {
  contactForm.addEventListener('submit', handleFormSubmit);
}

if (quoteForm && successModal) {
  quoteForm.addEventListener('submit', handleFormSubmit);
}

/* Footer: Auto-year avoids stale copyright text when this file stays deployed for multiple years. */
const yearElement = document.querySelector('#current-year');

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

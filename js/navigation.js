// SCRUM-23: easy navigation. Highlights the menu link of the section that is
// currently on screen, so the customer always knows where they are.

const navLinks = document.querySelectorAll('.nav-list a[href^="#"]');

const linkFor = (section) =>
  document.querySelector(`.nav-list a[href="#${section.id}"]`);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.removeAttribute('aria-current'));
      const link = linkFor(entry.target);
      if (link) link.setAttribute('aria-current', 'true');
    });
  },
  // A section counts as "current" when it crosses the middle of the screen.
  { rootMargin: '-50% 0px -50% 0px' }
);

navLinks.forEach((link) => {
  const section = document.querySelector(link.getAttribute('href'));
  if (section) observer.observe(section);
});

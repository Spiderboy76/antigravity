// Custom Cursor Logic
import './three-scene.js'; // Import our new 3D scene

const cursor = document.querySelector('.cursor');
const links = document.querySelectorAll('a, .project-item');

document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

links.forEach(link => {
  link.addEventListener('mouseenter', () => {
    cursor.style.width = '50px';
    cursor.style.height = '50px';
    cursor.style.background = 'transparent';
    cursor.style.border = '1px solid var(--accent)';
  });

  link.addEventListener('mouseleave', () => {
    cursor.style.width = '20px';
    cursor.style.height = '20px';
    cursor.style.background = 'var(--accent)';
    cursor.style.border = 'none';
  });
});

// Scroll Reveal Animations
function reveal() {
  const reveals = document.querySelectorAll('.reveal');

  for (let i = 0; i < reveals.length; i++) {
    const windowHeight = window.innerHeight;
    const elementTop = reveals[i].getBoundingClientRect().top;
    const elementVisible = 100;

    if (elementTop < windowHeight - elementVisible) {
      reveals[i].classList.add('active');
    }
  }
}

window.addEventListener('scroll', reveal);
// Trigger reveal once on load to show elements already in view
reveal();
// Supabase Connection
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabase = createClient(
  'https://daptvfwzpktomarknrff.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhcHR2Znd6cGt0b21hcmtucmZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3NDkyMDksImV4cCI6MjA5MTMyNTIwOX0.a1XUk6Lyla1AIRD2vxUkglAhREBsC35lop_0WHZm6IQ'
)

const form = document.querySelector('form')
form.addEventListener('submit', async (e) => {
  e.preventDefault()

  const inputs = form.querySelectorAll('input, textarea')
  const name = inputs[0].value
  const phone = inputs[1].value
  const email = inputs[2].value
  const vision = inputs[3].value

  const { error } = await supabase
    .from('enquiries')
    .insert([{ Name: name, Phone: phone, email: email, vision: vision }])

  if (error) {
    alert('Something went wrong. Please try again.')
    console.error(error)
  } else {
    alert('Enquiry sent successfully!')
    form.reset()
  }
})
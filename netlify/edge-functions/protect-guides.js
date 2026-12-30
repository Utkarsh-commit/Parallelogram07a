// netlify/edge-functions/protect-guides.js
//
// Blocks direct web access to the PAID guide files. Without the secret key
// header, these addresses return 404, so guessing a guide's name gets nobody
// anything. The only caller that knows the key is the server-side code in
// guide-mailer.js, which attaches the guide to the buyer's email.
//
// The free guide (think-smarter-mental-models.html) is NOT listed here on
// purpose: it stays public so the "Open your free guide now" button works.
//
// Needs the Netlify environment variable GUIDE_FETCH_KEY. If it is missing,
// everything here fails closed (404), never open.

export default async (request, context) => {
  const key = Netlify.env.get('GUIDE_FETCH_KEY');
  const sent = request.headers.get('x-guide-key');
  if (key && sent && sent === key) {
    return context.next();
  }
  return new Response('Not found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
  });
};

export const config = {
  path: [
  "/ai-skills-that-actually-matter-2026.html",
  "/ai-skills-that-actually-matter-2026",
  "/ai-skills-that-actually-matter-2026/",
  "/art-of-communicating-clearly.html",
  "/art-of-communicating-clearly",
  "/art-of-communicating-clearly/",
  "/break-free-quit-any-habit.html",
  "/break-free-quit-any-habit",
  "/break-free-quit-any-habit/",
  "/build-relationships-that-last.html",
  "/build-relationships-that-last",
  "/build-relationships-that-last/",
  "/decode-human-behaviour.html",
  "/decode-human-behaviour",
  "/decode-human-behaviour/",
  "/eat-smart-nutrition-diet-simplified.html",
  "/eat-smart-nutrition-diet-simplified",
  "/eat-smart-nutrition-diet-simplified/",
  "/high-performance-system.html",
  "/high-performance-system",
  "/high-performance-system/",
  "/learn-anything-3x-faster.html",
  "/learn-anything-3x-faster",
  "/learn-anything-3x-faster/",
  "/lookmaxxing-no-bs-appearance-guide.html",
  "/lookmaxxing-no-bs-appearance-guide",
  "/lookmaxxing-no-bs-appearance-guide/",
  "/money-basics-manage-it.html",
  "/money-basics-manage-it",
  "/money-basics-manage-it/",
  "/own-your-time-anti-busy-system.html",
  "/own-your-time-anti-busy-system",
  "/own-your-time-anti-busy-system/",
  "/score-higher-without-studying-more.html",
  "/score-higher-without-studying-more",
  "/score-higher-without-studying-more/",
  "/smarter-parenting-modern-world.html",
  "/smarter-parenting-modern-world",
  "/smarter-parenting-modern-world/",
  "/social-mastery-blueprint.html",
  "/social-mastery-blueprint",
  "/social-mastery-blueprint/",
  "/speak-in-public-without-freezing.html",
  "/speak-in-public-without-freezing",
  "/speak-in-public-without-freezing/",
  "/start-youtube-channel-from-zero.html",
  "/start-youtube-channel-from-zero",
  "/start-youtube-channel-from-zero/",
  "/stay-positive-when-life-gets-hard.html",
  "/stay-positive-when-life-gets-hard",
  "/stay-positive-when-life-gets-hard/",
  "/unshakeable-confidence-from-the-inside-out.html",
  "/unshakeable-confidence-from-the-inside-out",
  "/unshakeable-confidence-from-the-inside-out/",
  "/35-networking-hacks.html",
  "/35-networking-hacks",
  "/35-networking-hacks/",
  "/founders-starter-guide.html",
  "/founders-starter-guide",
  "/founders-starter-guide/",
  "/lead-without-losing-people.html",
  "/lead-without-losing-people",
  "/lead-without-losing-people/",
  "/linkedin-growth-21-day-playbook.html",
  "/linkedin-growth-21-day-playbook",
  "/linkedin-growth-21-day-playbook/",
  "/grow-social-without-viral.html",
  "/grow-social-without-viral",
  "/grow-social-without-viral/"
]
};

// Static pages, built to real HTML by vite.config.js (see src/site/render.js).
// body is trusted HTML written here, not user input.
import { MAKER, COFFEE_URL } from './links.js';

export const UPDATED = '15 December 2026';

const X = `https://x.com/${MAKER.x}`;

const guide = (p) => ({ kind: 'guide', eyebrow: 'Guide', ...p });

export const GUIDES = [
  guide({
    path: 'guides/whatsapp-sticker-from-video',
    title: 'How to make an animated WhatsApp sticker from a video | peel.',
    heading: 'How to make an animated WhatsApp sticker from any video',
    lede: 'Turn the best few seconds of a clip into a looping sticker you can send in any chat. It takes about a minute, and it works on your phone.',
    description: 'A step-by-step guide to turning a video into an animated WhatsApp sticker on iPhone or Android: pick a clip, trim it, frame it and send it. Free, no app needed.',
    minutes: 4,
    body: `
<h2>What you need</h2>
<ul>
  <li>A short video on your phone or computer (MP4, MOV or WebM, up to 20 MB), or a link to a post on X, Giphy or Tenor.</li>
  <li>A web browser. Chrome, Safari, Firefox and Edge all work. There's nothing to install and no account.</li>
  <li>WhatsApp on your phone, to send the sticker.</li>
</ul>

<h2>Step 1: Pick your clip</h2>
<p>Open <a href="/">peel.</a> and either tap <strong>Choose a video or GIF</strong> to pick a file, or paste a link into the <strong>Paste a link</strong> box. On a computer you can also drag a file onto the page.</p>
<p>Links from X (Twitter) posts, Giphy and Tenor load straight away. If a post has several videos, you'll see all of them and can pick one. Instagram, TikTok and YouTube block this kind of loading, so for those, save the video to your phone first and upload the file.</p>

<h2>Step 2: Trim it to the good part</h2>
<p>A sticker can be up to 4 seconds long. Under the preview there's a pink window on a timeline:</p>
<ul>
  <li>Drag either edge to make the window shorter or longer.</li>
  <li>Drag the middle to move the whole window along the clip.</li>
  <li>On a keyboard, focus an edge and use the arrow keys for 0.1-second steps, or Shift with the arrows for 1-second steps.</li>
</ul>
<p>The preview loops the part you've picked, so you can see exactly what the sticker will show.</p>

<h2>Step 3: Choose the framing and size</h2>
<p>WhatsApp stickers are square, so you choose how your clip fits the square:</p>
<ul>
  <li><strong>Fill</strong> crops the clip to a square. Use it when the subject is in the middle.</li>
  <li><strong>Fit</strong> keeps the whole frame and leaves the empty space see-through. Use it for wide clips where the edges matter.</li>
</ul>
<p>Then pick <strong>512 px</strong> for the sharpest result, or <strong>320 px</strong> for a smaller file that sends faster on a slow connection.</p>

<h2>Step 4: Make it and send it</h2>
<p>Tap <strong>Make sticker</strong>. peel. builds the animated sticker on your device, which usually takes a few seconds. Your clip is never uploaded anywhere.</p>
<ol>
  <li>Press and hold the finished sticker and tap <strong>Copy</strong>.</li>
  <li>Open a WhatsApp chat and paste it into the message box.</li>
  <li>Send it.</li>
</ol>
<p>If your phone shows a <strong>Share to WhatsApp</strong> button, you can use that instead. If paste does nothing, tap <strong>Download GIF</strong> and send it from your gallery.</p>

<div class="tip"><b>Tip:</b> loops look best when the start and end of the clip are similar. A reaction, a nod or a short gesture usually works better than a camera pan.</div>

<h2>Something not working?</h2>
<ul>
  <li><strong>The link won't load:</strong> check that it's a link to a single post, not a profile, and that the post is public.</li>
  <li><strong>"This browser can't play that video format":</strong> some phones record in formats other browsers can't read. Try Chrome, or convert the video to MP4.</li>
  <li><strong>The sticker looks blurry:</strong> choose 512 px, and start from the highest-quality clip you have.</li>
</ul>
<p>Next: <a href="/guides/save-stickers-in-whatsapp">save your sticker in WhatsApp</a> so you can reuse it in any chat.</p>`,
  }),
  guide({
    path: 'guides/gif-to-whatsapp-sticker',
    title: 'How to turn a GIF into a WhatsApp sticker | peel.',
    heading: 'How to turn a GIF into a WhatsApp sticker',
    lede: 'Found the perfect reaction GIF on Giphy or Tenor? Here is how to turn it into an animated sticker for WhatsApp, with no app and no account.',
    description: 'Turn any GIF from Giphy, Tenor, X or your gallery into an animated WhatsApp sticker in your browser. Covers links, files, framing wide GIFs and sending.',
    minutes: 3,
    body: `
<h2>Why turn a GIF into a sticker?</h2>
<p>WhatsApp sends GIFs as small videos in the chat. A sticker is different: it sits on its own, without a bubble, and once you save it you can send it again in two taps from your sticker tray.</p>

<h2>1. Get the GIF into peel.</h2>
<p>You can start from a link or a file:</p>
<ul>
  <li><strong>Giphy or Tenor:</strong> open the GIF, copy its page link (for example from the Share button), and paste it into the <strong>Paste a link</strong> box on <a href="/">peel.</a>.</li>
  <li><strong>X (Twitter):</strong> GIFs on X are really short videos. Paste the post link and peel. finds them. If the post has several, pick one.</li>
  <li><strong>A GIF file:</strong> tap <strong>Choose a video or GIF</strong> and pick it from your phone or computer.</li>
</ul>

<h2>2. Trim it</h2>
<p>Stickers can be up to 4 seconds. Most GIFs are already short, but if yours is longer, drag the edges of the window under the preview to keep the best part.</p>

<h2>3. Frame wide GIFs with Fit</h2>
<p>Many GIFs are wide, like a scene from a film. Stickers are square, so:</p>
<ul>
  <li>Choose <strong>Fill</strong> to crop to the middle. It's best for faces and close-ups.</li>
  <li>Choose <strong>Fit</strong> to keep the whole picture. The empty space above and below is see-through, so the sticker still looks clean in the chat.</li>
</ul>
<p>The square preview shows exactly how each option will crop, so try both.</p>

<h2>4. Make and send</h2>
<p>Tap <strong>Make sticker</strong>, then press and hold the result, tap <strong>Copy</strong>, and paste it into a WhatsApp chat. You can also download it and send it from your gallery.</p>

<div class="tip"><b>Good to know:</b> GIFs have a limited number of colours, so very colourful GIFs can look slightly grainy after conversion. Picking 512 px keeps the most detail.</div>

<h2>Use GIFs you're allowed to share</h2>
<p>Reaction GIFs from Giphy and Tenor are made for sharing. If you're using someone's original artwork or video, make sure they're happy for it to be shared.</p>
<p>Read next: <a href="/guides/whatsapp-sticker-from-video">make a sticker from your own video</a>.</p>`,
  }),
  guide({
    path: 'guides/save-stickers-in-whatsapp',
    title: 'How to save and reuse animated stickers in WhatsApp | peel.',
    heading: 'How to save and reuse animated stickers in WhatsApp',
    lede: 'Once a sticker is in a chat, you can save it and send it again any time. Here is how on iPhone and Android, and how to keep your favourites tidy.',
    description: 'How to add animated stickers to your WhatsApp favourites on iPhone and Android, find them again in the sticker tray, and remove ones you no longer use.',
    minutes: 3,
    body: `
<p>WhatsApp's menus change between versions, so the exact words on your phone may be slightly different. The steps below work on current versions.</p>

<h2>Save a sticker from a chat</h2>
<h3>On Android</h3>
<ol>
  <li>Open the chat with the sticker.</li>
  <li>Tap the sticker once. A panel opens.</li>
  <li>Tap <strong>Add to favourites</strong>.</li>
</ol>
<h3>On iPhone</h3>
<ol>
  <li>Open the chat with the sticker.</li>
  <li>Tap the sticker, or press and hold it.</li>
  <li>Tap the star or <strong>Add to Favourites</strong>.</li>
</ol>
<p>Stickers you've made with <a href="/">peel.</a> work the same way. Send one to a chat first (even a chat with yourself), then save it from there.</p>

<div class="tip"><b>Tip:</b> WhatsApp lets you message yourself. Open a chat with your own number and use it as a place to send and save new stickers before you use them with friends.</div>

<h2>Find your saved stickers</h2>
<ol>
  <li>In any chat, tap the emoji or sticker button next to the message box.</li>
  <li>Switch to the <strong>Stickers</strong> tab.</li>
  <li>Tap the star to see your favourites. Recently used stickers are under the clock.</li>
</ol>

<h2>Remove a sticker from your favourites</h2>
<p>In the favourites tab, press and hold the sticker, then remove it. On some versions you tap the sticker in a chat and choose <strong>Remove from favourites</strong> instead.</p>

<h2>Make your own set</h2>
<p>Favourites are the quickest way to build a personal collection. Make a few stickers from your favourite moments, send them to yourself, and save them all. You'll have them in every chat from then on.</p>
<p>Start here: <a href="/guides/whatsapp-sticker-from-video">make a sticker from a video</a>, or <a href="/guides/gif-to-whatsapp-sticker">turn a GIF into a sticker</a>.</p>`,
  }),
];

export const PAGES = [
  {
    kind: 'guides-index',
    path: 'guides',
    title: 'Guides: animated WhatsApp stickers | peel.',
    heading: 'Guides',
    lede: 'Short, practical guides to making animated WhatsApp stickers and getting the most out of them.',
    description: 'Step-by-step guides to making animated WhatsApp stickers from videos and GIFs, and saving them in WhatsApp on iPhone and Android.',
  },
  ...GUIDES,
  {
    path: 'about',
    title: 'About peel. – a free animated WhatsApp sticker maker',
    heading: 'About peel.',
    lede: 'A small, free tool for turning the best few seconds of any clip into an animated WhatsApp sticker.',
    description: 'peel. is a free browser tool for making animated WhatsApp stickers from videos, GIFs and links. Built by Divax Shah. No account, and clips stay on your device.',
    body: `
<h2>What peel. does</h2>
<p>peel. turns a short video or GIF into an animated sticker you can send on WhatsApp. You pick a clip or paste a link, trim it to the moment you want, choose how it fits the square, and copy the result into a chat. It also includes an <a href="/x-video-downloader">X video downloader</a> for saving videos from posts on X.</p>

<h2>Why it exists</h2>
<p>Most sticker apps ask you to install something, sign up, or watch ads before you get anything useful. peel. is meant to be the opposite: open a page, make a sticker, send it. It's free, there's no watermark, and you don't need an account.</p>

<h2>How it works</h2>
<ul>
  <li><strong>Your clips stay on your device.</strong> The sticker is built inside your browser. Files you upload are never sent to a server.</li>
  <li><strong>Links are looked up, not stored.</strong> When you paste a link, peel. asks the site for the video's address and downloads it to your browser. Nothing is kept afterwards. The <a href="/privacy">privacy policy</a> has the details.</li>
  <li><strong>It works on phones.</strong> peel. is designed for small screens first, and works in the browser you already have.</li>
</ul>

<h2>Who made it</h2>
<p>peel. is built and run by <a href="${MAKER.site}" rel="noopener">${MAKER.name}</a>, an independent developer. It launched in December 2026 on <a href="https://www.producthunt.com/products/peel-10" rel="noopener">Product Hunt</a> and <a href="https://peerlist.io/divaxshah/project/peel--animated-whatsapp-sticker-maker" rel="noopener">Peerlist</a>.</p>
<p>If you'd like to support it, you can <a href="${COFFEE_URL}" rel="noopener">buy me a coffee</a>. Questions and ideas are welcome on the <a href="/contact">contact page</a>.</p>`,
  },
  {
    path: 'contact',
    title: 'Contact | peel.',
    heading: 'Contact',
    lede: 'Found a bug, have an idea, or want to sponsor peel.? Here is how to reach me.',
    description: 'How to contact the maker of peel., the free animated WhatsApp sticker maker: bug reports, feature ideas, privacy questions and sponsorships.',
    body: `
<h2>How to reach me</h2>
<ul>
  <li><strong>Email:</strong> <a href="mailto:${MAKER.email}">${MAKER.email}</a></li>
  <li><strong>X:</strong> send a direct message to <a href="${X}" rel="noopener">@${MAKER.x}</a></li>
  <li><strong>Website:</strong> <a href="${MAKER.site}" rel="noopener">divaxshah.com</a></li>
</ul>
<p>I read every message and usually reply within a few days.</p>

<h2>What to include</h2>
<ul>
  <li><strong>Bug reports:</strong> what you were doing, the link you pasted (if any), and your phone or browser. A screenshot helps.</li>
  <li><strong>Feature ideas:</strong> what you'd like to make, and what stopped you.</li>
  <li><strong>Privacy questions:</strong> see the <a href="/privacy">privacy policy</a> first. If your question isn't answered there, message me.</li>
  <li><strong>Sponsorships:</strong> tell me the product you'd like to show and for how long.</li>
</ul>

<h2>Copyright concerns</h2>
<p>peel. doesn't host videos. It only processes clips that users choose, on their own device. If you believe the site is being used to infringe your rights, message me with the details and I'll look into it.</p>`,
  },
  {
    path: 'privacy',
    title: 'Privacy policy | peel.',
    heading: 'Privacy policy',
    lede: 'peel. is built to need as little of your data as possible. This page explains exactly what is collected, why, and your choices.',
    description: 'Privacy policy for peel.: clips are processed on your device, what pasted links and analytics collect, cookies and advertising, and how to contact us.',
    body: `
<p>This policy covers <a href="/">sticker.divaxshah.com</a> ("peel.", "we"). peel. is run by ${MAKER.name}.</p>

<h2>Files you upload</h2>
<p>When you choose a video or GIF from your device, it is processed entirely inside your browser to make the sticker. The file is never uploaded to our servers or anyone else's, and we can't see it.</p>

<h2>Links you paste</h2>
<p>When you paste a link, your browser sends it to our server so we can find the video or GIF behind it. To do that, our server may pass the link to the site it points to, or to these services that read public posts:</p>
<ul>
  <li>X's public embed service (cdn.syndication.twimg.com)</li>
  <li>fxtwitter (api.fxtwitter.com) and vxtwitter (api.vxtwitter.com), for posts on X</li>
</ul>
<p>Some media is downloaded through our server when the original site doesn't allow browsers to download it directly. We don't store links or media. Like most websites, our hosting provider, Cloudflare, briefly keeps standard request logs (such as IP address, time and the address requested) for security and to keep the service running.</p>

<h2>Analytics</h2>
<p>We use Google Analytics, loaded through Google Tag Manager, to understand how many people visit and which features they use. It collects information such as pages viewed, approximate location, device and browser type, and uses cookies to tell visits apart. We use this only in aggregate to improve peel.</p>

<h2>Advertising</h2>
<p>peel. may show ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this and other websites. Google's use of advertising cookies enables it and its partners to serve ads based on your visits to this site and/or other sites on the internet.</p>
<p>You can opt out of personalised advertising in <a href="https://adssettings.google.com" rel="noopener">Google's Ads Settings</a>, or opt out of some third-party vendors' use of cookies at <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info</a>. Visitors in the European Economic Area, the UK and Switzerland are asked for consent before personalised ads are shown. Learn more about <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">how Google uses data from sites that use its services</a>.</p>

<h2>Storage on your device</h2>
<p>peel. stores one small note in your browser's session storage so the support message isn't shown to you more than once per visit. It's deleted when you close the tab.</p>

<h2>Links to other sites</h2>
<p>peel. links to other sites, such as Buy Me a Coffee, Product Hunt, Peerlist, X and sponsors. Those sites have their own privacy policies.</p>

<h2>Children</h2>
<p>peel. is not directed at children under 13, and we don't knowingly collect personal information from them.</p>

<h2>Your choices</h2>
<ul>
  <li>You can block or delete cookies in your browser settings. peel. still works without them.</li>
  <li>You can install the <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">Google Analytics opt-out add-on</a>.</li>
  <li>If you'd like to ask about your data, email <a href="mailto:${MAKER.email}">${MAKER.email}</a> or see the <a href="/contact">contact page</a>.</li>
</ul>

<h2>Changes</h2>
<p>If this policy changes, we'll update this page and the date below.</p>`,
  },
  {
    path: 'terms',
    title: 'Terms of use | peel.',
    heading: 'Terms of use',
    lede: 'The short version: peel. is free to use, use it for clips you are allowed to share, and it comes without guarantees.',
    description: 'Terms of use for peel., the free animated WhatsApp sticker maker and X video downloader: acceptable use, copyright, and limits of liability.',
    body: `
<p>By using <a href="/">sticker.divaxshah.com</a> ("peel.") you agree to these terms. If you don't agree, please don't use the site.</p>

<h2>Using peel.</h2>
<p>peel. is a free tool for making animated stickers and saving videos for personal use. You can use it without an account. Please don't use it to break the law, to harass anyone, or to overload or attack the service.</p>

<h2>Your content and copyright</h2>
<ul>
  <li>Only use clips, GIFs and videos that you own or have permission to use and share.</li>
  <li>The <a href="/x-video-downloader">X video downloader</a> is for saving videos for personal use. Respect the rights of the people who made them, and credit them when you share.</li>
  <li>You are responsible for what you make and share with peel. We don't host, review or claim any rights to your clips.</li>
</ul>

<h2>Third-party services</h2>
<p>peel. reads public posts through other services and sites. They can change or stop working at any time, so some links may not load. peel. is not affiliated with, or endorsed by, WhatsApp, Meta, X, Giphy or Tenor. Their names are used only to describe what peel. works with.</p>

<h2>No warranty</h2>
<p>peel. is provided "as is", without warranties of any kind. We do our best to keep it working, but we can't promise it will always be available, error-free, or suitable for a particular purpose.</p>

<h2>Limitation of liability</h2>
<p>To the fullest extent the law allows, we are not liable for any loss or damage that comes from using, or not being able to use, peel.</p>

<h2>Changes</h2>
<p>We may update these terms. The date below shows when they last changed. Questions? <a href="/contact">Contact us</a>.</p>`,
  },
];
